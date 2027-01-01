# Historial — Álbumes: animaciones de entrada (frontend)

Documento de historial del listado **«Álbumes: animaciones de entrada»** para el **frontend**
(`retro-app`). El plan está en `retro-api/docs/PLAN.md`. Este listado es solo de frontend; no tiene
tareas de backend. Solo se anotan aquí las tareas verificadas y confirmadas por el humano.

- **Rama de trabajo:** `feat/T06-animaciones-albumes`.
- **Repos afectados:** `retro-app`.
- **Creado:** 01/01/2027.

---

## 1. Añadir animaciones de entrada en Álbumes

- **¿Qué realiza?:** añade la animación de entrada `fadeInUp` (la misma que usa el tema en las
  páginas de categoría) a:
  - las tarjetas reales del listado `/albums`, en cascada y sin animar el skeleton;
  - la caja superior del detalle del álbum (título, progreso y total gastado);
  - la barra de filtros del detalle, con un pequeño retardo;
  - las fichas de juego del detalle, en cascada.
  - Al cambiar un filtro, las fichas nuevas también entran animadas.
  - Las animaciones se alinean con el resto de la app: no se condicionan a
    `prefers-reduced-motion` (las animaciones que ya existían tampoco lo hacen). Usan
    `animation-fill-mode: backwards` para que el hover de las tarjetas siga funcionando al
    terminar.
  - Para no superar el presupuesto de 6 kB del SCSS del detalle, las animaciones del detalle se
    concentran en la clase `.enter` con retardos inline; además se retiró un `object-position:
    center` redundante de `.sticker img`.

- **¿Por qué?:** el humano pidió que las tarjetas y el contenido de los álbumes no aparecieran de
  golpe, sino con la misma entrada suave que las listas de las categorías.

- **Dónde verlo:**
  - `retro-app/src/app/features/albums/list/list.component.scss` (líneas 249-280: entrada en
    cascada de las tarjetas).
  - `retro-app/src/app/features/albums/detail/detail.component.scss` (líneas 367-369: clase
    `.enter`).
  - `retro-app/src/app/features/albums/detail/detail.component.html` (línea 35: caja superior;
    línea 75: barra de filtros; líneas 118-124 y 136-142: fichas de juego `.enter`, índice y
    retardo).
  - `retro-app/src/app/features/albums/detail/detail.component.spec.ts` (líneas 143 y 150:
    comprobación del índice de cascada `--game-index`).

- **Cómo verificar:**
  1. Abrir `/albums` y recargar: las tarjetas reales aparecen una detrás de otra con fade y ligera
     subida; el skeleton no anima.
  2. Entrar en un álbum: entran la caja superior, la barra de filtros y, en cascada, las fichas de
     juego.
  3. Cambiar de filtro: las fichas que aparezcan repiten la animación.
  4. Pasar el ratón por una tarjeta ya visible: la elevación del hover sigue funcionando.
  5. Con `prefers-reduced-motion` activado (como en este Windows) las animaciones también se ven,
     igual que el resto de la app.
  6. Si el navegador enseña una versión antigua tras tocar el SCSS, reiniciar `ng serve`.
  7. Ejecutar en `retro-app` (WSL) `npm test -- --watch=false` → **76 tests OK**, `npm run build`
     → correcto sin avisos de presupuesto y `npx prettier --check` sobre los archivos tocados → en
     verde.

- **Tests añadidos:** se amplía `detail.component.spec.ts` con las comprobaciones de
  `--game-index` para la primera ficha (`0`) y la segunda (`1`). No hay tests nuevos de CSS; las
  animaciones se verificaron en un navegador real con `prefers-reduced-motion` activo y con el
  build.

- **Rama de trabajo:** `feat/T06-animaciones-albumes`.

- **PR:** #10.

- **Estado:** Completada — confirmada por el humano el 01/01/2027.
