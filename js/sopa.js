/* Rompecocos — Sopa de letras en español con temas muy de aquí */
(function () {
  'use strict';
  const { rng, hash, barajar, elegir, hoy, numeroDia, guardar, modal, compartir, cronometro, formatoTiempo } = RC;
  const $ = s => document.querySelector(s);

  const TEMAS = [
    { t: 'De tapas por el barrio', p: ['CROQUETA','TORTILLA','BRAVAS','ACEITUNA','CALAMARES','BOQUERONES','PIMIENTOS','PULPO','JAMON','CHORIZO','PINCHO','MONTADITO','ALBONDIGAS','GAZPACHO','SALMOREJO','ENSALADILLA','PATATAS','ALIOLI'] },
    { t: 'Fiestas del pueblo', p: ['VERBENA','ORQUESTA','CHARANGA','PEÑA','PASACALLES','FUEGOS','GIGANTES','CABEZUDOS','TOMBOLA','CHURROS','FERIA','CASETA','PASODOBLE','CONFETI','TRACA','PREGON','COHETE','BAILE'] },
    { t: 'Palabras muy nuestras', p: ['GUAY','CHULO','MOLAR','FLIPAR','CURRO','MAJO','CHAPUZA','GUIRI','CUTRE','MOLON','BOCATA','FINDE','SIESTA','TERRAZA','CHACHI','PACHUCHO','RECHULO','APAÑO'] },
    { t: 'En casa de la abuela', p: ['TAPETE','BRASERO','CAMILLA','COJIN','BOTIJO','PERCHERO','ABANICO','MECEDORA','VAJILLA','BUTACA','CAZUELA','PUCHERO','GANCHILLO','CALENDARIO','TRANSISTOR','DESPENSA','SOFA','CROCHET'] },
    { t: 'Playa en agosto', p: ['SOMBRILLA','TOALLA','NEVERA','CHANCLAS','CREMA','BOCADILLO','CHIRINGUITO','SOMBRERO','CUBO','PALA','OLAS','ARENA','SANDIA','TUMBONA','GAFAS','CASTILLO','MEDUSA','FLOTADOR'] },
    { t: 'Animales de granja', p: ['GALLINA','CERDO','VACA','OVEJA','CABRA','CABALLO','BURRO','PATO','CONEJO','PAVO','GALLO','TERNERO','MULA','OCA','CORDERO','POLLITO','TORO','CABRITO'] },
    { t: 'Frutería de confianza', p: ['NARANJA','MANZANA','PLATANO','FRESA','MELOCOTON','CEREZA','SANDIA','MELON','UVA','PERA','KIWI','CIRUELA','HIGO','MANDARINA','LIMON','PIÑA','GRANADA','NISPERO'] },
    { t: 'Huerta y verduras', p: ['TOMATE','PIMIENTO','CEBOLLA','AJO','PATATA','LECHUGA','PEPINO','CALABACIN','BERENJENA','ZANAHORIA','ESPINACA','ACELGA','ALCACHOFA','PUERRO','BROCOLI','JUDIAS','GUISANTE','HABAS'] },
    { t: 'Ciudades de España', p: ['MADRID','SEVILLA','VALENCIA','BILBAO','ZARAGOZA','MALAGA','MURCIA','CADIZ','LEON','BURGOS','SORIA','TOLEDO','OVIEDO','SANTANDER','GIRONA','LUGO','HUESCA','CACERES'] },
    { t: 'Oficios de toda la vida', p: ['AFILADOR','SERENO','LECHERO','BARBERO','ZAPATERO','HERRERO','PANADERO','CARTERO','PASTOR','CARPINTERO','ALBAÑIL','FONTANERO','SASTRE','CAMARERO','TENDERO','PESCADERO','RELOJERO','COCINERO'] },
    { t: 'Cosas de la oficina', p: ['GRAPADORA','FOTOCOPIA','REUNION','CAFE','TECLADO','RATON','CARPETA','FOLIO','BOLIGRAFO','CLIP','AGENDA','IMPRESORA','PANTALLA','CORREO','ARCHIVO','JEFE','PAUSA','POSTIT'] },
    { t: 'Deportes', p: ['FUTBOL','BALONCESTO','TENIS','PADEL','CICLISMO','NATACION','ATLETISMO','BALONMANO','RUGBY','GOLF','ESQUI','SURF','BOXEO','JUDO','REMO','VOLEIBOL','KARATE','ESGRIMA'] },
    { t: 'En el cole', p: ['PIZARRA','TIZA','MOCHILA','ESTUCHE','LAPIZ','GOMA','REGLA','COMPAS','CUADERNO','RECREO','EXAMEN','DEBERES','PUPITRE','AULA','TUTOR','LIBRO','PATIO','DICTADO'] },
    { t: 'Cocina de la abuela', p: ['COCIDO','LENTEJAS','PAELLA','FABADA','POTAJE','MIGAS','PISTO','CALLOS','TORRIJAS','ARROZ','FLAN','NATILLAS','CROQUETAS','ESTOFADO','SOPA','GUISO','POLVORON','BIZCOCHO'] },
    { t: 'Viaje en coche', p: ['MALETA','MAPA','PEAJE','GASOLINA','AREA','BOCADILLO','ATASCO','RADIO','CINTURON','MALETERO','ROTONDA','CURVA','AUTOVIA','PARADA','MAREO','SIESTA','VOLANTE','RETROVISOR'] },
    { t: 'Tiempo y clima', p: ['LLUVIA','NIEVE','GRANIZO','VIENTO','NIEBLA','TORMENTA','RAYO','TRUENO','SOL','NUBE','CALOR','FRIO','ROCIO','HELADA','BRISA','CHUBASCO','ARCOIRIS','CIERZO'] }
  ];
  const LETRAS = 'AAAAAAABBCCCDDDEEEEEEEFGGHIIIIIJLLLLMMNNNNÑOOOOOOPPQRRRRRSSSSSTTTTUUUVYZ';
  const DIRS = { normal: [[0,1],[1,0],[1,1]], dificil: [[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]] };
  const TAM = 12, NPAL = 10;

  let st, modo = 'diario', dific = guardar.leer('sopa:dific', 'normal');
  const crono = cronometro($('#tiempo'));
  const rejilla = $('#sopa');

  function generar(semilla) {
    const r = rng(semilla);
    const tema = TEMAS[Math.floor(r() * TEMAS.length)];
    const candidatas = barajar(r, tema.p.filter(w => w.length <= TAM));
    const g = Array.from({ length: TAM }, () => new Array(TAM).fill(''));
    const puestas = [];
    for (const w of candidatas) {
      if (puestas.length >= NPAL) break;
      let ok = false;
      for (let intento = 0; intento < 200 && !ok; intento++) {
        const [df, dc] = elegir(r, DIRS[dific]);
        const f0 = Math.floor(r() * TAM), c0 = Math.floor(r() * TAM);
        const f1 = f0 + df * (w.length - 1), c1 = c0 + dc * (w.length - 1);
        if (f1 < 0 || f1 >= TAM || c1 < 0 || c1 >= TAM) continue;
        let cabe = true;
        for (let k = 0; k < w.length; k++) { const ch = g[f0 + df * k][c0 + dc * k]; if (ch && ch !== w[k]) { cabe = false; break; } }
        if (!cabe) continue;
        for (let k = 0; k < w.length; k++) g[f0 + df * k][c0 + dc * k] = w[k];
        puestas.push({ w, f0, c0, df, dc });
        ok = true;
      }
    }
    for (let f = 0; f < TAM; f++) for (let c = 0; c < TAM; c++) if (!g[f][c]) g[f][c] = LETRAS[Math.floor(r() * LETRAS.length)];
    return { tema: tema.t, g, palabras: puestas.sort((a, b) => a.w.localeCompare(b.w)), encontradas: [], terminado: false, segundos: 0 };
  }

  function clave() { return 'sopa:' + modo + ':' + dific + (modo === 'diario' ? ':' + hoy() : ''); }
  function nueva(forzar) {
    const previa = !forzar && guardar.leer(clave(), null);
    st = previa && previa.g ? previa : generar(modo === 'diario' ? hash('sopa-' + hoy() + '-' + dific) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    crono.reiniciar(st.segundos || 0);
    if (!st.terminado) crono.empezar();
    $('#tema').textContent = st.tema;
    $('#titulo-partida').textContent = (modo === 'diario' ? 'Sopa del día #' + numeroDia() : 'Partida libre') + ' · ' + (dific === 'normal' ? 'Normal' : 'Difícil');
    document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    $('#dific').value = dific;
    construir(); pintar();
  }
  function guardarPartida() { st.segundos = crono.segundos(); guardar.escribir(clave(), st); }

  function construir() {
    rejilla.innerHTML = '';
    rejilla.style.gridTemplateColumns = 'repeat(' + TAM + ', 1fr)';
    for (let f = 0; f < TAM; f++) for (let c = 0; c < TAM; c++) {
      const d = document.createElement('div');
      d.className = 'letra'; d.dataset.f = f; d.dataset.c = c; d.textContent = st.g[f][c];
      rejilla.appendChild(d);
    }
  }
  function celda(f, c) { return rejilla.children[f * TAM + c]; }
  function pintar() {
    [...rejilla.children].forEach(d => { d.className = 'letra'; });
    st.encontradas.forEach((w, n) => {
      const p = st.palabras.find(x => x.w === w);
      for (let k = 0; k < w.length; k++) celda(p.f0 + p.df * k, p.c0 + p.dc * k).classList.add('hallada', 'c' + (n % 8));
    });
    const lista = $('#lista'); lista.innerHTML = '';
    st.palabras.forEach(p => {
      const li = document.createElement('li'); li.textContent = p.w;
      if (st.encontradas.includes(p.w)) li.className = 'tachada';
      lista.appendChild(li);
    });
    $('#contador').textContent = st.encontradas.length + ' / ' + st.palabras.length;
  }

  // ---------- Selección: arrastrar o tocar inicio y final ----------
  let inicio = null, actual = null, arrastrando = false, pendiente = null;
  function celdaDe(e) {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    return t && t.classList && t.classList.contains('letra') ? { f: +t.dataset.f, c: +t.dataset.c } : null;
  }
  function linea(a, b) {
    const df = Math.sign(b.f - a.f), dc = Math.sign(b.c - a.c);
    const lf = Math.abs(b.f - a.f), lc = Math.abs(b.c - a.c);
    if (lf && lc && lf !== lc) return null;
    const n = Math.max(lf, lc) + 1, out = [];
    for (let k = 0; k < n; k++) out.push({ f: a.f + df * k, c: a.c + dc * k });
    return out;
  }
  function marcarProvisional(celdas) {
    rejilla.querySelectorAll('.marcando').forEach(d => d.classList.remove('marcando'));
    (celdas || []).forEach(p => celda(p.f, p.c).classList.add('marcando'));
  }
  function comprobar(celdas) {
    if (!celdas || celdas.length < 2) return false;
    const txt = celdas.map(p => st.g[p.f][p.c]).join('');
    const inv = txt.split('').reverse().join('');
    const hit = st.palabras.find(p => !st.encontradas.includes(p.w) && (p.w === txt || p.w === inv) &&
      celdas.some(x => x.f === p.f0 && x.c === p.c0));
    if (!hit) return false;
    st.encontradas.push(hit.w);
    pintar(); guardarPartida();
    if (st.encontradas.length === st.palabras.length) fin();
    return true;
  }
  rejilla.addEventListener('pointerdown', e => {
    const p = celdaDe(e); if (!p || st.terminado) return;
    e.preventDefault();
    if (pendiente) { const l = linea(pendiente, p); pendiente = null; marcarProvisional(null); rejilla.querySelectorAll('.inicio').forEach(d => d.classList.remove('inicio')); if (l && l.length > 1) { comprobar(l); return; } }
    inicio = p; actual = p; arrastrando = true;
    marcarProvisional([p]);
  });
  rejilla.addEventListener('pointermove', e => {
    if (!arrastrando) return;
    const p = celdaDe(e); if (!p) return;
    actual = p; marcarProvisional(linea(inicio, p));
  });
  window.addEventListener('pointerup', () => {
    if (!arrastrando) return;
    arrastrando = false;
    if (inicio && actual && (inicio.f !== actual.f || inicio.c !== actual.c)) {
      comprobar(linea(inicio, actual)); marcarProvisional(null);
    } else if (inicio) {
      // Toque simple: queda marcado como inicio; el siguiente toque marca el final
      pendiente = inicio; marcarProvisional(null); celda(inicio.f, inicio.c).classList.add('inicio');
    }
    inicio = actual = null;
  });

  function fin() {
    st.terminado = true; crono.parar(); guardarPartida();
    const seg = crono.segundos();
    const txt = '🥥 Rompecocos · ' + $('#titulo-partida').textContent + ' («' + st.tema + '»)\n🔤 ' + st.palabras.length + ' palabras en ' + formatoTiempo(seg);
    modal({ titulo: '¡Todas encontradas!', texto: ['«' + st.tema + '» en ' + formatoTiempo(seg) + '.', 'Ojo avizor, como el portero de una discoteca.'],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otra sopa', accion: () => { modo = 'libre'; nueva(true); } }] });
    if (RC.liga) RC.liga.resultado({ juego: 'sopa', modo: modo === 'diario' ? 'dia' : 'extra', nivel: dific, segundos: seg });
  }

  $('#nueva').addEventListener('click', () => { modo = 'libre'; nueva(true); });
  $('#dific').addEventListener('change', e => { guardarPartida(); dific = e.target.value; guardar.escribir('sopa:dific', dific); nueva(false); });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { guardarPartida(); modo = b.dataset.modo; nueva(false); }));
  document.addEventListener('visibilitychange', () => { if (!st || st.terminado) return; if (document.hidden) { crono.parar(); guardarPartida(); } else crono.empezar(); });
  window.addEventListener('beforeunload', () => st && guardarPartida());

  nueva(false);
})();
