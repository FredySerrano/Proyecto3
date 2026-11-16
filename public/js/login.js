/* =========================================================
   login.js - Registro de usuarios e inicio de sesión
   Los usuarios se guardan en db.json mediante JSON Server.
   ========================================================= */

if (Session.get()) location.replace("app.html");

function showAlert(message, type = "danger") {
  $("#alerta").innerHTML = `<div class="alert alert-${type} mb-0 mt-3" role="alert">${esc(message)}</div>`;
}

/* ---------- Login ---------- */
$("#formLogin").addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuario = $("#loginUsuario").value.trim();
  const password = $("#loginPassword").value;

  try {
    const found = await Api.users.login(usuario, password);
    if (!found.length) return showAlert("Usuario o contraseña incorrectos.");

    const { password: _omit, ...safeUser } = found[0]; // no guardamos la clave en la sesión
    Session.set(safeUser);
    location.replace("app.html");
  } catch (err) {
    showAlert("No se pudo conectar con el servidor. ¿Ejecutaste npm start?");
  }
});

/* ---------- Registro ---------- */
$("#formRegistro").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = $("#regNombre").value.trim();
  const usuario = $("#regUsuario").value.trim();
  const email = $("#regEmail").value.trim().toLowerCase();
  const password = $("#regPassword").value;
  const confirm = $("#regConfirm").value;

  if (password.length < 6) return showAlert("La contraseña debe tener al menos 6 caracteres.");
  if (password !== confirm) return showAlert("Las contraseñas no coinciden.");

  try {
    const [byUser, byEmail] = await Promise.all([
      Api.users.findBy("usuario", usuario),
      Api.users.findBy("email", email)
    ]);
    if (byUser.length) return showAlert("Ese nombre de usuario ya está en uso.");
    if (byEmail.length) return showAlert("Ese correo ya está registrado.");

    await Api.users.create({
      nombre, usuario, email, password,
      rol: "usuario", // todo registro público queda como usuario global
      creado: new Date().toISOString()
    });

    e.target.reset();
    bootstrap.Tab.getOrCreateInstance($("#tab-login")).show();
    showAlert("Cuenta creada. Ya puedes iniciar sesión.", "success");
  } catch (err) {
    showAlert("No se pudo registrar el usuario. Revisa que el servidor esté activo.");
  }
});
