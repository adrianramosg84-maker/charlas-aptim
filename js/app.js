/**
 * app.js
 * Utilidades compartidas entre todas las páginas
 * APTIM PERÚ S.A.C.
 */

// ─────────────────────────────────────────────
//  ICONS — SVGs inline corporativos
// ─────────────────────────────────────────────
const ICONS = {
  home: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2L2 9h2v9h5v-5h2v5h5V9h2L10 2z"/></svg>`,
  newCharla: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v11a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 00-2 0v1H7V3a1 1 0 00-1-1zm0 5h8v1H6V7zm0 3h8v1H6v-1zm0 3h5v1H6v-1z"/></svg>`,
  personal: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/></svg>`,
  historial: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M2 4a2 2 0 012-2h8l4 4v10a2 2 0 01-2 2H4a2 2 0 01-2-2V4zm9 0v3h3L11 4zM6 9h8v1H6V9zm0 3h8v1H6v-1zm0 3h5v1H6v-1z"/></svg>`,
  timestamp: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.5 2.5a1 1 0 001.414-1.414L11 9.586V6z" clip-rule="evenodd"/></svg>`,
  firma: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zm-2.207 2.207L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>`,
  scanner: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 4a1 1 0 011-1h3a1 1 0 010 2H4v3a1 1 0 01-2 0V4zm9-1a1 1 0 010 2h3v3a1 1 0 102 0V4a1 1 0 00-1-1h-4zm-9 9a1 1 0 112 0v3h3a1 1 0 110 2H4a1 1 0 01-1-1v-4zm13 3v-3a1 1 0 112 0v4a1 1 0 01-1 1h-4a1 1 0 110-2h3z" clip-rule="evenodd"/></svg>`,
  asistentes: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/></svg>`,
  calendar: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5h8v1H6V7zm-2 3h12v1H4v-1zm0 3h8v1H4v-1z" clip-rule="evenodd"/></svg>`,
  clock: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.5 2.5a1 1 0 001.414-1.414L11 9.586V6z" clip-rule="evenodd"/></svg>`,
  document: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>`,
  user: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>`,
  check: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>`,
  arrow_right: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>`,
  arrow_left: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/></svg>`,
  pdf: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm4 9a1 1 0 100 2h4a1 1 0 100-2H8zm-1-3a1 1 0 011-1h2a1 1 0 110 2H8a1 1 0 01-1-1z" clip-rule="evenodd"/></svg>`,
  eye: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/></svg>`,
  eye_off: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clip-rule="evenodd"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.064 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/></svg>`,
  trash: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`,
  edit: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zm-2.207 2.207L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>`,
  add: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>`,
  filter: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clip-rule="evenodd"/></svg>`,
  download: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>`,
  upload: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clip-rule="evenodd"/></svg>`,
  key: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clip-rule="evenodd"/></svg>`,
  logout: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"/></svg>`,
  search: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.47 4.47l3.53 3.53a1 1 0 01-1.414 1.414l-3.53-3.53A6 6 0 012 8z" clip-rule="evenodd"/></svg>`,
  folder: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"/></svg>`,
  building: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 2a1 1 0 011-1h10a1 1 0 011 1v16h-2V3H5v15H3V2h1zm2 3h6v2H6V5zm0 4h6v2H6v9zm0 4h4v2H6v-2z" clip-rule="evenodd"/></svg>`,
  refresh: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 2a1 1 0 011 1v1.586l1.293-1.293a7 7 0 111.414 10.5 1 1 0 01-1.414-1.416A5 5 0 1011 5a4.98 4.98 0 00-3.4 1.33L6.414 7.5H8a1 1 0 110 2H4a1 1 0 01-1-1V4.5V3a1 1 0 011-1z" clip-rule="evenodd"/></svg>`,
  pin: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 20l-4.95-6.05a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>`,
  save: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V6.414L13.586 3H4zm7 2v3h3l-3-3zM5 8h6v2H5V8zm0 4h8v2H5v-2z"/></svg>`,
  repeat: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.586A6.95 6.95 0 0110 3.05c2.9 0 5.36 1.767 6.43 4.28a1 1 0 01-1.85.74A5.05 5.05 0 006 7.414V9h2l-3.293 3.293L1 9h3V3a1 1 0 011-1zm12 14a1 1 0 01-1 1v-2.586A6.95 6.95 0 0110 16.95c-2.9 0-5.36-1.767-6.43-4.28a1 1 0 011.85-.74A5.05 5.05 0 0014 12.586V11h-2l3.293-3.293L19 11h-3v6a1 1 0 01-1 1z" clip-rule="evenodd"/></svg>`,
  lock: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2h1a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6a2 2 0 012-2h1zm2-2a3 3 0 116 0v4H7V7z" clip-rule="evenodd"/></svg>`,
  warning: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>`,
  info: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>`,
  fingerprint: `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 2a8 8 0 00-8 8 1 1 0 102 0 6 6 0 0112 0 1 1 0 002 0 8 8 0 00-8-8zm0 4a4 4 0 00-4 4v4a1 1 0 102 0v-4a2 2 0 114 0v2a1 1 0 102 0v-2a4 4 0 00-4-4zm0 8a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/></svg>`
};

// Devuelve un icono de ICONS escalado al tamaño indicado (px)
function iconoSvg(nombre, size = 16) {
  const svg = ICONS[nombre];
  if (!svg) return '';
  if (size === 20) return svg;
  return svg.replace(/width="20" height="20"/, `width="${size}" height="${size}"`);
}

// ─────────────────────────────────────────────
//  Toast global
// ─────────────────────────────────────────────
function mostrarToast(mensaje, tipo = 'info', duracion = 3500) {
  const iconos = { exito: iconoSvg('check'), error: iconoSvg('close'), aviso: iconoSvg('warning'), info: iconoSvg('info') };
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = `toast ${tipo}`;
  el.innerHTML = `<span class="toast-icono">${iconos[tipo] || iconos.info}</span><span>${mensaje}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.3s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, duracion);
}

// ─────────────────────────────────────────────
//  Formateo de fecha
// ─────────────────────────────────────────────
function formatearFecha(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString + (isoString.includes('T') ? '' : 'T00:00:00'));
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatearFechaCorta(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString + (isoString.includes('T') ? '' : 'T00:00:00'));
  const meses = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
  return { dia: d.getDate(), mes: meses[d.getMonth()], anio: d.getFullYear() };
}

function formatearHora(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function fechaHoy() {
  return new Date().toISOString().split('T')[0];
}

function horaAhora() {
  return new Date().toISOString();
}

// ─────────────────────────────────────────────
//  Iniciales de nombre (para avatar)
// ─────────────────────────────────────────────
function iniciales(nombre) {
  if (!nombre) return '?';
  const partes = nombre.trim().split(/\s+/);
  if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
  return partes[0].substring(0, 2).toUpperCase();
}

// ─────────────────────────────────────────────
//  Leer config de charla desde sessionStorage
// ─────────────────────────────────────────────
function obtenerConfigCharla() {
  const raw = sessionStorage.getItem('charla_config');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function limpiarConfigCharla() {
  sessionStorage.removeItem('charla_config');
  sessionStorage.removeItem('charla_id_activa');
  sessionStorage.removeItem('registro_metodo');
}

// ─────────────────────────────────────────────
//  Validación de correo
// ─────────────────────────────────────────────
function esCorreoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

// ─────────────────────────────────────────────
//  Número de página del formato (20 por hoja)
// ─────────────────────────────────────────────
function calcularPaginas(totalAsistentes) {
  return Math.ceil(totalAsistentes / 20) || 1;
}

function paginaActual(totalAsistentes) {
  return Math.ceil(totalAsistentes / 20) || 1;
}

// ─────────────────────────────────────────────
//  Generar nombre de archivo PDF
// ─────────────────────────────────────────────
function nombreArchivoPDF(charlaConfig) {
  const fecha = (charlaConfig.fecha || fechaHoy()).replace(/-/g, '');
  const sede  = (charlaConfig.sede || 'SEDE').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 10);
  const hora  = new Date().toTimeString().substring(0, 5).replace(':', '');
  return `Charla_${sede}_${fecha}_${hora}.pdf`;
}

// ─────────────────────────────────────────────
//  Datos fijos de la empresa (para el PDF)
// ─────────────────────────────────────────────
const EMPRESA = {
  razonSocial:    'APTIM PERÚ S.A.C.',
  ruc:            '20601961009',
  domicilio:      'Calle 2 Zona B-1 mz. A1 lt. 2, urb. Las Vertientes de Lurín, Villa el Salvador-Lima-Lima-Perú',
  actividad:      'Actividades de arquitectura e ingeniería y actividades conexas de consultoría técnica',
  numFormato:     'APTIMP-QA-FM-000030',
  revision:       '8',
  fechaAprobacion:'16/06/2026',
  docMatriz:      'APTIMP-HS-PR-501900'
};

window.EMPRESA = EMPRESA;

// ─────────────────────────────────────────────
//  Efecto de toque (.tocado) en todos los botones
// ─────────────────────────────────────────────
document.addEventListener('pointerdown', function(e) {
  const btn = e.target.closest('.btn, .btn-nav, .btn-home');
  if (btn) {
    btn.classList.add('tocado');
    setTimeout(() => btn.classList.remove('tocado'), 400);
  }
});
