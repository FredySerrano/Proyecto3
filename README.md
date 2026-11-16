# TechMarket UTS

Proyecto del **Corte 3** de Programación Web · Tecnología en Desarrollo de Sistemas Informáticos · Unidades Tecnológicas de Santander (UTS).
Profesor: Carlos Adolfo Beltrán Castro.

## Integrante/s

- Integrante 1: Fredy Augusto Serrano Acevedo

## Temática

Catálogo web de artículos de tecnología (computadores, periféricos, almacenamiento y audio) con control de acceso por perfiles, administración de usuarios y consumo de APIs REST.

## Objetivo general

Construir una aplicación web con registro, login y perfiles de usuario que gestione un catálogo de artículos y sus usuarios sobre una base de datos no relacional, consumiendo APIs REST con Fetch.

## Objetivos específicos

- Implementar registro de usuarios e inicio de sesión con dos perfiles: administrador y usuario global.
- Construir una base de datos no relacional y una API REST propia con JSON Server.
- Desarrollar el CRUD de artículos y el CRUD de usuarios usando Fetch.
- Consumir una API REST pública (DummyJSON) e integrarla con la API propia.
- Permitir el cambio de contraseña y cerrar sesión con un mensaje de despedida.

## Justificación

Los pequeños comercios de tecnología suelen llevar su inventario en hojas de cálculo sin control de acceso. Esta aplicación muestra cómo centralizar el catálogo en una API REST, separar lo que puede hacer un administrador de lo que ve un usuario, y reutilizar datos de servicios públicos. Además integra los contenidos del corte: HTML, Bootstrap, JavaScript, Fetch, JSON y bases de datos no relacionales.

## Requerimientos funcionales

| Código | Requerimiento |
|--------|---------------|
| RF-01 | El sistema permite registrar usuarios nuevos (quedan con perfil usuario global). |
| RF-02 | El sistema exige usuario y contraseña para ingresar. |
| RF-03 | Existen dos perfiles: administrador y usuario global. |
| RF-04 | El administrador ve el menú Inicio, APIREST, Artículos, Configuración, Contraseña y Salir. |
| RF-05 | El usuario global ve Inicio, Artículos (solo lectura), Contraseña y Salir. |
| RF-06 | Inicio muestra logo, datos del usuario, fecha y hora actual, y estadísticas. |
| RF-07 | APIREST permite probar la API propia y consumir la API pública DummyJSON. |
| RF-08 | Artículos permite listar, buscar, crear, editar y eliminar (crear, editar y eliminar solo el administrador). |
| RF-09 | Configuración gestiona el CRUD de usuarios con Fetch. |
| RF-10 | Contraseña permite cambiar la clave verificando la actual. |
| RF-11 | Salir cierra la sesión y muestra un mensaje de despedida. |

## Requerimientos no funcionales

| Código | Requerimiento |
|--------|---------------|
| RNF-01 | Interfaz responsive con Bootstrap 5. |
| RNF-02 | Los datos se guardan en una base no relacional (JSON Server, `db.json`). |
| RNF-03 | Código separado en HTML, CSS y JavaScript, comentado y documentado. |
| RNF-04 | Los datos mostrados se escapan para evitar inyección de HTML. |
| RNF-05 | Las páginas protegidas redirigen al login si no hay sesión. |
| RNF-06 | Funciona en los navegadores modernos (Chrome, Edge, Firefox). |

## Tecnologías

HTML5 · Bootstrap 5.3 · JavaScript (Fetch API) · Node.js + JSON Server 0.17.4 · DummyJSON (API pública).

## Instalación y ejecución

Requiere [Node.js](https://nodejs.org) 18 o superior.

```bash
npm install
npm start
```

Abre http://localhost:3000. El mismo servidor entrega el frontend y la API.

## Usuarios de prueba

| Perfil | Usuario | Contraseña |
|--------|---------|------------|
| Administrador | `admin` | `admin123` |
| Usuario global | `usuario` | `user123` |

## Estructura

```
techmarket-uts/
├── db.json              # Base de datos no relacional (users, articles)
├── package.json
├── docs/API.md          # Documentación de las APIs
└── public/
    ├── index.html       # Login y registro
    ├── app.html         # Aplicación (menú, secciones, modales)
    ├── css/styles.css
    └── js/
        ├── api.js       # Fetch, sesión y utilidades
        ├── login.js     # Login y registro
        └── app.js       # Lógica de la aplicación
```

## Limitaciones conocidas

Es un proyecto académico: las contraseñas se guardan en texto plano en `db.json` y la sesión vive en `localStorage`. En un sistema real se usarían contraseñas con hash y autenticación en el servidor (por ejemplo con JWT).

## Fuentes

- JSON Server: https://github.com/typicode/json-server
- Bootstrap: https://getbootstrap.com
- DummyJSON: https://dummyjson.com/docs
- MDN Fetch API: https://developer.mozilla.org/es/docs/Web/API/Fetch_API
