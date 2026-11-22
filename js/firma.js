/**
 * firma.js v4 — firma persistente en móvil
 * Sobrevive scroll, resize, cambio de orientación
 * APTIM PERÚ S.A.C.
 */

const Firma = (() => {
  const pads = {};

  function init(canvasId, opciones) {
    opciones = opciones || {};
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Si ya existe un pad para este canvas, solo actualiza callbacks y reajusta
    if (pads[canvasId]) {
      const e = pads[canvasId];
      e.onFirma   = opciones.onFirma   || function() {};
      e.onLimpiar = opciones.onLimpiar || function() {};
      if (opciones.altura) {
        canvas.style.height = opciones.altura + 'px';
      }
      setTimeout(() => ajustarCanvas(canvasId), 80);
      return;
    }

    const ctx    = canvas.getContext('2d');
    const altura = opciones.altura || 130;

    const estado = {
      dibujando:      false,
      tieneTrazo:     false,
      imagenGuardada: null,
      onFirma:        opciones.onFirma   || function() {},
      onLimpiar:      opciones.onLimpiar || function() {}
    };
    pads[canvasId] = estado;

    function configurarCtx() {
      ctx.strokeStyle = '#1a3a5c';
      ctx.lineWidth   = 2.5;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
    }

    function ajustar() {
      const dpr   = window.devicePixelRatio || 1;
      const padre = canvas.parentElement;
      if (!padre) return;
      const rect  = padre.getBoundingClientRect();
      const w     = Math.max(rect.width || 300, 200);
      const h     = altura;

      // Guardar imagen ANTES de redimensionar
      const imgAntes = estado.imagenGuardada;

      canvas.width        = Math.round(w * dpr);
      canvas.height       = Math.round(h * dpr);
      canvas.style.width  = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      configurarCtx();

      // Restaurar imagen guardada
      if (imgAntes) {
        const img = new Image();
        img.onload = function() {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          configurarCtx();
          ctx.drawImage(img, 0, 0, w, h);
        };
        img.src = imgAntes;
      }
    }

    // Ajuste inicial con pequeño delay para que el DOM esté renderizado
    setTimeout(ajustar, 80);

    // Restaurar en eventos de visibilidad (pantalla vuelve a enfocar)
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden && estado.imagenGuardada) {
        setTimeout(ajustar, 100);
      }
    });

    // Restaurar al volver de otra pantalla
    window.addEventListener('pageshow', function() {
      if (estado.imagenGuardada) setTimeout(ajustar, 100);
    });

    // Resize — con debounce para no llamar demasiadas veces
    let resizeTimer = null;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(ajustar, 150);
    });

    // Orientación móvil
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.addEventListener('change', function() {
        setTimeout(ajustar, 300);
      });
    } else {
      window.addEventListener('orientationchange', function() {
        setTimeout(ajustar, 300);
      });
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const src  = (e.touches && e.touches.length > 0) ? e.touches[0] : e;
      return {
        x: src.clientX - rect.left,
        y: src.clientY - rect.top
      };
    }

    function iniciar(e) {
      e.preventDefault();
      estado.dibujando = true;
      configurarCtx();
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    }

    function dibujar(e) {
      e.preventDefault();
      if (!estado.dibujando) return;
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      estado.tieneTrazo = true;
    }

    function terminar(e) {
      if (!estado.dibujando) return;
      estado.dibujando = false;
      if (estado.tieneTrazo) {
        estado.imagenGuardada = canvas.toDataURL('image/png');
        estado.onFirma(estado.imagenGuardada);
      }
    }

    // Eventos mouse
    canvas.addEventListener('mousedown',  iniciar,  false);
    canvas.addEventListener('mousemove',  dibujar,  false);
    canvas.addEventListener('mouseup',    terminar, false);
    canvas.addEventListener('mouseleave', terminar, false);

    // Eventos táctiles
    canvas.addEventListener('touchstart',  iniciar,  { passive: false });
    canvas.addEventListener('touchmove',   dibujar,  { passive: false });
    canvas.addEventListener('touchend',    terminar, { passive: true  });
    canvas.addEventListener('touchcancel', terminar, { passive: true  });
  }

  // Reajustar canvas existente sin duplicar listeners
  function ajustarCanvas(canvasId) {
    const estado = pads[canvasId];
    if (!estado) return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const dpr   = window.devicePixelRatio || 1;
    const padre = canvas.parentElement;
    if (!padre) return;
    const rect  = padre.getBoundingClientRect();
    const w     = Math.max(rect.width || 300, 200);
    const h     = canvas.offsetHeight || 130;
    canvas.width        = Math.round(w * dpr);
    canvas.height       = Math.round(h * dpr);
    canvas.style.width  = w + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#1a3a5c';
    ctx.lineWidth   = 2.5;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    if (estado.imagenGuardada) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, w, h);
      img.src = estado.imagenGuardada;
    }
  }

  function limpiar(canvasId) {
    const estado = pads[canvasId];
    if (!estado) return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    estado.tieneTrazo     = false;
    estado.imagenGuardada = null;
    estado.onLimpiar();
  }

  function obtenerDataURL(canvasId) {
    const estado = pads[canvasId];
    if (!estado) return null;
    if (estado.imagenGuardada) return estado.imagenGuardada;
    const canvas = document.getElementById(canvasId);
    return (canvas && estado.tieneTrazo) ? canvas.toDataURL('image/png') : null;
  }

  function tieneFirma(canvasId) {
    const estado = pads[canvasId];
    return estado ? (estado.tieneTrazo || !!estado.imagenGuardada) : false;
  }

  function initModal(canvasId, altura, callback) {
    init(canvasId, { altura: altura || 130, onFirma: callback });
  }

  // WebAuthn — huella
  async function registrarHuella(userId) {
    if (!window.PublicKeyCredential)
      throw new Error('Biometría no soportada en este dispositivo');
    const ok = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    if (!ok) throw new Error('No se detectó sensor biométrico');
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const cred = await navigator.credentials.create({ publicKey: {
      challenge,
      rp:   { name: 'APTIM Charlas', id: location.hostname || 'localhost' },
      user: { id: new TextEncoder().encode(String(userId)), name: String(userId), displayName: String(userId) },
      pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
      timeout: 60000, attestation: 'none'
    }});
    const ids = JSON.parse(localStorage.getItem('biom_creds') || '{}');
    ids[String(userId)] = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
    localStorage.setItem('biom_creds', JSON.stringify(ids));
    return cred;
  }

  async function verificarHuella(userId) {
    if (!window.PublicKeyCredential) throw new Error('Biometría no soportada');
    const ids = JSON.parse(localStorage.getItem('biom_creds') || '{}');
    if (!ids[String(userId)]) throw new Error('No hay huella registrada');
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const credId = Uint8Array.from(atob(ids[String(userId)]), c => c.charCodeAt(0));
    return await navigator.credentials.get({ publicKey: {
      challenge,
      allowCredentials: [{ id: credId, type: 'public-key' }],
      userVerification: 'required', timeout: 60000
    }});
  }

  return { init, limpiar, obtenerDataURL, tieneFirma, initModal, ajustarCanvas, registrarHuella, verificarHuella };
})();
