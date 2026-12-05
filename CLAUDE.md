# CLAUDE.md

Sitio institucional y catálogo de **CLL Heladeras** (cllheladeras.cloud). En curso: configurador 3D de productos con pedido de presupuesto (plan en `docs/configurador-3d.md`; especificación de la batea en `docs/especificacion-batea.md`).

## Stack

- **client/**: SPA con Vite 6 + React 19.3 (fijado en `~19.3.0`: @react-three/fiber 9 exige `react <19.4`) + React Router 7 (`BrowserRouter`) + react-bootstrap 2.10 / Bootstrap 5.3. axios para llamar a la API (`import.meta.env.VITE_API_URL`). Font Awesome por kit en `index.html`. En producción la sirve Nginx (`client/nginx/default.conf`) con fallback SPA.
- **server/**: Node 20 + Express 4 (CommonJS) + mysql2/promise (pool). CORS con lista blanca en `CORS_ORIGIN` (separada por comas). Sin auth, sin tests.
- **db**: MySQL 8. Una tabla, `imagenesfabricacion` (siempre en minúsculas). Los detalles técnicos salen de un JSON estático (`server/db/json/cll.fabricacion.json`), no de la DB.
- **Deploy**: `docker-compose.yml` con tres servicios (`db`, `api`, `web`) en un VPS con Dokploy/Traefik. Las variables viven en el `.env` de la raíz (no versionado) y en Dokploy.

## Estructura

```
client/
  index.html              # meta, favicon, Font Awesome (Bootstrap entra por npm en App.jsx)
  jsconfig.json           # checkJs solo para src/configurador/ (ver Convenciones)
  nginx/default.conf      # caché de /assets/ y public/, fallback SPA
  public/                 # fotos del catálogo (sin hash), sitemap.xml
  src/
    main.jsx, App.jsx, index.css   # index.css importa css/fonts.css y css/theme.css
    constants.js          # links de navegación, teléfonos, mail, dirección, linkWhatsApp, linkGmail
    router/               # AppRouter.jsx (rutas), Layout.jsx (Navbar + Outlet + Footer)
    pages/                # Home, Fabricacion, Reparacion, Servicios (Obras deshabilitada)
    components/           # Navbar, Footer, SecForm, DetallesModal, Productos, Loader, ...
    css/                  # theme.css (tokens y utilidades) + un CSS por componente
      pages/              # CSS por página
    configurador/         # todo el código del configurador 3D (+ configurador.css)
      modelo/             # JS puro + tests (node:test). Compartidos con el server: catalogo.json, esquema.js (zod),
                          #   reglas.js, textos.js (resumen legible). Solo del client: edicion.js, url.js
      store.js            # estado (zustand); useUrlConfig.js lo sincroniza con la URL
      PanelOpciones.jsx   # panel generado del catálogo (Offcanvas responsive: fijo desde md, hoja inferior en mobile)
server/
  server.js               # arranca la app (PORT, default 3001)
  src/app.js              # CORS + express.json() + rutas
  src/routes/index.js     # definición de endpoints
  src/controller/         # manejo de req/res
  src/models/             # consultas a DB / lectura del JSON
  src/presupuestos/       # validación, mails (armado + transportes prueba/smtp/resend) y límites de POST /presupuestos
  src/configurador/modelo/  # COPIA GENERADA del modelo del client (npm run sync-modelo). No editar.
  scripts/sync-modelo.js  # copia client/src/configurador/modelo/ -> src/configurador/modelo/
  scripts/migrar.js       # aplica db/migrations/*.sql pendientes (tabla migraciones)
  test/                   # node:test (npm test): chequea que la copia del modelo esté sincronizada
  db/db.js                # pool mysql2
  db/seed.sh              # seed de imagenesfabricacion (DROP + CREATE + INSERT)
  db/tables/*.sql         # SQL del seed, uno por categoría
  db/migrations/*.sql     # tablas nuevas (presupuestos, ...): npm run migrar, NUNCA en seed.sh
  db/json/                # detalles técnicos por producto
docs/                     # planes y especificaciones (configurador, batea)
```

Endpoints actuales: `GET /`, `GET /fabricacion`, `GET /fabricacion/imagenes/:producto`, `GET /configurador/catalogo`, `POST /presupuestos` (pedido de presupuesto: antispam, revalida con el esquema, guarda y manda mails según `MAIL_PROVEEDOR`; ver `.env.example`), `POST /eventos` (analítica sin datos personales; `npm run analitica` en el server para verla). Checklists de pruebas, deploy y seguridad: `docs/publicacion.md`. Los nuevos siguen el patrón **routes → controller → model**.

## Convenciones

- **JSX sin TypeScript**, en el client (nada de `.ts`/`.tsx`). Server en CommonJS (`require`/`module.exports`).
- **En `src/configurador/`, tipos con JSDoc + `checkJs`** (`client/jsconfig.json`, modo `strict`): toda función exportada y todo componente documenta sus parámetros/props con `@param` (unidades incluidas: mm o metros). Los tipos de datos del catálogo y la configuración se derivan del esquema zod con `@typedef {import('zod').infer<typeof esquema>}`, no se escriben a mano. `react/prop-types` está apagada ahí porque la reemplaza JSDoc.
- **Nombres y comentarios en español** (componentes, variables, funciones, clases CSS).
- **CSS por componente**, importado desde el propio componente (`import '../css/xxx.css'`), construido sobre los tokens y utilidades de `css/theme.css` (`.container-narrow`, `.section-pad`, `.eyebrow`, `.section-title`, `.ice-card`, `.btn-ice`, `.ice-chip`, `.page-hero`, `.callout`, ...). No inventar colores sueltos: usar las variables de `theme.css`.
- **react-bootstrap** para componentes de UI (`Form`, `Offcanvas`, `Navbar`, `Modal`, ...), no Bootstrap JS a mano.
- Los `useEffect` nunca devuelven el resultado de una llamada (p. ej. `window.scrollTo`): el cuerpo va entre llaves.

## Comandos

Client (desde `client/`):

```bash
npm install
npm run dev            # dev server de Vite (http://localhost:5173); --host para probar en el celu
npm run build          # build de producción en dist/
npm run lint           # ESLint
npm run tipos          # chequeo de tipos JSDoc de src/configurador/ (tsc -p jsconfig.json)
npm test               # tests del modelo del configurador (node:test)
npm run preview        # sirve dist/ localmente
```

Server (desde `server/`, usa `server/.env` con `PORT`, `DB_*`, `CORS_ORIGIN`):

```bash
npm install
npm run dev            # nodemon server.js
npm start              # node server.js
npm run sync-modelo    # copia el modelo del configurador desde el client
npm run migrar         # aplica las migraciones SQL pendientes (db/migrations/)
npm run analitica      # resumen de la analítica (últimos 30 días; `-- 90` para otro período)
npm test               # node:test: falla si la copia del modelo no está sincronizada
```

Base de datos local: contenedor Docker `cll-mysql` en `localhost:3306`. Seed de imágenes (borra y recarga la tabla):

```bash
bash server/db/seed.sh                          # local
DB_CONTAINER=<contenedor> bash server/db/seed.sh  # VPS
```

Todo junto con Docker: `docker compose up --build` desde la raíz.

## Reglas

- **Todo el código del configurador va en `client/src/configurador/`.** Fuera de esa carpeta solo se tocan los puntos de integración (ruta en `AppRouter.jsx`, página `pages/Planificacion.jsx`, links de navegación, CTAs, sitemap).
- **El modelo del configurador (`client/src/configurador/modelo/`) es compartido con el server**: catálogo, esquema zod y reglas. Se edita SOLO en el client; después correr `npm run sync-modelo` en `server/` y commitear las dos copias (el `npm test` del server falla si difieren). Es JS puro: nunca importa React, three ni nada del navegador, y las funciones reciben el catálogo por parámetro en lugar de importarlo.
- **Links compartibles del configurador** (`modelo/url.js`): `?producto=bateas&v=<version>&l=…&m=…`, con cada valor codificado por su **posición** en el catálogo. Si se agregan opciones en el medio, se reordenan o se sacan valores, **subir `version` en `catalogo.json` y sumar en `MIGRACIONES` (url.js) cómo pasar un link de la versión anterior a la nueva, con su test**, para que los links ya compartidos sigan abriendo. `configDesdeLink` lee, migra, normaliza y valida; si algo falla, abre la configuración por defecto. Agregar valores al final de una opción no rompe nada.
- **Opciones que se ocultan** (`ocultarSiNoAplica` en el catálogo, p. ej. la estructura): cuando no aplican no se muestran en el panel y su valor se ignora al validar. El resto de las opciones deshabilitadas se muestran igual, con el motivo en un tooltip.
- **El panel se genera del catálogo**: cada opción necesita `nombre` y cada valor de texto su `etiqueta` (hay un test que lo exige). No hardcodear opciones en los componentes.
- **three.js y sus librerías** (three, @react-three/fiber, @react-three/drei, postprocessing, zustand si solo lo usa el configurador) **solo se cargan en la ruta `/planificacion`**, con `React.lazy` + `Suspense` (fallback: `components/Loader.jsx`). Nunca importarlas desde otras páginas, componentes compartidos ni `main.jsx`/`App.jsx`. Verificar en el build que queden en un chunk aparte.
- **Nunca modificar `seed.sh` para tablas nuevas**: hace `DROP TABLE` y borraría datos. Las tablas nuevas (p. ej. `presupuestos`) van en migraciones SQL aparte (`server/db/migrations/`).
- **No poner precios en el código** (ni en el catálogo JSON, ni en componentes, ni en mails). El configurador genera una consulta con especificación, no una cotización.
- **Después de cada cambio, correr `npm run build` en `client/`** para verificar que compila, y revisar el tamaño de los chunks. Si el cambio toca `src/configurador/`, correr también `npm run tipos` y dejarlo sin errores.
