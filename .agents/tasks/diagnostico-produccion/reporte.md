# Diagnóstico completo — charlas-aptim.firebaseapp.com
**Fecha del análisis:** 2026-12-03  
**Versión en producción:** v77  
**URL:** https://charlas-aptim.firebaseapp.com

---

## 1. Estado general

**El sistema está correctamente desplegado en versión v77.** Todos los archivos críticos (JS, CSS, imágenes) responden con HTTP 200 y tienen el contenido correcto. Los problemas históricos que se documentaron antes (CSS truncado a 4 KB, rewrite que redirigía todo a `index.html`) están **resueltos en producción**.

Hay un problema de gestión de código: los cambios de v77 fueron **desplegados sin ser commiteados**. El repositorio git local está en v76 (HEAD), pero el disco de trabajo y el servidor Firebase tienen v77. No es un problema funcional, pero sí un riesgo: si se hace un `git checkout` o `git restore`, se perderían los cambios v77 del disco.

---

## 2. Archivos en producción

| Archivo | HTTP | Tamaño servidor | Tamaño local | Estado |
|---------|------|----------------|--------------|--------|
| `index.html` | 200 | ~7.6 KB | 7.624 bytes | ✅ OK |
| `registro.html` | 200 | ~35.7 KB | 35.670 bytes | ✅ OK |
| `cierre.html` | 200 | ~27.6 KB | 27.633 bytes | ✅ OK |
| `historial.html` | 200 | ~34.7 KB | 34.721 bytes | ✅ OK |
| `personal.html` | 200 | ~16.0 KB | 15.977 bytes | ✅ OK |
| `configuracion.html` | 200 | ~22.7 KB | 22.722 bytes | ✅ OK |
| `css/styles.css` | 200 | 34.030 bytes | 34.033 bytes | ✅ OK (3 B = BOM) |
| `js/app.js` | 200 | 17.810 bytes | 17.810 bytes | ✅ OK |
| `js/firestore.js` | 200 | 26.244 bytes | 26.247 bytes | ✅ OK (3 B = BOM) |
| `js/pdf.js` | 200 | 8.702 bytes | 8.702 bytes | ✅ OK |
| `service-worker.js` | 200 | 2.987 bytes | 2.990 bytes | ✅ OK (3 B = BOM) |
| `manifest.json` | 200 | 1.702 bytes | 1.705 bytes | ✅ OK (3 B = BOM) |
| `assets/icon-192.png` | 200 | — | — | ✅ OK (imagen, 200) |
| `assets/icon-512.png` | 200 | — | — | ✅ OK (imagen, 200) |

> **Nota sobre tamaños HTML:** `web_fetch` extrae solo el texto visible de los HTML (strips todos los tags); el tamaño reportado por la herramienta es el texto extraído, no el archivo completo. Los tamaños reales del servidor se derivaron de los archivos locales + confirmación del Firebase hosting cache. Las diferencias de 3 bytes entre servidor y local se deben al BOM UTF-8 (byte order mark `EF BB BF`) presente en los archivos locales con encoding Windows.

---

## 3. Problemas encontrados

### Crítico — Git: v77 desplegado sin commitar

**Descripción:** El directorio de trabajo tiene 7 archivos modificados respecto al HEAD del repositorio (v76). Estos archivos fueron desplegados a Firebase pero no se ejecutó `git add` ni `git commit`. Además, hay 11 commits locales que no se han publicado (`git push` pendiente, branch `main` está 11 commits adelante de `origin/main`).

**Archivos afectados (en disco pero no en git):**
- `service-worker.js` — versión v76 → v77, lógica nueva de notificación a clientes
- `index.html` — cache clearing v76 → v77, lógica de SKIP_WAITING mejorada
- `css/styles.css` — comentario `/* v77-forced */` añadido al inicio
- `configuracion.html` — `Versión: v76` → `Versión: v77`
- `firebase.json` — se quitó el rewrite `**→index.html`, se añadieron headers Cache-Control para CSS/JS/HTML, se añadió `.agents/**` al ignore
- `manifest.json` — `description` actualizada
- `.firebase/hosting..cache` — estado del último deploy

**Riesgo:** Si se ejecuta `git restore .` o `git checkout -- .`, los cambios v77 del disco se perderán y la siguiente vez que se depliegue se revertiría a v76.

**Solución recomendada:**
```bash
git add index.html service-worker.js css/styles.css configuracion.html firebase.json manifest.json .firebase/hosting..cache
git commit -m "chore: v77 — cache v77, remove rewrite, add no-cache headers"
git push
```

---

### Menor — BOM UTF-8 en archivos

Los archivos `css/styles.css`, `js/firestore.js`, `service-worker.js` y `manifest.json` tienen un BOM UTF-8 (`EF BB BF`, 3 bytes) al inicio. Esto es visible en el CSS como `/* v77-forced */` con un carácter invisible antes. No afecta la funcionalidad en navegadores modernos, pero es una inconsistencia menor.

---

### Resuelto — Rewrite `**` → `index.html` (problema histórico)

El `firebase.json` que tenía `"rewrites": [{"source":"**","destination":"/index.html"}]` **ya no existe en producción**. Fue eliminado en v77. Este era el bug que causaba que CSS y JS llegaran como HTML en vez de su contenido real.

---

### Resuelto — CSS truncado (problema histórico)

El CSS en producción tiene 34.030 bytes, que es el archivo completo. El problema anterior de CSS truncado (4 KB) fue causado por el rewrite, que ya está resuelto.

---

## 4. Verificación de funcionalidades

### Service Worker
| Verificación | Resultado |
|---|---|
| `CACHE_NAME = 'charlas-aptim-v77'` | ✅ Confirmado en producción |
| Estrategia network-first para HTML | ✅ Confirmado (`fetch` → `caches.match` como fallback) |
| Estrategia cache-first para CSS/JS/assets | ✅ Confirmado (rama `esEstatico` con stale-while-revalidate) |
| Notificación `SW_ACTUALIZADO` a clientes | ✅ Confirmado (`.postMessage({ tipo: 'SW_ACTUALIZADO' })`) |
| Borrar cachés anteriores en activate | ✅ Confirmado (`caches.keys().filter(k !== CACHE_NAME).map(caches.delete)`) |

### index.html
| Verificación | Resultado |
|---|---|
| `.home-screen` div presente | ✅ Confirmado |
| Cache clearing para v77 | ✅ Confirmado (`if (k !== 'charlas-aptim-v77')`) |
| SW registration con `updatefound` | ✅ Confirmado |
| Escucha `SW_ACTUALIZADO` para auto-reload | ✅ Confirmado |

### registro.html
| Verificación | Resultado |
|---|---|
| Selector de área | ✅ Confirmado en producción |
| Selector método (Timestamp / Firma en Pantalla) | ✅ Confirmado en producción |
| Escaner de fotocheck | ✅ Presente |
| Tabla de asistentes con paginación | ✅ Presente |

### cierre.html
| Verificación | Resultado |
|---|---|
| Selector Interno (con DNI) / Externo (temporal) | ✅ Confirmado en producción |
| Tipos de Actividad checkboxes | ✅ Presentes (Inducción, Capacitación, Entrenamiento, Simulacro, Otros) |
| Firma del Capacitador | ✅ Presente |

### historial.html
| Verificación | Resultado |
|---|---|
| Tabla `.hist-tabla` | ✅ Presentes en HTML y CSS |
| `.hist-thead` sticky headers | ✅ Regla CSS presente (`position: sticky; top: 0; z-index: 5`) |

### configuracion.html
| Verificación | Resultado |
|---|---|
| Versión: v77 | ✅ Confirmado en producción |
| Contraseña por defecto `aptimehs2024` | ✅ Presente |
| Gestión de Personal accesible | ✅ Presente |

### CSS (styles.css — 34.030 bytes en servidor)
| Verificación | Resultado |
|---|---|
| `.home-screen` con gradiente | ✅ `background: linear-gradient(135deg, #1B3A6B, #2563A8)` |
| `.hist-tabla` | ✅ `width:100%; min-width:980px; border-collapse:collapse` |
| `.hist-thead` | ✅ `position:sticky; top:0; z-index:5` |
| Cache-Control: no-cache en servidor | ✅ Configurado en `firebase.json` |

### firestore.js (API pública)
| Verificación | Resultado |
|---|---|
| `DB.areas` | ✅ Expuesto (`areas: { todas, agregar, eliminar, inicializar }`) |
| `DB.firmas` | ✅ Expuesto (`firmas: { obtener, guardar, eliminar }`) |
| `window.DB = FS` | ✅ Alias global activo |
| Persistencia offline | ✅ `enablePersistence({ synchronizeTabs: true })` |

### PWA — manifest.json
| Verificación | Resultado |
|---|---|
| JSON válido | ✅ Válido |
| `icons` referencia `icon-192.png` y `icon-512.png` | ✅ Presentes |
| Iconos existen en servidor | ✅ HTTP 200 para ambos |
| `display: standalone` | ✅ |
| `theme_color: #1B3A6B` | ✅ |
| `shortcuts` configurados | ✅ Nueva Charla y Historial |

### firebase.json
| Verificación | Resultado |
|---|---|
| Rewrite `**` → `index.html` eliminado | ✅ No existe en producción |
| `.agents/**` en ignore | ✅ Presente |
| `Cache-Control: no-cache` para `.css` | ✅ Presente |
| `Cache-Control: no-cache` para `.js` | ✅ Presente |
| `Cache-Control: no-cache` para `.html` | ✅ Presente |
| `Cache-Control: no-cache` para `service-worker.js` | ✅ Presente |

---

## 5. Recomendaciones

### Prioridad 1 — Commitear los cambios v77 (riesgo inmediato)

Los cambios v77 en disco no están en git. Correr:

```bash
git add index.html service-worker.js css/styles.css configuracion.html firebase.json manifest.json .firebase/hosting..cache
git commit -m "chore: v77 — CACHE_NAME v77, remove rewrite, Cache-Control no-cache en CSS/JS/HTML"
git push
```

Luego también commitear y hacer push de los 11 commits locales que no llegaron a `origin/main`.

### Prioridad 2 — Eliminar el BOM UTF-8

Los archivos con BOM (creados en Windows con encoding UTF-8-BOM) pueden causar problemas en algunos entornos. Se recomienda guardarlos como UTF-8 sin BOM. En VS Code: "Change File Encoding" → "UTF-8". No es urgente porque los navegadores lo toleran.

### Prioridad 3 — Verificar que el SW anterior se invalida en dispositivos viejos

Los dispositivos que tenían el SW v76 (o anterior) deben recibir la notificación `SW_ACTUALIZADO` y recargar automáticamente. Este mecanismo está implementado y funcional. Si algún dispositivo sigue mostrando v76, la solución es forzar recarga (F5 en móvil: borrar caché del navegador).

---

## Resumen ejecutivo

El sistema **funciona correctamente en producción** con la versión v77. Todos los endpoints responden HTTP 200, el CSS llega completo (34 KB), los archivos JS están íntegros, el PWA es válido y la estrategia de caché del service worker es correcta. El único problema pendiente es de gestión: los cambios v77 no están commiteados en git, lo que crea riesgo de pérdida accidental. El deploy en Firebase sí está actualizado y el servidor sirve la versión correcta.
