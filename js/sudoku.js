/* Rompecocos — Sudoku con sudoku del día, notas, pistas y guardado automático */
(function () {
  'use strict';
  const { rng, hash, barajar, hoy, numeroDia, guardar, modal, compartir, cronometro, formatoTiempo, aviso } = RC;

  const NIVELES = {
    facil:   { nombre: 'Fácil',   pistas: 40 },
    medio:   { nombre: 'Medio',   pistas: 33 },
    dificil: { nombre: 'Difícil', pistas: 28 },
    experto: { nombre: 'Experto', pistas: 24 }
  };

  // ---------- Motor ----------
  const FILA = i => Math.floor(i / 9), COL = i => i % 9, CAJA = i => Math.floor(FILA(i) / 3) * 3 + Math.floor(COL(i) / 3);

  function contarSoluciones(t, limite) {
    const g = t.slice();
    const f = new Array(9).fill(0), c = new Array(9).fill(0), b = new Array(9).fill(0);
    for (let i = 0; i < 81; i++) if (g[i]) { const m = 1 << g[i]; f[FILA(i)] |= m; c[COL(i)] |= m; b[CAJA(i)] |= m; }
    let total = 0;
    (function rec() {
      if (total >= limite) return;
      let mejor = -1, mejorMask = 0, mejorN = 10;
      for (let i = 0; i < 81; i++) {
        if (g[i]) continue;
        const usados = f[FILA(i)] | c[COL(i)] | b[CAJA(i)];
        let n = 0, mask = 0;
        for (let v = 1; v <= 9; v++) if (!(usados & (1 << v))) { n++; mask |= 1 << v; }
        if (n === 0) return;
        if (n < mejorN) { mejor = i; mejorN = n; mejorMask = mask; if (n === 1) break; }
      }
      if (mejor < 0) { total++; return; }
      for (let v = 1; v <= 9; v++) {
        if (!(mejorMask & (1 << v))) continue;
        const m = 1 << v;
        g[mejor] = v; f[FILA(mejor)] |= m; c[COL(mejor)] |= m; b[CAJA(mejor)] |= m;
        rec();
        g[mejor] = 0; f[FILA(mejor)] &= ~m; c[COL(mejor)] &= ~m; b[CAJA(mejor)] &= ~m;
        if (total >= limite) return;
      }
    })();
    return total;
  }

  function solucionCompleta(r) {
    const g = new Array(81).fill(0);
    function valido(i, v) {
      for (let k = 0; k < 81; k++) {
        if (!g[k]) continue;
        if (g[k] === v && (FILA(k) === FILA(i) || COL(k) === COL(i) || CAJA(k) === CAJA(i))) return false;
      }
      return true;
    }
    (function rec(i) {
      if (i === 81) return true;
      for (const v of barajar(r, [1,2,3,4,5,6,7,8,9])) {
        if (valido(i, v)) { g[i] = v; if (rec(i + 1)) return true; g[i] = 0; }
      }
      return false;
    })(0);
    return g;
  }

  function generar(semilla, nivel) {
    const r = rng(semilla);
    const sol = solucionCompleta(r);
    const tab = sol.slice();
    let quedan = 81;
    const objetivo = NIVELES[nivel].pistas;
    for (const i of barajar(r, [...Array(81).keys()])) {
      if (quedan <= objetivo) break;
      const v = tab[i];
      tab[i] = 0;
      if (contarSoluciones(tab, 2) !== 1) tab[i] = v; else quedan--;
    }
    return { tablero: tab, solucion: sol };
  }

  // ---------- Estado ----------
  const $ = s => document.querySelector(s);
  const rejilla = $('#sudoku');
  const crono = cronometro($('#tiempo'));
  let st = null; // estado de la partida
  let modo = 'diario';
  let nivel = guardar.leer('sudoku:nivel', 'medio');

  function claveGuardado() { return 'sudoku:partida:' + modo + ':' + nivel + (modo === 'diario' ? ':' + hoy() : ''); }

  function nueva(forzarNueva) {
    const clave = claveGuardado();
    const previa = !forzarNueva && guardar.leer(clave, null);
    if (previa && previa.tablero) {
      st = previa;
    } else {
      const semilla = modo === 'diario' ? hash('sudoku-' + hoy() + '-' + nivel) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
      const g = generar(semilla, nivel);
      st = { tablero: g.tablero, solucion: g.solucion, valores: g.tablero.slice(), notas: new Array(81).fill(0), sel: -1, pistasUsadas: 0, errores: 0, segundos: 0, terminado: false };
    }
    st.notasModo = false;
    if (!Array.isArray(st.marcados)) st.marcados = [];
    crono.reiniciar(st.segundos || 0);
    if (!st.terminado) crono.empezar();
    actualizarCabecera();
    pintar();
  }

  function guardarPartida() {
    st.segundos = crono.segundos();
    guardar.escribir(claveGuardado(), st);
  }

  // ---------- Dibujo ----------
  function construir() {
    rejilla.innerHTML = '';
    for (let i = 0; i < 81; i++) {
      const d = document.createElement('button');
      d.className = 'celda';
      d.dataset.i = i;
      d.setAttribute('aria-label', 'Fila ' + (FILA(i) + 1) + ', columna ' + (COL(i) + 1));
      if (COL(i) % 3 === 2 && COL(i) !== 8) d.classList.add('borde-d');
      if (FILA(i) % 3 === 2 && FILA(i) !== 8) d.classList.add('borde-a');
      d.addEventListener('click', () => { st.sel = i; quitarMarca(i); pintar(); });
      rejilla.appendChild(d);
    }
  }

  function pintar() {
    const sel = st.sel, vSel = sel >= 0 ? st.valores[sel] : 0;
    const celdas = rejilla.children;
    for (let i = 0; i < 81; i++) {
      const d = celdas[i], v = st.valores[i];
      d.classList.toggle('fija', !!st.tablero[i]);
      d.classList.toggle('seleccionada', i === sel);
      d.classList.toggle('zona', sel >= 0 && i !== sel && (FILA(i) === FILA(sel) || COL(i) === COL(sel) || CAJA(i) === CAJA(sel)));
      d.classList.toggle('igual', !!vSel && v === vSel && i !== sel);
      d.classList.toggle('mal', st.marcados.includes(i));
      if (v) {
        d.textContent = v;
        d.classList.remove('con-notas');
      } else if (st.notas[i]) {
        d.classList.add('con-notas');
        let html = '';
        for (let n = 1; n <= 9; n++) html += '<span>' + ((st.notas[i] & (1 << n)) ? n : '') + '</span>';
        d.innerHTML = html;
      } else {
        d.textContent = '';
        d.classList.remove('con-notas');
      }
    }
    // Contadores por número (para saber cuáles faltan)
    const cuenta = new Array(10).fill(0);
    st.valores.forEach(v => { if (v) cuenta[v]++; });
    document.querySelectorAll('.teclado [data-n]').forEach(b => {
      const n = +b.dataset.n;
      b.classList.toggle('agotado', cuenta[n] >= 9);
    });
    $('#btn-notas').classList.toggle('activo', st.notasModo);
    $('#btn-notas').setAttribute('aria-pressed', st.notasModo);
    $('#pistas-usadas').textContent = st.pistasUsadas;
  }

  function actualizarCabecera() {
    const t = modo === 'diario'
      ? 'Sudoku del día #' + numeroDia() + ' · ' + NIVELES[nivel].nombre
      : 'Partida libre · ' + NIVELES[nivel].nombre;
    $('#titulo-partida').textContent = t;
    document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    $('#nivel').value = nivel;
  }

  // ---------- Acciones ----------
  function quitarMarca(i) {
    const k = st.marcados.indexOf(i);
    if (k >= 0) st.marcados.splice(k, 1);
  }

  // Comprobar: marca en rojo los números puestos que están mal. La marca se quita al tocar la casilla.
  function comprobar() {
    if (st.terminado) return;
    st.marcados = [];
    for (let i = 0; i < 81; i++) if (!st.tablero[i] && st.valores[i] && st.valores[i] !== st.solucion[i]) st.marcados.push(i);
    pintar();
    guardarPartida();
    const n = st.marcados.length;
    if (n) st.errores = (st.errores || 0) + n;
    if (!n) aviso('👌 Todo bien de momento. ¡Sigue así!');
    else aviso(n === 1 ? 'Hay 1 número mal, marcado en rojo.' : 'Hay ' + n + ' números mal, marcados en rojo.');
  }

  function poner(n) {
    const i = st.sel;
    if (i < 0 || st.terminado || st.tablero[i]) return;
    quitarMarca(i);
    if (st.notasModo && n) {
      if (st.valores[i]) return;
      st.notas[i] ^= (1 << n);
    } else {
      st.valores[i] = st.valores[i] === n ? 0 : n;
      if (n) {
        st.notas[i] = 0;
        // Quitar esa nota de su fila, columna y caja
        for (let k = 0; k < 81; k++) if (FILA(k) === FILA(i) || COL(k) === COL(i) || CAJA(k) === CAJA(i)) st.notas[k] &= ~(1 << n);
        if (n !== st.solucion[i]) st.errores++;
      }
    }
    pintar();
    comprobarFin();
    guardarPartida();
  }

  function pista() {
    if (st.terminado) return;
    let i = st.sel;
    if (i < 0 || st.tablero[i] || st.valores[i] === st.solucion[i]) {
      const vacias = [];
      for (let k = 0; k < 81; k++) if (!st.tablero[k] && st.valores[k] !== st.solucion[k]) vacias.push(k);
      if (!vacias.length) return;
      i = vacias[Math.floor(Math.random() * vacias.length)];
    }
    st.valores[i] = st.solucion[i];
    st.notas[i] = 0;
    quitarMarca(i);
    st.sel = i;
    st.pistasUsadas++;
    pintar();
    comprobarFin();
    guardarPartida();
  }

  function comprobarFin() {
    for (let i = 0; i < 81; i++) if (st.valores[i] !== st.solucion[i]) return;
    st.terminado = true;
    crono.parar();
    guardarPartida();
    const seg = crono.segundos();
    // Récord por nivel
    const clave = 'sudoku:record:' + nivel;
    const record = guardar.leer(clave, null);
    const nuevoRecord = !st.pistasUsadas && (record === null || seg < record);
    if (nuevoRecord) guardar.escribir(clave, seg);
    const resultado = '🥥 Rompecocos · ' + $('#titulo-partida').textContent + '\n⏱️ ' + formatoTiempo(seg) + ' · 💡 ' + st.pistasUsadas + ' pistas' + (st.pistasUsadas === 0 ? ' · ¡a pelo!' : '');
    modal({
      titulo: '¡Sudoku resuelto!',
      texto: ['Tiempo: ' + formatoTiempo(seg) + ' · Pistas: ' + st.pistasUsadas, nuevoRecord ? '🏆 ¡Nuevo récord personal en este nivel!' : (record !== null ? 'Tu récord: ' + formatoTiempo(record) : '')],
      botones: [
        { texto: 'Compartir', clase: 'primario', accion: () => compartir(resultado) },
        { texto: 'Otro sudoku', accion: () => { modo = 'libre'; nueva(true); } }
      ]
    });
    if (RC.liga) RC.liga.resultado({ juego: 'sudoku', modo: modo === 'diario' ? 'dia' : 'extra', nivel, segundos: seg, datos: { pistas: st.pistasUsadas, errores: st.errores || 0 } });
  }

  // ---------- Eventos ----------
  document.querySelectorAll('.teclado [data-n]').forEach(b => b.addEventListener('click', () => poner(+b.dataset.n)));
  $('#btn-borrar').addEventListener('click', () => { if (st.sel >= 0 && !st.tablero[st.sel]) { st.valores[st.sel] = 0; st.notas[st.sel] = 0; pintar(); guardarPartida(); } });
  $('#btn-notas').addEventListener('click', () => { st.notasModo = !st.notasModo; pintar(); });
  $('#btn-pista').addEventListener('click', pista);
  $('#btn-comprobar').addEventListener('click', comprobar);
  $('#btn-nueva').addEventListener('click', () => { modo = 'libre'; actualizarCabecera(); nueva(true); aviso('Nuevo sudoku ' + NIVELES[nivel].nombre.toLowerCase()); });
  $('#btn-reiniciar').addEventListener('click', () => {
    modal({ titulo: '¿Empezar de cero?', texto: 'Se borran tus números y notas de esta partida.', botones: [
      { texto: 'Sí, borrar', clase: 'primario', accion: () => { st.valores = st.tablero.slice(); st.notas = new Array(81).fill(0); st.marcados = []; st.terminado = false; st.pistasUsadas = 0; crono.reiniciar(0); crono.empezar(); pintar(); guardarPartida(); } },
      { texto: 'Cancelar' }] });
  });
  $('#nivel').addEventListener('change', e => { guardarPartida(); nivel = e.target.value; guardar.escribir('sudoku:nivel', nivel); actualizarCabecera(); nueva(false); });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { guardarPartida(); modo = b.dataset.modo; actualizarCabecera(); nueva(false); }));

  document.addEventListener('keydown', e => {
    if (!st || e.target.closest('select,input')) return;
    const k = e.key;
    if (/^[1-9]$/.test(k)) { poner(+k); e.preventDefault(); return; }
    if (k === 'Backspace' || k === 'Delete' || k === '0') { $('#btn-borrar').click(); e.preventDefault(); return; }
    if (k === 'n' || k === 'N') { st.notasModo = !st.notasModo; pintar(); return; }
    const mov = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (mov) {
      e.preventDefault();
      if (st.sel < 0) st.sel = 0;
      else {
        let n = st.sel + mov;
        if (k === 'ArrowLeft' && COL(st.sel) === 0) n = st.sel + 8;
        if (k === 'ArrowRight' && COL(st.sel) === 8) n = st.sel - 8;
        st.sel = (n + 81) % 81;
      }
      pintar();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!st || st.terminado) return;
    if (document.hidden) { crono.parar(); guardarPartida(); } else crono.empezar();
  });
  window.addEventListener('beforeunload', () => st && guardarPartida());

  construir();
  nueva(false);
})();
