/* Rompecocos — Rueda de reconocimiento: un caso de deducción al día.
   El culpable se decide SOLO por lógica: cada pista es cierta para el culpable y descarta a otros.
   El tono de piel del dibujo es aleatorio y nunca aparece en ninguna pista. */
(function () {
  'use strict';
  const { rng, hash, entero, elegir, barajar, hoy, numeroDia, fechaBonita, guardar, modal, compartir, aviso } = RC;
  const D = window.RUEDA_DATOS;
  const $ = s => document.querySelector(s);
  const NIVELES = { normal: { n: 6, nombre: 'Normal' }, dificil: { n: 8, nombre: 'Difícil' } };

  const PIELES = ['#f6dcc4', '#f3d2b3', '#e8b892', '#d19a6e', '#a86f45', '#7a4a2a'];
  const PELOS = { 'castaño': '#6b4226', 'rubio': '#e0b04a', 'negro': '#231a14', 'pelirrojo': '#c1502e', 'canoso': '#c9c9c9' };
  const ROPAS = { 'roja': '#d64535', 'azul': '#2f6fbf', 'verde': '#3f9a52', 'amarilla': '#f0c419', 'morada': '#7b4fb3', 'naranja': '#ec8a2c' };
  const CABEZAS = { gorra: 'una gorra', boina: 'una boina', paja: 'un sombrero de paja', nada: 'nada' };
  const ACCES = { bufanda: 'una bufanda', panuelo: 'un pañuelo al cuello', auriculares: 'unos auriculares', nada: '' };
  const VELLOS = { barba: 'barba', bigote: 'bigote' };
  const EXPRES = ['sonrisa', 'serio', 'sorpresa', 'picaro', 'risa'];
  const PEINADOS = ['corto', 'largo', 'mono', 'rizado', 'tupe'];
  const FONDOS = ['#e9eef5', '#f3ebe0', '#e8f2ea', '#f4e6ec', '#ecebf6', '#f6f1dc', '#e3f1f4', '#f5e9dc'];

  // «nervioso/a» → «nervioso» o «nerviosa» según el personaje
  function genero(t, h) { return String(t).replace(/([A-Za-zÁÉÍÓÚáéíóúñÑüÜ]+)o\/a\b/g, (m, raiz) => raiz + (h ? 'o' : 'a')); }

  // ---------- Rotación sin repetición: en cada ciclo se baraja la lista y se reparte por días ----------
  function diaAbsoluto(fecha) {
    const [y, m, d] = fecha.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }
  // Cada día toma los elementos j = dia·n … dia·n+n−1 de una sucesión que recorre la lista entera
  // sin repetir: cualquier tramo de L elementos seguidos son todos distintos (L = tamaño de la lista).
  // Así no se repite nada en floor(L / n) días seguidos, tampoco al pasar de un ciclo al siguiente.
  function mcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
  const cacheOrden = {};
  function rotar(lista, dia, n, etiqueta) {
    const L = lista.length, clave = etiqueta + ':' + L;
    if (!cacheOrden[clave]) {
      const r = rng(hash('orden-' + clave));
      let paso = 1 + Math.floor(r() * (L - 1));
      while (mcd(paso, L) !== 1) paso = paso % (L - 1) + 1;
      cacheOrden[clave] = { orden: barajar(r, [...Array(L).keys()]), paso, desp: Math.floor(r() * L) };
    }
    const { orden, paso, desp } = cacheOrden[clave];
    const out = [];
    for (let k = 0; k < Math.min(n, L); k++) {
      const j = dia * n + k;
      out.push(lista[orden[(((paso * j + desp) % L) + L) % L]]);
    }
    return out;
  }

  // ---------- Generar caso ----------
  function generarCaso(dia, semilla, N) {
    const r = rng(semilla);
    const nomH = rotar(D.nombresH, dia, N, 'nh' + N), nomM = rotar(D.nombresM, dia, N, 'nm' + N);
    const apes = rotar(D.apellidos, dia, N, 'ap' + N);
    const apodos = rotar(D.apodos, dia, N, 'apo' + N);
    const profs = rotar(D.profesiones, dia, N, 'pr' + N);
    const coarts = rotar(D.coartadas, dia, N, 'co' + N);
    const manias = rotar(D.manias, dia, N, 'ma' + N);
    const frases = rotar(D.frases, dia, N, 'fr' + N);
    const decls = rotar(D.declaraciones, dia, N, 'de' + N);

    const S = [];
    for (let i = 0; i < N; i++) {
      const h = r() < 0.5;
      const calvo = h && r() < 0.18;
      const s = {
        h, nombre: h ? nomH[i] : nomM[i], apellido: apes[i], apodo: apodos[i][h ? 0 : 1],
        edad: entero(r, 19, 84), alt: h ? entero(r, 160, 196) : entero(r, 150, 184),
        prof: profs[i][h ? 0 : 1], coartada: genero(coarts[i], h),
        mania: genero(manias[i], h), frase: genero(frases[i], h), declaracion: genero(decls[i], h),
        transporte: elegir(r, D.transportes), comida: elegir(r, D.comidas), mascota: elegir(r, D.mascotas), aficion: elegir(r, D.aficiones),
        zurdo: r() < 0.25,
        gafas: r() < 0.42, calvo, pelo: elegir(r, Object.keys(PELOS)),
        peinado: h ? elegir(r, ['corto', 'corto', 'rizado', 'tupe', 'largo']) : elegir(r, ['largo', 'largo', 'mono', 'rizado', 'corto']),
        cabeza: elegir(r, ['gorra', 'boina', 'paja', 'nada', 'nada']),
        vello: h ? elegir(r, ['barba', 'bigote', null, null]) : null,
        ropa: elegir(r, Object.keys(ROPAS)), acces: elegir(r, ['bufanda', 'panuelo', 'auriculares', 'nada', 'nada']),
        piel: elegir(r, PIELES), expr: elegir(r, EXPRES), fondo: FONDOS[i % FONDOS.length],
        gorraColor: elegir(r, ['#c8462b', '#1f6f6b', '#2f6fbf', '#333', '#7b4fb3']),
        pecas: r() < 0.25, pendientes: !h && r() < 0.5, mofletes: r() < 0.5
      };
      if (s.edad > 62 && r() < 0.6) s.pelo = 'canoso';
      s.corto = s.nombre + ' «' + s.apodo + '»';
      S.push(s);
    }
    const culpable = Math.floor(r() * N);
    const pistas = construirPistas(S, culpable, r);
    const fuentes = barajar(r, D.fuentes);
    const C = S[culpable];
    return {
      S, culpable, N,
      pistas: pistas.map((t, k) => ({ fuente: fuentes[k % fuentes.length], texto: t })),
      intro: rotar(D.intros, dia, 1, 'in')[0], lugar: rotar(D.lugares, dia, 1, 'lu')[0], crimen: rotar(D.crimenes, dia, 1, 'cr')[0],
      testigo: rotar(D.testigos, dia, 1, 'te')[0], verbo: elegir(r, D.verbosTestigo),
      confesion: genero(rotar(D.confesiones, dia, 1, 'cf')[0], C.h),
      titular: genero(rotar(D.titulares, dia, 1, 'ti')[0], C.h).replace('{n}', C.nombre + ' ' + C.apellido),
      fallos: barajar(r, D.fallos), inutiles: barajar(r, D.pistasInutiles), comentarios: barajar(r, D.comentariosPista)
    };
  }

  function alturaTxt(cm) { return (cm / 100).toFixed(2).replace('.', ',') + ' m'; }

  function construirPistas(S, c, r) {
    const C = S[c], cands = [];
    const add = (tipo, v, pred, baja) => {
      const el = []; S.forEach((s, i) => { if (i !== c && !pred(s)) el.push(i); });
      if (el.length) cands.push({ tipo, v, el, baja: !!baja });
    };
    add(C.gafas ? 'gafasSi' : 'gafasNo', null, s => s.gafas === C.gafas);
    if (C.cabeza === 'nada') add('cabezaNada', null, s => s.cabeza === 'nada');
    else add('cabeza', CABEZAS[C.cabeza], s => s.cabeza === C.cabeza);
    Object.keys(CABEZAS).forEach(k => { if (k !== 'nada' && k !== C.cabeza) add('cabezaNo', CABEZAS[k], s => s.cabeza !== k); });
    if (C.calvo) add('calvo', null, s => s.calvo);
    else {
      add('noCalvo', null, s => !s.calvo);
      add('pelo', C.pelo, s => !s.calvo && s.pelo === C.pelo);
      Object.keys(PELOS).forEach(k => { if (k !== C.pelo) add('peloNo', k, s => s.calvo || s.pelo !== k); });
    }
    if (C.vello) add('vello', VELLOS[C.vello], s => s.vello === C.vello); else add('sinVello', null, s => !s.vello);
    add('ropa', C.ropa, s => s.ropa === C.ropa);
    Object.keys(ROPAS).forEach(k => { if (k !== C.ropa) add('ropaNo', k, s => s.ropa !== k); });
    if (C.acces === 'nada') add('sinAccesorio', null, s => s.acces === 'nada'); else add('accesorio', ACCES[C.acces], s => s.acces === C.acces);
    const vMay = Math.floor((C.edad - 1) / 5) * 5; if (vMay >= 20) add('mayorQue', vMay, s => s.edad > vMay);
    const vMen = Math.ceil((C.edad + 1) / 5) * 5; add('menorQue', vMen, s => s.edad < vMen);
    const aMay = Math.floor((C.alt - 1) / 5) * 5; add('altoQue', alturaTxt(aMay), s => s.alt > aMay);
    const aMen = Math.ceil((C.alt + 1) / 5) * 5; add('bajoQue', alturaTxt(aMen), s => s.alt < aMen);
    add('transporte', C.transporte, s => s.transporte === C.transporte);
    D.transportes.forEach(t => { if (t !== C.transporte) add('transporteNo', t, s => s.transporte !== t); });
    add('comida', C.comida, s => s.comida === C.comida);
    D.comidas.forEach(t => { if (t !== C.comida) add('comidaNo', t, s => s.comida !== t); });
    if (C.mascota === 'ninguna mascota') add('sinMascota', null, s => s.mascota === 'ninguna mascota');
    else add('mascota', C.mascota, s => s.mascota === C.mascota);
    D.mascotas.forEach(t => { if (t !== C.mascota && t !== 'ninguna mascota') add('mascotaNo', t, s => s.mascota !== t); });
    add('aficion', C.aficion, s => s.aficion === C.aficion);
    D.aficiones.forEach(t => { if (t !== C.aficion) add('aficionNo', t, s => s.aficion !== t); });
    add(C.zurdo ? 'zurdo' : 'diestro', null, s => s.zurdo === C.zurdo);
    S.forEach((o, j) => { if (j !== c) { add('profesionNo', o.prof, s => s.prof !== o.prof, true); add('coartada', j, s => s !== o, true); } });

    // Cadena: cada pista descarta pocos de los que quedan, sin repetir tipo, hasta dejar solo al culpable.
    const quedan = new Set(S.map((_, i) => i).filter(i => i !== c));
    const cadena = [], tiposUsados = new Set();
    const pool = barajar(r, cands);
    while (quedan.size) {
      const utiles = pool.filter(p => !tiposUsados.has(p.tipo) && p.el.some(i => quedan.has(i)));
      const cuenta = p => p.el.filter(i => quedan.has(i)).length;
      const tope = Math.max(1, Math.floor(quedan.size / 2));
      const elegida = utiles.find(p => !p.baja && cuenta(p) <= tope) || utiles.find(p => !p.baja) || utiles.find(p => p.tipo !== 'coartada') || utiles[0];
      tiposUsados.add(elegida.tipo);
      elegida.el.forEach(i => quedan.delete(i));
      cadena.push(elegida);
    }
    // Comprobación por fuerza bruta: solo el culpable cumple todas las pistas.
    const vivos = S.map((_, i) => i).filter(i => cadena.every(p => !p.el.includes(i)));
    if (vivos.length !== 1 || vivos[0] !== c) throw new Error('Caso sin solución única');
    return cadena.map(p => textoPista(p, S, r));
  }

  function textoPista(p, S, r) {
    const t = elegir(r, D.pistas[p.tipo]);
    if (p.tipo === 'coartada') { const o = S[p.v]; return genero(t, o.h).replace('{n}', o.corto).replace('{c}', o.coartada); }
    return t.replace('{v}', p.v);
  }

  // ---------- Dibujo de los sospechosos (SVG propio) ----------
  function avatar(s) {
    const pelo = s.calvo ? null : PELOS[s.pelo];
    const vellos = s.pelo === 'canoso' ? '#bdbdbd' : PELOS[s.pelo];
    let g = '<svg viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    g += '<rect width="120" height="130" fill="' + s.fondo + '"/>';
    for (let y = 20; y < 130; y += 20) g += '<line x1="0" x2="120" y1="' + y + '" y2="' + y + '" stroke="#000" stroke-opacity=".07"/>';
    if (pelo && s.peinado === 'largo') g += '<path d="M30 60 Q28 22 60 22 Q92 22 90 60 L93 104 Q60 112 27 104 Z" fill="' + pelo + '"/>';
    if (pelo && s.peinado === 'rizado') { for (let k = 0; k < 9; k++) { const a = Math.PI * (0.95 + k * 0.137); g += '<circle cx="' + (60 + Math.cos(a) * 30).toFixed(1) + '" cy="' + (56 + Math.sin(a) * 33).toFixed(1) + '" r="9" fill="' + pelo + '"/>'; } }
    if (pelo && s.peinado === 'mono') g += '<circle cx="60" cy="20" r="11" fill="' + pelo + '"/>';
    g += '<path d="M18 130 Q18 96 60 92 Q102 96 102 130 Z" fill="' + ROPAS[s.ropa] + '"/>';
    g += '<path d="M50 93 L60 104 L70 93" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2"/>';
    g += '<rect x="52" y="78" width="16" height="18" rx="4" fill="' + s.piel + '"/>';
    g += '<circle cx="33" cy="60" r="5" fill="' + s.piel + '"/><circle cx="87" cy="60" r="5" fill="' + s.piel + '"/>';
    if (s.pendientes) g += '<circle cx="33" cy="68" r="2.6" fill="#f2b632"/><circle cx="87" cy="68" r="2.6" fill="#f2b632"/>';
    g += '<ellipse cx="60" cy="58" rx="27" ry="31" fill="' + s.piel + '"/>';
    if (pelo) {
      if (s.peinado === 'tupe') g += '<path d="M33 52 Q30 26 52 20 Q70 14 86 30 Q90 40 87 52 Q80 34 62 34 Q42 34 33 52 Z" fill="' + pelo + '"/>';
      else g += '<path d="M32 54 Q31 24 60 24 Q89 24 88 54 Q82 36 60 36 Q38 36 32 54 Z" fill="' + pelo + '"/>';
    } else g += '<ellipse cx="51" cy="36" rx="9" ry="4" fill="#fff" opacity=".35"/>';
    g += '<path d="M44 52 L55 51 M65 51 L76 52" stroke="#3a2a1e" stroke-width="2.2" stroke-linecap="round"/>';
    g += '<circle cx="50" cy="60" r="3" fill="#2b2118"/><circle cx="70" cy="60" r="3" fill="#2b2118"/>';
    if (s.mofletes) g += '<circle cx="44" cy="71" r="4.5" fill="#e8746a" opacity=".3"/><circle cx="76" cy="71" r="4.5" fill="#e8746a" opacity=".3"/>';
    if (s.pecas) g += '<g fill="#8a5a3a" opacity=".55"><circle cx="45" cy="67" r="1"/><circle cx="48" cy="69" r="1"/><circle cx="43" cy="70" r="1"/><circle cx="75" cy="67" r="1"/><circle cx="72" cy="69" r="1"/><circle cx="77" cy="70" r="1"/></g>';
    g += '<path d="M60 62 Q56 70 61 71" stroke="#000" stroke-opacity=".35" stroke-width="1.6" fill="none"/>';
    if (s.vello === 'barba') g += '<path d="M34 64 Q36 94 60 94 Q84 94 86 64 Q80 84 60 84 Q40 84 34 64 Z" fill="' + vellos + '"/>';
    if (s.vello === 'bigote' || s.vello === 'barba') g += '<path d="M47 74 Q60 66 73 74 Q60 72 47 74 Z" fill="' + vellos + '" stroke="' + vellos + '" stroke-width="2"/>';
    const boca = { sonrisa: '<path d="M51 78 Q60 86 69 78" stroke="#7a2e22" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
      serio: '<path d="M52 80 L68 80" stroke="#7a2e22" stroke-width="2.4" stroke-linecap="round"/>',
      sorpresa: '<ellipse cx="60" cy="80" rx="3.5" ry="4.5" fill="#7a2e22"/>',
      picaro: '<path d="M51 79 Q62 85 70 76" stroke="#7a2e22" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
      risa: '<path d="M50 77 Q60 90 70 77 Z" fill="#7a2e22"/><path d="M53 78 L67 78" stroke="#fff" stroke-width="2"/>' };
    g += boca[s.expr];
    if (s.gafas) g += '<g stroke="#222" stroke-width="2" fill="#fff" fill-opacity=".25"><circle cx="50" cy="60" r="8"/><circle cx="70" cy="60" r="8"/><path d="M58 60 L62 60 M42 59 L34 57 M78 59 L86 57" fill="none"/></g>';
    if (s.cabeza === 'gorra') g += '<path d="M31 46 Q32 18 60 18 Q88 18 89 46 Z" fill="' + s.gorraColor + '"/><path d="M60 44 Q90 42 104 48 Q92 53 60 50 Z" fill="' + s.gorraColor + '"/><circle cx="60" cy="19" r="2.5" fill="#fff" opacity=".6"/>';
    if (s.cabeza === 'boina') g += '<ellipse cx="58" cy="31" rx="33" ry="11" fill="#2b2b2b"/><rect x="57" y="16" width="3" height="6" fill="#2b2b2b"/>';
    if (s.cabeza === 'paja') g += '<ellipse cx="60" cy="37" rx="50" ry="9" fill="#e6c467"/><path d="M38 37 Q40 12 60 12 Q80 12 82 37 Z" fill="#e6c467"/><rect x="39" y="28" width="42" height="5" fill="#c8462b"/>';
    if (s.acces === 'bufanda') g += '<path d="M38 90 Q60 101 82 90 L84 101 Q60 112 36 101 Z" fill="#8e44ad"/><rect x="66" y="100" width="9" height="22" fill="#8e44ad"/>';
    if (s.acces === 'panuelo') g += '<path d="M46 92 L74 92 L60 110 Z" fill="#e74c3c"/><circle cx="57" cy="98" r="1.5" fill="#fff"/><circle cx="64" cy="99" r="1.5" fill="#fff"/>';
    if (s.acces === 'auriculares') g += '<path d="M30 60 Q28 12 60 12 Q92 12 90 60" stroke="#333" stroke-width="4" fill="none"/><rect x="24" y="52" width="9" height="16" rx="3" fill="#333"/><rect x="87" y="52" width="9" height="16" rx="3" fill="#333"/>';
    return g + '</svg>';
  }

  function senas(s) {
    const a = [];
    a.push(s.calvo ? 'calvo' : 'pelo ' + s.pelo);
    if (s.vello) a.push(s.vello);
    a.push(s.gafas ? 'con gafas' : 'sin gafas');
    if (s.cabeza !== 'nada') a.push(CABEZAS[s.cabeza]);
    a.push('camiseta ' + s.ropa);
    if (s.acces !== 'nada') a.push(ACCES[s.acces]);
    return a.join(' · ');
  }

  // ---------- Estado ----------
  const fecha = hoy();
  let caso, est, extra = false;
  let nivel = guardar.leer('rueda:nivel', 'normal');
  if (!NIVELES[nivel]) nivel = 'normal';

  function claveDia() { return 'rueda:dia:' + fecha + ':' + nivel; }
  function cargar(esExtra) {
    extra = esExtra;
    const N = NIVELES[nivel].n;
    const dia = esExtra ? Math.floor(Math.random() * 1e6) + 1e5 : diaAbsoluto(fecha);
    const semilla = esExtra ? (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0 : hash('rueda-' + fecha + '-' + nivel);
    caso = generarCaso(dia, semilla, N);
    const previo = !esExtra && guardar.leer(claveDia(), null);
    est = previo && Array.isArray(previo.fallos) ? previo : { vistas: 1, inutil: 0, fallos: [], descartes: [], resuelto: false, puntos: 100, inicio: Date.now() };
    if (!est.inicio) est.inicio = Date.now();
    est.vistas = Math.min(Math.max(1, est.vistas), caso.pistas.length);
    pintarTodo();
  }
  function guardarEstado() { if (!extra) guardar.escribir(claveDia(), est); }
  function puntos() { return Math.max(5, 100 - (est.vistas - 1) * 10 - est.fallos.length * 25); }

  // ---------- Pintar ----------
  function esc(t) { return String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }

  function pintarTodo() {
    $('#titulo-caso').textContent = (extra ? 'Caso extra (no cuenta para la racha)' : 'Caso #' + numeroDia() + ' · ' + fechaBonita(fecha)) + ' · ' + NIVELES[nivel].nombre + ' (' + caso.N + ' sospechosos)';
    document.querySelectorAll('[data-nivel]').forEach(b => b.classList.toggle('activo', b.dataset.nivel === nivel));
    $('#btn-hoy').hidden = !extra;
    const rel = $('#relato'); rel.innerHTML = '';
    const p1 = document.createElement('p'); p1.textContent = caso.intro;
    const p2 = document.createElement('p');
    p2.innerHTML = '<strong>El caso:</strong> en ' + esc(caso.lugar) + ', ' + esc(caso.crimen) + '. ' + esc(caso.testigo) + ' ' + esc(caso.verbo) + ' quien lo hizo está en esta rueda de reconocimiento.';
    rel.append(p1, p2);
    pintarPistas(); pintarSospechosos(); pintarStats();
  }

  function pintarPistas() {
    const ol = $('#pistas'); ol.innerHTML = '';
    caso.pistas.slice(0, est.vistas).forEach(p => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="fuente">' + esc(p.fuente) + ':</span> ' + esc(p.texto);
      ol.appendChild(li);
    });
    for (let k = 0; k < est.inutil; k++) {
      const li = document.createElement('li'); li.className = 'inutil';
      li.textContent = '🤷 Becario: ' + caso.inutiles[k % caso.inutiles.length];
      ol.appendChild(li);
    }
    const quedan = caso.pistas.length - est.vistas;
    $('#btn-pista').disabled = est.resuelto || quedan <= 0;
    $('#btn-pista').textContent = quedan > 0 ? '🔍 Otra pista (−10) · quedan ' + quedan : '🔍 No hay más pistas';
    $('#btn-becario').disabled = est.resuelto || est.inutil >= 3;
    $('#puntos').textContent = est.resuelto ? est.puntos : puntos();
    $('#titular').hidden = !est.resuelto;
    if (est.resuelto) $('#titular').innerHTML = '🗞️ <b>El Eco de Villaricota:</b> «' + esc(caso.titular) + '»';
  }

  function pintarSospechosos() {
    const cont = $('#rueda'); cont.innerHTML = '';
    cont.classList.toggle('ocho', caso.N > 6);
    caso.S.forEach((s, i) => {
      const art = document.createElement('article');
      art.className = 'sospechoso';
      const fallado = est.fallos.includes(i), descartado = est.descartes.includes(i);
      const pillado = est.resuelto && i === caso.culpable;
      if (fallado) art.classList.add('inocente');
      if (descartado && !fallado) art.classList.add('descartado');
      if (pillado) art.classList.add('culpable');
      const bloqueado = fallado || est.resuelto;
      art.innerHTML =
        '<div class="foto">' + avatar(s) + '<span class="placa">' + (i + 1) + '</span>' +
        (fallado ? '<span class="sello">INOCENTE</span>' : '') + (pillado ? '<span class="sello rojo">¡CULPABLE!</span>' : '') + '</div>' +
        '<h3>' + esc(s.nombre + ' ' + s.apellido) + '<small>«' + esc(s.apodo) + '»</small></h3>' +
        '<p class="senas">' + esc(senas(s)) + '</p>' +
        '<dl>' +
        '<dt>Edad</dt><dd>' + s.edad + ' años</dd>' +
        '<dt>Altura</dt><dd>' + alturaTxt(s.alt) + '</dd>' +
        '<dt>Profesión</dt><dd>' + esc(s.prof) + '</dd>' +
        '<dt>Se mueve</dt><dd>' + esc(s.transporte) + '</dd>' +
        '<dt>Mascota</dt><dd>' + esc(s.mascota === 'ninguna mascota' ? 'ninguna' : s.mascota) + '</dd>' +
        '<dt>Comida fav.</dt><dd>' + esc(s.comida) + '</dd>' +
        '<dt>Afición</dt><dd>' + esc(s.aficion) + '</dd>' +
        '<dt>Mano</dt><dd>' + (s.zurdo ? 'zurda' : 'diestra') + '</dd>' +
        '</dl>' +
        '<p class="mania">🌀 ' + esc(s.mania) + '</p>' +
        '<p class="coartada"><b>Coartada:</b> dice que ' + esc(s.coartada) + '.</p>' +
        '<p class="frase">' + esc(s.frase) + '</p>' +
        '<div class="acciones">' +
        '<button class="btn" data-interrogar="' + i + '">💬 Interrogar</button>' +
        '<button class="btn" data-descartar="' + i + '"' + (bloqueado ? ' disabled' : '') + '>' + (descartado ? '↩️ Recuperar' : '✏️ Descartar') + '</button>' +
        '<button class="btn primario" data-acusar="' + i + '"' + (bloqueado ? ' disabled' : '') + '>🚔 Detener</button>' +
        '</div>';
      cont.appendChild(art);
    });
  }

  function leerStats() { return guardar.leer('rueda:stats', { jugados: 0, ganados: 0, racha: 0, mejor: 0, ultimo: null, total: 0, perfectos: 0 }); }
  function pintarStats() {
    const st = leerStats();
    $('#st-jugados').textContent = st.jugados;
    $('#st-racha').textContent = st.racha;
    $('#st-mejor').textContent = st.mejor;
    $('#st-media').textContent = st.jugados ? Math.round(st.total / st.jugados) : '—';
  }

  // ---------- Acciones ----------
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-interrogar]');
    if (q) {
      const s = caso.S[+q.dataset.interrogar];
      modal({ titulo: '💬 Interrogatorio a ' + s.corto, texto: ['«' + s.declaracion + '»', 'Frase típica: ' + s.frase, '(Los interrogatorios son para reírse: no dan pistas).'], botones: [{ texto: 'Gracias, puede retirarse', clase: 'primario' }] });
      return;
    }
    const d = e.target.closest('[data-descartar]');
    if (d) {
      const i = +d.dataset.descartar, k = est.descartes.indexOf(i);
      if (k >= 0) est.descartes.splice(k, 1); else est.descartes.push(i);
      guardarEstado(); pintarSospechosos(); return;
    }
    const a = e.target.closest('[data-acusar]');
    if (a) acusar(+a.dataset.acusar);
  });

  function acusar(i) {
    if (est.resuelto || est.fallos.includes(i)) return;
    const s = caso.S[i];
    if (i !== caso.culpable) {
      est.fallos.push(i);
      guardarEstado(); pintarSospechosos(); pintarPistas();
      const frase = genero(caso.fallos[(est.fallos.length - 1) % caso.fallos.length], s.h).replace('{n}', s.corto);
      modal({ titulo: '¡' + genero('Inocente', s.h) + '!', texto: [s.corto + ' no ha sido. ' + frase, 'Pierdes 25 puntos. Sigue investigando.'], botones: [{ texto: 'Seguir investigando', clase: 'primario' }] });
      return;
    }
    est.resuelto = true; est.puntos = puntos();
    guardarEstado();
    if (!extra) apuntarStats();
    pintarSospechosos(); pintarPistas(); pintarStats();
    const pistasEmoji = '🔍'.repeat(est.vistas) + (est.fallos.length ? ' ' + '🚨'.repeat(est.fallos.length) : '');
    const txt = '🥥 Rompecocos · Rueda de reconocimiento ' + (extra ? '(caso extra)' : '#' + numeroDia()) + ' · ' + NIVELES[nivel].nombre + '\n' + pistasEmoji + '\n🏅 ' + est.puntos + ' puntos' + (est.fallos.length ? '' : ' · ¡a la primera!');
    const lineas = [s.corto + ' confiesa: ' + caso.confesion, '🗞️ «' + caso.titular + '»', 'Puntuación: ' + est.puntos + ' de 100.'];
    if (!extra) lineas.push('Mañana, nuevo caso en ' + D.pueblo + '.');
    modal({ titulo: '¡Caso resuelto!', texto: lineas,
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Caso extra', accion: () => cargar(true) }] });
    if (RC.liga) RC.liga.resultado({ juego: 'rueda', modo: extra ? 'extra' : 'dia', nivel, segundos: Math.round((Date.now() - est.inicio) / 1000), datos: { puntos: est.puntos, fallos: est.fallos.length, pistas: est.vistas } });
  }

  function apuntarStats() {
    const st = leerStats();
    if (st.ultimo === fecha) return; // un caso del día por fecha cuenta una sola vez
    const [y, m, d] = fecha.split('-').map(Number);
    const ayer = new Date(Date.UTC(y, m - 1, d) - 86400000).toISOString().slice(0, 10);
    st.racha = st.ultimo === ayer ? st.racha + 1 : 1;
    st.mejor = Math.max(st.mejor, st.racha);
    st.jugados++; st.ganados++; st.total += est.puntos; st.ultimo = fecha;
    if (!est.fallos.length) st.perfectos = (st.perfectos || 0) + 1;
    guardar.escribir('rueda:stats', st);
  }

  $('#btn-pista').addEventListener('click', () => {
    if (est.resuelto || est.vistas >= caso.pistas.length) return;
    est.vistas++; guardarEstado(); pintarPistas();
    aviso(caso.comentarios[(est.vistas - 2) % caso.comentarios.length]);
  });
  $('#btn-becario').addEventListener('click', () => {
    if (est.resuelto || est.inutil >= 3) return;
    est.inutil++; guardarEstado(); pintarPistas();
    aviso('El becario lo ha intentado. Esta no resta puntos.');
  });
  $('#btn-extra').addEventListener('click', () => cargar(true));
  $('#btn-hoy').addEventListener('click', () => cargar(false));
  document.querySelectorAll('[data-nivel]').forEach(b => b.addEventListener('click', () => {
    nivel = b.dataset.nivel; guardar.escribir('rueda:nivel', nivel); cargar(extra);
  }));

  // Para las pruebas automáticas
  window.__rueda = { generarCaso, diaAbsoluto, rotar, genero, NIVELES };
  cargar(false);
})();
