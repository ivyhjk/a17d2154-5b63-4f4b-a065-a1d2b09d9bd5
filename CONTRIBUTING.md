# Cómo contribuir

## Estructura

El repositorio es un monorepo de pnpm. Cada paquete vive en `packages/` y tiene
su código en `src/`.

Dentro de `src/`, los archivos se agrupan en carpetas según su tipo. Un archivo
nuevo va en la carpeta de su tipo, y si todavía no existe, se crea.

Lo que usa un solo componente vive junto a él: el componente va en
`<Componente>/index.tsx`, y sus hooks, selectores o utilidades van en
subcarpetas de esa misma carpeta, también según su tipo. Lo que usan varios
componentes va en las carpetas generales del paquete.

## Convenciones

### Nombres

| Qué                                 | Cómo se escribe | Ejemplo         |
| ----------------------------------- | --------------- | --------------- |
| Componentes de React y sus archivos | PascalCase      | `UserCard.tsx`  |
| Todo lo demás                       | camelCase       | `formatDate.ts` |

### Código

- Cada archivo contiene una sola función, clase o componente.
- Lo que se usa en más de un lugar se define una sola vez.
- Los componentes se declaran como `const Name: FC<Props> = (...) => { ... }` y
  se exportan con `export default`.
- Los tipos se pasan por genéricos cuando la función los acepta.
- Las estructuras de datos se validan con schemas de zod del paquete `core`.
  Cada tipo se obtiene de su schema con `z.infer`, y cada schema se importa
  desde su propio archivo.
- Las variables de entorno nuevas llevan el prefijo `VITE_` si las usa la web y
  `BACKEND_` si las usa la API. Vite solo entrega a la web las que empiezan con
  `VITE_`.

## Dependencias

Las versiones se definen una sola vez, en los catálogos de
`pnpm-workspace.yaml`, agrupadas según su uso. En cada `package.json` la versión
se escribe como `catalog:<nombre>`. Usa siempre la última versión disponible.

## Tests

Todo archivo con lógica lleva sus tests. Cada paquete tiene los suyos en su
carpeta `__tests__`, en una ruta que copia la del archivo dentro de `src`:

```
packages/<paquete>/__tests__/[unit|integration|e2e]/[carpetas]/[archivo].spec.ts
```

Los tests unitarios y de integración no usan servicios externos: la base de
datos y las llamadas de red se simulan.

```bash
pnpm test
```

```bash
pnpm test:unit
```

```bash
pnpm test:integration
```

Los tests e2e sí necesitan la base de datos levantada y migrada. Playwright
levanta la API y la web por su cuenta. La primera vez hay que instalar el
navegador:

```bash
pnpm --filter @app/web exec playwright install chromium
```

```bash
pnpm test:e2e
```

## Commits

Los mensajes de commit siguen la especificación
[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>[optional scope]: <description>
```

## Antes de subir cambios

`pnpm lint`, `pnpm fmt`, `pnpm tsc` y `pnpm test` tienen que pasar sin errores.
Un hook de Git, instalado con Husky al correr `pnpm install`, las ejecuta antes
de cada `git push` y cancela el push si alguna falla. Los problemas de lint y de
formato que se pueden corregir solos se arreglan con `pnpm lint:fix` y
`pnpm fmt:fix`.

Si cambias un endpoint, actualiza su documentación en
[docs/api.md](docs/api.md).
