# Historial — Álbumes de sagas (frontend)

Documento de historial del listado de tareas **«Álbumes de sagas»** para el **frontend**
(`retro-app`). El plan completo está en `retro-api/docs/PLAN.md`; las tareas de backend se
documentan en `retro-api/docs/history/2026-12-31-albumes-de-sagas.md`. Solo se anotan aquí las
tareas verificadas y confirmadas por el humano.

- **Rama de trabajo:** `feat/albumes` (rama propuesta en el plan aprobado). La captura del humano
  del 31/12/2026 muestra la terminal en `main`; el agente no ejecuta Git y queda pendiente que el
  humano cree/cambie a la rama y mueva los cambios antes de commitear.
- **Repos afectados:** `retro-app` (tareas 4, 5, 6, 8 y cierre 9).
- **Creado:** 31/12/2026.

---

## 4. Frontend — base, navegación y lista de álbumes

- **¿Qué realiza?:** añade la sección **Álbumes** al frontend:
  - Enlace **Álbumes** en la barra de navegación, con color dorado propio.
  - Ruta lazy `/albums` y servicio `AlbumService.getList()`.
  - Pantalla de lista con tarjetas de álbum: mosaico 2×2 de portadas (color si el cromo está en
    colección y blanco y negro si no), nombre, contador `7 / 14 cromos`, barra y porcentaje de
    progreso.
  - Estados de **carga** (skeleton), **vacío**, **error con reintento** y **datos**.
  - Componente con `ChangeDetectionStrategy.OnPush`, signals y `takeUntilDestroyed`.
  - **No incluye** todavía el detalle al pulsar una tarjeta (tarea 5) ni el botón «+ Nuevo álbum»
    (tarea 6); las tarjetas son solo tarjetas para no dejar enlaces muertos.

- **¿Por qué?:** es la primera pantalla que consume la API de álbumes creada en las tareas 1-3 y
  permite ver datos reales (el álbum de GTA importado) antes de construir el detalle. También deja
  la base de modelos, servicio, rutas y navegación que usarán las tareas 5 y 6.

- **Dónde verlo:**
  - `retro-app/src/app/models/album.interface.ts` (líneas 1-18: `AlbumPreviewGame` y `Album`).
  - `retro-app/src/app/models/index.ts` (exportación de los dos tipos).
  - `retro-app/src/app/features/albums/album.service.ts` (líneas 6-14: servicio y `getList()`).
  - `retro-app/src/app/features/albums/albums.routes.ts` (líneas 3-8: ruta lazy de la lista).
  - `retro-app/src/app/app.routes.ts` (líneas 41-43: carga de `albumsRoutes` dentro del layout).
  - `retro-app/src/app/core/layout.component.html` (línea 11: enlace **Álbumes**).
  - `retro-app/src/styles.scss` (línea 294: color del cuarto enlace de navegación).
  - `retro-app/src/app/features/albums/list/list.component.ts` (líneas 13-68: componente,
    carga, `previewSlots`, `progress` y `remaining`).
  - `retro-app/src/app/features/albums/list/list.component.html` (líneas 11-79: los cuatro
    estados, mosaicos y progreso).
  - `retro-app/src/app/features/albums/list/list.component.scss` (líneas 1-224: tema dorado,
    tarjetas, mosaico, barra de progreso y skeletons).
  - `retro-app/src/app/features/albums/album.service.spec.ts` (línea 36) y
    `retro-app/src/app/features/albums/list/list.component.spec.ts` (líneas 53-103).

- **Cómo verificar:**
  1. **Tests:** desde `retro-app` (en WSL, como se ejecuta el frontend del proyecto):
     `npm test -- --watch=false` → `Test Files 4 passed` / `Tests 25 passed`.
  2. **Build:** `npm run build` → compila sin errores ni warnings nuevos de budgets.
  3. **Formato:** `npx prettier --check "src/app/features/albums/**/*.{ts,html,scss}" "src/app/models/album.interface.ts"`
     → `All matched files use Prettier code style!`.
  4. **En la app:** reiniciar el frontend (`npm start`; hacía falta porque hay archivos nuevos),
     entrar en `http://localhost:4200/albums` y comprobar que aparece la tarjeta de **Grand Theft
     Auto** con 7/14 y sus portadas. Sin sesión no se entra: la ruta está bajo el layout protegido
     por `authGuard`.
  5. **Estados:** con la API parada o respondiendo error debe verse el mensaje y el botón
     **Reintentar**; con la lista vacía, «Todavía no hay álbumes.».

- **Tests añadidos:** 5 tests nuevos en 2 archivos.
  - `album.service.spec.ts`: `getList()` hace `GET /api/albums/` y devuelve lo que responde la API.
  - `list.component.spec.ts`: estado de carga (skeletons), vacío, datos (mosaico, contador y
    progreso) y error con reintento.

- **Rama de trabajo:** `feat/albumes` (plan aprobado); ver la nota de rama de la cabecera del
  documento. La captura del 31/12/2026 muestra la terminal en `main`.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.

---

## 5. Frontend — detalle del álbum

- **¿Qué realiza?:** añade la pantalla `/albums/:id` y conecta la lista con ella:
  - Las tarjetas de la lista ya son enlaces a `/albums/:id`.
  - El detalle pide en paralelo el álbum (`GET /api/albums/:id/`) y sus cromos
    (`GET /api/album-games/?album=:id`).
  - Cabecera con nombre, nº de cromos, rango de años, barra y anillo de porcentaje.
  - Pestañas **Todos / En colección / Me faltan** con contador y filtrado en cliente.
  - Cuadrícula de cromos cuadrados **solo con la portada**: los que están en colección se ven a
    color con borde/brillo de su color de acento; los que faltan, en blanco y negro. No hay
    nombres, fechas ni etiquetas visibles sobre los cromos.
  - Estados de carga (skeleton), vacío, error con **Reintentar**, filtro sin resultados e ID no
    válido (este último sin reintento).
  - **No incluye** botones de gestión ni edición de cromos (tarea 6).

- **¿Por qué?:** completa el flujo visual del álbum aprobado en el boceto: desde la lista se entra
  al detalle, se ve el progreso y se pueden filtrar los cromos conseguidos y los que faltan.
  También añade los servicios y el filtro de API que necesitará la gestión de la tarea 6.

- **Dónde verlo:**
  - `retro-app/src/app/models/album-game.interface.ts` (líneas 1-11: `AlbumGame`).
  - `retro-app/src/app/models/index.ts` (línea 15: exportación de `AlbumGame`).
  - `retro-app/src/app/core/api.service.ts` (líneas 12-31: parámetro `album` en `getList()`).
  - `retro-app/src/app/features/albums/album.service.ts` (líneas 15-17: `getById()`).
  - `retro-app/src/app/features/albums/album-game.service.ts` (líneas 11-13: `getByAlbum()`).
  - `retro-app/src/app/features/albums/albums.routes.ts` (líneas 9-12: ruta `:id`).
  - `retro-app/src/app/features/albums/list/list.component.ts` (líneas 10 y 16: `RouterLink`);
    `list.component.html` (líneas 34-36: tarjeta enlazada); `list.component.scss` (líneas 38-40:
    enlace sin subrayado y con cursor).
  - `retro-app/src/app/features/albums/detail/detail.component.ts` (líneas 19-134: componente,
    filtros, carga, año, acento y `accentRgb`).
  - `retro-app/src/app/features/albums/detail/detail.component.html` (líneas 1-120: breadcrumb,
    estados, cabecera, pestañas y cuadrícula).
  - `retro-app/src/app/features/albums/detail/detail.component.scss` (líneas 1-389: tema dorado,
    cabecera, anillo, pestañas, cromos, skeletons y responsive).
  - `retro-app/src/app/features/albums/detail/detail.component.spec.ts` (líneas 84-205).

- **Cómo verificar:**
  1. **Tests:** desde `retro-app` en WSL, `npm test -- --watch=false` → `Test Files 6 passed` /
     `Tests 34 passed`.
  2. **Build:** `npm run build` → compila sin errores ni warnings de budgets.
  3. **Formato:** `npx prettier --check` sobre los archivos tocados → en verde.
  4. **En la app:** reiniciar el frontend (`npm start`; hay archivos nuevos), entrar en
     `http://localhost:4200/albums`, pulsar la tarjeta de **Grand Theft Auto** y comprobar:
     `14 cromos · 1997 — 2026`, barra/anillo al **50 %**, pestañas **14 / 7 / 7**, 14 portadas
     cuadradas (7 a color y 7 en gris) y sin texto visible dentro de los cromos. Probar
     **En colección** (7 cromos), **Me faltan** (7) y **Todos** (14).
  5. **Comprobación realizada el 31/12/2026:** se abrió la app en Chrome headless con una sesión
     temporal de la API y se verificó todo lo anterior, incluida la carga de las 14 imágenes, el
     acento calculado en los cromos en colección, el filtro de escala de grises y la ausencia de
     errores de consola o de red. Capturas en `mockups/album-gta/verificacion/` (fuera de los
     repos).

- **Tests añadidos:** 9 tests nuevos.
  - `album.service.spec.ts` (línea 52): `getById()` pide `/api/albums/:id/`.
  - `album-game.service.spec.ts` (línea 38): `getByAlbum()` pide
    `/api/album-games/?album=7`.
  - `detail.component.spec.ts` (líneas 84-205): carga, vacío, datos, filtros, filtro sin
    resultados, error con reintento e ID no válido.

- **Tests actualizados:** `list.component.spec.ts` (línea 80) comprueba además que la tarjeta
  enlaza a `/albums/:id`.

- **Rama de trabajo:** `feat/albumes` (plan aprobado); ver la nota de rama de la cabecera del
  documento. La captura del 31/12/2026 muestra la terminal en `main`.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.

---

## 6. Frontend — gestión de álbumes y cromos

- **¿Qué realiza?:** completa la gestión de álbumes y cromos desde la app, sin depender del admin:
  - **Lista:** botón **+ Nuevo álbum**; las tarjetas siguen llevando al detalle.
  - **Detalle:** enlaces **Editar álbum** y **Gestionar cromos** en la fila de migas.
  - **Formulario de álbum:** alta, edición y borrado (con confirmación) en la misma pantalla.
  - **Gestión de cromos:** tabla con portada, título, año, estado *En colección / Falta* y acciones
    **Editar / Eliminar**; botón **+ Nuevo cromo**; estados de carga, vacío y error.
  - **Formulario de cromo:** título, año opcional y portada opcional con vista de la actual al
    editar; la portada se envía en el mismo `multipart/form-data` y el backend la convierte a WebP.
  - Errores de la API mostrados en el formulario mediante `core/api-error.ts`; navegación de
    vuelta al detalle o a la gestión tras guardar; confirmaciones antes de borrar.
- **¿Por qué?:** hasta ahora los datos solo se podían cargar/editar desde el admin o por
  importación. Con esta tarea el usuario puede crear, editar y borrar álbumes y cromos desde la
  propia aplicación.
- **Dónde verlo:**
  - `retro-app/src/app/models/album.interface.ts` (línea 20: `AlbumWrite`).
  - `retro-app/src/app/models/album-game.interface.ts` (línea 13: `AlbumGameWrite`, con `cover`).
  - `retro-app/src/app/models/index.ts` (líneas 14-15: exportación de los tipos de escritura).
  - `retro-app/src/app/core/api-error.ts` (líneas 1-25: primer mensaje de error de DRF).
  - `retro-app/src/app/features/albums/album.service.ts` (líneas 19-29: `create`, `update` y
    `delete`).
  - `retro-app/src/app/features/albums/album-game.service.ts` (líneas 15-41: `getById`, `create`,
    `update`, `delete` y `FormData`).
  - `retro-app/src/app/features/albums/albums.routes.ts` (líneas 5-32: rutas de lista, detalle,
    formularios y gestión).
  - `retro-app/src/app/features/albums/list/list.component.html` (línea 9: **+ Nuevo álbum**).
  - `retro-app/src/app/features/albums/detail/detail.component.html` (líneas 1-13: barra de
    acciones del detalle); `detail.component.scss` (líneas 1-12: estilos de la barra).
  - `retro-app/src/app/features/albums/form/album-form.component.ts` (líneas 23-131: alta,
    edición, carga y borrado de álbum), su plantilla (líneas 1-59) y estilos (líneas 1-37).
  - `retro-app/src/app/features/albums/form/album-game-form.component.ts` (líneas 25-149:
    formulario de cromo), su plantilla (líneas 1-75) y estilos (líneas 1-37).
  - `retro-app/src/app/features/albums/manage/manage.component.ts` (líneas 25-98: tabla de
    gestión y borrado de cromos), su plantilla (líneas 1-77) y estilos (líneas 1-29).
- **Cómo verificar:**
  1. **Tests:** desde `retro-app` en WSL, `npm test -- --watch=false` → `Test Files 10 passed` /
     `Tests 68 passed`.
  2. **Build:** `npm run build` → compila sin errores ni warnings de budgets.
  3. **Formato:** `npx prettier --check` sobre lo tocado → en verde.
  4. **En la app:** reiniciar el frontend, entrar en `http://localhost:4200/albums` y:
     - probar **+ Nuevo álbum**, creando uno temporal;
     - desde el detalle, entrar en **Gestionar cromos**, crear un cromo y subirle una portada;
     - editarlo sin cambiar la portada y comprobar que se conserva;
     - borrar el cromo y el álbum temporal.
  5. **Comprobación realizada el 31/12/2026:** se hizo todo el flujo anterior en Chrome headless
     con datos temporales (12/12 comprobaciones) y sin errores de consola ni de red. Al terminar,
     la base quedó con **1 álbum y 14 cromos** (solo Grand Theft Auto) y `media/albums` solo con
     las portadas de GTA. Capturas en `mockups/album-gta/verificacion/` (fuera de los repos).
- **Tests añadidos:** 34 tests nuevos.
  - `album.service.spec.ts`: 3 tests (`create`, `update` y `delete`).
  - `album-game.service.spec.ts`: 5 tests (`getById`, `create` con portada, año vacío, `update`
    con PATCH y `delete`).
  - `core/api-error.spec.ts`: 4 tests del helper de errores.
  - `album-form.component.spec.ts`: 8 tests (carga, validación, alta, edición, error de nombre
    repetido, reintento y borrado con/sin confirmación).
  - `album-game-form.component.spec.ts`: 7 tests (carga, validación, alta con portada, edición
    conservando portada, error de título repetido, año inválido y reintento).
  - `manage.component.spec.ts`: 7 tests (carga, datos, vacío, error con reintento, borrado
    cancelado/confirmado y error de borrado).
  - Se actualizaron además las comprobaciones de enlaces en `list.component.spec.ts` y
    `detail.component.spec.ts`.
- **Rama de trabajo:** `feat/albumes` (plan aprobado); ver la nota de rama de la cabecera del
  documento. La captura del 31/12/2026 muestra la terminal en `main`.
- **Estado:** Completada — confirmada por el humano el 31/12/2026.

---

## 8. Frontend — cromos enlazados y total gastado

- **¿Qué realiza?:** aprovecha los campos calculados que la tarea 7 añadió a la API:
  - Cada cromo **en colección** se pinta ahora como un enlace (`<a>`) a `/games/:id`, usando el
    `game_id` del juego correspondiente. Los cromos que faltan no tienen ficha en el inventario y
    siguen siendo tarjetas sin enlace.
  - El enlace conserva el diseño de «solo portada»; el texto de ayuda pasa a
    «En colección · Abrir juego» y el nombre accesible indica que se puede abrir.
  - En la cabecera del álbum, en la parte izquierda y debajo de la barra de progreso, aparece
    **Total gastado en la saga: €103.95**. Se muestra con el `CurrencyPipe` de la app y el importe
    en negrita.
  - El anillo de porcentaje de la derecha no cambia: sigue mostrando 50% y «7 / 14 en tu
    colección» para el álbum de GTA.
  - No se añadieron estilos nuevos: el total reutiliza la línea de ayuda de la cabecera.

- **¿Por qué?:** el usuario pidió poder abrir la ficha del juego pulsando un cromo de la saga y ver
  de un vistazo cuánto lleva gastado en los juegos que ya tiene de esa saga. El dato y el enlace
  se calculan en backend (tarea 7), y esta tarea solo los presenta; no se duplica la lógica de
  propiedad ni se hacen peticiones por cromo. El anillo existente se mantiene intacto, como se
  pidió expresamente.

- **Dónde verlo:**
  - `retro-app/src/app/models/album.interface.ts` (línea 15: `total_spent`).
  - `retro-app/src/app/models/album-game.interface.ts` (línea 9: `game_id`).
  - `retro-app/src/app/features/albums/detail/detail.component.ts` (línea 10: importación de
    `CurrencyPipe`; línea 22: pipe registrado en el componente).
  - `retro-app/src/app/features/albums/detail/detail.component.html` (líneas 50-57: total gastado
    en la cabecera; 116-130: cromo en colección como enlace; 131-147: cromos sin enlace).
  - `retro-app/src/app/features/albums/detail/detail.component.spec.ts` (líneas 155-178: los 2
    tests nuevos; 28-58: datos de prueba con `game_id`).
  - Datos de prueba actualizados con `total_spent` y `game_id` en `album.service.spec.ts`,
    `album-game.service.spec.ts`, `list.component.spec.ts`, `manage.component.spec.ts`,
    `album-form.component.spec.ts` y `album-game-form.component.spec.ts`.

- **Cómo verificar:**
  1. **Tests:** desde `retro-app` en WSL, `npm test -- --watch=false` → `Test Files 10 passed` /
     `Tests 70 passed`.
  2. **Build:** `npm run build` → compila sin errores ni warnings de budgets.
  3. **Formato:** `npx prettier --check` sobre los archivos tocados → en verde.
  4. **En la app:** entrar en `http://localhost:4200/albums/2` (con la sesión iniciada) y comprobar
     que en la cabecera aparece el total gastado, que los cromos en color abren la ficha del juego
     al pulsarlos y que los que faltan no son clicables. El anillo debe seguir en 50%.
  5. **Comprobación realizada el 31/12/2026:** se abrió la app en Chrome headless con los datos
     reales de GTA (instancia temporal en el puerto 4301). Resultado: total
     `Total gastado en la saga: €103.95`; 7 cromos enlazados, 7 faltantes sin enlace; al pulsar el
     primer cromo se abrió `/games/21` con «Grand Theft Auto: III»; sin errores de consola ni de
     red. Capturas en `mockups/album-gta/verificacion/` (fuera de los repos):
     `app-detalle-enlaces.png` y `app-juego-desde-album.png`.

- **Tests añadidos:** 2 tests nuevos en `retro-app/src/app/features/albums/detail/detail.component.spec.ts`.
  - Muestra el total gastado de la saga en la cabecera y mantiene el anillo en 50%.
  - Convierte los cromos en colección en enlaces a `/games/:id` y deja los faltantes como tarjetas
    sin enlace.
  - Se actualizaron los datos de prueba del resto de specs de álbumes; la suite pasa de 68 a 70
    tests.

- **Rama de trabajo:** `feat/albumes` (plan aprobado); ver la nota de rama de la cabecera del
  documento. El agente no ejecuta comandos de Git.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.

---

## 9. Cierre — documentación y verificación completa

- **¿Qué realiza?:** cierra la parte de frontend del listado «Álbumes de sagas»:
  - La suite de frontend queda en **70 tests** y el build de producción compila sin errores ni
    warnings de budgets.
  - `AGENTS.md` queda sincronizado en sus tres copias con el recuento actualizado y el contrato
    final de álbumes y cromos.
  - El plan queda con las tareas 1-9 completadas; el historial de frontend contiene las tareas 4,
    5, 6, 8 y este cierre.
  - Se limpiaron los servidores temporales, el navegador de prueba, los scripts y los tokens
    temporales. No se ejecutó ningún comando de Git.

- **¿Por qué?:** última tarea del plan. Deja verificado que la parte visual no se cierra solo con
  que «se vea bien»: tests, build, documentación y contrato quedan en el mismo estado.

- **Dónde verlo:**
  - `AGENTS.md`, `retro-api/AGENTS.md` y `retro-app/AGENTS.md` (mismo hash MD5) — §6.4 con los 70
    tests de frontend.
  - `retro-api/docs/PLAN.md` — tareas 1-9 completadas.
  - `retro-api/docs/history/2026-12-31-albumes-de-sagas.md` y este documento.
  - No hay código nuevo que señalar en esta tarea de cierre.

- **Cómo verificar:**
  1. **Tests:** desde `retro-app` en WSL, `npm test -- --watch=false` → `Test Files 10 passed` /
     `Tests 70 passed`.
  2. **Build:** `npm run build` → sin errores ni warnings de budgets.
  3. **Formato:** `npx prettier --check` sobre los archivos tocados → en verde.
  4. **Manual:** la comprobación de la tarea 8 en Chrome headless con datos reales de GTA
     (total `€103.95`, 7 cromos enlazados, 7 faltantes sin enlace y clic a `/games/21`) y las
     capturas en `mockups/album-gta/verificacion/` (fuera de los repos).
  5. **Sincronización de AGENTS:** `md5sum AGENTS.md retro-api/AGENTS.md retro-app/AGENTS.md` →
     mismo hash en las tres copias (`77F3696CD4A79D2A73BF4C4B6B22E163`, comprobado el 31/12/2026).

- **Tests añadidos:** no aplica: es la tarea de cierre y no añade código ni tests nuevos.

- **Rama de trabajo:** `feat/albumes` (plan aprobado); ver la nota de rama de la cabecera del
  documento. El agente no ejecuta comandos de Git.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.
