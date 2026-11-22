# Auditoría de Rediseño UI/UX — Sistema de Charlas APTIM PERÚ S.A.C.

Fecha del análisis: 2024  
Auditor: Agente de investigación READ-ONLY  
Base del proyecto: `c:\Users\Usuario\OneDrive\Documentos\REGISTRO DE ASISTENCIA DE CHARLAS DE 5 MIN DIARIAS\sistema\`

---

## RESUMEN EJECUTIVO

El sistema es una PWA (Progressive Web App) construida con HTML/CSS/JS puro, sin framework frontend. Usa Firebase Firestore como base de datos en la nube. Tiene 6 páginas HTML, 1 hoja de estilos global y 6 archivos JS. La estética actual ya usa azul corporativo y grises, pero mezcla emojis decorativos en botones y encabezados. **No existe campo `area` en la lista maestra de personal, solo el campo `empresa` que contiene el área codificada** (ej. `'APTIM / SS.GG'`). No hay sistema de sonido/audio. No hay firma permanente guardada por DNI en Firestore. La contraseña EHS se guarda únicamente en `localStorage`, lo que significa que **no se sincroniza entre dispositivos**. El Service Worker está en versión de caché `charlas-aptim-v57` aunque el comentario de cabecera dice `v54`.

---

## 1. LISTA COMPLETA DE ARCHIVOS HTML

| Archivo | Ruta completa | Propósito |
|---|---|---|
| `index.html` | `/index.html` | Menú principal / splash screen |
| `registro.html` | `/registro.html` | Registro de asistentes en tiempo real (escáner + búsqueda) |
| `cierre.html` | `/cierre.html` | Datos de la charla + firma del capacitador + generación PDF |
| `historial.html` | `/historial.html` | Historial de charlas (protegido por contraseña EHS) |
| `personal.html` | `/personal.html` | Gestión de la lista maestra de personal |
| `configuracion.html` | `/configuracion.html` | Cambio de contraseña EHS + accesos rápidos |

---

## 2. IDs Y CLASES CSS CRÍTICAS (FUNCIONALES — NO CAMBIAR)

### index.html
- `id="btn-nueva-charla"` — el `onclick` de este botón llama `verificarCharlaPendiente(event)`
- `id="modal-pendiente"` — modal de charla pendiente, controlado por `style.display`
- `id="pendiente-info"` — párrafo con texto dinámico de asistentes pendientes

### registro.html
- `id="video-scanner"` — elemento `<video>` que usa `Scanner.iniciar()`
- `id="scanner-area"` — contenedor del escáner (`.scanner-area`)
- `id="scanner-status"` — texto de estado del escáner, actualizado por código
- `id="btn-camara"` — botón pausar/reanudar, texto cambiado por JS
- `id="input-busqueda"` — input de búsqueda, dispara `buscarTrabajador()`
- `id="resultados-busqueda"` — dropdown de resultados (`.buscador-resultados`)
- `id="input-dni-directo"` — input DNI manual, conectado a `Scanner.conectarInputUSB()`
- `id="resultado-scan"` — div que muestra la tarjeta del trabajador escaneado
- `id="stat-registrados"`, `id="stat-pagina"`, `id="stat-total-paginas"` — contadores stats
- `id="indicador-pagina"` — badge "Pág X de Y"
- `id="tbody-asistentes"` — `<tbody>` de la tabla de asistentes, regenerado por `actualizarTabla()`
- `id="grid-principal"` — grid de 2 columnas, ajustado en resize por `ajustarLayout()`
- `id="modal-firma"` — modal firma del trabajador (`.modal-fondo`)
- `id="canvas-firma-modal"` — canvas de firma, inicializado por `Firma.init()`
- `id="area-firma-modal"` — wrapper del canvas, recibe clase `.tiene-firma`
- `id="modal-nombre"`, `id="modal-detalle"` — textos del modal de firma
- `id="modal-manual"` — modal de trabajador no encontrado
- `id="modal-dni-desconocido"` — span con el DNI desconocido
- `id="input-nombre-manual"`, `id="input-empresa-manual"`, `id="input-cargo-manual"` — campos del modal manual
- `id="toast-container"` — contenedor de toasts
- `name="metodo"` (radio buttons en `<input type="radio">`) — selector Solo Timestamp / Firma en Pantalla
- `id="opt-timestamp"`, `id="opt-firma"` — labels de los radio buttons de método

### cierre.html
- `id="fecha"`, `id="sede"`, `id="horas"`, `id="tema"`, `id="capacitador"` — inputs del formulario
- `id="tipo-actividad"` — contenedor de checkboxes de tipo de actividad (`.check-item`)
- `id="otros-wrap"`, `id="otros-texto"` — campo "Otros" condicional
- `id="canvas-capacitador"` — canvas de firma del capacitador, inicializado por `Firma.init()`
- `id="firma-cap-area"` — wrapper del canvas capacitador, recibe `.tiene-firma`
- `id="firma-cap-error"` — mensaje de error de firma
- `id="resumen-total"`, `id="resumen-paginas"` — resumen de asistentes
- `id="overlay-carga"` — overlay de generación de PDF
- `id="texto-carga"`, `id="subtexto-carga"` — textos del overlay
- `id="modal-nueva-charla"` — modal post-PDF "¿Nueva charla con misma lista?"
- `id="tema-error"`, `id="cap-error"` — mensajes de error de validación
- `id="header-sub"` — subtítulo del encabezado

### historial.html
- `id="pantalla-login"` — pantalla de acceso EHS
- `id="pantalla-historial"` — pantalla principal (clase `.oculto` la oculta)
- `id="input-pass"` — input de contraseña EHS
- `id="pass-error"` — mensaje de error de contraseña
- `id="lista-charlas"` — contenedor donde se renderiza la lista
- `id="estado-vacio"` — div de estado vacío
- `id="filtro-texto"`, `id="filtro-mes"`, `id="filtro-estado"` — filtros
- `id="stat-total-charlas"`, `id="stat-total-asistentes"`, `id="stat-este-mes"` — stats
- `id="stats-historial"` — barra de estadísticas
- `id="modal-detalle"` — modal de detalle de charla
- `id="detalle-contenido"` — contenido del modal de detalle
- `id="modal-eliminar-charla"`, `id="eliminar-charla-info"` — modal eliminar
- `id="modal-cambio-pass"` — modal cambio de contraseña
- `id="pass-actual"`, `id="pass-nueva"`, `id="pass-confirmar"` — inputs cambio de pass
- `id="pass-cambio-error"` — error del cambio de pass
- `id="overlay-hist"`, `id="texto-carga-hist"` — overlay de carga

### personal.html
- `id="tabla-personal"`, `id="tbody-personal"` — tabla de personal, regenerada por `renderizar()`
- `id="buscador"` — input de búsqueda, dispara `filtrar()`
- `id="total-txt"` — texto con total de trabajadores
- `id="modal-personal"` — modal agregar/editar
- `id="modal-titulo-personal"` — título del modal (cambia entre Agregar/Editar)
- `id="p-nombre"`, `id="p-dni"`, `id="p-empresa"`, `id="p-cargo"` — campos del formulario
- `id="p-nombre-err"`, `id="p-dni-err"`, `id="p-cargo-err"` — mensajes de error
- `id="modal-eliminar"`, `id="eliminar-nombre"` — modal confirmar eliminar

### configuracion.html
- `id="pass-actual"`, `id="pass-nueva"`, `id="pass-confirmar"` — campos cambio de pass
- `id="pass-error"` — mensaje de error
- `id="pass-ok"` — mensaje de éxito
- `id="total-personal-txt"` — texto con total de trabajadores

### Clases CSS críticas (usadas por JS)
| Clase | Uso funcional |
|---|---|
| `.modal-fondo` | Modales — JS agrega/quita `.visible` para mostrar/ocultar |
| `.modal-fondo.visible` | Estado visible del modal |
| `.oculto` | `display:none !important` — usado para ocultar secciones enteras |
| `.check-item` | Checkboxes de tipo de actividad — JS agrega `.marcado` |
| `.check-item.marcado` | Estado seleccionado del checkbox |
| `.buscador-resultados` | Dropdown de búsqueda — JS agrega `.visible` |
| `.buscador-resultados.visible` | Estado visible del dropdown |
| `.firma-wrap` | Wrapper del canvas de firma |
| `.firma-wrap.tiene-firma` | Estado "tiene trazo" — cambia borde a verde |
| `.error-msg` | Mensajes de error — JS agrega `.visible` |
| `.error-msg.visible` | Estado visible del error |
| `.trabajador-card` | Tarjeta de resultado de escaneo |
| `.trabajador-card.error-card` | Tarjeta roja (error) |
| `.trabajador-card.advertencia-card` | Tarjeta amarilla (advertencia) |
| `.spinner` | Animación de carga |
| `.toast` | Toast de notificación |
| `.badge-hora` | Badge de hora en tabla |

---

## 3. PALETA DE COLORES, FUENTES, COMPONENTES (css/styles.css)

### Variables CSS raíz (`:root`)
```css
--azul:        #1a3a5c   /* azul oscuro corporativo — headers, títulos */
--azul-medio:  #2563a8   /* azul medio — botón primario, gradiente */
--azul-claro:  #3b82f6   /* azul claro — focus, bordes activos */
--verde:       #16a34a   /* verde — éxito, confirmación */
--verde-claro: #22c55e   /* verde claro — tarjeta trabajador escaneado */
--rojo:        #dc2626   /* rojo — error, eliminar */
--naranja:     #ea580c   /* naranja — advertencia, estado abierta */
--amarillo:    #d97706   /* amarillo — advertencia media */
--gris-oscuro: #1f2937   /* texto principal */
--gris-medio:  #6b7280   /* texto secundario */
--gris-claro:  #f3f4f6   /* fondo alterno, botón gris */
--gris-borde:  #d1d5db   /* bordes de inputs */
--blanco:      #ffffff
--sombra:      0 2px 12px rgba(0,0,0,0.12)
--sombra-lg:   0 4px 24px rgba(0,0,0,0.18)
--radio:       12px       /* border-radius general */
--radio-sm:    8px        /* border-radius pequeño */
--fuente:      'Segoe UI', Arial, sans-serif
```

**Fondo de body:** `#e8edf5` (azul grisáceo muy claro)  
**Fondo de index.html:** gradiente `linear-gradient(160deg, #1a3a5c 0%, #2563a8 100%)`

### Clases de botones
- `.btn` — base: flex, gap 8px, padding 13px 24px, font-weight 600
- `.btn-primario` — fondo `--azul-medio`, texto blanco
- `.btn-verde` — fondo `--verde`, texto blanco
- `.btn-rojo` — fondo `--rojo`, texto blanco
- `.btn-naranja` — fondo `--naranja`, texto blanco
- `.btn-gris` — fondo `--gris-claro`, texto `--gris-oscuro`, borde gris
- `.btn-bloque` — `width:100%`
- `.btn-grande` — padding 16px 28px, font-size 1.05rem
- `.btn-chico` — padding 8px 14px, font-size 0.82rem
- `.btn-nav` — botones del header nav (fondo semi-transparente blanco)
- `.btn-nav.activo` — estado activo del botón nav

### Cards
- `.card` — fondo blanco, border-radius 12px, sombra, padding 24px
- `.card-titulo` — font-size 1rem, bold, color `--azul`, border-bottom gris, flex con gap 8px

### Modales
- `.modal-fondo` — `position:fixed; inset:0; background:rgba(0,0,0,0.55); z-index:500; display:none`
- `.modal-fondo.visible` → `display:flex`
- `.modal` — fondo blanco, max-width 460px, padding 24px, animación `modalIn`

### Header
- `.header` — `background: linear-gradient(135deg, #1a3a5c 0%, #2563a8 100%)`, sticky, z-index 100
- `.header-logo` — emoji/imagen, font-size 28px
- `.header-texto h1` — 1rem, bold
- `.header-texto p` — 0.75rem, opacity 0.85

---

## 4. ESTRUCTURA DEL OBJETO PERSONAL (js/firestore.js)

### Campos de la lista maestra (`LISTA_MAESTRA_INICIAL`)
```js
{
  dni:     '22251089',           // string, 8 dígitos (clave primaria en Firestore)
  nombre:  'AVILES SAIRITUPAC MARIO ENRIQUE', // string, MAYÚSCULAS
  empresa: 'APTIM / SS.GG',     // string — combina empresa y área
  cargo:   'Técnico Civil',      // string
  activo:  true                  // boolean
}
```

Campos agregados por Firestore al guardar: `creadoEn` (serverTimestamp) y `actualizadoEn`.

### ⚠️ Campo `area` — NO EXISTE
**No hay campo `area` separado** en ningún documento de personal. El área está embebida en el campo `empresa` como sufijo después de `/`: `'APTIM / SS.GG'`, `'APTIM / MEC'`, etc. — pero actualmente **todos los 74 trabajadores de la lista maestra tienen `empresa: 'APTIM / SS.GG'`** (Servicios Generales). No hay trabajadores de Mecánica, Instrumentación, Electricidad, etc. en la lista inicial.

### ⚠️ Campo `firma` — NO EXISTE en la colección `personal`
No hay campo de firma guardada por DNI en el objeto de personal. Las firmas solo se guardan por asistencia individual en la colección `asistencias` (campo `firma`: dataURL PNG o `'__timestamp__'`).

---

## 5. js/firma.js — ¿Tiene función para guardar firma permanente?

**No.** `firma.js` gestiona exclusivamente el pad de dibujo canvas (trazos en tiempo real). Sus funciones públicas son:
- `Firma.init(canvasId, opciones)` — inicializa el canvas
- `Firma.limpiar(canvasId)` — borra el canvas
- `Firma.obtenerDataURL(canvasId)` — retorna PNG dataURL del trazo actual
- `Firma.tieneFirma(canvasId)` — boolean de si hay trazo
- `Firma.initModal(canvasId, altura, callback)` — alias de init para modal
- `Firma.ajustarCanvas(canvasId)` — reajusta dimensiones
- `Firma.registrarHuella(userId)` / `Firma.verificarHuella(userId)` — WebAuthn (biometría), guardado en `localStorage`, no en Firestore

**No existe ninguna función** para guardar la firma como campo persistente por DNI en Firestore. Las firmas se guardan en cada `asistencia` individual, no en el perfil del trabajador.

---

## 6. FLUJO DE FIRMA EN registro.html

### Variable `firma` en la colección `asistencias`
El campo `firma` del documento de asistencia puede tener tres valores:
- `'__timestamp__'` — el trabajador se registró sin firmar (Solo Timestamp)
- `'__huella__'` — reservado para biometría WebAuthn (mencionado en historial.html pero no implementado activamente)
- `<dataURL PNG>` — imagen base64 de la firma dibujada en canvas

### Flujo "Solo Timestamp"
1. El supervisor selecciona el radio `value="timestamp"` (ID del label: `id="opt-timestamp"`)
2. Al escanear/buscar un DNI → `procesarDNI(dni)` → verifica duplicado local → busca en Firestore
3. Si se encuentra → `procesarRegistro(trabajador)` → como `metodo === 'timestamp'` → llama `guardarAsistencia(trabajador, '__timestamp__')`
4. Se guarda en Firestore con `firma: '__timestamp__'`
5. En la tabla aparece el ícono ⏱ y la hora como `badge-hora`

### Flujo "Firma en Pantalla"
1. El supervisor selecciona el radio `value="firma"` (ID del label: `id="opt-firma"`)
2. Al escanear/buscar → mismo flujo hasta `procesarRegistro(trabajador)`
3. Como `metodo === 'firma'` → `trabajadorPendiente = trabajador` → `abrirModalFirma(trabajador)`
4. Se abre `id="modal-firma"` con canvas `id="canvas-firma-modal"`
5. El trabajador firma con el dedo en el canvas
6. Al pulsar "Confirmar" → `Firma.obtenerDataURL('canvas-firma-modal')` → `guardarAsistencia(trabajadorPendiente, firmaData)`
7. Se guarda en Firestore con `firma: '<dataURL PNG>'`
8. En la tabla aparece el ícono ✍️

### Resultado del escaneo visible
Después de cada registro exitoso se llama `mostrarResultado({ tipo:'exito', icono:'✅', titulo: trabajador.nombre, mensaje: cargo + ' · ' + hora })` que renderiza una `.trabajador-card` en `id="resultado-scan"` durante 4 segundos. El `scanner-status` también se actualiza con el nombre + hora.

### Trabajador no encontrado
Si el DNI no está en Firestore → se abre `id="modal-manual"` con campos nombre, empresa, cargo. Al confirmar → `procesarRegistro(trabajadorPendiente)` continúa el flujo normal. **El trabajador no se guarda en la lista maestra** (colección `personal`), solo queda en la asistencia.

---

## 7. CAMPOS DEL FORMULARIO DE AGREGAR TRABAJADOR (personal.html)

El modal `id="modal-personal"` tiene estos campos:
1. **Apellidos y Nombres** (`id="p-nombre"`) — obligatorio, `text-transform:uppercase`
2. **DNI** (`id="p-dni"`) — obligatorio, `inputmode="numeric"`, máximo 12 caracteres
3. **Empresa / Área** (`id="p-empresa"`) — valor por defecto `'APTIM / SS.GG'`, no obligatorio
4. **Cargo** (`id="p-cargo"`) — obligatorio

**No hay campo `area` separado.** El área se escribe libremente en "Empresa / Área".

---

## 8. CAMPO `area` EN LA LISTA MAESTRA — CONFIRMACIÓN

**No existe.** La lista maestra (`LISTA_MAESTRA_INICIAL` en `firestore.js`) tiene 74 entradas, todas con `empresa: 'APTIM / SS.GG'`. No hay registros de otras áreas (MEC, INST, ELE, REP, PROY, EHS). Para implementar el filtro por área del rediseño se deberá:
1. Agregar campo `area` al objeto de personal en Firestore
2. Migrar los 74 trabajadores actuales asignándoles `area: 'SS.GG'`
3. Actualizar el formulario de personal para incluir un selector de área
4. Actualizar `guardarPersonal()` para guardar el nuevo campo

---

## 9. SISTEMA DE SONIDO/AUDIO

**No existe ningún sistema de audio** en el proyecto. No hay:
- Objetos `AudioContext` ni `Web Audio API`
- Elementos `<audio>` en ningún HTML
- Archivos de sonido en `assets/`
- Llamadas a `.play()` en ningún JS

El pitido de registro mencionado en el diseño es una funcionalidad nueva a implementar desde cero. Se recomienda usar Web Audio API (sin archivo externo):

```js
function emitirPitido() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type = 'sine'; osc.frequency.setValueAtTime(880, ctx.currentTime);
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.4);
}
```
⚠️ Los navegadores móviles bloquean `AudioContext` hasta que el usuario interactúa. Se debe llamar al pitido únicamente dentro de un evento de usuario (clic, touch, keydown) — el escaneo de fotocheck ya es un evento de usuario si se origina desde el teclado físico del escáner USB.

---

## 10. SERVICE WORKER — VERSIÓN

**Versión del caché:** `'charlas-aptim-v57'` (constante `CACHE_NAME` en `service-worker.js`)  
**Comentario de cabecera del archivo:** `service-worker.js v54` (desincronizado)  
**Referencia en `index.html`:** limpia cualquier caché que no sea `'charlas-aptim-v57'`  
**Referencia en `configuracion.html`:** "Versión: v54"  

La discrepancia entre el número de versión en el comentario (v54) y el nombre del caché (v57) indica que el caché se incrementó manualmente tres veces sin actualizar el comentario. No hay impacto funcional, pero conviene unificarlos.

---

## CONCLUSIONES Y RECOMENDACIONES PARA EL REDISEÑO

### Lo que se puede cambiar libremente (solo visual)
- Colores en `:root` — reemplazar la paleta entera
- Gradiente del header y del `body` de `index.html`
- Texto de los `<span class="icono">` en botones, card-titulos y nav — reemplazar emojis por SVG inline o iconfonts
- `font-family` en `--fuente`
- Padding, border-radius de cards y botones
- `background` del body (actualmente `#e8edf5`)
- Texto de las labels y descripciones de los métodos (desde `'Firma en Pantalla'` → `'Registro Automático con firma'`)
- Footer nuevo: agregar `<footer>` antes de `</body>` en cada HTML

### Lo que requiere lógica nueva (no solo CSS)
1. **Campo `area` en personal**: nuevo campo en Firestore + migración de 74 registros + selector en formulario + filtro en búsqueda
2. **Firma permanente por DNI** (Caso A/B/C del diseño): guardar `firmaDataURL` en la colección `personal` al momento del registro — nueva función `guardarFirmaPersonal(dni, dataURL)` en `firestore.js`
3. **Selector de área en Método de Registro**: nuevo `<select>` en `registro.html` que filtre `listaPersonalMemoria` por área antes de buscar
4. **Flash de registro**: nuevo overlay/div de texto grande que aparece ~1.4s con nombre + "REGISTRADO" — se activa desde `guardarAsistencia()`
5. **Pitido**: Web Audio API, activar desde `guardarAsistencia()` (ver snippet anterior)
6. **"Ojito" en contraseñas**: agregar `<button>` toggle `type="password"` ↔ `type="text"` junto a cada input de contraseña en `historial.html` y `configuracion.html`
7. **Sincronización de contraseña EHS**: actualmente en `localStorage` → debe migrar a Firestore colección `config` doc `ehs_pass` para que se sincronice entre dispositivos; actualizar `verificarEHS()` y `cambiarPassEHS()` en `firestore.js`
8. **Iluminación al clic**: CSS — agregar `transition` y `:active` / `box-shadow` en regla `.btn:active` y en inputs

### Decisiones de implementación críticas
- **Emojis en JS**: muchos íconos están hardcoded en strings JS (ej. `'✅ Cerrada'`, `'⏳ Abierta'`). Si se reemplazan en HTML pero no en JS, quedarán inconsistentes. El rediseño debe reemplazarlos también en los templates JS inline de `registro.html`, `historial.html` y `personal.html`.
- **El campo `empresa` vs `area`**: el código usa `empresa` para mostrar en la tabla del PDF y en las asistencias. Si se agrega `area`, hay que decidir qué va al PDF. La solución más compatible es agregar `area` como campo nuevo sin tocar `empresa`.
- **Conteo de páginas**: la constante 20 (asistentes por página) está en múltiples lugares: `app.js:calcularPaginas()`, `cierre.html:calcularPaginas()`, `pdf.js` (no leído pero referenciado). Consistencia necesaria.
- **Contraseña en localStorage**: el modal de cambio de contraseña en `historial.html` llama `DB.ehs.cambiarPass()` que solo escribe en `localStorage`. Si se abre en otro dispositivo, tendrá la contraseña por defecto (`aptimehs2024`). Migrar a Firestore es recomendado pero es un cambio de comportamiento visible para el usuario.
