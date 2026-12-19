/* Rompecocos — Buscaminas: primer clic seguro, banderas, doble clic sobre números y récords */
(function () {
  'use strict';
  const { guardar, modal, compartir, cronometro, formatoTiempo } = RC;
  const $ = s => document.querySelector(s);

  const NIVELES = {
    principiante: { nombre: 'Principiante', filas: 9, cols: 9, minas: 10 },
    intermedio:   { nombre: 'Intermedio',   filas: 16, cols: 16, minas: 40 },
    experto:      { nombre: 'Experto',      filas: 16, cols: 30, minas: 99 }
  };
  const COLORES = ['', '#1f5fbf', '#2e8b57', '#c0392b', '#3b2a8f', '#8b2e2e', '#1f6f6b', '#222', '#777'];

  let nivel = guardar.leer('minas:nivel', 'principiante');
  let N, minas, abiertas, banderas, vecinos, estado, modoBandera = false, restantes;
  const tablero = $('#tablero');
  const crono = cronometro($('#tiempo'));

  function vecinosDe(i) {
    const f = Math.floor(i / N.cols), c = i % N.cols, r = [];
    for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) {
      if (!df && !dc) continue;
      const nf = f + df, nc = c + dc;
      if (nf >= 0 && nf < N.filas && nc >= 0 && nc < N.cols) r.push(nf * N.cols + nc);
    }
    return r;
  }

  function nueva() {
    N = NIVELES[nivel];
    const total = N.filas * N.cols;
    minas = null; // se colocan tras el primer clic
    abiertas = new Uint8Array(total);
    banderas = new Uint8Array(total);
    vecinos = new Uint8Array(total);
    restantes = total - N.minas;
    estado = 'listo';
    crono.reiniciar(0);
    $('#nivel').value = nivel;
    $('#cara').textContent = '🙂';
    construir();
    actualizarContador();
    const rec = guardar.leer('minas:record:' + nivel, null);
    $('#record').textContent = rec === null ? '—' : formatoTiempo(rec);
  }

  function colocarMinas(seguro) {
    const total = N.filas * N.cols;
    const prohibidas = new Set([seguro, ...vecinosDe(seguro)]);
    const posibles = [];
    for (let i = 0; i < total; i++) if (!prohibidas.has(i)) posibles.push(i);
    minas = new Uint8Array(total);
    for (let k = 0; k < N.minas; k++) {
      const j = k + Math.floor(Math.random() * (posibles.length - k));
      [posibles[k], posibles[j]] = [posibles[j], posibles[k]];
      minas[posibles[k]] = 1;
    }
    for (let i = 0; i < total; i++) vecinos[i] = vecinosDe(i).reduce((s, v) => s + minas[v], 0);
  }

  function construir() {
    tablero.innerHTML = '';
    tablero.style.gridTemplateColumns = 'repeat(' + N.cols + ', var(--lado))';
    tablero.classList.toggle('ancho', N.cols > 16);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < N.filas * N.cols; i++) {
      const b = document.createElement('button');
      b.className = 'casilla';
      b.dataset.i = i;
      b.setAttribute('aria-label', 'Casilla ' + (i + 1));
      frag.appendChild(b);
    }
    tablero.appendChild(frag);
  }

  function pintarCasilla(i) {
    const b = tablero.children[i];
    if (abiertas[i]) {
      b.classList.add('abierta');
      if (minas && minas[i]) { b.textContent = '💥'; b.classList.add('mina'); }
      else { b.textContent = vecinos[i] || ''; b.style.color = COLORES[vecinos[i]]; }
    } else {
      b.textContent = banderas[i] ? '🚩' : '';
    }
  }

  function abrir(i) {
    if (estado === 'fin' || banderas[i] || abiertas[i]) return;
    if (!minas) { colocarMinas(i); estado = 'jugando'; crono.empezar(); }
    if (minas[i]) { abiertas[i] = 1; pintarCasilla(i); perder(i); return; }
    const pila = [i];
    while (pila.length) {
      const k = pila.pop();
      if (abiertas[k] || banderas[k]) continue;
      abiertas[k] = 1; restantes--; pintarCasilla(k);
      if (!vecinos[k]) vecinosDe(k).forEach(v => { if (!abiertas[v] && !minas[v]) pila.push(v); });
    }
    if (restantes === 0) ganar();
  }

  // Clic en un número ya abierto: si tiene alrededor tantas banderas como minas, abre el resto.
  function acorde(i) {
    if (!abiertas[i] || !vecinos[i] || estado !== 'jugando') return;
    const v = vecinosDe(i);
    const nb = v.reduce((s, k) => s + banderas[k], 0);
    if (nb === vecinos[i]) v.forEach(k => { if (!banderas[k] && !abiertas[k]) abrir(k); });
  }

  function alternarBandera(i) {
    if (estado === 'fin' || abiertas[i]) return;
    banderas[i] ^= 1;
    pintarCasilla(i);
    actualizarContador();
  }

  function actualizarContador() {
    const puestas = banderas.reduce((s, v) => s + v, 0);
    $('#minas').textContent = N.minas - puestas;
  }

  function perder(i) {
    estado = 'fin'; crono.parar();
    $('#cara').textContent = '😵';
    for (let k = 0; k < minas.length; k++) {
      const b = tablero.children[k];
      if (minas[k] && !banderas[k] && k !== i) { b.textContent = '💣'; b.classList.add('abierta'); }
      if (!minas[k] && banderas[k]) { b.textContent = '❌'; }
    }
    const frases = ['Boom. Ni un artificiero lo habría visto venir.', '¡Pisaste una! Le pasa hasta al más pintado.', 'Esa mina estaba más escondida que el mando de la tele.', 'Explosión controlada... más o menos.'];
    modal({ titulo: '¡Boom!', texto: frases[Math.floor(Math.random() * frases.length)], botones: [{ texto: 'Otra vez', clase: 'primario', accion: nueva }, { texto: 'Ver tablero' }] });
  }

  function ganar() {
    estado = 'fin'; crono.parar();
    $('#cara').textContent = '😎';
    for (let k = 0; k < minas.length; k++) if (minas[k] && !banderas[k]) { banderas[k] = 1; pintarCasilla(k); }
    actualizarContador();
    const seg = crono.segundos();
    const clave = 'minas:record:' + nivel;
    const rec = guardar.leer(clave, null);
    const esRecord = rec === null || seg < rec;
    if (esRecord) { guardar.escribir(clave, seg); $('#record').textContent = formatoTiempo(seg); }
    const texto = '🥥 Rompecocos · Buscaminas ' + N.nombre + '\n💣 Despejado en ' + formatoTiempo(seg) + (esRecord ? ' 🏆' : '');
    modal({ titulo: '¡Campo despejado!', texto: ['Tiempo: ' + formatoTiempo(seg), esRecord ? '🏆 ¡Nuevo récord personal!' : 'Tu récord: ' + formatoTiempo(rec)], botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(texto) }, { texto: 'Otra partida', accion: nueva }] });
    if (RC.liga) RC.liga.resultado({ juego: 'buscaminas', modo: 'extra', nivel, segundos: seg });
  }

  // ---------- Eventos (ratón y táctil) ----------
  let pulsacionLarga = null, ignorarClic = false;
  tablero.addEventListener('click', e => {
    const b = e.target.closest('.casilla'); if (!b) return;
    if (ignorarClic) { ignorarClic = false; return; }
    const i = +b.dataset.i;
    if (abiertas[i]) acorde(i);
    else if (modoBandera) alternarBandera(i);
    else abrir(i);
  });
  tablero.addEventListener('contextmenu', e => {
    const b = e.target.closest('.casilla'); if (!b) return;
    e.preventDefault();
    alternarBandera(+b.dataset.i);
  });
  // Pulsación larga en móvil = bandera
  tablero.addEventListener('touchstart', e => {
    const b = e.target.closest('.casilla'); if (!b) return;
    pulsacionLarga = setTimeout(() => { alternarBandera(+b.dataset.i); ignorarClic = true; if (navigator.vibrate) navigator.vibrate(30); }, 420);
  }, { passive: true });
  ['touchend', 'touchmove', 'touchcancel'].forEach(ev => tablero.addEventListener(ev, () => clearTimeout(pulsacionLarga), { passive: true }));

  $('#modo-bandera').addEventListener('click', () => {
    modoBandera = !modoBandera;
    $('#modo-bandera').classList.toggle('activo', modoBandera);
    $('#modo-bandera').setAttribute('aria-pressed', modoBandera);
  });
  $('#cara').addEventListener('click', nueva);
  $('#nueva').addEventListener('click', nueva);
  $('#nivel').addEventListener('change', e => { nivel = e.target.value; guardar.escribir('minas:nivel', nivel); nueva(); });

  nueva();
})();
