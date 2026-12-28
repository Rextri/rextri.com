# Despliegue del formulario de contacto con Resend

Guía para publicar la web y el envío del formulario en el VPS de Contabo.

## Cómo funciona

```
Navegador  ──POST /api/contacto──>  nginx  ──>  contacto.js (puerto 3010)  ──>  API de Resend  ──>  info@rextri.com (Zoho)
```

- El servicio es [server/contacto.js](../server/contacto.js). No tiene dependencias.
- La clave de Resend vive solo en el VPS. Nunca va en el HTML, en el JS ni en git.
- `web@rextri.com` es solo el remitente. No hace falta crear ese buzón.
- Al responder el correo, la respuesta va directo al visitante.

## Antes de empezar

| Necesitas                    | Para                   |
| ---------------------------- | ---------------------- |
| Acceso SSH con `sudo` al VPS | Instalar el servicio   |
| Acceso al DNS en GoDaddy     | Verificar el dominio   |
| Acceso a `info@rextri.com`   | Comprobar la recepción |

En los comandos, reemplaza `USUARIO`, `IP_DEL_VPS`, `RAIZ_WEB`,
`NOMBRE_NGINX` y `RED_DE_NGINX` por tus valores.

---

## Paso 1. Cuenta y dominio en Resend

1. Crea la cuenta en <https://resend.com>.
2. Ve a **Domains > Add Domain** y escribe `rextri.com`.
3. Activa solo el **envío** (_sending_).

> **No actives la recepción (_inbound_ / _receiving_) en `rextri.com`.** El
> correo de la empresa llega por Zoho, y esa opción puede desviarlo a Resend.

El plan gratuito permite 100 correos al día y 3.000 al mes.

## Paso 2. Registros DNS en GoDaddy

En GoDaddy: **DNS > rextri.com > Add New Record**. Copia los valores exactos que
muestra Resend. Los de esta tabla son ejemplos.

| Tipo | Nombre              | Valor (ejemplo)                         | Prioridad |
| ---- | ------------------- | --------------------------------------- | --------- |
| MX   | `send`              | `feedback-smtp.us-east-1.amazonses.com` | 10        |
| TXT  | `send`              | `v=spf1 include:amazonses.com ~all`     | -         |
| TXT  | `resend._domainkey` | `p=MIGfMA0GCSq...`                      | -         |

- En **Nombre** escribe solo `send`, sin `.rextri.com`.
- **No borres ni edites** los registros actuales: los MX de Zoho ni el SPF
  `v=spf1 include:zohomail.com ~all` del dominio raíz. Los nuevos usan otro
  nombre y conviven con ellos.
- Resend también ofrece configurarlos solo (_Auto Configure_). Si lo usas,
  revisa que no agregue ningún MX en el dominio raíz.

Luego pulsa **Verify DNS Records** en Resend y espera el estado **Verified**.
Suele tardar minutos, a veces algunas horas.

## Paso 3. Clave API

1. En Resend: **API Keys > Create API Key**.
2. Nombre: `rextri-web-produccion`.
3. Permiso: solo envío (_Sending access_).
4. Dominio: `rextri.com`.
5. Cópiala en ese momento, porque no se puede volver a ver.

No la pegues en chats, correos ni en el repositorio.

## Paso 4. Revisar el VPS

```bash
ssh USUARIO@IP_DEL_VPS

docker ps --format '{{.Names}}  {{.Image}}' | grep -i nginx   # ¿nginx en Docker?
systemctl is-active nginx                                     # ¿nginx en el sistema?
/usr/bin/node -v                                              # versión de Node
sudo ss -ltnp | grep 3010                                     # no debe salir nada
```

| Resultado                                    | Sigue la opción |
| -------------------------------------------- | --------------- |
| nginx en el sistema y Node 20 o superior     | **A**           |
| nginx en el sistema, sin Node 20, con Docker | **B**           |
| nginx en un contenedor Docker                | **C**           |

## Paso 5. Copiar el servicio y guardar la clave

Desde tu PC, en la carpeta del proyecto:

```bash
ssh USUARIO@IP_DEL_VPS "mkdir -p ~/rextri-contacto"
scp server/contacto.js server/Dockerfile USUARIO@IP_DEL_VPS:~/rextri-contacto/
```

En el VPS:

```bash
sudo install -m 600 /dev/null /etc/rextri-contacto.env   # solo la primera vez
sudo nano /etc/rextri-contacto.env
```

Contenido del archivo, sin comillas:

```
RESEND_API_KEY=re_tu_clave
```

Variables opcionales: `MAIL_TO` (por defecto `info@rextri.com`), `MAIL_FROM`
(`Web Rextri <web@rextri.com>`) y `ALLOWED_ORIGINS`
(`https://rextri.com,https://www.rextri.com`).

## Paso 6. Arrancar el servicio

### Opción A: systemd

```bash
sudo install -D -m 644 ~/rextri-contacto/contacto.js /opt/rextri-contacto/contacto.js
sudo nano /etc/systemd/system/rextri-contacto.service
```

```ini
[Unit]
Description=Formulario de contacto de Rextri
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=/usr/bin/node /opt/rextri-contacto/contacto.js
EnvironmentFile=/etc/rextri-contacto.env
DynamicUser=yes
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now rextri-contacto
systemctl status rextri-contacto
curl -i http://127.0.0.1:3010/api/contacto
```

### Opción B: Docker, con nginx en el sistema

```bash
cd ~/rextri-contacto
sudo docker build -t rextri-contacto .
sudo docker run -d --name rextri-contacto --restart unless-stopped \
  -p 127.0.0.1:3010:3010 --env-file /etc/rextri-contacto.env rextri-contacto
curl -i http://127.0.0.1:3010/api/contacto
```

El `127.0.0.1:` es obligatorio: sin él, el puerto queda abierto a internet.

### Opción C: nginx también en Docker

Busca la red del contenedor de nginx:

```bash
sudo docker inspect NOMBRE_NGINX --format '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}'
```

Debe ser una red creada por ti o por Compose. En la red `bridge` por defecto los
contenedores no se encuentran por nombre. En ese caso crea una
(`docker network create web`), conecta nginx
(`docker network connect web NOMBRE_NGINX`) y decláralo en tu Compose para que
no se pierda al recrear el contenedor.

```bash
cd ~/rextri-contacto
sudo docker build -t rextri-contacto .
sudo docker run -d --name rextri-contacto --restart unless-stopped \
  --network RED_DE_NGINX --env-file /etc/rextri-contacto.env rextri-contacto
sudo docker logs rextri-contacto
```

No publiques el puerto con `-p`.

**Comprobación:** en A y B, el `curl` debe responder `405` con
`{"ok":false,...}`. En C, los registros deben decir `Formulario de contacto en
http://0.0.0.0:3010`. Ninguna de las dos pruebas envía correo.

## Paso 7. Configurar nginx

Dentro del `server { ... }` de `rextri.com` que atiende HTTPS (puerto 443):

```nginx
location = /api/contacto {
    proxy_pass http://127.0.0.1:3010;   # Opción C: http://rextri-contacto:3010
    proxy_set_header X-Real-IP $remote_addr;
    client_max_body_size 20k;
}
```

Valida y recarga:

```bash
# Opciones A y B
sudo nginx -t && sudo systemctl reload nginx

# Opción C
sudo docker exec NOMBRE_NGINX nginx -t && sudo docker exec NOMBRE_NGINX nginx -s reload
```

En la opción C, haz el cambio en el archivo montado desde el VPS, no dentro del
contenedor.

Si hay otro proxy delante de nginx (por ejemplo, Cloudflare), configura
`real_ip_header`. Si no, el límite de envíos se aplicará a todos los visitantes
juntos.

## Paso 8. Publicar la web

Busca la carpeta del sitio:

```bash
sudo nginx -T | grep -E "server_name|root "
# Opción C: sudo docker exec NOMBRE_NGINX nginx -T | grep -E "server_name|root "
# En ese caso, traduce la ruta al volumen montado en el VPS.
```

Haz un respaldo **antes** de sobrescribir:

```bash
sudo cp -a RAIZ_WEB RAIZ_WEB.bak-$(date +%F)
```

Desde tu PC, sube solo lo público:

```bash
scp -r index.html robots.txt sitemap.xml assets pages blog USUARIO@IP_DEL_VPS:RAIZ_WEB/
```

**No subas** `server/`, `docs/` ni `.git/`.

## Paso 9. Probar

1. Comprueba la ruta, sin enviar correo. Debe responder `405`:

   ```bash
   curl -i https://rextri.com/api/contacto
   ```

2. Abre <https://rextri.com/pages/contacto.html>, envía un mensaje de prueba y
   verifica que aparezca "Gracias. Recibimos tu mensaje...".
3. Revisa que llegue a `info@rextri.com` (mira también en spam).
4. Pulsa **Responder**: el destinatario debe ser el correo que pusiste en el
   formulario.
5. En Resend, sección **Emails**, el envío debe figurar como **Delivered**.

El servicio acepta 5 envíos por visitante y 30 en total cada 10 minutos.

## Si algo falla

Registros: `journalctl -u rextri-contacto -n 50` (A) o
`sudo docker logs --tail 50 rextri-contacto` (B y C).

| Síntoma                        | Causa probable                                                   |
| ------------------------------ | ---------------------------------------------------------------- |
| `404` al enviar                | El bloque `location` está en otro `server {}`                    |
| `502` con página HTML de nginx | El servicio está caído o nginx no lo alcanza                     |
| `Resend respondió 401`         | Clave mal copiada o revocada                                     |
| `Resend respondió 403`         | Dominio sin verificar, o remitente de otro dominio               |
| `403 Origen no permitido`      | La web se abre desde un dominio que no está en `ALLOWED_ORIGINS` |
| `429`                          | Límite de envíos; espera 10 minutos                              |
| `Falta la variable de entorno` | Revisa `/etc/rextri-contacto.env`                                |

## Mantenimiento

**Actualizar el código:** vuelve a copiar los archivos (Paso 5) y luego:

- A: repite el `sudo install` y ejecuta `sudo systemctl restart rextri-contacto`.
- B y C: `sudo docker rm -f rextri-contacto` y repite el `build` y el `run`.

**Cambiar la clave:** crea una nueva en Resend, edita
`/etc/rextri-contacto.env`, reinicia (A) o recrea el contenedor (B y C), prueba y
revoca la anterior. `docker restart` no vuelve a leer el archivo.

**Volver atrás:** restaura `RAIZ_WEB.bak-FECHA`, quita el bloque `location`,
recarga nginx y detén el servicio
(`sudo systemctl disable --now rextri-contacto` o
`sudo docker rm -f rextri-contacto`).

## Pendientes antes de publicar

- [ ] Certificado de `www.rextri.com`: daba error de confianza. Revisa que el
      certificado incluya `www`.
- [ ] Revisión legal de la mención a Resend en la política de privacidad.
