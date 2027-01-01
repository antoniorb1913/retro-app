# Historial — Álbumes: volver al listado desde el detalle (frontend)

Documento de historial del listado **«Álbumes: volver al listado desde el detalle»** para el
**frontend** (`retro-app`). El plan está en `retro-api/docs/PLAN.md`. Este listado es solo de
frontend; no tiene tareas de backend. Solo se anotan aquí las tareas verificadas y confirmadas por
el humano.

- **Rama de trabajo:** `feat/T06-animaciones-albumes` (misma rama, por indicación del humano).
- **Repos afectados:** `retro-app`.
- **Creado:** 01/01/2027.

---

## 1. Sustituir las migas por «Volver a Álbumes»

- **¿Qué realiza?:** elimina el breadcrumb «Álbumes › [nombre]» de la barra superior del detalle
  del álbum y lo sustituye por un enlace «← Volver a Álbumes» que apunta a `/albums`. Mantiene los
  botones «Editar álbum» y «Gestionar juegos» a la derecha, retira el CSS que solo usaba el
  breadcrumb y conserva el foco visible en el nuevo enlace.
  - La flecha es decorativa y queda oculta a lectores de pantalla; el nombre accesible del enlace es
    «Volver a Álbumes».
  - El nombre del álbum sigue visible en el encabezado de la cabecera.

- **¿Por qué?:** el humano pidió que, en la parte superior del álbum, se cambiara el breadcrumb por
  un enlace claro para volver al listado.

- **Dónde verlo:**
  - `retro-app/src/app/features/albums/detail/detail.component.html` (líneas 2-5: enlace de vuelta;
    líneas 6-11: acciones que se mantienen).
  - `retro-app/src/app/features/albums/detail/detail.component.scss` (líneas 17-27: estilos del
    enlace; línea 324: foco visible; líneas 8-15: barra superior).
  - `retro-app/src/app/features/albums/detail/detail.component.spec.ts` (líneas 157-166:
    comprobación del enlace).

- **Cómo verificar:**
  1. Abrir un álbum desde `/albums`.
  2. En la parte superior izquierda debe verse «← Volver a Álbumes»; ya no aparece
     «Álbumes › [nombre]».
  3. Pulsar el enlace: debe volver al listado `/albums`.
  4. Comprobar que «Editar álbum» y «Gestionar juegos» siguen a la derecha.
  5. Si el navegador muestra todavía el breadcrumb, reiniciar `ng serve` para que compile el cambio.
  6. Ejecutar en `retro-app` (WSL) `npm test -- --watch=false` → **77 tests OK**, `npm run build`
     → correcto sin avisos de presupuesto y `npx prettier --check` sobre los archivos tocados → en
     verde.

- **Tests añadidos:** `detail.component.spec.ts` (líneas 157-166), prueba «muestra un enlace para
  volver al listado de álbumes»: comprueba el texto, la flecha decorativa con `aria-hidden`, el
  `href="/albums"` y que el breadcrumb ya no existe.

- **Rama de trabajo:** `feat/T06-animaciones-albumes` (misma rama, por indicación del humano).

- **PR:** #10.

- **Estado:** Completada — confirmada por el humano el 01/01/2027.
