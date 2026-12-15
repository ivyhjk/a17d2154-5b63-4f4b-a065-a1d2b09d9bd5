# Posts

Aplicación para crear, listar, filtrar y eliminar posts.

- **Web:** React, Redux Toolkit, Tailwind CSS y daisyUI, con Vite.
- **API:** Express y Prisma, sobre PostgreSQL.

Para desarrollar, revisa [CONTRIBUTING.md](CONTRIBUTING.md).

## Requisitos

- Node.js 24 o superior.
- pnpm 12. La versión exacta está fijada en `package.json`, y pnpm la descarga
  si hace falta.
- Docker con Docker Compose, para la base de datos.

## Cómo levantarlo

```bash
pnpm install
```

Después crea el archivo `.env`, como se explica en
[Variables de entorno](#variables-de-entorno), y levanta todo:

```bash
pnpm dev
```

`pnpm dev` levanta la base de datos, aplica las migraciones pendientes y después
levanta la API y la web.

- Web: http://localhost:5173
- API: http://localhost:3000/api ([documentación](docs/api.md))

Para detener la base de datos:

```bash
pnpm db:down
```

## Variables de entorno

Todas están en el archivo `.env` de la raíz, que no se sube al repositorio. Para
crearlo con los valores de desarrollo, corre este comando en la raíz:

```bash
cat > .env <<'EOF'
BACKEND_DATABASE_URL=postgresql://posts:posts@localhost:5432/posts
BACKEND_PORT=3000
BACKEND_CORS_ORIGIN=http://localhost:5173
VITE_API_URL=http://localhost:3000/api
EOF
```

El usuario, la contraseña y el nombre de la base de datos de
`BACKEND_DATABASE_URL` tienen que coincidir con los de `docker-compose.yml`.

| Variable               | Usada por | Para qué sirve                                 |
| ---------------------- | --------- | ---------------------------------------------- |
| `BACKEND_DATABASE_URL` | API       | Conexión a PostgreSQL                          |
| `BACKEND_PORT`         | API       | Puerto en el que escucha la API                |
| `BACKEND_CORS_ORIGIN`  | API       | Origen al que la API le permite hacer llamadas |
| `VITE_API_URL`         | Web       | URL base de la API                             |
