# Historial — Álbumes: borrar desde el listado y volver al origen (frontend)

Documento de historial del listado **«Álbumes: borrar desde el listado y volver al álbum de
origen»** para el **frontend** (`retro-app`). El plan está en `retro-api/docs/PLAN.md`. Este
listado es solo de frontend; no tiene tareas de backend. Solo se anotan aquí las tareas
verificadas y confirmadas por el humano.

- **Ramas de trabajo:** `feat/T03-borrar-album-listado` (tarea 1) y `feat/T04-volver-al-album`
  (tarea 2).
- **Repos afectados:** `retro-app`.
- **Creado:** 31/12/2026.

---

## 1. Eliminar álbum desde el listado de Álbumes

- **¿Qué realiza?:** añade un botón **Eliminar** a cada tarjeta del listado `/albums`. Al pulsarlo:
  - pide confirmación con el nombre del álbum y avisa de que se borrarán también sus juegos y
    portadas;
  - muestra «Eliminando...» y desactiva el botón mientras dura la petición;
  - si el borrado funciona, quita la tarjeta del listado (si era la última, aparece el estado
    vacío);
  - si falla, muestra el mensaje de error y conserva la tarjeta.
  - El enlace de la tarjeta al detalle del álbum sigue funcionando; el botón va fuera del enlace
    para no anidar controles interactivos.
  - No se toca el backend: se reutiliza `DELETE /api/albums/{id}/`. Tampoco se borran los juegos
    del inventario, solo el álbum y sus fichas/portadas.

- **¿Por qué?:** el borrado de un álbum ya existía dentro de la edición (`/albums/:id/edit`), pero
  para eliminar uno había que entrar primero en él. El humano pidió poder hacerlo directamente
  desde la pestaña Álbumes.

- **Dónde verlo:**
  - `retro-app/src/app/features/albums/list/list.component.ts` (líneas 29-30: señales de error y
    de borrado en curso; 73-95: `deleteAlbum` con confirmación, llamada y manejo de error).
  - `retro-app/src/app/features/albums/list/list.component.html` (líneas 12-14: alerta de error;
    41-102: tarjeta con enlace y acciones separadas; 91-101: botón «Eliminar»).
  - `retro-app/src/app/features/albums/list/list.component.scss` (líneas 57-69: enlace de tarjeta
    y foco; 185-190: pie de acciones; 235-238: hueco del botón en el skeleton).
  - `retro-app/src/app/features/albums/list/list.component.spec.ts` (líneas 121-199: tests del
    borrado).

- **Cómo verificar:**
  1. Abrir `http://localhost:4200/albums`.
  2. Comprobar que cada tarjeta tiene un botón **Eliminar** debajo del contenido y que el resto de
     la tarjeta sigue abriendo el álbum.
  3. Pulsar **Eliminar** y cancelar la confirmación: el álbum no desaparece.
  4. Pulsar **Eliminar** y aceptar: el botón muestra «Eliminando...»; al terminar, la tarjeta
     desaparece. Si era el último álbum, se ve «Todavía no hay álbumes.».
  5. Ejecutar desde `retro-app` en WSL `npm test -- --watch=false` → **73 tests OK** (10 archivos),
     y `npm run build` → correcto.

- **Tests añadidos:** `retro-app/src/app/features/albums/list/list.component.spec.ts`:
  - no borra si se cancela la confirmación;
  - elimina tras confirmar, desactiva el botón mientras espera y quita la tarjeta,
  - muestra el error y conserva el álbum si falla el borrado.

- **Rama de trabajo:** `feat/T03-borrar-album-listado`.

- **PR:** #8.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.

---

## 2. Volver al álbum de origen desde el detalle del juego

- **¿Qué realiza?:** el enlace de un juego en el detalle del álbum añade el parámetro
  `fromAlbum=<id>`. El detalle del juego lo lee y decide el botón de volver:
  - si trae un id de álbum válido, muestra **«← Volver al álbum»** y enlaza a `/albums/:id`;
  - si no trae parámetro o no es válido, mantiene **«← Volver a juegos»** y enlaza a `/games`;
  - el origen se conserva al recargar la ficha porque viaja en la URL.
  - No se conserva si se pasa por el formulario de edición del juego; queda anotado como deuda.
  - Los archivos del detalle del juego se formatearon con Prettier al tocarlos, porque venían sin
    formatear.

- **¿Por qué?:** el humano pidió que «Volver a juegos» devolviera a la lista normal cuando el juego
  se abre desde ella, pero al álbum de origen cuando se entra desde un álbum.

- **Dónde verlo:**
  - `retro-app/src/app/features/albums/detail/detail.component.html` (líneas 119-120: enlace al
    juego con `fromAlbum`).
  - `retro-app/src/app/features/games/detail/detail.component.ts` (línea 1: `computed`; líneas
    24-31: id del álbum y textos/rutas de vuelta; líneas 49-50: lectura y validación del parámetro).
  - `retro-app/src/app/features/games/detail/detail.component.html` (línea 2: enlace de vuelta
    dinámico).
  - `retro-app/src/app/features/games/detail/detail.component.spec.ts` (líneas 62-88: tres casos
    del botón de vuelta).
  - `retro-app/src/app/features/albums/detail/detail.component.spec.ts` (líneas 144 y 178:
    expectativas del enlace con `fromAlbum`).

- **Cómo verificar:**
  1. Abrir `/albums`, entrar en un álbum con algún juego en colección y pulsar su portada.
     El botón debe decir **«← Volver al álbum»** y devolver a `/albums/:id`.
  2. Abrir un juego desde `/games`: el botón debe decir **«← Volver a juegos»** y devolver a
     `/games`.
  3. Recargar la ficha abierta desde un álbum: el botón debe seguir apuntando al álbum.
  4. Ejecutar desde `retro-app` en WSL `npm test -- --watch=false` → **76 tests OK** (11 archivos)
     y `npm run build` → correcto.

- **Tests añadidos:**
  - `retro-app/src/app/features/games/detail/detail.component.spec.ts` (nuevo): vuelta a
    `/games` sin origen, vuelta a `/albums/:id` con origen válido y vuelta a `/games` con un origen
    inválido.
  - `retro-app/src/app/features/albums/detail/detail.component.spec.ts`: actualización de las
    expectativas de los enlaces a juegos para incluir `fromAlbum`.

- **Rama de trabajo:** `feat/T04-volver-al-album`.

- **PR:** pendiente.

- **Estado:** Completada — confirmada por el humano el 31/12/2026.
