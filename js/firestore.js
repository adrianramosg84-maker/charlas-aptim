/**
 * firestore.js
 * Base de datos centralizada en Firebase Firestore
 * Sincronización automática entre todos los dispositivos
 * APTIM PERÚ S.A.C.
 */

// ─────────────────────────────────────────────
//  Configuración Firebase
// ─────────────────────────────────────────────
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyD70hkZPOgp9eTR-oj4NQfcIOyD4_EZInA",
  authDomain:        "charlas-aptim.firebaseapp.com",
  projectId:         "charlas-aptim",
  storageBucket:     "charlas-aptim.firebasestorage.app",
  messagingSenderId: "323662198068",
  appId:             "1:323662198068:web:19b0c9da4a731e3954e161"
};
// Lista maestra de personal (74 trabajadores)
const LISTA_MAESTRA_INICIAL = [
  { dni:'22251089', nombre:'AVILES SAIRITUPAC MARIO ENRIQUE',        empresa:'APTIM / SS.GG', cargo:'Técnico Civil',                    activo:true },
  { dni:'72961092', nombre:'AYO QUIROZ LUIS FRANCISCO',               empresa:'APTIM / SS.GG', cargo:'Operador de Hidrolavadora',         activo:true },
  { dni:'73813476', nombre:'CAMASCA LEGUA MARIO DANIEL',              empresa:'APTIM / SS.GG', cargo:'Operador de Hidrolavadora',         activo:true },
  { dni:'41973165', nombre:'CAPUÑAY OLIVARES LUIS FELIPE',            empresa:'APTIM / SS.GG', cargo:'Op. Compresor',                    activo:true },
  { dni:'41632966', nombre:'CARBAJAL MONROY CHARLY RICHARD',          empresa:'APTIM / SS.GG', cargo:'Técnico de Aislamiento',           activo:true },
  { dni:'41481611', nombre:'CARBAJAL QUISPE CHRISTIAN RONALD',        empresa:'APTIM / SS.GG', cargo:'Operador de Grúa',                 activo:true },
  { dni:'77163331', nombre:'CARRASCO HEREDIA BREITMER WILLIAN',       empresa:'APTIM / SS.GG', cargo:'Operador Técnico Vertical',        activo:true },
  { dni:'70258900', nombre:'CASTILLA CHAVEZ JEFFERSON ALEXANDER',     empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'40431653', nombre:'CHACALIAZA ESCALANTE EMIR ALEJANDRO',     empresa:'APTIM / SS.GG', cargo:'Técnico Andamiero',                activo:true },
  { dni:'61371235', nombre:'CHOQUEGONZA SARAVIA BRANDON YERYK',       empresa:'APTIM / SS.GG', cargo:'Ayudante de Andamios',             activo:true },
  { dni:'72702963', nombre:'CORDERO FLORES JHONATHAN JESUS',          empresa:'APTIM / SS.GG', cargo:'Ayudante de Andamios',             activo:true },
  { dni:'43158633', nombre:'CORDOVA CASTILLA CARLOS ALBERTO',         empresa:'APTIM / SS.GG', cargo:'Líder Técnico de SS.GG.',          activo:true },
  { dni:'44176918', nombre:'CORDOVA SOTO EBER EDUARDO',               empresa:'APTIM / SS.GG', cargo:'Técnico de Aislamiento',           activo:true },
  { dni:'70264012', nombre:'CORY MORON JHONNY FELIPE',                empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'70278398', nombre:'DE LA CRUZ JIMENEZ PEDRO ALBERTO',        empresa:'APTIM / SS.GG', cargo:'Pintor',                           activo:true },
  { dni:'73486548', nombre:'DIAZ RODRIGUEZ CRISTHIAN YAHIR',          empresa:'APTIM / SS.GG', cargo:'Rigger',                           activo:true },
  { dni:'41067603', nombre:'ECHEVARRIA PRADO WELLDY VLADIMIR',        empresa:'APTIM / SS.GG', cargo:'Supervisor Senior de SS.GG.',      activo:true },
  { dni:'45205808', nombre:'ENRIQUEZ DE LA CRUZ VICTOR JAVIER',       empresa:'APTIM / SS.GG', cargo:'Líder Técnico de SS.GG.',          activo:true },
  { dni:'70500210', nombre:'ESCATE VALDIVIA JORGE ADAN',              empresa:'APTIM / SS.GG', cargo:'Ayudante Soldador',                activo:true },
  { dni:'41374224', nombre:'ESCOBAR ARTEAGA JESUS CIPRIANO',          empresa:'APTIM / SS.GG', cargo:'Técnico Civil',                    activo:true },
  { dni:'22291613', nombre:'FAJARDO SIGUAS RICHARD IVAN',             empresa:'APTIM / SS.GG', cargo:'Técnico Andamiero',                activo:true },
  { dni:'22313689', nombre:'FONG NESTAREZ CHRISTIAN ADAN',            empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'44570417', nombre:'GABRIEL VERGARA JHONNY ALEXANDER',        empresa:'APTIM / SS.GG', cargo:'Técnico Civil',                    activo:true },
  { dni:'73117927', nombre:'GUERRA MORALES CARLOS EDUARDO',           empresa:'APTIM / SS.GG', cargo:'Operador de Hidrolavadora',        activo:true },
  { dni:'72153392', nombre:'HERNANDEZ CAVERO CARLOS AARON',           empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'70287442', nombre:'HERRERA CRUZADO JOSEPH GERMAN',           empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'42440811', nombre:'HERRERA TOMAYRO ALFREDO DARIO',           empresa:'APTIM / SS.GG', cargo:'Soldador 6G',                      activo:true },
  { dni:'22298176', nombre:'HUAMAN ORE JULIO CESAR',                  empresa:'APTIM / SS.GG', cargo:'Técnico Andamiero',                activo:true },
  { dni:'76430474', nombre:'JIMENEZ GUERRERO MARCOS OMAR',            empresa:'APTIM / SS.GG', cargo:'Operador de Compresora',           activo:true },
  { dni:'70579308', nombre:'LEGUA FARFAN ALAN OMAR',                  empresa:'APTIM / SS.GG', cargo:'Pintor',                           activo:true },
  { dni:'43082142', nombre:'LOPEZ CARDENAS JUAN PABLO',               empresa:'APTIM / SS.GG', cargo:'Operador Técnico Vertical',        activo:true },
  { dni:'45837875', nombre:'MARCOS CAMACHO JOSE ANGEL',               empresa:'APTIM / SS.GG', cargo:'Técnico Civil',                    activo:true },
  { dni:'72287968', nombre:'MATOS SALAZAR NILSSON LEONARDO',          empresa:'APTIM / SS.GG', cargo:'Ayudante de Andamios',             activo:true },
  { dni:'72867530', nombre:'MELGAR SAAVEDRA YUSSEPY JESUS DEMETRIO',  empresa:'APTIM / SS.GG', cargo:'Ayudante de Andamios',             activo:true },
  { dni:'22256008', nombre:'MENDOZA MALPARTIDA LUIS ALBERTO',         empresa:'APTIM / SS.GG', cargo:'Conductor',                        activo:true },
  { dni:'22298284', nombre:'MONROY OLIVARES EDGAR EDMUNDO',           empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'41805006', nombre:'MOREYRA AVALOS OMAR ANTONIO',             empresa:'APTIM / SS.GG', cargo:'Operador de Grúa',                 activo:true },
  { dni:'21885568', nombre:'MOREYRA AVALOS GEORGE',                   empresa:'APTIM / SS.GG', cargo:'Rigger',                           activo:true },
  { dni:'41459002', nombre:'MUÑOZ RIVAS EYVER JESUS',                 empresa:'APTIM / SS.GG', cargo:'Soldador Estructural',             activo:true },
  { dni:'41788298', nombre:'NAJARRO VICENTE FREDY',                   empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'70166539', nombre:'NAVARRO ÑAHUI MIGUEL ANGEL',              empresa:'APTIM / SS.GG', cargo:'Operador de Hidrolavadora',        activo:true },
  { dni:'40761514', nombre:'NOA SACCATOMA NILVER',                    empresa:'APTIM / SS.GG', cargo:'Técnico Andamiero',                activo:true },
  { dni:'74773284', nombre:'OLIVARES MORON ROBERTO CARLOS',           empresa:'APTIM / SS.GG', cargo:'Operador de Hidrolavadora',        activo:true },
  { dni:'40215850', nombre:'PACHAS CARTAGENA JUAN ALBERTO',           empresa:'APTIM / SS.GG', cargo:'Técnico de Aislamiento',           activo:true },
  { dni:'72485373', nombre:'PADILLA NASCIMENTO RICHARD FABRIZIO',     empresa:'APTIM / SS.GG', cargo:'Ayudante Soldador',                activo:true },
  { dni:'21143263', nombre:'PANDURO PEZO QUILMER',                    empresa:'APTIM / SS.GG', cargo:'Técnico Automotriz',               activo:true },
  { dni:'72512793', nombre:'PANTA CASTILLO JAIRO ALDAIR',             empresa:'APTIM / SS.GG', cargo:'Técnico Andamiero',                activo:true },
  { dni:'46100552', nombre:'PASACHE HUAMANI FRANCISCO ALEXANDER',     empresa:'APTIM / SS.GG', cargo:'Líder Técnico de SS.GG.',          activo:true },
  { dni:'70781138', nombre:'PASACHE MORALES FABRIZIO ALBERTO',        empresa:'APTIM / SS.GG', cargo:'Ayudante de Andamios',             activo:true },
  { dni:'48243005', nombre:'PECHO SANDOVAL JORGE ANDERSSON',          empresa:'APTIM / SS.GG', cargo:'Operador Técnico Vertical',        activo:true },
  { dni:'42058208', nombre:"PEÑA CORDOVA RUBEN ALBERTO JUNIOR'S",     empresa:'APTIM / SS.GG', cargo:'Rigger',                           activo:true },
  { dni:'22252652', nombre:'PEÑA ESPINO JUAN CARLOS',                  empresa:'APTIM / SS.GG', cargo:'Técnico Metalmecánico',            activo:true },
  { dni:'42637746', nombre:'PEÑA ROJAS VICTOR',                        empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'75378786', nombre:'PERALES TAGLE ANGEL ORLANDO',             empresa:'APTIM / SS.GG', cargo:'Pintor',                           activo:true },
  { dni:'48713624', nombre:'PEREZ QUISPE LUIS FRANCISCO',             empresa:'APTIM / SS.GG', cargo:'Ayudante de Pintura',              activo:true },
  { dni:'72020672', nombre:'PURILLA BRAVO ADRIAN ALONSO',             empresa:'APTIM / SS.GG', cargo:'Ayudante Soldador',                activo:true },
  { dni:'43408716', nombre:'RAFAELE QUISPE EDGAR',                    empresa:'APTIM / SS.GG', cargo:'Pintor',                           activo:true },
  { dni:'73022212', nombre:'RAMIREZ CHACALIAZA EDMILSON',             empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'42717905', nombre:'RAMOS GARAVITO ADRIAN TRINIDAD',          empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'44629309', nombre:'RAMOS GUERRA EDGAR ELIAS',                empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'47130664', nombre:'RODRIGUEZ FLORES JULIO CESAR',            empresa:'APTIM / SS.GG', cargo:'Ayudante de Andamios',             activo:true },
  { dni:'21828856', nombre:'SALAS YEREN LUIS ALBERTO',                empresa:'APTIM / SS.GG', cargo:'Operador de Brazo Telescópico',    activo:true },
  { dni:'47010809', nombre:'SARAVIA TIPISIANO MIGUEL',                empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'21810905', nombre:'SIFUENTES SOTELO JOSE JAIME',             empresa:'APTIM / SS.GG', cargo:'Rigger',                           activo:true },
  { dni:'73983093', nombre:'SOTO URIBE JEFERSON ALFREDO',             empresa:'APTIM / SS.GG', cargo:'Ayudante de Pintura',              activo:true },
  { dni:'70165649', nombre:'TAFUR MELENDEZ LUIS ANGEL',               empresa:'APTIM / SS.GG', cargo:'Técnico de Aislamiento',           activo:true },
  { dni:'22289292', nombre:'TOLEDO GUZMAN MIRIAM MARGOT',             empresa:'APTIM / SS.GG', cargo:'Operario de Limpieza Industrial',  activo:true },
  { dni:'71585449', nombre:'TORRES NAVARRETE MARIA LUISA',            empresa:'APTIM / SS.GG', cargo:'Técnico Junior SAP',               activo:true },
  { dni:'22283122', nombre:'VALENZUELA GUILLEN CONSTANTINO',          empresa:'APTIM / SS.GG', cargo:'Operador de Grúa',                 activo:true },
  { dni:'73855195', nombre:'VILCHEZ CANCINO PERCY JOSIMAR',           empresa:'APTIM / SS.GG', cargo:'Operador de Hidrolavadora',        activo:true },
  { dni:'40965995', nombre:'YAÑEZ TIPACTI JOSE WILLIAM',              empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'21868970', nombre:'YATACO NEIRA JOSE LUIS MANUEL',           empresa:'APTIM / SS.GG', cargo:'Pintor / Aislador',                activo:true },
  { dni:'45783040', nombre:'YUPANQUI CCAULLA FREDY',                  empresa:'APTIM / SS.GG', cargo:'Pintor',                           activo:true }
];

// ─────────────────────────────────────────────
//  Módulo FS — Firebase Firestore
// ─────────────────────────────────────────────
const FS = (() => {

  let _db   = null;
  let _listo = false;

  // ── Inicializar Firebase + Firestore ──
  async function inicializar() {
    if (_listo) return _db;

    // Cargar Firebase SDK desde CDN si no está
    await cargarSDK();

    // Inicializar app
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    _db    = firebase.firestore();
    _listo = true;

    // Activar caché offline para que funcione sin internet
    try {
      await _db.enablePersistence({ synchronizeTabs: true });
    } catch(e) {
      // ignorar si ya está activo o no soportado
    }

    // Poblar personal si la colección está vacía
    await poblarPersonalInicial();

    console.log('Firestore inicializado correctamente');
    return _db;
  }

  // ── Cargar Firebase SDK ──
  function cargarSDK() {
    return new Promise((resolve) => {
      if (window.firebase && window.firebase.firestore) { resolve(); return; }

      const scripts = [
        'https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js',
        'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js'
      ];

      let cargados = 0;
      scripts.forEach(src => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = () => { cargados++; if (cargados === scripts.length) resolve(); };
        s.onerror = () => { cargados++; if (cargados === scripts.length) resolve(); };
        document.head.appendChild(s);
      });
    });
  }

  // ── Poblar personal inicial si Firestore está vacío ──
  async function poblarPersonalInicial() {
    const snap = await _db.collection('personal').limit(1).get();
    if (!snap.empty) return; // ya tiene datos

    console.log('Cargando lista maestra inicial a Firestore...');
    const batch = _db.batch();
    LISTA_MAESTRA_INICIAL.forEach(p => {
      const ref = _db.collection('personal').doc(p.dni);
      batch.set(ref, { ...p, creadoEn: firebase.firestore.FieldValue.serverTimestamp() });
    });
    await batch.commit();
    console.log('Lista maestra cargada: ' + LISTA_MAESTRA_INICIAL.length + ' trabajadores');
  }

  function db() { return _db; }

  // ─────────────────────────────────────────────
  //  PERSONAL
  // ─────────────────────────────────────────────
  async function buscarDNI(dni) {
    await inicializar();
    const doc = await _db.collection('personal').doc(String(dni)).get();
    if (!doc.exists) return null;
    const data = doc.data();
    if (data.activo === false) return null; // filtrar inactivos
    return { ...data, id: doc.id };
  }

  async function buscarNombre(texto) {
    await inicializar();
    const snap = await _db.collection('personal').get();
    const t = texto.toLowerCase().trim();
    return snap.docs
      .map(d => ({ ...d.data(), id: d.id }))
      .filter(p => p.activo !== false &&
        (p.nombre.toLowerCase().includes(t) || String(p.dni).includes(t))
      );
  }

  async function todosPersonal() {
    await inicializar();
    // Sin filtro activo en query para evitar índice — filtrar en cliente
    const snap = await _db.collection('personal').get();
    return snap.docs
      .map(d => ({ ...d.data(), id: d.id }))
      .filter(p => p.activo !== false)
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  async function guardarPersonal(trabajador) {
    await inicializar();
    const dni = String(trabajador.dni);
    await _db.collection('personal').doc(dni).set({
      ...trabajador,
      activo:        true,
      actualizadoEn: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return dni;
  }

  async function eliminarPersonal(dni) {
    await inicializar();
    // Marcar inactivo — no borrar físicamente para preservar historial
    await _db.collection('personal').doc(String(dni)).update({
      activo:        false,
      eliminadoEn:   firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  // ─────────────────────────────────────────────
  //  CHARLAS
  // ─────────────────────────────────────────────
  async function guardarCharla(charla) {
    await inicializar();
    const ref = await _db.collection('charlas').add({
      ...charla,
      creadoEn: firebase.firestore.FieldValue.serverTimestamp()
    });
    return ref.id;
  }

  async function actualizarCharla(charla) {
    await inicializar();
    const { id, ...datos } = charla;
    await _db.collection('charlas').doc(id).set({
      ...datos,
      actualizadoEn: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  }

  async function obtenerCharla(id) {
    await inicializar();
    const doc = await _db.collection('charlas').doc(id).get();
    return doc.exists ? { ...doc.data(), id: doc.id } : null;
  }

  async function todasLasCharlas() {
    await inicializar();
    const snap = await _db.collection('charlas')
      .orderBy('creadoEn', 'desc')
      .get();
    return snap.docs.map(d => ({ ...d.data(), id: d.id }));
  }

  async function eliminarCharla(id) {
    await inicializar();
    // Eliminar charla y sus asistencias
    const batch = _db.batch();
    batch.delete(_db.collection('charlas').doc(id));
    // Eliminar asistencias relacionadas
    const snaps = await _db.collection('asistencias')
      .where('charlaId', '==', id).get();
    snaps.docs.forEach(d => batch.delete(d.ref));
    await batch.commit();
  }

  // ─────────────────────────────────────────────
  //  ASISTENCIAS
  // ─────────────────────────────────────────────
  async function registrarAsistencia(asistencia) {
    await inicializar();
    const ref = await _db.collection('asistencias').add({
      ...asistencia,
      creadoEn: firebase.firestore.FieldValue.serverTimestamp()
    });
    return ref.id;
  }

  async function asistenciasPorCharla(charlaId) {
    await inicializar();
    // Sin orderBy para evitar índice compuesto — ordenar en cliente
    const snap = await _db.collection('asistencias')
      .where('charlaId', '==', charlaId)
      .get();
    return snap.docs
      .map(d => ({ ...d.data(), id: d.id }))
      .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  }

  async function esDuplicado(charlaId, dni) {
    await inicializar();
    const snap = await _db.collection('asistencias')
      .where('charlaId', '==', charlaId)
      .where('dni', '==', String(dni))
      .limit(1)
      .get();
    return !snap.empty;
  }

  // ─────────────────────────────────────────────
  //  CONFIG — correos con memoria
  // ─────────────────────────────────────────────
  async function guardarConfig(clave, valor) {
    await inicializar();
    await _db.collection('config').doc(clave).set({ valor }, { merge: true });
  }

  async function obtenerConfig(clave) {
    await inicializar();
    const doc = await _db.collection('config').doc(clave).get();
    return doc.exists ? doc.data().valor : null;
  }

  async function agregarCorreoMemoria(correo) {
    let lista = await obtenerConfig('correos_memoria') || [];
    if (!lista.includes(correo)) {
      lista.unshift(correo);
      if (lista.length > 10) lista = lista.slice(0, 10);
      await guardarConfig('correos_memoria', lista);
    }
  }

  async function correosMemoria() {
    return await obtenerConfig('correos_memoria') || [];
  }

  // ─────────────────────────────────────────────
  //  SEGURIDAD HSE
  // ─────────────────────────────────────────────
  async function verificarHSE(pass) {
    try {
      await inicializar();
      const doc = await _db.collection('config').doc('ehs').get();
      const stored = doc.exists ? (doc.data().password || 'aptimehs2024') : 'aptimehs2024';
      return pass === stored;
    } catch (e) {
      // Fallback a localStorage si offline
      return pass === (localStorage.getItem('ehs_pass') || 'aptimehs2024');
    }
  }

  async function cambiarPassHSE(actual, nueva) {
    const ok = await verificarHSE(actual);
    if (!ok) return false;
    await _db.collection('config').doc('ehs').set({ password: nueva }, { merge: true });
    localStorage.setItem('ehs_pass', nueva); // mantener como cache offline
    return true;
  }

  // ─────────────────────────────────────────────
  //  AREAS
  // ─────────────────────────────────────────────
  const AREAS_DEFAULT = [
    { codigo: 'SS.GG', nombre: 'Servicios Generales' },
    { codigo: 'MEC',   nombre: 'Mecánica' },
    { codigo: 'INST',  nombre: 'Instrumentación' },
    { codigo: 'ELE',   nombre: 'Electricidad' },
    { codigo: 'REP',   nombre: 'Repositorios' },
    { codigo: 'PROY',  nombre: 'Proyectos' },
    { codigo: 'HSE',   nombre: 'HSE / Seguridad' }
  ];

  async function todasAreas() {
    await inicializar();
    const snap = await _db.collection('areas').get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }

  async function agregarArea(codigo, nombre) {
    await inicializar();
    const ref = await _db.collection('areas').add({
      codigo: String(codigo).toUpperCase().trim(),
      nombre: String(nombre).trim(),
      creadoEn: firebase.firestore.FieldValue.serverTimestamp()
    });
    return ref.id;
  }

  async function eliminarArea(id) {
    await inicializar();
    await _db.collection('areas').doc(id).delete();
  }

  async function inicializarAreas() {
    await inicializar();
    const snap = await _db.collection('areas').limit(1).get();
    if (!snap.empty) return { creados: 0, mensaje: 'Las áreas ya existen' };
    const batch = _db.batch();
    AREAS_DEFAULT.forEach(a => {
      const ref = _db.collection('areas').doc();
      batch.set(ref, { ...a, creadoEn: firebase.firestore.FieldValue.serverTimestamp() });
    });
    await batch.commit();
    return { creados: AREAS_DEFAULT.length, mensaje: `${AREAS_DEFAULT.length} áreas creadas` };
  }

  async function migrarAreas(areaDefault) {
    await inicializar();
    const snap = await _db.collection('personal').get();
    const sinArea = snap.docs.filter(d => !d.data().area);
    if (!sinArea.length) return { total: snap.docs.length, actualizados: 0 };
    // Firestore batch limit is 500 ops
    const chunks = [];
    for (let i = 0; i < sinArea.length; i += 400) chunks.push(sinArea.slice(i, i + 400));
    for (const chunk of chunks) {
      const batch = _db.batch();
      chunk.forEach(d => batch.update(d.ref, { area: areaDefault }));
      await batch.commit();
    }
    return { total: snap.docs.length, actualizados: sinArea.length };
  }

  // ─────────────────────────────────────────────
  //  FIRMAS PERMANENTES
  // ─────────────────────────────────────────────
  async function obtenerFirma(dni) {
    await inicializar();
    const doc = await _db.collection('firmas').doc(String(dni)).get();
    return doc.exists ? { dni: doc.id, ...doc.data() } : null;
  }

  async function guardarFirma(dni, firma_base64) {
    await inicializar();
    await _db.collection('firmas').doc(String(dni)).set({
      dni: String(dni),
      firma_base64,
      fechaGuardado: firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  async function eliminarFirma(dni) {
    await inicializar();
    await _db.collection('firmas').doc(String(dni)).delete();
  }

  // ─────────────────────────────────────────────
  //  API pública — compatible con el DB anterior
  // ─────────────────────────────────────────────
  return {
    inicializar,
    db,
    personal: {
      buscarDNI,
      buscarNombre,
      todos:       todosPersonal,
      agregar:     guardarPersonal,
      eliminar:    eliminarPersonal,
      migrarAreas
    },
    areas: {
      todas:       todasAreas,
      agregar:     agregarArea,
      eliminar:    eliminarArea,
      inicializar: inicializarAreas
    },
    charlas: {
      guardar:    guardarCharla,
      actualizar: actualizarCharla,
      obtener:    obtenerCharla,
      todas:      todasLasCharlas,
      eliminar:   eliminarCharla
    },
    asistencias: {
      registrar:   registrarAsistencia,
      porCharla:   asistenciasPorCharla,
      esDuplicado
    },
    config: {
      guardar:        guardarConfig,
      obtener:        obtenerConfig,
      agregarCorreo:  agregarCorreoMemoria,
      correosMemoria
    },
    ehs: {
      verificar:   verificarHSE,
      cambiarPass: cambiarPassHSE
    },
    firmas: {
      obtener:  obtenerFirma,
      guardar:  guardarFirma,
      eliminar: eliminarFirma
    }
  };
})();

// Alias global para compatibilidad con código existente
window.DB = FS;
