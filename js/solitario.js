/* Rompecocos — Solitario Klondike: tocar y mover, doble toque a la base, deshacer y reparto del día */
(function () {
  'use strict';
  const { rng, hash, barajar, hoy, numeroDia, guardar, modal, compartir, cronometro, formatoTiempo, aviso } = RC;
  const $ = s => document.querySelector(s);

  const PALOS = ['♠', '♥', '♦', '♣'];
  const ROJO = s => s === 1 || s === 2;
  const NOMBRE = r => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[r] || String(r));

  let st, sel = null, historial = [], modo = 'diario';
  let robar = guardar.leer('soli:robar', 1);
  const crono = cronometro($('#tiempo'));

  // ---------- Partida ----------
  function repartir(semilla) {
    const r = rng(semilla);
    const mazo = [];
    for (let s = 0; s < 4; s++) for (let n = 1; n <= 13; n++) mazo.push({ s, r: n, up: false });
    const m = barajar(r, mazo);
    const t = [[], [], [], [], [], [], []];
    for (let col = 0; col < 7; col++) for (let k = 0; k <= col; k++) {
      const c = m.pop(); c.up = (k === col); t[col].push(c);
    }
    return { mazo: m, descarte: [], bases: [[], [], [], []], mesa: t, movimientos: 0, terminado: false, segundos: 0 };
  }

  function clave() { return 'soli:partida:' + modo + ':' + robar + (modo === 'diario' ? ':' + hoy() : ''); }

  function nueva(forzar) {
    const previa = !forzar && guardar.leer(clave(), null);
    st = previa && previa.mesa ? previa : repartir(modo === 'diario' ? hash('soli-' + hoy() + '-' + robar) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    historial = []; sel = null;
    crono.reiniciar(st.segundos || 0);
    if (!st.terminado) crono.empezar();
    $('#titulo-partida').textContent = (modo === 'diario' ? 'Reparto del día #' + numeroDia() : 'Partida libre') + ' · robar de ' + robar + ' en ' + robar;
    document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    $('#robar').value = String(robar);
    pintar();
  }
  function guardarPartida() { st.segundos = crono.segundos(); guardar.escribir(clave(), st); }
  function apuntar() { historial.push(JSON.stringify(st)); if (historial.length > 300) historial.shift(); }

  // ---------- Reglas ----------
  function cartasDesde(origen) {
    if (origen.zona === 'descarte') return st.descarte.length ? [st.descarte[st.descarte.length - 1]] : [];
    if (origen.zona === 'base') { const b = st.bases[origen.pila]; return b.length ? [b[b.length - 1]] : []; }
    return st.mesa[origen.pila].slice(origen.idx);
  }
  function puedeBase(carta, b) {
    const pila = st.bases[b];
    if (!pila.length) return carta.r === 1;
    const top = pila[pila.length - 1];
    return top.s === carta.s && carta.r === top.r + 1;
  }
  function puedeMesa(carta, col) {
    const pila = st.mesa[col];
    if (!pila.length) return carta.r === 13;
    const top = pila[pila.length - 1];
    return top.up && ROJO(top.s) !== ROJO(carta.s) && top.r === carta.r + 1;
  }
  function quitar(origen, n) {
    if (origen.zona === 'descarte') st.descarte.pop();
    else if (origen.zona === 'base') st.bases[origen.pila].pop();
    else {
      st.mesa[origen.pila].splice(st.mesa[origen.pila].length - n, n);
      const p = st.mesa[origen.pila];
      if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true;
    }
  }
  function mover(origen, destino) {
    const cartas = cartasDesde(origen);
    if (!cartas.length || !cartas[0].up) return false;
    if (destino.zona === 'base') {
      if (cartas.length !== 1 || !puedeBase(cartas[0], destino.pila)) return false;
      apuntar(); quitar(origen, 1); st.bases[destino.pila].push(cartas[0]);
    } else if (destino.zona === 'mesa') {
      if (origen.zona === 'mesa' && origen.pila === destino.pila) return false;
      if (!puedeMesa(cartas[0], destino.pila)) return false;
      apuntar(); quitar(origen, cartas.length); st.mesa[destino.pila].push(...cartas);
    } else return false;
    st.movimientos++;
    return true;
  }
  function aBase(origen) {
    const cartas = cartasDesde(origen);
    if (cartas.length !== 1) return false;
    for (let b = 0; b < 4; b++) if (puedeBase(cartas[0], b)) return mover(origen, { zona: 'base', pila: b });
    return false;
  }
  function robarCarta() {
    apuntar();
    if (!st.mazo.length) {
      if (!st.descarte.length) { historial.pop(); return; }
      st.mazo = st.descarte.reverse().map(c => ({ ...c, up: false }));
      st.descarte = [];
    } else {
      for (let k = 0; k < robar && st.mazo.length; k++) { const c = st.mazo.pop(); c.up = true; st.descarte.push(c); }
    }
    st.movimientos++;
  }
  function todoVisible() { return !st.mazo.length && !st.descarte.length && st.mesa.every(p => p.every(c => c.up)); }
  function ganado() { return st.bases.every(b => b.length === 13); }

  // ---------- Dibujo ----------
  function cartaHTML(c) {
    if (!c.up) return '<div class="carta dorso"></div>';
    const n = NOMBRE(c.r), p = PALOS[c.s];
    return '<div class="carta ' + (ROJO(c.s) ? 'roja' : 'negra') + '" aria-label="' + n + ' de ' + ['picas','corazones','diamantes','tréboles'][c.s] + '">' +
      '<span class="esq">' + n + '<br>' + p + '</span><span class="centro">' + p + '</span></div>';
  }
  function marcarSel(el, zona, pila, idx) {
    if (sel && sel.zona === zona && sel.pila === pila && (zona !== 'mesa' || idx >= sel.idx)) el.classList.add('elegida');
  }

  function pintar() {
    // Mazo
    const mazo = $('#mazo');
    mazo.innerHTML = st.mazo.length ? '<div class="carta dorso"><span class="cuenta">' + st.mazo.length + '</span></div>' : '<div class="hueco">↺</div>';
    // Descarte (muestra hasta 3 en abanico)
    const desc = $('#descarte'); desc.innerHTML = '';
    const vis = st.descarte.slice(-Math.min(robar, 3));
    vis.forEach((c, k) => {
      const w = document.createElement('div'); w.className = 'abanico'; w.style.left = (k * 18) + 'px';
      w.innerHTML = cartaHTML(c);
      if (k === vis.length - 1) { w.dataset.zona = 'descarte'; marcarSel(w.firstChild, 'descarte', 0, 0); }
      desc.appendChild(w);
    });
    if (!vis.length) desc.innerHTML = '<div class="hueco"></div>';
    // Bases
    for (let b = 0; b < 4; b++) {
      const el = $('#base-' + b); const pila = st.bases[b];
      el.innerHTML = pila.length ? cartaHTML(pila[pila.length - 1]) : '<div class="hueco">' + 'A' + '</div>';
      el.dataset.zona = 'base'; el.dataset.pila = b;
      if (pila.length) marcarSel(el.firstChild, 'base', b, 0);
    }
    // Mesa
    for (let col = 0; col < 7; col++) {
      const el = $('#col-' + col); el.innerHTML = '';
      el.dataset.zona = 'mesa'; el.dataset.pila = col;
      const pila = st.mesa[col];
      if (!pila.length) { el.innerHTML = '<div class="hueco">K</div>'; continue; }
      let y = 0;
      pila.forEach((c, idx) => {
        const w = document.createElement('div');
        w.className = 'en-columna'; w.style.top = y + 'px';
        w.innerHTML = cartaHTML(c);
        w.dataset.zona = 'mesa'; w.dataset.pila = col; w.dataset.idx = idx;
        marcarSel(w.firstChild, 'mesa', col, idx);
        el.appendChild(w);
        y += c.up ? paso(true) : paso(false);
      });
      el.style.minHeight = (y + altoCarta()) + 'px';
    }
    $('#movimientos').textContent = st.movimientos;
    $('#auto').hidden = !(todoVisible() && !ganado());
    $('#deshacer').disabled = !historial.length;
  }
  function altoCarta() { return $('#mazo').getBoundingClientRect().height || 100; }
  function paso(arriba) { const h = altoCarta(); return Math.round(h * (arriba ? 0.28 : 0.14)); }

  // ---------- Interacción ----------
  function tras() { pintar(); guardarPartida(); if (ganado()) fin(); }

  document.querySelector('.mesa-juego').addEventListener('click', e => {
    if (st.terminado) return;
    if (e.target.closest('#mazo')) { sel = null; robarCarta(); tras(); return; }
    const z = e.target.closest('[data-zona]');
    if (!z) { sel = null; pintar(); return; }
    const destino = { zona: z.dataset.zona, pila: +(z.dataset.pila || 0), idx: +(z.dataset.idx || 0) };
    if (sel) {
      const dest = destino.zona === 'descarte' ? null : { zona: destino.zona, pila: destino.pila };
      const ok = dest && mover(sel, dest);
      sel = null;
      if (ok) { tras(); return; }
    }
    // Seleccionar (solo cartas boca arriba)
    if (destino.zona === 'mesa') {
      const p = st.mesa[destino.pila];
      if (!p.length || !p[destino.idx] || !p[destino.idx].up) { pintar(); return; }
    }
    if (destino.zona === 'descarte' && !st.descarte.length) return;
    if (destino.zona === 'base' && !st.bases[destino.pila].length) { pintar(); return; }
    sel = destino;
    pintar();
  });
  document.querySelector('.mesa-juego').addEventListener('dblclick', e => {
    const z = e.target.closest('[data-zona]'); if (!z || st.terminado) return;
    const o = { zona: z.dataset.zona, pila: +(z.dataset.pila || 0), idx: +(z.dataset.idx || 0) };
    if (o.zona === 'mesa' && o.idx !== st.mesa[o.pila].length - 1) return;
    sel = null;
    if (aBase(o)) tras();
  });

  function fin() {
    st.terminado = true; crono.parar(); guardarPartida();
    const seg = crono.segundos();
    const txt = '🥥 Rompecocos · Solitario ' + $('#titulo-partida').textContent + '\n🃏 Resuelto en ' + formatoTiempo(seg) + ' y ' + st.movimientos + ' movimientos';
    modal({ titulo: '¡Solitario completado!', texto: ['Tiempo: ' + formatoTiempo(seg) + ' · Movimientos: ' + st.movimientos, 'Ni la abuela en la mesa camilla lo habría hecho mejor.'],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otra partida', accion: () => { modo = 'libre'; nueva(true); } }] });
    if (RC.liga) RC.liga.resultado({ juego: 'solitario', modo: modo === 'diario' ? 'dia' : 'extra', nivel: String(robar), segundos: seg });
  }

  $('#deshacer').addEventListener('click', () => { if (!historial.length) return; st = JSON.parse(historial.pop()); sel = null; pintar(); guardarPartida(); });
  $('#nueva').addEventListener('click', () => { modo = 'libre'; nueva(true); });
  $('#robar').addEventListener('change', e => { guardarPartida(); robar = +e.target.value; guardar.escribir('soli:robar', robar); nueva(false); });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { guardarPartida(); modo = b.dataset.modo; nueva(false); }));
  $('#auto').addEventListener('click', function autoCompletar() {
    if (ganado()) return;
    let movido = false;
    for (let col = 0; col < 7 && !movido; col++) {
      const p = st.mesa[col];
      if (p.length && aBase({ zona: 'mesa', pila: col, idx: p.length - 1 })) movido = true;
    }
    pintar();
    if (movido && !ganado()) setTimeout(autoCompletar, 90); else tras();
  });
  window.addEventListener('resize', () => st && pintar());
  document.addEventListener('visibilitychange', () => { if (!st || st.terminado) return; if (document.hidden) { crono.parar(); guardarPartida(); } else crono.empezar(); });
  window.addEventListener('beforeunload', () => st && guardarPartida());

  nueva(false);
  requestAnimationFrame(pintar);
})();
