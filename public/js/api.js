/* =========================================================
   api.js - Utilidades compartidas
   - Api: capa de acceso a la API REST propia (JSON Server) usando Fetch
   - Session: manejo de la sesión en localStorage
   - Helpers: $, esc, money, notify
   ========================================================= */

const $ = (selector, parent = document) => parent.querySelector(selector);

/** Escapa HTML para evitar inyección de código al pintar datos. */
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

const moneyFmt = new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", maximumFractionDigits: 0
});
const money = (n) => moneyFmt.format(Number(n) || 0);

/** Muestra un aviso temporal en la esquina superior derecha. */
function notify(message, type = "success") {
  let box = $("#toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = `alert alert-${type} shadow-sm py-2 mb-2`;
  el.setAttribute("role", "status");
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

/* ---------------- Sesión (localStorage) ---------------- */
const Session = {
  KEY: "techmarket_session",
  get() {
    try { return JSON.parse(localStorage.getItem(this.KEY)); }
    catch { return null; }
  },
  set(user) { localStorage.setItem(this.KEY, JSON.stringify(user)); },
  clear() { localStorage.removeItem(this.KEY); }
};

/* ---------------- API REST propia (JSON Server) ---------------- */
const Api = {
  async req(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    if (!res.ok) throw new Error(`Error ${res.status} al consultar ${url}`);
    return res.json();
  },

  users: {
    list: () => Api.req("/users"),
    get: (id) => Api.req(`/users/${id}`),
    create: (data) => Api.req("/users", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => Api.req(`/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id) => Api.req(`/users/${id}`, { method: "DELETE" }),
    login: (usuario, password) =>
      Api.req(`/users?usuario=${encodeURIComponent(usuario)}&password=${encodeURIComponent(password)}`),
    findBy: (campo, valor) => Api.req(`/users?${campo}=${encodeURIComponent(valor)}`)
  },

  articles: {
    list: () => Api.req("/articles"),
    get: (id) => Api.req(`/articles/${id}`),
    create: (data) => Api.req("/articles", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => Api.req(`/articles/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id) => Api.req(`/articles/${id}`, { method: "DELETE" })
  }
};
