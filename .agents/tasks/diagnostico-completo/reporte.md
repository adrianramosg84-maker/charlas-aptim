# Diagnóstico Técnico Completo — Sistema APTIM Charlas de 5 Min

**Proyecto:** PWA de registro de asistencia para APTIM PERÚ S.A.C.
**Ruta local:** `c:\Users\Usuario\OneDrive\Documentos\REGISTRO DE ASISTENCIA DE CHARLAS DE 5 MIN DIARIAS\sistema\`
**URL:** charlas-aptim.firebaseapp.com
**Versión de caché actual (real):** `charlas-aptim-v70`
**Modalidad:** Investigación READ-ONLY (no se modificó ni desplegó nada)
**Fecha del diagnóstico:** sobre el estado actual del repositorio

---

## 1. Resumen ejecutivo

El sistema es una PWA multipágina (6 HTML) construida con HTML/CSS/JS puro y Firebase Firestore, sin framework ni backend propio. Funcionalmente cubre el flujo completo: `index → registro (escanear/buscar) → cierre (datos + capacitador + PDF) → historial`, e incluye las características que el usuario fue pidiendo a lo largo del proyecto: selector de área con filtrado (HSE = todas, otras = filtra), firma permanente por DNI (Caso A/B/C), búsqueda por DNI cuando el método es firma, pitido de confirmación, duplicar charla con misma lista, y gestión de áreas + carga masiva Excel.

Las **funcionalidades críticas operan correctamente** en el estado actual del código: el flujo de firma permanente (Caso A reutiliza, Caso B pide y guarda, Caso C timestamp), el filtrado por área en la búsqueda, el render del área en el PDF (`SEDE / ÁREA`), la paginación del PDF (20 por hoja) y la copia de lista para una nueva charla. Los problemas reportados por el usuario en mensajes previos ("no graba la firma", "falla la búsqueda por nombres") están **resueltos** en el código actual.

El diagnóstico se concentra entonces en tres frentes reales:

1. **Seguridad — CRÍTICO.** Todas las colecciones de Firestore y Storage tienen reglas `allow read, write: if true`. La "contraseña HSE" se guarda en texto plano en `config/ehs` y es legible por cualquiera, por lo que no protege nada: los DNIs (dato personal sensible en Perú) y las firmas quedan expuestos públicamente a quien conozca la configuración de Firebase (que está embebida en `firestore.js`).
2. **Inconsistencias de versión.** `configuracion.html` muestra "Versión: v54" pero el caché real es `v70`; el comentario de cabecera de `service-worker.js` también dice `v54`. Esos tres números no coinciden entre sí.
3. **Código muerto y datos expuestos.** `js/email.js` (con credenciales EmailJS hardcodeadas) y las funciones WebAuthn (`registrarHuella`/`verificarHuella`) no se usan en ninguna página. La constante `EMPRESA` de `app.js` (con `fechaAprobacion: '16/06/2026'`, fecha futura) tampoco se usa. La carpeta `.agents/` (auditorías internas) no está excluida del deploy y se publicaría en Hosting.

No se encontraron bugs que rompan el flujo principal. Los problemas restantes son de higiene de datos (charlas "abiertas" huérfanas que se acumulan), UX (validación de DNI laxa, navegación inconsistente, método no restaurado al volver) y consistencia visual (`theme-color` distinto en `index.html`).

---

## 2. Bugs críticos

### 2.1 Reglas de Firestore totalmente abiertas (seguridad)
- **Archivo:** `firestore.rules` (líneas 4-31)
- **Hallazgo:** Las seis colecciones — `personal`, `charlas`, `asistencias`, `config`, `areas`, `firmas` — usan `allow read, write: if true`. No hay ninguna regla de autenticación.
- **Impacto:** La configuración de Firebase (API key, projectId) está embebida en `js/firestore.js` (`FIREBASE_CONFIG`, líneas ~10-17), lo cual es normal para una web de Firebase, **pero** combinado con reglas abiertas significa que cualquier persona con esa configuración pública puede leer, escribir, modificar y **borrar** toda la base de datos desde la consola o un script. En particular:
  - `personal` contiene **DNIs** (identificador personal sensible en Perú) y nombres de 73 trabajadores.
  - `firmas` contiene las firmas base64 de cada persona.
  - `config/ehs` contiene la contraseña HSE en texto plano.
- **Recomendación:** Implementar reglas reales. Como mínimo, `personal`/`firmas` deberían ser `allow read: if request.auth != null` (o vía un token/rol), y las escrituras limitadas a roles administradores. Si la app es "interna" sin login, al menos restringir `config` (contraseña) a `allow read: if false` salvo verificación, y nunca almacenar contraseñas en texto plano.

### 2.2 La "contraseña HSE" no protege nada
- **Archivos:** `js/firestore.js` (`verificarHSE`, `cambiarPassHSE`), `historial.html` (login), `configuracion.html`.
- **Hallazgo:** `verificarHSE` compara la contraseña ingresada contra `config/ehs.password` (texto plano) con *fallback* a `localStorage` y al valor por defecto `'aptimehs2024'`. Por las reglas abiertas (2.1), cualquiera puede leer el documento `config/ehs` y obtener la contraseña directamente. Adicionalmente, la contraseña por defecto `aptimehs2024` **se muestra en texto plano** en las pantallas de login:
  - `historial.html` (pantalla de acceso): "Contraseña por defecto: `aptimehs2024`".
  - `configuracion.html`: "Contraseña por defecto: `aptimehs2024`".
- **Impacto:** El historial (con DNIs y firmas) es accesible sin credencial real. La "protección" es cosmética.
- **Recomendación:** No mostrar la contraseña por defecto en la UI. Hashear la contraseña antes de guardarla (la verificación compararía hashes, no el texto). Restringir la lectura de `config/ehs` en las reglas. Considerar Firebase Auth para el acceso HSE.

### 2.3 Reglas de Storage abiertas (y sin uso)
- **Archivo:** `storage.rules` (líneas 3-7): `allow read: if true; allow write: if true;`
- **Hallazgo:** Las reglas abren `/charlas/{archivo}` a todo el mundo, pero `firestore.js` **nunca llama a `firebase.storage()`** (las firmas se guardan como base64 en Firestore, no en Storage). Es configuración muerta y, de usarse, sería insegura.
- **Recomendación:** Eliminar o asegurar las reglas de Storage según el uso real.

---

## 3. Bugs menores

### 3.1 Charlas "abiertas" huérfanas se acumulan
- **Archivos:** `index.html` (`verificarCharlaPendiente`, línea ~99; `nuevaCharla`), `registro.html` (`guardarAsistencia` crea la charla con `estado:'abierta'` en el primer asistente), `cierre.html` (solo pasa a `'cerrada'` al generar PDF).
- **Hallazgo:** Una charla se crea en Firestore (estado `abierta`) al registrar el primer asistente. Si el usuario abandona sin pasar por `cierre.html` (cierra el navegador, va a otra sección), la charla queda `abierta` para siempre. `verificarCharlaPendiente` solo ofrece **la primera** charla abierta con asistentes (`charlas.find(c => c.estado === 'abierta' && (c.totalAsistentes || 0) > 0)`); las demás quedan huérfanas. La opción "Iniciar charla nueva" (`nuevaCharla`) **no cierra ni elimina** la charla pendiente anterior, que queda visible en el historial como "Abierta".
- **Impacto:** El historial se llena de charlas "Abierta" que nunca se completaron; confusión y ruido en los datos.
- **Recomendación:** Al iniciar una charla nueva con una pendiente existente, ofrecer cerrar/descartar la anterior. O incluir un filtro/botón "limpiar charlas abiertas huérfanas" en el historial.

### 3.2 El filtro de área NO se aplica al escanear/DNI directo
- **Archivo:** `registro.html` (`procesarDNI` vs `buscarTrabajador`, líneas ~635-642).
- **Hallazgo:** La validación de área (HSE = todas, otra área = filtra) **solo** se aplica en la búsqueda por nombre (`buscarTrabajador`). El escáner y el campo "Ingresar DNI directo" (`procesarDNI`) buscan en `listaPersonalMemoria` por DNI **sin** verificar el área, así que un trabajador de otra área puede registrarse escaneando su fotocheck aunque haya un área específica seleccionada.
- **Impacto:** Inconsistencia entre los dos caminos de registro. Puede ser intencional (el escaneo siempre funciona), pero difiere del comportamiento del buscador.
- **Recomendación:** Decidir la política y unificarla. Si el área debe respetarse siempre, aplicar el filtro también en `procesarDNI` y advertir/confirmar al escanar un DNI fuera de área.

### 3.3 Validación de DNI laxa e inconsistente
- **Archivos:** `registro.html` (`input-dni-directo`: `maxlength="12"` `inputmode="numeric"`; `procesarDNI` rechaza `dni.length < 6`), `js/scanner.js` (`manejarResultado` acepta 6-12 dígitos), `personal.html` (`p-dni`: `maxlength="12"`), `cierre.html` (`cap-dni`: solo `inputmode="numeric"`, **sin `maxlength`**).
- **Hallazgo:** El DNI peruano tiene 8 dígitos, pero el sistema acepta entre 6 y 12 en el escaneo y permite 12 en los campos manuales; el DNI del capacitador (`cierre.html`) no tiene límite de longitud. No hay validación de exactamente 8 dígitos en ningún punto de entrada.
- **Impacto:** DNIs mal escaneados o con dígitos extra se aceptan; posible registro erróneo.
- **Recomendación:** Estandarizar la validación (p. ej. 8 dígitos para DNI, con manejo aparte para CE si aplica) en todos los puntos de entrada y aplicar el mismo `maxlength`.

### 3.4 "Completar charla" desde el historial reutiliza `registro_area`/`registro_metodo` stale
- **Archivo:** `historial.html` (`completarCharla` solo hace `sessionStorage.setItem('charla_id_activa', ...)` y redirige a `cierre.html`), `cierre.html` (lee `registro_area` y `registro_metodo` de `sessionStorage`).
- **Hallazgo:** `completarCharla` no limpia ni reestablece `registro_area`/`registro_metodo`. Si quedan valores de una charla anterior en `sessionStorage`, `cierre.html` los usa: el área mostrada y el método del PDF pueden no corresponder a la charla que se está completando.
- **Impacto:** Área/método incorrectos en el PDF al completar una charla vieja después de haber trabajado en otra.
- **Recomendación:** Al completar desde el historial, leer el área/método reales del documento de la charla (si se guardaron) en lugar de `sessionStorage`, o limpiar esas claves antes de redirigir.

### 3.5 El método de registro no se restaura al volver a `registro.html`
- **Archivo:** `registro.html` (el radio `value="timestamp"` tiene `checked` fijo en el HTML; `actualizarBuscadorSegunMetodo` se ejecuta en carga con el valor marcado, siempre `timestamp`).
- **Hallazgo:** Si el usuario elige "Firma en Pantalla", avanza a `cierre.html` y vuelve con "← Volver", el método visual se reinicia a "Solo Timestamp" (el radio marcado por defecto), aunque `registro_metodo` siga en `sessionStorage`.
- **Impacto:** Confusión: el usuario puede creer que firmará pero el método volvió a timestamp.
- **Recomendación:** Al cargar, restaurar el radio desde `sessionStorage.getItem('registro_metodo')`.

### 3.6 ID con typo en el botón de regenerar PDF del historial
- **Archivo:** `historial.html`: `id="btn-regenrar-pdf"` (debería ser `btn-regenerar-pdf`).
- **Impacto:** Cosmético; no se referencia por `getElementById` (se usa `onclick`), así que no rompe nada, pero es un indicador descuidado.

---

## 4. Inconsistencias

### 4.1 Versión mostrada vs. versión real de caché (la pregunta explícita del brief)
| Lugar | Valor | Línea |
|---|---|---|
| `service-worker.js` — comentario de cabecera | `v54` | línea 2 |
| `service-worker.js` — `CACHE_NAME` | `charlas-aptim-v70` | línea 6 |
| `index.html` — limpieza de caché | `charlas-aptim-v70` | línea 138 |
| `configuracion.html` — "Acerca del Sistema" | `Versión: v54` | línea 147 |
| `css/styles.css` — comentario de cabecera | `v58` | línea 3 |

- **Conclusión:** **NO** coinciden. El caché real es `v70`, pero `configuracion.html` le muestra al usuario `v54` y el comentario del service worker también dice `v54`. El usuario verá una versión desfasada en "Acerca del Sistema".
- **Recomendación:** Unificar a `v70` (o al valor real del caché) en `configuracion.html` y en el comentario de `service-worker.js`.

### 4.2 `theme-color` distinto en `index.html`
| Página | `theme-color` |
|---|---|
| `index.html` | `#1B3A6B` |
| `registro.html`, `cierre.html`, `historial.html`, `personal.html`, `configuracion.html` | `#1a3a5c` |
| `manifest.json` (`theme_color`/`background_color`) | `#1a3a5c` |

- **Hallazgo:** `index.html` usa `#1B3A6B` (que coincide con `--color-primary` del CSS), mientras las otras 5 páginas y el manifest usan `#1a3a5c` (un azul ligeramente distinto). El tinte de la barra del navegador difiere entre la pantalla de inicio y el resto.
- **Recomendación:** Elegir un único valor y aplicarlo en todas las páginas y el manifest.

### 4.3 Navegación (header-nav) inconsistente
- `index.html`: 0 botones de nav (es el home con 4 botones grandes — distinto por diseño).
- `registro.html` y `cierre.html`: 1 botón ("Inicio" solamente).
- `historial.html`, `personal.html`, `configuracion.html`: 4 botones (Inicio, Historial, Personal, Config) — consistentes entre sí.
- **Hallazgo:** Las pantallas de flujo (`registro`, `cierre`) solo ofrecen "Volver a Inicio", mientras las pantallas administrativas ofrecen la navegación completa. Es defendible (son pasos de un flujo), pero difiere del patrón de las demás páginas.
- **Recomendación:** Confirmar si es intencional; si se quiere consistencia, replicar la nav de 4 botones (o al menos Inicio + Cancelar) en `registro`/`cierre`.

### 4.4 Caché del service worker incompleto vs. lo referenciado
- **Archivo:** `service-worker.js` (lista `ARCHIVOS`, líneas 8-28).
- **Hallazgo:** No se pre-cachean:
  - `js/email.js` (pero es código muerto, así que es indiferente).
  - `assets/icon-72.png`, `icon-96.png`, `icon-128.png`, `icon-144.png` — **sí** los referencia `manifest.json` (líneas 14-44) para los íconos PWA; el SW solo guarda `icon-192.png` e `icon-512.png`. Los íconos menores se cachean on-demand al primer uso online, pero no estarán disponibles en la primera carga offline.
  - `assets/formato_base.pdf` y `formato_base.png` (sin uso: `pdf.js` usa `formato_v2.pdf`, que sí está cacheado).
- **Recomendación:** Añadir los íconos pequeños al pre-caché si se quiere instalación offline robusta; eliminar `formato_base.*` del repo si ya no se usan.

### 4.5 Dependencias de CDN no cacheadas (offline limitado)
- `configuracion.html` carga `https://cdn.sheetjs.com/xlsx-0.20.3/.../xlsx.full.min.js` (línea 14). No está en el SW, así que la **carga masiva de Excel no funciona sin internet**.
- `js/firestore.js` (`cargarSDK`) carga Firebase desde `https://www.gstatic.com/...`. No pre-cacheado; la **primera** carga requiere internet (luego la persistencia offline de Firestore permite operar sin conexión, pero el SDK debe haberse cargado al menos una vez).
- **Recomendación:** Si la offline es prioritaria, precachear estos scripts en el SW; tener en cuenta que el usuario debe abrir la app online al menos una vez.

### 4.6 `LISTA_MAESTRA_INICIAL`: el comentario dice 74, hay 73
- **Archivo:** `js/firestore.js` (comentario línea ~19: "Lista maestra de personal (74 trabajadores)"; entradas `dni:'...'` desde la línea 21 hasta la 93).
- **Hallazgo:** Hay 73 entradas, no 74. El comentario (y la auditoría previa) dicen 74. Inconsistencia menor de documentación.

---

## 5. Riesgos

### 5.1 Firmas como base64 dentro de documentos de Firestore
- **Archivo:** `js/firestore.js` (`guardarFirma` hace `.doc(dni).set({ firma_base64 })`); usadas en `registro.html`/`cierre.html` y renderizadas por `pdf.js`.
- **Riesgo:** Cada documento de `firmas` (y cada `asistencias` con `firma` dataURL) guarda una imagen PNG completa en base64. Firestore limita un documento a 1 MB. Las firmas de canvas suelen ser pequeñas (<100 KB), pero si una firma es muy densa o si el dataURL crece, se puede exceder el límite y la escritura fallaría silenciosamente (los `catch` de `guardarFirma` solo muestran un toast de warning).
- **Recomendación:** Validar/escalar el tamaño del dataURL antes de guardar, o mover las firmas a Firebase Storage (con las reglas apropiadas) y guardar solo la URL.

### 5.2 Exposición de credenciales y datos internos en el deploy
- **Archivos:** `js/email.js` (credenciales EmailJS: `publicKey`, `serviceId`, `templateId` hardcodeadas), `firebase.json` (lista `ignore`), `.agents/tasks/*`.
- **Riesgo:** `firebase.json` **no** excluye `.agents/**` ni `.firebase/**`. Con `public: "."`, todo el contenido se publica en Hosting: las auditorías internas (que mencionan contraseñas por defecto y análisis de seguridad) quedarían accesibles públicamente en `charlas-aptim.firebaseapp.com/.agents/tasks/...`. Además `js/email.js` (aunque no se carga) se publicaría con credenciales EmailJS expuestas.
- **Recomendación:** Añadir `.agents/**`, `.firebase/**` y `js/email.js` (si se elimina su uso) a la lista `ignore` de `firebase.json`.

### 5.3 Manejo de errores silencioso puede ocultar fallas de guardado
- **Archivos:** `registro.html` (`confirmarFirma`, `guardarAsistencia`), `cierre.html` (`generarPDF` guarda firma del capacitador con `catch` que solo hace `console.warn`).
- **Riesgo:** Cuando falla guardar la firma permanente (sin internet, límite de tamaño, reglas), el código degrada "graciosamente" con un toast amarillo o un `console.warn`, pero la asistencia se registra igual con la firma efímera. El usuario puede creer que la firma quedó permanente cuando no fue así. Esto es coherente con la intención "offline-first", pero puede generar datos inconsistentes (unas asistentes con firma permanente, otras sin).
- **Recomendación:** Distinguir claramente al usuario entre "firma guardada permanentemente" y "firma solo para esta charla (sin conexión)".

### 5.4 Query que necesitaría índice compuesto (si se reactivara)
- **Archivo:** `js/firestore.js` (`esDuplicado`: `.where('charlaId','==').where('dni','==').limit(1)`).
- **Riesgo:** `esDuplicado` **no se usa** en ninguna página (la verificación de duplicados se hace en memoria en `registro.html` con `asistentes.find(a => a.dni === dni)`). Si se reactivara, una consulta con dos filtros de igualdad sobre campos distintos puede requerir un índice compuesto (`charlaId` + `dni`) que **no** está definido en `firestore.indexes.json` (que solo define `charlaId` + `orden`).
- **Recomendación:** Eliminar `esDuplicado` (código muerto) o, si se reactiva, crear el índice compuesto en `firestore.indexes.json`.

### 5.5 `fechaAprobacion` con fecha futura (dato muerto)
- **Archivo:** `js/app.js` (`EMPRESA.fechaAprobacion: '16/06/2026'`, línea 155).
- **Riesgo:** Es una fecha futura. La constante `EMPRESA` (razón social, RUC, fechas, números de formato) **no se usa** en ningún lado (el PDF dibuja sobre `formato_v2.pdf`, que ya tiene el membrete impreso; `pdf.js` no referencia `EMPRESA`). Es código muerto con un dato erróneo.
- **Recomendación:** Eliminar `EMPRESA` o corregir la fecha si se planea usarla.

---

## 6. Mejoras recomendadas

1. **Seguridad primero (bloqueante):** Reescribir `firestore.rules` con reglas reales; no dejar `config` (contraseña) legible; hashear la contraseña HSE; quitar la muesta de la contraseña por defecto de la UI. Esto addressing 2.1, 2.2, 2.3.
2. **Unificar versiones:** Llevar `configuracion.html` y el comentario de `service-worker.js` a `v70` (o al valor real del caché) para que "Acerca del Sistema" diga la verdad.
3. **Higiene de charlas abiertas:** Ofrecer cerrar/descartar la charla pendiente al iniciar una nueva, o un botón de limpieza en el historial.
4. **Política de área consistente:** Decidir si el área filtra también al escanear y unificar; hoy solo filtra el buscador.
5. **Validación de DNI uniforme:** 8 dígitos (o política documentada para CE) con el mismo `maxlength` en todos los campos, incluido `cap-dni`.
6. **Restaurar método y área al volver:** `registro.html` debería leer `registro_metodo` de `sessionStorage` al cargar; `completarCharla` debería no depender de `registro_area` stale.
7. **Offline robusto:** Pre-cachear los íconos pequeños y, si se desea Excel offline, el script de SheetJS. Avisar al usuario que la primera carga requiere internet.
8. **Limpieza de código muerto:** Eliminar `js/email.js` (o integrarlo si se quiere enviar correos), las funciones `registrarHuella`/`verificarHuella` de `firma.js` y el valor `__huella__` (no se asigna en ningún flujo), y la constante `EMPRESA` de `app.js`. Añadir `.agents/**` y `.firebase/**` al `ignore` de `firebase.json`.
9. **Consistencia visual:** Unificar `theme-color` en todas las páginas y el manifest.
10. **UX del capacitador externo:** Hoy el externo debe firmar en canvas cada vez (no guarda firma permanente, por diseño "temporal"). Confirmar que es el comportamiento deseado y documentarlo en la UI.

---

## 7. Checklist por archivo

| Archivo | Estado | Observaciones clave |
|---|---|---|
| `firestore.rules` | ⚠️ CRÍTICO | Todas las colecciones `allow read, write: if true` (líneas 4-31). Sin seguridad. |
| `storage.rules` | ⚠️ | `allow read/write: if true`, pero Storage no se usa (reglas muertas). |
| `firestore.indexes.json` | ✓ | Define índice `asistencias (charlaId, orden)` no usado por el código (ordena en cliente); inofensivo. Falta `(charlaId, dni)` solo si se reactiva `esDuplicado`. |
| `firebase.json` | ⚠️ | `ignore` no excluye `.agents/**` ni `.firebase/**` → se publican internos. |
| `.firebaserc` | ✓ | Proyecto `charlas-aptim`. |
| `manifest.json` | ✓ | Íconos 72-512 declarados; `theme_color` `#1a3a5c`. |
| `service-worker.js` | ⚠️ menor | Caché real `v70` (línea 6) pero comentario dice `v54` (línea 2). No pre-cachéa íconos pequeños ni `email.js` (este último, código muerto). Estrategia red-primero/caché-respuesta correcta. |
| `index.html` | ✓ | Footer "AR Tecnology" ✓, logo ✓, SW ✓. `verificarCharlaPendiente` solo toma la primera charla abierta con asistentes. `theme-color` `#1B3A6B` (distinto al resto). |
| `registro.html` | ⚠️ menor | Funcionalmente correcto. Filtrado de área solo en `buscarTrabajador`, no en `procesarDNI`. Método no se restaura al recargar. Firma permanente (Caso A/B) y timestamp (Caso C) OK. Pitido OK. Footer ✓. |
| `cierre.html` | ⚠️ menor | Capacitador interno (DNI+buscar, reutiliza firma) y externo (manual) OK. Duplicar charla con misma lista OK (copia con `__timestamp__`). `cap-dni` sin `maxlength`. "Completar desde historial" reutiliza `registro_area` stale. Footer ✓. |
| `historial.html` | ⚠️ menor | Login HSE (contraseña por defecto visible). Filtros, detalle, eliminar, completar, regenerar PDF OK. `id="btn-regenrar-pdf"` con typo. Renderiza `__huella__` (valor que nadie asigna). Footer ✓. |
| `personal.html` | ✓ | CRUD, buscador, exportar CSV OK. `p-dni` `maxlength=12`. Selector de área cargado desde Firestore con fallback. Footer ✓. |
| `configuracion.html` | ⚠️ | "Versión: v54" (real `v70`) — inconsistencia visible. Cambio de contraseña NO está detrás del gate HSE (cualquiera puede cambiarla si sabe la actual, que es legible por reglas abiertas). Carga masiva Excel y gestión de áreas detrás de gate HSE. XLSX desde CDN (no offline). Footer ✓. |
| `js/firestore.js` | ⚠️ | `FIREBASE_CONFIG` embebida (normal). `LISTA_MAESTRA_INICIAL`: 73 entradas, comentario dice 74. `verificarHSE`/`cambiarPassHSE`: contraseña en texto plano en `config/ehs` + `localStorage` + default `aptimehs2024`. `esDuplicado` es código muerto. Persistencia offline activada. |
| `js/app.js` | ⚠️ menor | `EMPRESA` (con `fechaAprobacion: '16/06/2026'`, fecha futura) es código muerto — `pdf.js` no la usa. Helpers de fecha/hora, `calcularPaginas` (20/pág), `nombreArchivoPDF` OK. |
| `js/pdf.js` | ✓ | Render sobre `formato_v2.pdf` (842×595). Área mostrada como `SEDE / ÁREA` (cuando hay área) ✓. Paginación 20/página ✓. Firma capacitador y de asistentes renderizadas; `__timestamp__` → hora, `__huella__` → "HUELLA" (este último nunca se asigna). Carga `pdf-lib.min.js` dinámicamente (cacheado). |
| `js/firma.js` | ⚠️ menor | Pad de firma con persistencia ante resize/orientación OK. `registrarHuella`/`verificarHuella` (WebAuthn) son código muerto — nadie las llama. |
| `js/scanner.js` | ✓ | BarcodeDetector nativo + fallback; cámara trasera; pistola USB vía `conectarInputUSB`. Acepta DNI 6-12 dígitos (laxo). Listener global `keypress` para pistola (solo cuando el foco no está en un input). |
| `js/email.js` | ⚠️ | **No se carga en ninguna página** (código muerto). Credenciales EmailJS hardcodeadas y expuestas. Referenciado solo indirectamente por `historial.html` mostrando `charla.correos` (campo que `cierre.html` nunca llena → siempre "—"). |
| `css/styles.css` | ✓ | Comentario dice `v58` (otra versión distinta). Variables CSS completas; coexisten `.app-header` (sin uso) y `.header` (en uso). Clases `.metodo-*` definidas pero `registro.html` usa estilos inline para el selector de método. |
| `assets/` | ✓/⚠️ | `formato_v2.pdf` y `logo.png` en uso y cacheados. `formato_base.pdf/png` sin uso (se publican igual). Íconos 72-512 presentes; solo 192 y 512 pre-cacheados. |

---

## Notas metodológicas

- Se leyeron **todos** los archivos HTML (6), JS (7: `app.js`, `firestore.js`, `firma.js`, `pdf.js`, `scanner.js`, `email.js`, `pdf-lib.min.js` no inspeccionado por ser minificado), `service-worker.js`, `css/styles.css`, `manifest.json`, `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json`, `.firebaserc`, `.gitignore`.
- Se verificaron los hallazgos con búsquedas exactas (conteo de `dni:'`, presencia de footer/logo/theme-color/nav/registro de SW por página, usos de `esDuplicado`, `email.js`, `EMPRESA`, `huella`, íconos).
- Los problemas que el usuario reportó en mensajes previos (firma no grabada, búsqueda por nombres fallando, filtrado HSE) fueron **verificados como resueltos** en el código actual: `confirmarFirma` guarda la firma permanente antes de registrar (Caso B), `actualizarBuscadorSegunMetodo` restringe la búsqueda a DNI cuando el método es firma, y el filtrado HSE=muestra-todas está implementado en `buscarTrabajador`.
- No se modificó ni desplegó ningún archivo. Las recomendaciones son propuestas; la implementación queda fuera del alcance de este diagnóstico.
