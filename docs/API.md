# Documentación de la API REST

El proyecto usa dos APIs REST, ambas consumidas con `fetch` desde `public/js/api.js` y `public/js/app.js`.

## 1. API propia (privada, construida por el grupo)

Se construye con **JSON Server 0.17.4** a partir del archivo `db.json`. Al ejecutar `npm start` se levanta en `http://localhost:3000` y sirve también el frontend.

### Recursos

| Recurso     | Descripción                                   |
|-------------|-----------------------------------------------|
| `/users`    | Usuarios de la aplicación (administrador y usuario global) |
| `/articles` | Catálogo de artículos                         |

### Endpoints

| Método   | Ruta                | Descripción                         |
|----------|---------------------|-------------------------------------|
| `GET`    | `/articles`         | Lista todos los artículos           |
| `GET`    | `/articles/:id`     | Devuelve un artículo                |
| `GET`    | `/articles?categoria=Audio` | Filtra por categoría        |
| `POST`   | `/articles`         | Crea un artículo                    |
| `PATCH`  | `/articles/:id`     | Actualiza campos de un artículo     |
| `DELETE` | `/articles/:id`     | Elimina un artículo                 |
| `GET`    | `/users`            | Lista los usuarios                  |
| `GET`    | `/users?usuario=admin&password=admin123` | Usado por el login |
| `POST`   | `/users`            | Crea un usuario (registro)          |
| `PATCH`  | `/users/:id`        | Actualiza un usuario / cambia la clave |
| `DELETE` | `/users/:id`        | Elimina un usuario                  |

### Modelos

**Artículo**
```json
{
  "id": 1,
  "nombre": "Mouse inalámbrico Logitech M170",
  "categoria": "Periféricos",
  "precio": 45000,
  "stock": 40,
  "descripcion": "Mouse inalámbrico de 2.4 GHz con receptor USB."
}
```

**Usuario**
```json
{
  "id": 2,
  "nombre": "Usuario Global",
  "usuario": "usuario",
  "email": "usuario@techmarket.com",
  "password": "user123",
  "rol": "usuario",
  "creado": "2026-11-01T08:05:00.000Z"
}
```
`rol` puede ser `admin` o `usuario`.

### Ejemplo con Fetch

```js
// Crear un artículo
const res = await fetch("/articles", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombre: "Webcam HD", categoria: "Periféricos", precio: 99000, stock: 10, descripcion: "1080p" })
});
const nuevo = await res.json();
```

## 2. API pública: DummyJSON

Se consume desde la opción **APIREST → API pública**.

| Método | URL                                             | Uso                         |
|--------|-------------------------------------------------|-----------------------------|
| `GET`  | `https://dummyjson.com/products?limit=8`        | Lista inicial de productos  |
| `GET`  | `https://dummyjson.com/products/search?q=laptop&limit=8` | Búsqueda por texto |

La respuesta contiene un arreglo `products` con `title`, `category`, `price` (USD), `stock`, `description` y `thumbnail`. El administrador puede **importar** un producto a la API propia: el precio se convierte de USD a COP con una tasa fija de 4000 (constante `TASA_COP` en `app.js`).

Más información: https://dummyjson.com/docs/products
