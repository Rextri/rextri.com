"use strict";
// Recibe el formulario de contacto y lo envía por correo con Resend.
// Sin dependencias: requiere Node 20 o superior. Despliegue: ver README.md.
const http = require("node:http");

const {
  RESEND_API_KEY,
  MAIL_TO = "info@rextri.com",
  MAIL_FROM = "Web Rextri <web@rextri.com>",
  ALLOWED_ORIGINS = "https://rextri.com",
  HOST = "127.0.0.1",
  PORT = "3010",
} = process.env;

if (!RESEND_API_KEY) {
  console.error("Falta la variable de entorno RESEND_API_KEY");
  process.exit(1);
}

const origins = new Set(ALLOWED_ORIGINS.split(",").map((o) => o.trim()));
const MAX_BODY = 20 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 2;
// Tope global: evita que un ataque agote la cuota diaria de Resend.
const MAX_TOTAL = 30;

const NEEDS = [
  "Automatizar un proceso",
  "Desarrollar una app o software",
  "Aún no lo tengo definido",
];

// Error cuyo mensaje se puede devolver al visitante.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

let hits = [];
function checkRate(ip) {
  const now = Date.now();
  hits = hits.filter((h) => now - h.at < WINDOW_MS);
  if (
    hits.length >= MAX_TOTAL ||
    hits.filter((h) => h.ip === ip).length >= MAX_PER_IP
  )
    throw new HttpError(429, "Demasiados intentos. Prueba en unos minutos.");
  hits.push({ ip, at: now });
}

async function readJson(req) {
  if (!/^application\/json\b/i.test(req.headers["content-type"] || ""))
    throw new HttpError(415, "Formato no admitido.");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, "Mensaje demasiado largo.");
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (data && typeof data === "object") return data;
  } catch {}
  throw new HttpError(400, "Datos no válidos.");
}

function field(data, name, max, { required = false, multiline = false } = {}) {
  let value = typeof data[name] === "string" ? data[name] : "";
  // Sin saltos de línea ni caracteres de control en campos de una línea.
  value = multiline
    ? value.replace(/\r\n?/g, "\n").replace(/[^\P{Cc}\n\t]/gu, "")
    : value.replace(/\p{Cc}+/gu, " ");
  value = value.trim();
  if (value.length > max || (required && !value))
    throw new HttpError(400, `Revisa el campo "${name}".`);
  return value;
}

function parseForm(data) {
  const form = {
    nombre: field(data, "nombre", 100, { required: true }),
    empresa: field(data, "empresa", 120),
    correo: field(data, "correo", 254, { required: true }),
    telefono: field(data, "telefono", 40),
    necesidad: field(data, "necesidad", 60),
    mensaje: field(data, "mensaje", 5000, { multiline: true }),
  };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(form.correo))
    throw new HttpError(400, 'Revisa el campo "correo".');
  if (form.necesidad && !NEEDS.includes(form.necesidad))
    throw new HttpError(400, 'Revisa el campo "necesidad".');
  if (data.privacidad !== true)
    throw new HttpError(400, "Debes aceptar la política de privacidad.");
  return form;
}

async function sendMail(form) {
  const text = [
    `Nombre: ${form.nombre}`,
    `Empresa: ${form.empresa || "-"}`,
    `Correo: ${form.correo}`,
    `Teléfono: ${form.telefono || "-"}`,
    `Necesita: ${form.necesidad || "-"}`,
    "",
    form.mensaje || "(sin detalles)",
    "",
    `Aceptó la política de privacidad: ${new Date().toISOString()}`,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "User-Agent": "contact-form/1.0",
    },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: [MAIL_TO],
      reply_to: form.correo,
      subject: `Contacto web: ${form.nombre}`,
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const { name } = await res.json().catch(() => ({}));
    throw new Error(`Resend respondió ${res.status} ${name || ""}`.trim());
  }
}

async function handle(req) {
  if (req.url.split("?")[0] !== "/api/contacto")
    throw new HttpError(404, "No encontrado.");
  if (req.method !== "POST") throw new HttpError(405, "Método no admitido.");
  if (!origins.has(req.headers.origin))
    throw new HttpError(403, "Origen no permitido.");
  const data = await readJson(req);
  // Campo trampa: solo lo llenan los bots. Se responde bien, pero no se envía.
  if (data.web) return;
  const form = parseForm(data);
  // nginx fija X-Real-IP; el servicio no debe quedar expuesto directamente.
  checkRate(req.headers["x-real-ip"] || req.socket.remoteAddress);
  await sendMail(form);
}

const server = http.createServer(async (req, res) => {
  let status = 200;
  let body = { ok: true };
  try {
    await handle(req);
  } catch (err) {
    const known = err instanceof HttpError;
    status = known ? err.status : 502;
    body = {
      ok: false,
      error: known ? err.message : "No pudimos enviar tu mensaje.",
    };
    // Sin datos personales en los registros.
    if (!known) console.error("Error al enviar:", err.message);
  }
  if (res.destroyed) return;
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(status === 413 && { Connection: "close" }),
  });
  res.end(JSON.stringify(body));
});

server.requestTimeout = 15_000;
server.listen(Number(PORT), HOST, () =>
  console.log(`Formulario de contacto en http://${HOST}:${PORT}`),
);
process.on("SIGTERM", () => server.close(() => process.exit(0)));
