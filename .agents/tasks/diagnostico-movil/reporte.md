# Diagnóstico de Responsividad Móvil — APTIM Charlas v75

**Fecha de auditoría:** diagnóstico estático sobre el código fuente  
**Versión:** v75  
**URL:** charlas-aptim.firebaseapp.com

---

## 1. Estado General

**La app es parcialmente usable en móvil**, pero con problemas reales que degradan la experiencia. El esqueleto de responsividad existe: todas las páginas tienen el `<meta name="viewport">` correcto y hay media queries en el CSS. Sin embargo hay cinco problemas que sí rompen el layout en pantallas pequeñas, y varios problemas menores de usabilidad táctil.

El síntoma que reporta el usuario ("todo amontonado encima de otro") corresponde principalmente a la tabla de historial (`hist-tabla`), que tiene un ancho mínimo de 980 px y vive en un contenedor que sí tiene `overflow-x: auto` — pero ese contenedor está dentro de `.contenedor-ancho` que en móvil no siempre ocupa el 100 % de la pantalla correctamente, haciendo que el scroll horizontal no funcione como se espera.

---

## 2. Problemas Críticos

### C1 — `registro.html`: el grid de escáner + lista no colapsa en CSS (solo en JS)
**Archivo:** `registro.html` (HTML inline, `<div style="display:grid;grid-template-columns:1fr 1fr;...">`) + `js/app.js` (función `ajustarLayout`)  
**Detalle:**  
El grid principal tiene el estilo fijado inline:
```html
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;" id="grid-principal">
```
El CSS en `styles.css` a `@media (max-width: 700px)` define correctamente `#grid-principal { grid-template-columns: 1fr !important; }`. Sin embargo el estilo inline `grid-template-columns:1fr 1fr` sobreescribe la media query en algunos navegadores móviles (especialmente Safari iOS y Chrome en modo extraño). La función `ajustarLayout()` en JS también fuerza el cambio, pero solo se ejecuta en `DOMContentLoaded` y en `resize` — si el JS tarda en cargar (conexión lenta), la pantalla arranca con dos columnas apretadas.  
**Impacto:** en un celular de 375 px de ancho, el escáner y la lista de asistentes se muestran a ~180 px de ancho cada uno. La tabla de asistentes queda ilegible y el video del escáner demasiado pequeño para escanear QR.

### C2 — `historial.html`: la tabla `.hist-tabla` tiene `min-width: 980px` y el scroll horizontal puede quedar oculto
**Archivo:** `css/styles.css` (`.hist-tabla { min-width: 980px; }` y `.hist-tabla-contenedor { overflow-x: auto; }`)  
**Detalle:**  
El contenedor `.hist-tabla-contenedor` sí tiene `overflow-x: auto`, lo que es correcto. Pero dentro de `.contenedor-ancho` el `max-width: 960px` más el `padding: 0 16px` hace que en un celular angosto el contenedor mismo quede muy estrecho — y algunos navegadores móviles no siempre muestran la barra de scroll horizontal de forma visible, especialmente en iOS Safari (que oculta los scrollbars hasta que el usuario toca el área). El resultado visual es que el usuario ve la tabla cortada sin saber que puede hacer scroll.  
Además, en el CSS de `@media (max-width: 700px)` el `min-width` de la tabla se reduce a `880px` (sigue siendo muy ancho para un celular de 375 px).  
**Impacto:** la tabla de historial parece "rota" o incompleta. El usuario no ve las columnas de acciones.

### C3 — `historial.html`: la barra fija inferior `.hist-barra-seleccion` tapa contenido sin `padding-bottom` garantizado en la página
**Archivo:** `css/styles.css` (`.hist-barra-seleccion { position: fixed; bottom: 0; ... }`) + `historial.html` JS función `ajustarPaddingBarra()`  
**Detalle:**  
Cuando hay charlas seleccionadas, la barra baja aparece fija al fondo. La función JS `ajustarPaddingBarra()` agrega `paddingBottom` al `body` dinámicamente. Pero si la barra tiene dos líneas en móvil (el texto y los botones hacen `flex-wrap`), la altura calculada puede no ser suficiente la primera vez que se renderiza. Además si el usuario gira el dispositivo, el `resize` llama `ajustarPaddingBarra`, pero si la barra está oculta (`oculto`) en ese momento, el body queda con el padding anterior y la última fila de la tabla queda tapada.  
**Impacto:** en móvil con orientación landscape, o después de seleccionar y deseleccionar, el último renglón de la tabla queda debajo de la barra y no se puede tocar.

### C4 — `cierre.html`: inputs sin `font-size: 16px` causan zoom automático en iOS
**Archivo:** `css/styles.css` (regla general para `input, select, textarea` → `font-size: 0.9rem` = ~14.4 px)  
**Detalle:**  
iOS Safari hace zoom automático en cualquier input cuyo `font-size` es menor a 16 px. El CSS global define `font-size: 0.9rem` para todos los inputs, que a base de 16 px equivale a 14.4 px. Los campos de `cierre.html` (Fecha, Sede, Horas, Tema, Capacitador, DNI del Capacitador) heredan este valor. Al tocar cualquier campo, Safari hace zoom en la página entera, desplazando el layout. El usuario tiene que hacer zoom out manual para recuperar la vista normal.  
**Impacto:** en cada campo que el usuario toca en iOS, la pantalla hace zoom. Esto es una de las causas más frecuentes de "no funciona bien en celular".

### C5 — `personal.html` y `configuracion.html`: el `header-nav` no se oculta ni colapsa en móvil
**Archivo:** `css/styles.css` (`@media (max-width: 600px) { .header-nav { display: none; } }`)  
**Detalle:**  
La media query a 600 px oculta `.header-nav`. Pero el header de `personal.html` tiene 4 botones de navegación (`Inicio`, `Historial`, `Personal`, `Config`). En pantallas entre 601 px y ~720 px (tablets pequeñas, muchos Android), los 4 botones `.btn-nav` más el logo más el texto del header se apilan horizontalmente. Con `padding: 0 16px` y `height: 56px`, el texto se sale del header o queda cortado por `overflow: hidden` implícito.  
En `configuracion.html` y `historial.html` ocurre lo mismo (también 4 botones).  
**Impacto:** en tablets de 7" con 600–768 px de ancho, el header queda desbordado.

---

## 3. Problemas Menores

### M1 — `registro.html`: el canvas de firma en el modal tiene altura fija de 130 px, estrecho en móvil
**Archivo:** `registro.html` (`<canvas id="canvas-firma-modal" height="130">`)  
El canvas se muestra dentro de un modal `.modal` con `max-width: 460px`. En un celular de 375 px el canvas queda a unos 310 px de ancho × 130 px de alto. Es funcional pero estrecho para firmar con el dedo. No es crítico pero la firma queda apretada.

### M2 — `cierre.html`: el canvas de firma del capacitador tiene altura fija de 120 px
**Archivo:** `cierre.html` (`<canvas id="canvas-capacitador" height="120">`)  
Similar al M1. El canvas está en `.contenedor` (max-width 720 px), en celular queda a ~340 px de ancho × 120 px de alto. Funcional pero incómodo para firmar.

### M3 — Toasts posicionados en `top: 80px; right: 16px` con `max-width: 340px`
**Archivo:** `css/styles.css` (`.toast-container { top: 80px; right: 16px; }` y `.toast { max-width: 340px; }`)  
En un celular de 375 px, el toast de `max-width: 340px` con `right: 16px` ocupa `375 - 16 = 359 px` de ancho disponible. El toast podría quedar cortado por la izquierda si el contenido es largo. No hace scroll horizontal visible.

### M4 — `configuracion.html`: la sección de gestión de áreas tiene inputs en fila sin mínimo de ancho garantizado
**Archivo:** `configuracion.html` (inline style: `display:flex; gap:10px; flex-wrap:wrap`)  
Los inputs de código y nombre de área tienen `min-width: 100px` y `min-width: 140px`. En pantallas de 320 px (iPhone SE 1a gen.) estos podrían quedar muy estrechos. No es crítico pero la experiencia es incómoda.

### M5 — `historial.html`: checkboxes de `.hist-check-fila` son demasiado pequeños para dedos
**Archivo:** `css/styles.css` (`.hist-check-fila { width: 15px; height: 15px; }`)  
Los checkboxes tienen 15×15 px. La recomendación mínima para targets táctiles es 44×44 px. En móvil, seleccionar charlas individuales es muy difícil.

### M6 — `registro.html`: el input de DNI directo tiene `font-size: 1.1rem` pero el campo de búsqueda hereda `0.9rem`
**Archivo:** `registro.html` (inline style `font-size:1.1rem` en `input-dni-directo`) y CSS global para input (`font-size: 0.9rem`)  
El input de DNI directo tiene 1.1rem explícito (correcto para iOS). El campo de búsqueda no tiene `font-size` explícito, hereda 0.9rem = 14.4 px y causará zoom en iOS al tocarlo.

### M7 — `personal.html`: tabla de personal sin `font-size` explícito en inputs del modal
**Archivo:** `personal.html`, modal `#modal-personal` — inputs heredan `font-size: 0.9rem` del CSS global. En iOS causará zoom al tocar nombre, DNI, empresa, cargo.

### M8 — `historial.html`: el filtro de texto y otros filtros heredan `font-size: 0.84rem` (< 16px), causa zoom en iOS
**Archivo:** `css/styles.css` (`.hist-filtro input, .hist-filtro select { font-size: 0.84rem; }`)  
0.84rem = ~13.4 px. Cualquier toque en los filtros de historial causa zoom automático en iOS.

### M9 — `.stats-bar` con `grid-template-columns: repeat(3, 1fr)` no colapsa en pantallas muy pequeñas
**Archivo:** `css/styles.css` (`@media (max-width: 380px) { .stats-bar { grid-template-columns: repeat(3, 1fr); } }`)  
En lugar de colapsar a 1 o 2 columnas, la media query en 380 px mantiene las 3 columnas. En un iPhone SE (320 px) los 3 stat-items quedan a ~93 px cada uno, el `.stat-numero` de 1.2rem es funcional pero los labels se cortan.

---

## 4. Lista de Fixes — Ordenada por Prioridad

### FIX 1 — CRÍTICO: Eliminar `grid-template-columns:1fr 1fr` del style inline en `registro.html`
**Archivo:** `registro.html`, línea con `id="grid-principal"`  
**Cambio:** quitar `grid-template-columns:1fr 1fr` del atributo `style` inline. Dejar que lo controle exclusivamente el CSS (`styles.css` ya tiene la regla correcta + la media query a 700px).  
**Resultado:** el grid colapsa a 1 columna por CSS sin depender de JS.
```html
<!-- ANTES -->
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;" id="grid-principal">

<!-- DESPUÉS -->
<div style="display:grid;gap:12px;margin-top:12px;" id="grid-principal">
```

### FIX 2 — CRÍTICO: Corregir font-size de inputs para evitar zoom en iOS
**Archivos:** `css/styles.css`  
**Cambio:** en la regla global de inputs, cambiar `font-size: 0.9rem` a `font-size: 1rem` (16 px exactos). Esto afecta todos los inputs del sistema y elimina el zoom automático en iOS.  
Alternativamente, agregar solo para dispositivos táctiles con una media query:
```css
/* En la regla global de inputs (actualmente font-size: 0.9rem) */
input, select, textarea,
.form-grupo input[type="text"],
/* ... (resto de selectores) */ {
  font-size: 1rem;   /* era 0.9rem — iOS hace zoom con < 16px */
}
```
También actualizar `.hist-filtro input, .hist-filtro select` que tiene `font-size: 0.84rem`:
```css
.hist-filtro input,
.hist-filtro select {
  font-size: 1rem;   /* era 0.84rem */
}
```

### FIX 3 — CRÍTICO: Agregar indicador visual de scroll horizontal en la tabla de historial (móvil)
**Archivo:** `css/styles.css` y `historial.html`  
**Cambio:** en la media query `@media (max-width: 700px)`, agregar un indicador de que la tabla tiene scroll. La forma más simple es agregar una sombra lateral al contenedor para indicar que hay más contenido:
```css
@media (max-width: 700px) {
  .hist-tabla-contenedor {
    /* Gradiente en el borde derecho como señal visual de scroll */
    background:
      linear-gradient(to right, white 30%, rgba(255,255,255,0)),
      linear-gradient(to right, rgba(0,0,0,0.08), rgba(0,0,0,0)) right;
    background-size: 40px 100%, 10px 100%;
    background-attachment: local, scroll;
    background-repeat: no-repeat;
  }
  /* Reducir min-width de la tabla para que quepan las columnas más importantes */
  .hist-tabla { min-width: 700px; }  /* era 880px en esta media query */
}
```

### FIX 4 — CRÍTICO: Garantizar `padding-bottom` del body cuando la barra de selección está visible
**Archivo:** `css/styles.css`  
**Cambio:** dar a `.hist-barra-seleccion` una altura mínima conocida y en la JS función `ajustarPaddingBarra()` leer `offsetHeight` tras un `requestAnimationFrame` para que la altura esté calculada. Como fix CSS adicional:
```css
@media (max-width: 600px) {
  .hist-barra-seleccion {
    min-height: 60px;  /* garantiza al menos 60px aunque los botones estén en una línea */
  }
}
```

### FIX 5 — CRÍTICO: Ocultar/colapsar header-nav en tablets (601px–767px)
**Archivo:** `css/styles.css`  
**Cambio:** extender la media query que oculta `.header-nav` hasta 767px (antes solo hasta 600px) o convertirla en un menú hamburguesa. Fix mínimo:
```css
/* Era: @media (max-width: 600px) { .header-nav { display: none; } } */
@media (max-width: 767px) {
  .header-nav { display: none; }
  /* También ajustar el header-texto para que aproveche el espacio libre */
  .header-texto h1 { max-width: none; }
}
```

### FIX 6 — MENOR: Agrandar área de toque de los checkboxes en historial
**Archivo:** `css/styles.css`  
**Cambio:** wrappear los checkboxes en un `<label>` con padding, o aplicar área de toque mínima:
```css
.hist-check-fila {
  width: 18px;
  height: 18px;
  cursor: pointer;
  /* Área de toque extendida: */
  padding: 10px;
  margin: -10px;
}
/* En la celda, aumentar padding: */
.hist-col-check {
  width: 44px;   /* era 36px */
  padding: 0;
}
```

### FIX 7 — MENOR: Aumentar altura del canvas de firma en móvil
**Archivo:** `registro.html` (canvas-firma-modal, height 130) y `cierre.html` (canvas-capacitador, height 120)  
**Cambio:** cambiar la altura del canvas según el ancho disponible en JS, o aumentar el valor fijo a 160 px para dar más espacio de firma en celulares.

### FIX 8 — MENOR: Corregir toast container en móvil
**Archivo:** `css/styles.css`  
**Cambio:**
```css
@media (max-width: 600px) {
  .toast-container {
    left: 8px;
    right: 8px;
    top: 68px;
  }
  .toast {
    min-width: 0;
    max-width: 100%;
  }
}
```

### FIX 9 — MENOR: Colapsar stats-bar a 1 o 2 columnas en pantallas muy pequeñas
**Archivo:** `css/styles.css`  
**Cambio:**
```css
@media (max-width: 380px) {
  .stats-bar { grid-template-columns: repeat(2, 1fr); }  /* era repeat(3, 1fr) */
  .stat-numero { font-size: 1.3rem; }
}
```

---

## 5. Resumen de Verificación por Archivo

| Archivo | viewport correcto | theme-color | Nav en móvil | Inputs font-size | Tablas overflow-x | Grid colapsa |
|---|---|---|---|---|---|---|
| index.html | ✅ | ✅ #1B3A6B | N/A (home) | N/A | N/A | N/A |
| registro.html | ✅ | ✅ | ✅ oculto en CSS | ⚠️ 0.9rem hereda | ✅ wrapper overflow-x:auto | ⚠️ inline style sobreescribe |
| cierre.html | ✅ | ✅ | ✅ oculto en CSS | ⚠️ 0.9rem hereda | N/A | ✅ |
| historial.html | ✅ | ✅ | ⚠️ 4 botones, solo oculto en <600px | ⚠️ filtros 0.84rem | ✅ overflow-x:auto presente | N/A |
| personal.html | ✅ | ✅ | ⚠️ 4 botones, solo oculto en <600px | ⚠️ 0.9rem hereda | ✅ wrapper overflow-x:auto | N/A |
| configuracion.html | ✅ | ✅ | ⚠️ 4 botones, solo oculto en <600px | ⚠️ 0.9rem hereda | N/A | ✅ flex-wrap:wrap |

**Leyenda:** ✅ correcto · ⚠️ problema identificado

---

## 6. Conclusión

Los cinco fixes críticos (FIX 1–5) resolverán los problemas más visibles que reporta el usuario. El más impactante en iOS es el FIX 2 (font-size de inputs), que causa zoom automático en cada campo y da la sensación de que "la app no abre bien". El FIX 1 soluciona el layout apilado en `registro.html`. Los FIX 3–5 mejoran historial y navegación en tablets.

Ninguno de los problemas identificados requiere cambios de arquitectura: todos son correcciones de CSS y un atributo HTML inline. El tiempo estimado de implementación es menos de 2 horas para los 5 fixes críticos.
