/**
 * pdf.js v8 FINAL — coordenadas verificadas visualmente
 * PDF: 842 x 595 pts (formato_v2.pdf)
 * APTIM PERU S.A.C.
 */

const GenerarPDF = (() => {

  function cargarPdfLib() {
    return new Promise((resolve, reject) => {
      if (window.PDFLib) { resolve(window.PDFLib); return; }
      const s = document.createElement('script');
      s.src = 'js/pdf-lib.min.js';
      s.onload = () => window.PDFLib ? resolve(window.PDFLib) : reject(new Error('pdf-lib no cargo'));
      s.onerror = () => reject(new Error('No se pudo cargar pdf-lib'));
      document.head.appendChild(s);
    });
  }

  async function cargarPDFBase() {
    const resp = await fetch('assets/formato_v2.pdf');
    if (!resp.ok) throw new Error('No se pudo cargar el formato base');
    return await resp.arrayBuffer();
  }

  function dataURLaBytes(dataURL) {
    const base64 = dataURL.split(',')[1];
    const bin    = atob(base64);
    const bytes  = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  // ─────────────────────────────────────────────
  //  PDF: 842 x 595 pts
  //  pdf-lib: y desde ABAJO = 595 - ytop_pymupdf
  //  Coordenadas verificadas visualmente
  // ─────────────────────────────────────────────
  const PH = 595;

  // Coordenadas ytop (desde arriba, pymupdf) — verificadas
  const YT = {
    sede:         133.3,  // fila de datos sede/fecha/horas
    checkboxes:   133.3,  // misma fila que datos
    tema:         150.0,  // fila tema
    capacitador:  181.5,  // fila capacitador
    tablaInicio:  209.0,  // primera fila de datos tabla
    tablaEspaciado: 15.4, // alto de cada fila
    pagina:       551.8,  // fila "Documento Matriz"
  };

  // Columnas tabla
  const COL = {
    item:    65,
    nombre:  115,
    dni:     271,
    empresa: 324,
    cargo:   437,
    firma:   580,
  };

  // ─────────────────────────────────────────────
  //  CREAR PDF
  // ─────────────────────────────────────────────
  async function crear(charlaConfig, asistentes) {
    const PDFLib = await cargarPdfLib();
    const { PDFDocument, rgb, StandardFonts } = PDFLib;

    const baseBytes = await cargarPDFBase();
    const porPagina = 20;
    const totalPags = Math.ceil(asistentes.length / porPagina) || 1;
    const negro     = rgb(0, 0, 0);
    const gris      = rgb(0.3, 0.3, 0.3);

    const plantilla = await PDFDocument.load(baseBytes);
    const docFinal  = await PDFDocument.create();
    const font      = await docFinal.embedFont(StandardFonts.Helvetica);

    // Función helper para dibujar texto sin fondo blanco
    const T = (page, texto, x, y, sz, color) => {
      if (!texto) return;
      try {
        page.drawText(String(texto), {
          x, y, size: sz || 8, font, color: color || negro,
          // renderingMode 0 = texto relleno sin fondo opaco
          renderingMode: 0
        });
      } catch { /* ignorar caracteres no soportados */ }
    };

    for (let pag = 0; pag < totalPags; pag++) {
      const [paginaBase] = await docFinal.copyPages(plantilla, [0]);
      docFinal.addPage(paginaBase);
      const page = docFinal.getPages()[pag];

      const inicio = pag * porPagina;
      const slice  = asistentes.slice(inicio, inicio + porPagina);

      // ── Escribir encabezado ──
      // En pdf-lib: y = PH - ytop - sz*0.8 (baseline)
      const yS = (ytop, sz) => PH - ytop - sz * 0.8;

      const sedeTexto = (() => {
        const s = charlaConfig.sede || 'PFLGN - PISCO';
        const a = (charlaConfig.area || '').trim();
        if (a && a.toLowerCase() !== 'todas las áreas' && a !== '') {
          return s + ' / ' + a;
        }
        return s;
      })();
      T(page, sedeTexto, 59,  yS(YT.sede, 8), 8);
      T(page, fmtFecha(charlaConfig.fecha),          188, yS(YT.sede, 8), 8);

      if (charlaConfig.horas) {
        const horasTexto = String(charlaConfig.horas).toUpperCase();
        const horasW = horasTexto.length * 4.8;
        const horasX = 285 + (33 - horasW) / 2 + 4;
        T(page, horasTexto, Math.max(287, horasX), yS(YT.sede, 8), 8);
      }

      // Checkboxes
      const tipos = charlaConfig.tiposActividad || [];
      const chkY  = yS(YT.checkboxes, 8);
      if (tipos.some(t => t.includes('Induccion') || t.includes('Inducción')))
        T(page, 'X', 320, chkY, 8);
      if (tipos.some(t => t.includes('Capacitacion') || t.includes('Capacitación')))
        T(page, 'X', 412, chkY, 8);
      if (tipos.includes('Entrenamiento'))
        T(page, 'X', 512, chkY, 8);
      if (tipos.includes('Simulacro de Emergencia'))
        T(page, 'X', 594, chkY, 8);
      const otroTipo = tipos.find(t =>
        !['Induccion','Inducción','Capacitacion','Capacitación',
          'Entrenamiento','Simulacro de Emergencia'].includes(t)
      );
      if (otroTipo) {
        T(page, 'X', 681, chkY, 8);
        T(page, trunc(otroTipo.toUpperCase(), 8), 726, yS(YT.checkboxes, 7), 7);
      }

      // Tema — 2 lineas max, 55 chars por linea, respeta palabras completas
      const temaCompleto = (charlaConfig.tema || '').toUpperCase();
      const palabrasTema = temaCompleto.split(' ');
      let tL1 = ''; let tL2 = '';
      for (const pal of palabrasTema) {
        const c1 = tL1 ? tL1 + ' ' + pal : pal;
        if (c1.length <= 55) { tL1 = c1; }
        else { tL2 = tL2 ? tL2 + ' ' + pal : pal; }
      }
      T(page, tL1, 82, yS(YT.tema, 8), 8);
      if (tL2) T(page, trunc(tL2, 60), 82, yS(YT.tema + 10, 8), 8);
      T(page, trunc(charlaConfig.capacitador||'', 38), 392, yS(YT.capacitador, 7), 7);
      await dibujarImg(docFinal, page,
        charlaConfig.firmaCapacitador,
        620, PH - YT.capacitador - 13, 75, 12);

      // ── Tabla ──
      for (let i = 0; i < slice.length; i++) {
        const a    = slice[i];
        const ytop = YT.tablaInicio + (i * YT.tablaEspaciado);
        const y8   = yS(ytop, 7.5);
        const y7   = yS(ytop, 7);

        T(page, String(i + 1), COL.item, y8, 7.5);

        // Nombre pegado a la derecha del número — desde x=84
        const nombreTxt = trunc(a.nombre || '', 32);
        T(page, nombreTxt, 84, y7, 7);

        // DNI centrado
        const dniTxt = String(a.dni || '');
        const dniW   = dniTxt.length * 4.2;
        T(page, dniTxt, 251 + (51 - dniW) / 2, y8, 7.5);

        T(page, trunc(a.empresa || 'APTIM / SS.GG', 14), COL.empresa, y7, 7);

        // Cargo centrado
        const cargoTxt = trunc(a.cargo || '', 17);
        const cargoW   = cargoTxt.length * 4.2;
        T(page, cargoTxt, 389 + (113 - cargoW) / 2, y7, 7);

        if (a.firma && a.firma !== '__timestamp__' && a.firma !== '__huella__') {
          await dibujarImg(docFinal, page, a.firma,
            COL.firma + 2, PH - ytop - 12, 88, 11);
        } else if (a.firma === '__timestamp__') {
          T(page, fmtHora(a.horaRegistro), COL.firma + 4, y7, 6.5, gris);
        } else if (a.firma === '__huella__') {
          T(page, 'HUELLA', COL.firma + 4, y7, 6);
        }
      }

      // ── Paginacion ──
      T(page, 'Pagina ' + (pag + 1) + ' de ' + totalPags, 676, yS(YT.pagina, 7), 7);
    }

    const bytes = await docFinal.save();
    return new Blob([bytes], { type: 'application/pdf' });
  }

  // ─────────────────────────────────────────────
  //  Helpers
  // ─────────────────────────────────────────────
  async function dibujarImg(doc, page, data, x, y, w, h) {
    if (!data || data === '__timestamp__' || data === '__huella__') return;
    try {
      const bytes = dataURLaBytes(data);
      let img;
      try { img = await doc.embedPng(bytes); }
      catch { img = await doc.embedJpg(bytes); }
      page.drawImage(img, { x, y, width: w, height: h });
    } catch { /* ignorar */ }
  }

  function trunc(t, max) {
    if (!t) return '';
    return t.length > max ? t.substring(0, max - 1) + '.' : t;
  }

  function fmtFecha(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00');
    return String(d.getDate()).padStart(2,'0') + '/' +
           String(d.getMonth()+1).padStart(2,'0') + '/' +
           d.getFullYear();
  }

  function fmtHora(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString('es-PE', { hour:'2-digit', minute:'2-digit' });
  }

  function descargar(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href = url; a.download = nombre;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
  }

  return { crear, descargar };
})();
