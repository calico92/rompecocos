/* Rompecocos — Memoria de Abuela: parejas de cosas de casa de la abuela, del día o libre */
(function () {
  'use strict';
  const { rng, hash, barajar, hoy, numeroDia, guardar, modal, compartir, cronometro, formatoTiempo } = RC;
  const $ = s => document.querySelector(s);

  const OBJETOS = [
    ['🧶', 'El ovillo a medio tejer'], ['🫖', 'La tetera de los domingos'], ['📻', 'La radio de las noticias'],
    ['🍪', 'La lata de galletas (con hilos dentro)'], ['👓', 'Las gafas que lleva en la cabeza'], ['🧦', 'Los calcetines de lana'],
    ['💊', 'El pastillero de la semana'], ['📺', 'La tele con tapete de ganchillo'], ['🪴', 'El potus que no se muere nunca'],
    ['🐈', 'El gato que no es suyo pero come allí'], ['🪭', 'El abanico de la boda'], ['☎️', 'El teléfono fijo de rueda'],
    ['🍬', 'Los caramelos del bolso'], ['🥘', 'La paellera colgada'], ['🧹', 'La escoba detrás de la puerta'],
    ['🪡', 'El costurero con mil botones'], ['🐤', 'El canario que canta a las siete'], ['🍮', 'El flan de huevo casero'],
    ['🧺', 'El cesto de la ropa'], ['🖼️', 'La foto de la comunión'], ['🛋️', 'El sofá con funda de plástico'],
    ['🌹', 'Las flores de plástico'], ['🍯', 'El tarro de miel del pueblo'], ['🫒', 'Las aceitunas aliñadas'],
    ['🧀', 'El queso para cuando venga alguien'], ['🕯️', 'Las velas por si se va la luz'], ['🗝️', 'La llave de la cómoda'],
    ['🥖', 'La barra de pan de ayer'], ['☂️', 'El paraguas que no es suyo'], ['🧥', 'La rebeca por si refresca']
  ];
  const NIVELES = {
    facil:   { nombre: 'Fácil',   parejas: 8,  cols: 4 },
    normal:  { nombre: 'Normal',  parejas: 12, cols: 6 },
    dificil: { nombre: 'Difícil', parejas: 18, cols: 6 }
  };
  const FRASES = [
    'Ni la abuela se acuerda tan bien de dónde guarda las cosas.',
    'Memoria de elefante, y sin pasas.',
    'Con esta cabeza, a ti no se te olvidan los cumpleaños.',
    'Tu abuela estaría orgullosa (y te daría un caramelo del bolso).'
  ];

  let modo = 'diario', nivel = guardar.leer('memoria:nivel', 'normal'), st, abiertas = [], bloqueado = false;
  const crono = cronometro($('#tiempo'));
  const tablero = $('#tablero');

  function generar(semilla) {
    const r = rng(semilla), N = NIVELES[nivel];
    const elegidos = barajar(r, OBJETOS.map((_, i) => i)).slice(0, N.parejas);
    return { cartas: barajar(r, elegidos.concat(elegidos)), hechas: [], movimientos: 0, terminado: false, segundos: 0, empezado: false };
  }
  function clave() { return 'memoria:' + modo + ':' + nivel + (modo === 'diario' ? ':' + hoy() : ''); }
  function guardarPartida() { if (!st) return; st.segundos = crono.segundos(); guardar.escribir(clave(), st); }

  function nueva(forzar) {
    const previa = !forzar && guardar.leer(clave(), null);
    st = previa && previa.cartas ? previa : generar(modo === 'diario' ? hash('memoria-' + hoy() + '-' + nivel) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    abiertas = []; bloqueado = false;
    crono.reiniciar(st.segundos || 0);
    if (st.empezado && !st.terminado) crono.empezar();
    $('#titulo-partida').textContent = (modo === 'diario' ? 'Memoria del día #' + numeroDia() : 'Partida libre') + ' · ' + NIVELES[nivel].nombre;
    document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    $('#nivel').value = nivel;
    construir(); pintar();
  }

  function construir() {
    tablero.innerHTML = '';
    tablero.style.setProperty('--cols', NIVELES[nivel].cols);
    st.cartas.forEach((obj, i) => {
      const b = document.createElement('button');
      b.className = 'carta';
      b.innerHTML = '<span class="dorso">🥥</span><span class="cara"><span class="emoji">' + OBJETOS[obj][0] + '</span><small>' + OBJETOS[obj][1] + '</small></span>';
      b.addEventListener('click', () => girar(i));
      tablero.appendChild(b);
    });
  }
  function pintar() {
    [...tablero.children].forEach((b, i) => {
      const hecha = st.hechas.includes(st.cartas[i]);
      const vista = hecha || abiertas.includes(i) || st.terminado;
      b.classList.toggle('vista', vista);
      b.classList.toggle('hecha', hecha);
      b.setAttribute('aria-label', vista ? OBJETOS[st.cartas[i]][1] : 'Carta boca abajo');
    });
    $('#movs').textContent = st.movimientos;
    $('#parejas').textContent = st.hechas.length + '/' + NIVELES[nivel].parejas;
  }

  function girar(i) {
    if (bloqueado || st.terminado || abiertas.includes(i) || st.hechas.includes(st.cartas[i])) return;
    if (!st.empezado) { st.empezado = true; crono.empezar(); }
    abiertas.push(i); pintar();
    if (abiertas.length < 2) return;
    st.movimientos++;
    const [a, b] = abiertas;
    if (st.cartas[a] === st.cartas[b]) {
      st.hechas.push(st.cartas[a]); abiertas = []; pintar(); guardarPartida();
      if (st.hechas.length === NIVELES[nivel].parejas) fin();
    } else {
      bloqueado = true; pintar();
      setTimeout(() => { abiertas = []; bloqueado = false; pintar(); guardarPartida(); }, 900);
    }
  }

  function fin() {
    st.terminado = true; crono.parar(); guardarPartida();
    const seg = crono.segundos(), N = NIVELES[nivel];
    const perfecta = st.movimientos === N.parejas;
    const txt = '🥥 Rompecocos · ' + $('#titulo-partida').textContent + '\n🧓 ' + N.parejas + ' parejas en ' + st.movimientos + ' movimientos y ' + formatoTiempo(seg);
    modal({
      titulo: perfecta ? '¡Sin fallar ni una!' : '¡Todas las parejas!',
      texto: [N.parejas + ' parejas en ' + st.movimientos + ' movimientos y ' + formatoTiempo(seg) + '.', FRASES[Math.floor(Math.random() * FRASES.length)]],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otra partida', accion: () => { modo = 'libre'; nueva(true); } }]
    });
    if (RC.liga) RC.liga.resultado({ juego: 'memoria', modo: modo === 'diario' ? 'dia' : 'extra', nivel, segundos: seg, datos: { movimientos: st.movimientos } });
  }

  $('#nueva').addEventListener('click', () => { modo = 'libre'; nueva(true); });
  $('#nivel').addEventListener('change', e => { guardarPartida(); nivel = e.target.value; guardar.escribir('memoria:nivel', nivel); nueva(false); });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { guardarPartida(); modo = b.dataset.modo; nueva(false); }));
  document.addEventListener('visibilitychange', () => { if (!st || st.terminado || !st.empezado) return; if (document.hidden) { crono.parar(); guardarPartida(); } else crono.empezar(); });
  window.addEventListener('beforeunload', () => st && guardarPartida());

  nueva(false);
})();
