# Contribuir

Gracias por ayudar a mantener la web de Juan González. El proyecto es una landing Angular
de una sola página; los cambios deben ser pequeños, accesibles y coherentes con su identidad
visual (papel cálido, tinta y acento naranja).

## Preparación

- Node.js `>=22.12.0` y npm.
- Ejecuta `npm install` y después `npm start`.

## Dónde hacer cambios

- Contenido compartido: `src/app/core/site.ts`.
- Secciones de la página: `src/app/sections/`.
- Navbar y footer: `src/app/layout/`.
- Componentes/directivas reutilizables: `src/app/shared/`.
- Tokens visuales: `src/styles/tokens.css`; estilos base: `src/styles.css`.

Consulta `DESIGN.md` antes de cambiar UI. Reutiliza componentes existentes y evita añadir
dependencias si la plataforma o el código actual resuelven el caso.

## Antes de abrir una contribución

1. Mantén Angular standalone, `OnPush` y los patrones de signals ya usados.
2. No cambies rutas, comportamiento del formulario o enlaces públicos como parte de una
   limpieza estructural, salvo que el cambio lo requiera explícitamente.
3. Añade o actualiza tests si cambia comportamiento.
4. Ejecuta las comprobaciones:

   ```bash
   npm run typecheck
   npm run typecheck:spec
   npm run lint
   npm test
   npm run build
   npm run format:check
   ```

5. Actualiza `CHANGELOG.md` para cambios visibles o relevantes para quien mantiene el sitio.

## Convenciones

- Componentes en `kebab-case`, selector `app-*`; tipos exportados junto al componente.
- Usa `appButton`, `app-section`, `app-section-heading`, `app-poster-card` y `appReveal`
  cuando aplique.
- Usa tokens Tailwind; no añadas colores, radios, sombras ni tamaños arbitrarios en plantillas.
- Todo control interactivo debe ser operable por teclado y tener nombre accesible.
