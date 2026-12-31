# Historial — Álbumes: de «cromo» a «juego» (frontend)

Documento de historial del listado **«Álbumes: de «cromo» a «juego»»** para el **frontend**
(`retro-app`). El plan está en `retro-api/docs/PLAN.md`; la parte de backend se documenta en
`retro-api/docs/history/2026-12-31-albumes-terminologia.md`. Solo se anotan aquí las tareas
verificadas y confirmadas por el humano.

- **Rama de trabajo:** `feat/albumes` (plan aprobado). El agente no ejecuta Git; la rama y los
  commits los mantiene el humano.
- **Repos afectados:** `retro-app` (tarea 1 y cierre 2).
- **Creado:** 31/12/2026.

---

## 1. Textos visibles de «cromo» a «juego»

- **¿Qué realiza?:** cambia todos los textos visibles de la app que decían «cromo(s)» por
  «juego(s)», con la concordancia correcta:
  - **Lista de álbumes:** «7 / 14 juegos», «X de Y juegos en la colección» y el subtítulo
    introductorio («Los juegos que ya tienes se ven a color y los que faltan en blanco y negro»).
  - **Detalle:** «14 juegos», «Gestionar juegos», «Te faltan 7 juegos…», «¡Álbum completo! Tienes
    todos los juegos.», «No hay juegos con este filtro», etiquetas accesibles y textos de vacío.
  - **Gestión:** «Juegos de Grand Theft Auto», «+ Nuevo juego», «Cargando juegos…», «Todavía no hay
    juegos en este álbum.», mensajes de error y confirmación de borrado.
  - **Formularios:** «Volver a los juegos», «Nuevo juego» / «Editar juego», «Cargando juego…»,
    ayuda de coincidencia, «Crear juego», «Guardar cambios», textos de error y aviso de borrado del
    álbum.
  - Se reescribe la frase que decía «Cada juego es un cromo» para que no repita la palabra.
  - **No se toca:** las rutas `/albums/:id/cromos`, el modelo `AlbumGame`, la API
    `/api/album-games/`, el admin y los mensajes del comando de importación.

- **¿Por qué?:** petición directa del humano del 31/12/2026: en la app las fichas de un álbum son
  juegos, no cromos. El cambio es solo de textos visibles; la lógica y el contrato permanecen.

- **Dónde verlo:**
  - `retro-app/src/app/features/albums/list/list.component.html` (líneas 4-7: texto introductorio;
    63-72: contador y etiqueta accesible).
  - `retro-app/src/app/features/albums/detail/detail.component.ts` (líneas 68 y 76-78: subtítulo,
    pistas de progreso y faltantes).
  - `retro-app/src/app/features/albums/detail/detail.component.html` (líneas 12, 44, 73, 76, 112 y
    114: acciones, etiquetas accesibles y estados vacíos).
  - `retro-app/src/app/features/albums/manage/manage.component.ts` (líneas 39, 73, 79 y 95: título,
    error de carga, confirmación y error de borrado).
  - `retro-app/src/app/features/albums/manage/manage.component.html` (líneas 5, 13 y 18: botón,
    carga y vacío).
  - `retro-app/src/app/features/albums/form/album-form.component.ts` (línea 111: confirmación de
    borrado del álbum) y `album-form.component.html` (línea 45: aviso de borrado).
  - `retro-app/src/app/features/albums/form/album-game-form.component.ts` (líneas 68, 108 y 146:
    errores) y `album-game-form.component.html` (líneas 2, 3, 9, 32, 57 y 69: volver, título,
    carga, ayuda, alt y botón).
  - Resto de tests actualizados: `list.component.spec.ts`, `detail.component.spec.ts`,
    `manage.component.spec.ts`, `album-game-form.component.spec.ts`,
    `album-game.service.spec.ts` y `core/api-error.spec.ts`.

- **Cómo verificar:**
  1. **Tests:** desde `retro-app` en WSL, `npm test -- --watch=false` → `Test Files 10 passed` /
     `Tests 70 passed`.
  2. **Build:** `npm run build` → sin errores ni warnings de budgets.
  3. **Formato:** `npx prettier --check` sobre los archivos tocados → en verde.
  4. **En la app:** reiniciar el frontend y recorrer la lista, el detalle, la gestión, el alta y
     edición de juego y la edición del álbum; no debe aparecer «cromo» en ningún texto, etiqueta
     accesible, tooltip o `alt`.
  5. **Comprobación realizada el 31/12/2026:** se recorrieron con Chrome headless esas seis
     pantallas (instancia temporal en el puerto 4301) y no apareció «cromo» visible ni en
     `aria-label`, `title` o `alt`. No hubo errores de consola ni de red. Captura del detalle en
     `mockups/album-gta/verificacion/app-detalle-juegos.png` (fuera de los repos).

- **Tests añadidos:** no aplica: no hay lógica nueva. Se actualizaron las expectativas de textos de
  los tests existentes; la suite sigue en 70 tests.

- **Rama de trabajo:** `feat/albumes` (plan aprobado); el agente no ejecuta comandos de Git.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.

---

## 2. Cierre — documentación y verificación completa

- **¿Qué realiza?:** da por cerrada la parte de frontend del listado «Álbumes: de «cromo» a
  «juego»»:
  - `AGENTS.md` queda con la nota de terminología visible y las tres copias sincronizadas (hash
    MD5 `5A4661B0C591A0D40FD2370E18D59D32`).
  - El plan queda con las tareas 1 y 2 completadas; este historial incluye la tarea 1 y el cierre.
  - La suite de frontend sigue en **70 tests**; el build compila sin errores ni warnings de
    budgets y Prettier está en verde.
  - La comprobación en Chrome headless de la tarea 1 (lista, detalle, gestión, nuevo juego, editar
    juego y editar álbum) no encontró «cromo» visible ni en `aria-label`, `title` o `alt`.
  - Se limpiaron los servidores, tokens y scripts temporales. No se ejecutó Git.

- **¿Por qué?:** última tarea del plan. Confirma que el cambio de textos quedó cerrado sin tocar
  rutas, modelo, API ni admin, y que la documentación refleja la terminología visible.

- **Dónde verlo:**
  - `AGENTS.md`, `retro-api/AGENTS.md` y `retro-app/AGENTS.md` — nota de terminología visible en
    §5.1.
  - `retro-api/docs/PLAN.md` — tareas 1 y 2 completadas.
  - `retro-api/docs/history/2026-12-31-albumes-terminologia.md` y este documento.
  - No hay código nuevo que señalar en esta tarea de cierre.

- **Cómo verificar:**
  1. **Tests:** desde `retro-app` en WSL, `npm test -- --watch=false` → `Test Files 10 passed` /
     `Tests 70 passed`.
  2. **Build:** `npm run build` → sin errores ni warnings de budgets.
  3. **Formato:** `npx prettier --check` sobre los archivos tocados → en verde.
  4. **Sincronización de AGENTS:** `md5sum AGENTS.md retro-api/AGENTS.md retro-app/AGENTS.md` →
     mismo hash en las tres copias.
  5. **Manual:** la comprobación de la tarea 1 en Chrome headless y la captura en
     `mockups/album-gta/verificacion/app-detalle-juegos.png`.

- **Tests añadidos:** no aplica: es la tarea de cierre y no añade código ni tests nuevos.

- **Rama de trabajo:** `feat/albumes` (plan aprobado); el agente no ejecuta comandos de Git.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.
