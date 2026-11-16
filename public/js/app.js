/* =========================================================
   app.js - Lógica principal de la aplicación
   Secciones: Inicio, APIREST, Artículos, Configuración,
   Contraseña y Salir. Todo el acceso a datos usa Fetch.
   ========================================================= */

/* ---------- Guardia de seguridad ---------- */
const me = Session.get();
if (!me) location.replace("index.html");
const isAdmin = me && me.rol === "admin";

/* ---------- Menú según el perfil ---------- */
const MENU = [
  { id: "inicio",    label: "Inicio",        roles: ["admin", "usuario"] },
  { id: "apirest",   label: "APIREST",       roles: ["admin"] },
  { id: "articulos", label: "Artículos",     roles: ["admin", "usuario"] },
  { id: "config",    label: "Configuración", roles: ["admin"] },
  { id: "password",  label: "Contraseña",    roles: ["admin", "usuario"] },
  { id: "salir",     label: "Salir",         roles: ["admin", "usuario"] }
];

const loaders = {
  inicio: renderInicio,
  apirest: initApirest,
  articulos: loadArticles,
  config: loadUsers,
  password: () => {}
};

function buildMenu() {
  $("#menu").innerHTML = MENU.filter((m) => m.roles.includes(me.rol))
    .map((m) => `<li class="nav-item"><a href="#" class="nav-link" data-view="${m.id}">${m.label}</a></li>`)
    .join("");

  $("#menu").addEventListener("click", (e) => {
    const link = e.target.closest("[data-view]");
    if (!link) return;
    e.preventDefault();
    showView(link.dataset.view);
  });
}

function showView(id) {
  if (id === "salir") return logout();
  const item = MENU.find((m) => m.id === id);
  if (!item || !item.roles.includes(me.rol)) id = "inicio";

  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("d-none", v.id !== `view-${id}`));
  document.querySelectorAll("#menu .nav-link").forEach((a) => {
    const active = a.dataset.view === id;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });

  Promise.resolve(loaders[id]()).catch((err) => notify(err.message, "danger"));
}

/* ---------- Encabezado: datos del usuario, fecha y hora ---------- */
function renderHeader() {
  $("#hdrNombre").textContent = me.nombre;
  $("#hdrDetalle").textContent = `@${me.usuario} · ${me.rol === "admin" ? "Administrador" : "Usuario global"}`;
  $("#welcomeName").textContent = me.nombre.split(" ")[0];
  $("#welcomeText").textContent = isAdmin
    ? "Tienes acceso completo: puedes administrar artículos, usuarios y probar las APIs."
    : "Puedes consultar el catálogo de artículos y cambiar tu contraseña.";
  if (!isAdmin) document.querySelectorAll(".admin-only").forEach((el) => el.remove());
}

let clockTimer;
function tickClock() {
  const now = new Date();
  $("#clockTime").textContent = now.toLocaleTimeString("es-CO");
  $("#clockDate").textContent = now.toLocaleDateString("es-CO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

/* ---------- Salir ---------- */
function logout() {
  clearInterval(clockTimer);
  Session.clear();
  $("#farewellText").textContent = `¡Hasta pronto, ${me.nombre.split(" ")[0]}!`;
  $("#farewell").classList.remove("d-none");
  setTimeout(() => location.replace("index.html"), 2500);
}

/* =========================================================
   INICIO
   ========================================================= */
async function renderInicio() {
  const [articles, users] = await Promise.all([
    Api.articles.list(),
    isAdmin ? Api.users.list() : Promise.resolve([])
  ]);
  const unidades = articles.reduce((sum, a) => sum + Number(a.stock || 0), 0);
  const valor = articles.reduce((sum, a) => sum + Number(a.precio || 0) * Number(a.stock || 0), 0);

  const cards = [
    { n: articles.length, t: "Artículos en catálogo" },
    { n: unidades, t: "Unidades en stock" }
  ];
  if (isAdmin) {
    cards.push({ n: users.length, t: "Usuarios registrados" });
    cards.push({ n: money(valor), t: "Valor del inventario" });
  }
  $("#statsRow").innerHTML = cards.map((c) => `
    <div class="col-sm-6 col-lg-3">
      <div class="stat-card"><div class="stat-num">${esc(c.n)}</div><div class="text-muted">${esc(c.t)}</div></div>
    </div>`).join("");
}

/* =========================================================
   ARTÍCULOS (CRUD con Fetch)
   ========================================================= */
let articles = [];
let articleModal;

async function loadArticles() {
  articles = await Api.articles.list();
  renderArticles();
}

function renderArticles() {
  const q = $("#artSearch").value.trim().toLowerCase();
  const rows = articles
    .filter((a) => `${a.nombre} ${a.categoria}`.toLowerCase().includes(q))
    .map((a) => `
      <tr>
        <td class="fw-semibold">${esc(a.nombre)}</td>
        <td>${esc(a.categoria)}</td>
        <td class="text-end">${money(a.precio)}</td>
        <td class="text-end">${esc(a.stock)}</td>
        <td class="text-muted small">${esc(a.descripcion)}</td>
        ${isAdmin ? `<td class="text-nowrap text-end">
          <button class="btn btn-sm btn-outline-secondary" data-edit="${a.id}">Editar</button>
          <button class="btn btn-sm btn-outline-danger" data-del="${a.id}">Eliminar</button>
        </td>` : ""}
      </tr>`).join("");

  $("#artBody").innerHTML = rows ||
    `<tr><td colspan="6" class="text-center text-muted py-4">No hay artículos que coincidan.</td></tr>`;
}

function openArticle(id) {
  const a = articles.find((x) => String(x.id) === String(id));
  $("#articleModalTitle").textContent = a ? "Editar artículo" : "Nuevo artículo";
  $("#artId").value = a ? a.id : "";
  $("#artNombre").value = a ? a.nombre : "";
  $("#artCategoria").value = a ? a.categoria : "";
  $("#artPrecio").value = a ? a.precio : "";
  $("#artStock").value = a ? a.stock : "";
  $("#artDescripcion").value = a ? a.descripcion : "";
  articleModal.show();
}

function bindArticles() {
  articleModal = new bootstrap.Modal($("#articleModal"));
  $("#artSearch").addEventListener("input", renderArticles);

  if (!isAdmin) return;
  $("#btnNewArticle").addEventListener("click", () => openArticle());

  $("#artBody").addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-del]");
    if (edit) return openArticle(edit.dataset.edit);
    if (del && confirm("¿Eliminar este artículo?")) {
      try {
        await Api.articles.remove(del.dataset.del);
        notify("Artículo eliminado.");
        loadArticles();
      } catch (err) { notify(err.message, "danger"); }
    }
  });

  $("#formArticle").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = $("#artId").value;
    const data = {
      nombre: $("#artNombre").value.trim(),
      categoria: $("#artCategoria").value.trim(),
      precio: Number($("#artPrecio").value),
      stock: Number($("#artStock").value),
      descripcion: $("#artDescripcion").value.trim()
    };
    try {
      if (id) await Api.articles.update(id, data); else await Api.articles.create(data);
      articleModal.hide();
      notify(id ? "Artículo actualizado." : "Artículo creado.");
      loadArticles();
    } catch (err) { notify(err.message, "danger"); }
  });
}

/* =========================================================
   CONFIGURACIÓN (CRUD de usuarios con Fetch)
   ========================================================= */
let users = [];
let userModal;

async function loadUsers() {
  users = await Api.users.list();
  $("#userBody").innerHTML = users.map((u) => `
    <tr>
      <td class="fw-semibold">${esc(u.nombre)}</td>
      <td>@${esc(u.usuario)}</td>
      <td>${esc(u.email)}</td>
      <td><span class="badge ${u.rol === "admin" ? "text-bg-warning" : "text-bg-secondary"}">${u.rol === "admin" ? "Administrador" : "Usuario global"}</span></td>
      <td class="text-nowrap text-end">
        <button class="btn btn-sm btn-outline-secondary" data-edit="${u.id}">Editar</button>
        <button class="btn btn-sm btn-outline-danger" data-del="${u.id}" ${u.id === me.id ? "disabled title=\"No puedes eliminar tu propia cuenta\"" : ""}>Eliminar</button>
      </td>
    </tr>`).join("");
}

function openUser(id) {
  const u = users.find((x) => String(x.id) === String(id));
  $("#userModalTitle").textContent = u ? "Editar usuario" : "Nuevo usuario";
  $("#usrId").value = u ? u.id : "";
  $("#usrNombre").value = u ? u.nombre : "";
  $("#usrUsuario").value = u ? u.usuario : "";
  $("#usrEmail").value = u ? u.email : "";
  $("#usrRol").value = u ? u.rol : "usuario";
  $("#usrPassword").value = "";
  $("#usrPassword").required = !u;
  $("#usrPwHelp").textContent = u ? "Déjala vacía para conservar la contraseña actual." : "Mínimo 6 caracteres.";
  userModal.show();
}

function bindUsers() {
  if (!isAdmin) return;
  userModal = new bootstrap.Modal($("#userModal"));
  $("#btnNewUser").addEventListener("click", () => openUser());

  $("#userBody").addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-del]");
    if (edit) return openUser(edit.dataset.edit);
    if (del && confirm("¿Eliminar este usuario?")) {
      try {
        await Api.users.remove(del.dataset.del);
        notify("Usuario eliminado.");
        loadUsers();
      } catch (err) { notify(err.message, "danger"); }
    }
  });

  $("#formUser").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = $("#usrId").value;
    const data = {
      nombre: $("#usrNombre").value.trim(),
      usuario: $("#usrUsuario").value.trim(),
      email: $("#usrEmail").value.trim().toLowerCase(),
      rol: $("#usrRol").value
    };
    const pw = $("#usrPassword").value;
    if (pw) data.password = pw;

    try {
      // Validar que usuario y correo no estén repetidos en otra cuenta
      const [byUser, byEmail] = await Promise.all([
        Api.users.findBy("usuario", data.usuario),
        Api.users.findBy("email", data.email)
      ]);
      const taken = (list) => list.some((u) => String(u.id) !== String(id));
      if (taken(byUser)) return notify("Ese usuario ya existe.", "warning");
      if (taken(byEmail)) return notify("Ese correo ya existe.", "warning");

      if (id) {
        await Api.users.update(id, data);
        // Si el admin edita su propia cuenta, refrescamos la sesión
        if (String(id) === String(me.id)) {
          const { password: _omit, ...fresh } = await Api.users.get(id);
          Session.set(fresh);
          location.reload();
          return;
        }
      } else {
        await Api.users.create({ ...data, creado: new Date().toISOString() });
      }
      userModal.hide();
      notify(id ? "Usuario actualizado." : "Usuario creado.");
      loadUsers();
    } catch (err) { notify(err.message, "danger"); }
  });
}

/* =========================================================
   CONTRASEÑA
   ========================================================= */
function bindPassword() {
  $("#formPassword").addEventListener("submit", async (e) => {
    e.preventDefault();
    const actual = $("#pwActual").value;
    const nueva = $("#pwNueva").value;
    const confirmar = $("#pwConfirm").value;

    if (nueva.length < 6) return notify("La contraseña nueva debe tener al menos 6 caracteres.", "warning");
    if (nueva !== confirmar) return notify("Las contraseñas nuevas no coinciden.", "warning");

    try {
      const db = await Api.users.get(me.id);
      if (db.password !== actual) return notify("La contraseña actual es incorrecta.", "danger");
      await Api.users.update(me.id, { password: nueva });
      e.target.reset();
      notify("Contraseña actualizada correctamente.");
    } catch (err) { notify(err.message, "danger"); }
  });
}

/* =========================================================
   APIREST
   - API propia: JSON Server (db.json)
   - API pública: DummyJSON (https://dummyjson.com)
   ========================================================= */
const ENDPOINTS = [
  { m: "GET",    u: "/articles",     d: "Lista todos los artículos", test: true },
  { m: "GET",    u: "/articles/1",   d: "Consulta un artículo por id", test: true },
  { m: "POST",   u: "/articles",     d: "Crea un artículo (body JSON)" },
  { m: "PATCH",  u: "/articles/:id", d: "Actualiza campos de un artículo" },
  { m: "DELETE", u: "/articles/:id", d: "Elimina un artículo" },
  { m: "GET",    u: "/users",        d: "Lista todos los usuarios", test: true },
  { m: "GET",    u: "/articles?categoria=Audio", d: "Filtra artículos por categoría", test: true }
];

const TASA_COP = 4000;   // conversión aproximada USD → COP al importar productos
let publicProducts = [];
let apiReady = false;

async function initApirest() {
  if (apiReady) return;
  apiReady = true;

  $("#endpointsBody").innerHTML = ENDPOINTS.map((e, i) => `
    <tr>
      <td><span class="method ${e.m}">${e.m}</span></td>
      <td><code>${esc(e.u)}</code></td>
      <td>${esc(e.d)}</td>
      <td class="text-end">${e.test ? `<button class="btn btn-sm btn-outline-secondary" data-test="${i}">Probar</button>` : ""}</td>
    </tr>`).join("");

  $("#endpointsBody").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-test]");
    if (!btn) return;
    const ep = ENDPOINTS[btn.dataset.test];
    $("#ownResultInfo").textContent = `GET ${ep.u}`;
    $("#ownResult").textContent = "Cargando…";
    try {
      let data = await Api.req(ep.u);
      // Nunca mostramos contraseñas en pantalla
      const mask = (u) => (u && "password" in u ? { ...u, password: "••••••" } : u);
      data = Array.isArray(data) ? data.map(mask) : mask(data);
      $("#ownResult").textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      $("#ownResult").textContent = err.message;
    }
  });

  $("#formPublic").addEventListener("submit", (e) => { e.preventDefault(); searchPublic(); });

  $("#pubGrid").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-import]");
    if (!btn) return;
    const p = publicProducts[btn.dataset.import];
    try {
      await Api.articles.create({
        nombre: p.title,
        categoria: p.category,
        precio: Math.round(p.price * TASA_COP),
        stock: p.stock ?? 0,
        descripcion: p.description
      });
      notify(`«${p.title}» se importó a Artículos.`);
    } catch (err) { notify(err.message, "danger"); }
  });

  searchPublic();
}

async function searchPublic() {
  const q = $("#pubQuery").value.trim();
  const url = q
    ? `https://dummyjson.com/products/search?q=${encodeURIComponent(q)}&limit=8`
    : "https://dummyjson.com/products?limit=8";
  $("#pubUrl").textContent = url;
  $("#pubGrid").innerHTML = `<div class="col-12 text-muted">Cargando…</div>`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error ${res.status}`);
    publicProducts = (await res.json()).products || [];
    $("#pubGrid").innerHTML = publicProducts.length ? publicProducts.map((p, i) => `
      <div class="col-sm-6 col-lg-3">
        <div class="card h-100">
          <img src="${esc(p.thumbnail)}" class="card-img-top pub-thumb" alt="${esc(p.title)}" loading="lazy">
          <div class="card-body d-flex flex-column">
            <h3 class="h6">${esc(p.title)}</h3>
            <div class="small text-muted mb-2">${esc(p.category)}</div>
            <div class="fw-bold mb-3">USD ${esc(p.price)}</div>
            ${isAdmin ? `<button class="btn btn-sm btn-outline-secondary mt-auto" data-import="${i}">Importar a Artículos</button>` : ""}
          </div>
        </div>
      </div>`).join("") : `<div class="col-12 text-muted">Sin resultados para «${esc(q)}».</div>`;
  } catch (err) {
    $("#pubGrid").innerHTML = `<div class="col-12 text-danger">No se pudo consultar la API pública. Revisa tu conexión a internet.</div>`;
  }
}

/* =========================================================
   Arranque
   ========================================================= */
if (me) {
  renderHeader();
  buildMenu();
  bindArticles();
  bindUsers();
  bindPassword();
  tickClock();
  clockTimer = setInterval(tickClock, 1000);
  showView("inicio");
}
