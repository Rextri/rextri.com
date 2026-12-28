/* Formulario de contacto: envía los datos a server/contacto.js */
(function () {
  var form = document.getElementById("contacto-form"),
    status = document.getElementById("contacto-estado");
  if (!form || !status) return;
  var button = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (button.disabled) return;
    var data = Object.fromEntries(new FormData(form));
    data.privacidad = form.elements.privacidad.checked;
    button.disabled = true;
    status.textContent = "Enviando…";
    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (body) {
            if (!res.ok || !body.ok) throw new Error(body.error || "");
          });
      })
      .then(function () {
        form.reset();
        status.textContent =
          "Gracias. Recibimos tu mensaje y te responderemos por correo.";
      })
      .catch(function (err) {
        // TypeError = fallo de red: su texto técnico no ayuda al visitante.
        var reason = err instanceof TypeError ? "" : err.message;
        status.textContent =
          (reason || "No pudimos enviar tu mensaje.") +
          " Si el problema sigue, escríbenos a info@rextri.com.";
      })
      .finally(function () {
        button.disabled = false;
      });
  });
})();
