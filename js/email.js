/**
 * email.js v4 — EmailJS con diagnostico
 * APTIM PERU S.A.C.
 */

const Correo = (() => {

  const DEFAULTS = {
    publicKey:  '0MHm8VYyEgKDhmzGZ',
    serviceId:  'service_6s0d2tk',
    templateId: 'template_dsxse6z'
  };

  function getCfg() {
    return {
      publicKey:  localStorage.getItem('ejs_pk')  || DEFAULTS.publicKey,
      serviceId:  localStorage.getItem('ejs_si')  || DEFAULTS.serviceId,
      templateId: localStorage.getItem('ejs_ti')  || DEFAULTS.templateId,
    };
  }

  function configurado() {
    const c = getCfg();
    return !!(c.publicKey && c.serviceId && c.templateId);
  }

  function cargarEmailJS() {
    return new Promise((resolve, reject) => {
      if (window.emailjs) {
        const c = getCfg();
        emailjs.init(c.publicKey);
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
      s.onload = () => {
        const c = getCfg();
        emailjs.init(c.publicKey);
        console.log('EmailJS cargado e inicializado con key:', c.publicKey);
        resolve();
      };
      s.onerror = () => reject(new Error('No se pudo cargar EmailJS desde CDN'));
      document.head.appendChild(s);
    });
  }

  async function enviar({ destinatarios, asunto, cuerpo, pdfBlob, nombreArchivo, charlaConfig, asistentes }) {

    // Siempre descargar PDF localmente
    if (pdfBlob && typeof GenerarPDF !== 'undefined') {
      GenerarPDF.descargar(pdfBlob, nombreArchivo || 'charla.pdf');
    }

    if (!configurado()) {
      throw Object.assign(
        new Error('EmailJS no configurado. PDF descargado localmente.'),
        { soloDescarga: true }
      );
    }

    await cargarEmailJS();

    const cfg   = getCfg();
    const lista = destinatarios || (charlaConfig ? (charlaConfig.correos || []) : []);
    const tema  = (charlaConfig && charlaConfig.tema) ? charlaConfig.tema : (asunto || 'Charla');
    const fecha = (charlaConfig && charlaConfig.fecha) ? charlaConfig.fecha : '';
    const cap   = (charlaConfig && charlaConfig.capacitador) ? charlaConfig.capacitador : '';
    const total = asistentes ? asistentes.length : 0;

    console.log('=== ENVIANDO CORREO ===');
    console.log('Destinatarios:', lista);
    console.log('Service:', cfg.serviceId, '| Template:', cfg.templateId);

    if (!lista.length) {
      throw new Error('No hay correos configurados para el envío.');
    }

    const mensaje = 'Registro de asistencia a Charla de 5 Min\n\n' +
      'Tema: ' + tema + '\n' +
      'Fecha: ' + fecha + '\n' +
      'Sede: ' + (charlaConfig ? charlaConfig.sede || '' : '') + '\n' +
      'Capacitador: ' + cap + '\n' +
      'Total asistentes: ' + total + '\n\n' +
      'El PDF fue descargado en el dispositivo del expositor.\n' +
      'Sistema de Charlas - APTIM PERU S.A.C.';

    const resultados = await Promise.allSettled(
      lista.map(correo => {
        console.log('Enviando a:', correo);
        return emailjs.send(cfg.serviceId, cfg.templateId, {
          to_email: correo,
          subject:  'Charla 5 Min — ' + tema + ' — ' + fecha,
          message:  mensaje,
          name:     'APTIM PERU - Charlas'
        });
      })
    );

    resultados.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        console.log('OK enviado a:', lista[i], r.value);
      } else {
        console.error('ERROR enviando a:', lista[i], r.reason);
      }
    });

    const errores = resultados.filter(r => r.status === 'rejected');
    if (errores.length === lista.length) {
      const msg = errores[0].reason?.text || errores[0].reason?.message || 'Error desconocido';
      throw new Error('Error al enviar correo: ' + msg);
    }

    return { enviados: lista.length - errores.length };
  }

  function guardarConfig(pk, si, ti) {
    localStorage.setItem('ejs_pk', pk || DEFAULTS.publicKey);
    localStorage.setItem('ejs_si', si || DEFAULTS.serviceId);
    localStorage.setItem('ejs_ti', ti || DEFAULTS.templateId);
    if (window.emailjs) emailjs.init(pk || DEFAULTS.publicKey);
  }

  function obtenerConfig() { return getCfg(); }

  return { enviar, guardarConfig, obtenerConfig, estaConfigurado: configurado };
})();
