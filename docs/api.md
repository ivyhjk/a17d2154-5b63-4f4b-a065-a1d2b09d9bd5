# API de posts

API REST en JSON para listar, crear y eliminar posts.

- **URL base:** `http://localhost:<BACKEND_PORT>/api`.
- **CORS:** solo acepta llamadas del navegador que vengan del origen configurado
  en `BACKEND_CORS_ORIGIN`.
- **Formato:** las peticiones con body deben enviar
  `Content-Type: application/json`, y las respuestas de los endpoints son JSON.

Las variables de entorno se describen en el
[README](../README.md#variables-de-entorno).

## Modelos

Los modelos están definidos como schemas de zod en
[`packages/core/src/schemas`](../packages/core/src/schemas), que son la fuente
de verdad. La API y la web validan con esos mismos schemas.

### Post

| Campo         | Tipo                   |
| ------------- | ---------------------- |
| `id`          | número entero positivo |
| `name`        | texto                  |
| `description` | texto                  |

```json
{ "id": 1, "name": "POST 1", "description": "Hola como estan" }
```

### Error

Todas las respuestas de error tienen la misma forma:

```json
{ "error": "mensaje" }
```

## Endpoints

| Método   | Ruta             | Qué hace                    |
| -------- | ---------------- | --------------------------- |
| `GET`    | `/api/posts`     | Lista todos los posts       |
| `POST`   | `/api/posts`     | Crea un post                |
| `DELETE` | `/api/posts/:id` | Elimina un post por su `id` |

### `GET /api/posts`

Devuelve todos los posts, ordenados por `id` de menor a mayor.

```bash
curl http://localhost:3000/api/posts
```

| Estado | Body                   |
| ------ | ---------------------- |
| `200`  | Lista de [Post](#post) |
| `500`  | [Error](#error)        |

```json
[
  { "id": 1, "name": "POST 1", "description": "Hola como estan" },
  { "id": 2, "name": "POST 2", "description": "Hola como estansss" }
]
```

### `POST /api/posts`

Crea un post. `name` y `description` son obligatorios. Se les quitan los
espacios de los extremos y no pueden quedar vacíos. Cualquier otro campo del
body se ignora.

```bash
curl -X POST http://localhost:3000/api/posts -H 'Content-Type: application/json' -d '{"name":"POST 1","description":"Hola"}'
```

| Estado | Body                    | Cuándo                                                     |
| ------ | ----------------------- | ---------------------------------------------------------- |
| `201`  | El [Post](#post) creado | El post se guardó                                          |
| `400`  | [Error](#error)         | El body no es un JSON válido                               |
| `422`  | [Error](#error)         | `name` o `description` faltan, no son texto o están vacíos |
| `500`  | [Error](#error)         | Falló la base de datos                                     |

### `DELETE /api/posts/:id`

Elimina el post con ese `id`, que debe ser un entero positivo.

```bash
curl -X DELETE http://localhost:3000/api/posts/1
```

| Estado | Body                       | Cuándo                           |
| ------ | -------------------------- | -------------------------------- |
| `200`  | El [Post](#post) eliminado | El post se eliminó               |
| `400`  | [Error](#error)            | El `id` no es un entero positivo |
| `404`  | [Error](#error)            | No existe un post con ese `id`   |
| `500`  | [Error](#error)            | Falló la base de datos           |

## Métodos no soportados

Un método que no está en la tabla de endpoints, por ejemplo `PUT /api/posts`,
responde `405` con un [Error](#error) y el header `Allow`, que indica los
métodos válidos para esa ruta:

| Ruta             | `Allow`           |
| ---------------- | ----------------- |
| `/api/posts`     | `GET, HEAD, POST` |
| `/api/posts/:id` | `DELETE`          |

`HEAD /api/posts` responde lo mismo que `GET`, pero sin body.

Una ruta que no existe responde `404` con la página HTML que Express trae por
defecto, no con JSON.
