/* Rompecocos — Ajedrez del Día: mate en 2. Juegan blancas. Las jugadas se comprueban con chess.js. */
(function () {
  'use strict';
  const { hoy, guardar, modal, compartir, cronometro, formatoTiempo, aviso } = RC;
  const $ = s => document.querySelector(s);
  const PROBLEMAS = window.PROBLEMAS_AJEDREZ;
  const FIGURA = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const NOMBRE = { k: 'rey', q: 'dama', r: 'torre', b: 'alfil', n: 'caballo', p: 'peón' };
  const FRASES_FALLO = ['Buena idea, pero las negras se escapan.', 'Casi. Tu cuñado también lo habría jugado.', 'Uy, por ahí el rey se escabulle.', 'Ese no es. Mira qué casillas le quedan al rey negro.'];

  // El problema del día es el mismo en todo el mundo y en el servidor
  function indiceDelDia(fecha) {
    const [y, m, d] = fecha.split('-').map(Number);
    const dias = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    return (dias * 37) % PROBLEMAS.length;
  }

  let modo = 'diario', indice, juego, st, origen = null, bloqueado = false, pistaVista = 0;
  const crono = cronometro($('#tiempo'));
  const tablero = $('#tablero');

  // ---- lógica: ¿qué jugadas blancas ganan? (mate en 2 con cualquier defensa)
  function mates(g) { return g.moves({ verbose: true }).filter(m => { g.move(m); const ok = g.isCheckmate(); g.undo(); return ok; }); }
  function esClave(g, m) {
    g.move(m);
    const resp = g.moves({ verbose: true });
    let ok = resp.length > 0;
    let refutacion = null;
    for (const b of resp) { g.move(b); const hay = mates(g).length > 0; g.undo(); if (!hay) { ok = false; refutacion = b; break; } }
    g.undo();
    return { ok, refutacion };
  }
  function claveDe(fen) { const g = new Chess(fen); return g.moves({ verbose: true }).find(m => esClave(g, m).ok); }
  function mejorDefensa(g) {
    // la respuesta negra que deja menos mates (la más dura)
    let mejor = null, menos = Infinity;
    for (const b of g.moves({ verbose: true })) { g.move(b); const n = mates(g).length; g.undo(); if (n < menos) { menos = n; mejor = b; } }
    return mejor;
  }

  function clave() { return 'ajedrez:' + (modo === 'diario' ? 'dia:' + hoy() : 'libre'); }
  function guardarPartida() { if (!st) return; st.segundos = crono.segundos(); guardar.escribir(clave(), st); }

  function nueva(forzar) {
    const previa = !forzar && guardar.leer(clave(), null);
    if (previa && previa.indice !== undefined && (modo !== 'diario' || previa.indice === indiceDelDia(hoy()))) st = previa;
    else {
      let i = indiceDelDia(hoy());
      if (modo !== 'diario') { do { i = Math.floor(Math.random() * PROBLEMAS.length); } while (i === indiceDelDia(hoy()) && PROBLEMAS.length > 1); }
      st = { indice: i, jugadas: [], fallos: 0, pistas: 0, resuelto: false, rendido: false, segundos: 0, empezado: false };
    }
    indice = st.indice;
    juego = new Chess(PROBLEMAS[indice]);
    st.jugadas.forEach(m => juego.move(m));
    if (st.jugadas.length === 1 && !st.resuelto && !st.rendido) { const r = juego.move(mejorDefensa(juego)); st.jugadas.push(r.san); }
    origen = null; bloqueado = false; pistaVista = 0;
    crono.reiniciar(st.segundos || 0);
    if (st.empezado && !st.resuelto && !st.rendido) crono.empezar();
    $('#titulo-partida').textContent = modo === 'diario' ? 'Problema del día · ' + RC.fechaBonita(hoy()) : 'Problema libre nº ' + (indice + 1);
    document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    $('#otro').hidden = modo === 'diario';
    estado();
    pintar();
  }

  function estado(texto) {
    const n = st.jugadas.length;
    $('#estado').textContent = texto || (st.resuelto ? '✅ ¡Jaque mate! Problema resuelto.' : st.rendido ? 'Solución a la vista. Mañana, otro.' : n === 0 ? 'Juegan blancas. Da mate en 2 jugadas, defiendan como defiendan las negras.' : n === 2 ? 'Bien visto. Ahora remata: ¡da jaque mate!' : 'Piensa…');
    $('#fallos').textContent = st.fallos; $('#pistas-usadas').textContent = st.pistas;
  }

  function pintar(resaltar) {
    tablero.innerHTML = '';
    const tab = juego.board();
    const destinos = origen ? juego.moves({ square: origen, verbose: true }).map(m => m.to) : [];
    const ultima = juego.history({ verbose: true }).slice(-1)[0];
    for (let f = 0; f < 8; f++) for (let c = 0; c < 8; c++) {
      const sq = 'abcdefgh'[c] + (8 - f);
      const p = tab[f][c];
      const b = document.createElement('button');
      b.className = 'casilla ' + ((f + c) % 2 ? 'oscura' : 'clara') + (origen === sq ? ' origen' : '') + (destinos.includes(sq) ? (p ? ' captura' : ' destino') : '') + (ultima && (ultima.from === sq || ultima.to === sq) ? ' ultima' : '') + (resaltar && resaltar.includes(sq) ? ' pista' : '');
      b.dataset.sq = sq;
      if (p) b.innerHTML = '<span class="pieza ' + (p.color === 'w' ? 'blanca' : 'negra') + '">' + FIGURA[p.type] + '\uFE0E</span>';
      b.setAttribute('aria-label', sq + (p ? ' ' + (p.color === 'w' ? NOMBRE[p.type] + ' blanco' : NOMBRE[p.type] + ' negro') : ''));
      if (c === 0) b.insertAdjacentHTML('beforeend', '<i class="fila">' + (8 - f) + '</i>');
      if (f === 7) b.insertAdjacentHTML('beforeend', '<i class="col">' + 'abcdefgh'[c] + '</i>');
      tablero.appendChild(b);
    }
  }

  tablero.addEventListener('click', e => {
    const b = e.target.closest('[data-sq]');
    if (!b || bloqueado || st.resuelto || st.rendido) return;
    const sq = b.dataset.sq, p = juego.get(sq);
    if (origen && sq !== origen) {
      const m = juego.moves({ square: origen, verbose: true }).find(x => x.to === sq);
      if (m) return jugar({ from: origen, to: sq, promotion: m.promotion ? 'q' : undefined });
    }
    origen = p && p.color === 'w' && origen !== sq ? sq : null;
    pintar();
  });

  function jugar(m) {
    if (!st.empezado) { st.empezado = true; crono.empezar(); }
    origen = null;
    const n = st.jugadas.length;
    if (n === 0) {
      const g = new Chess(PROBLEMAS[indice]);
      const { ok, refutacion } = esClave(g, m);
      const hecho = juego.move(m); pintar();
      if (!ok) {
        st.fallos++; bloqueado = true;
        setTimeout(() => {
          if (refutacion) { juego.move(refutacion); pintar(); }
          estado('❌ ' + FRASES_FALLO[st.fallos % FRASES_FALLO.length] + (refutacion ? ' Las negras responden ' + refutacion.san + ' y no hay mate.' : ''));
          setTimeout(() => { juego = new Chess(PROBLEMAS[indice]); bloqueado = false; pintar(); estado(); guardarPartida(); }, 2200);
        }, 450);
        return;
      }
      st.jugadas.push(hecho.san);
      bloqueado = true; estado('👍 ¡Buena jugada! Las negras piensan…');
      setTimeout(() => {
        const d = mejorDefensa(juego); const r = juego.move(d); st.jugadas.push(r.san);
        bloqueado = false; pintar(); estado(); guardarPartida();
      }, 700);
      return;
    }
    const hecho = juego.move(m); pintar();
    if (juego.isCheckmate()) { st.jugadas.push(hecho.san); return resuelto(); }
    st.fallos++; bloqueado = true;
    estado('❌ Eso no es mate. Prueba otra jugada.');
    setTimeout(() => { juego.undo(); bloqueado = false; pintar(); estado('Ahora remata: ¡da jaque mate!'); guardarPartida(); }, 1300);
  }

  function resuelto() {
    st.resuelto = true; crono.parar(); guardarPartida(); estado();
    const seg = crono.segundos();
    const limpio = !st.fallos && !st.pistas;
    const txt = '🥥 Rompecocos · ' + $('#titulo-partida').textContent + '\n♟️ Mate en 2 resuelto en ' + formatoTiempo(seg) + (limpio ? ' a la primera' : ' (' + st.fallos + ' fallos, ' + st.pistas + ' pistas)');
    modal({ titulo: limpio ? '♛ ¡Jaque mate a la primera!' : '♛ ¡Jaque mate!', texto: ['La solución: ' + st.jugadas.join(' ') + '.', limpio ? 'Ni Capablanca en sus buenos tiempos.' : 'Lo importante es acabar con el rey. Mañana, otro.'],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otro problema', accion: () => { modo = 'libre'; nueva(true); } }] });
    if (RC.liga) RC.liga.resultado({ juego: 'ajedrez', modo: modo === 'diario' ? 'dia' : 'extra', nivel: 'mate2', segundos: Math.max(seg, 1), datos: { indice, jugadas: st.jugadas, fallos: st.fallos, pistas: st.pistas } });
  }

  $('#pista').addEventListener('click', () => {
    if (st.resuelto || st.rendido || bloqueado) return;
    let m;
    if (st.jugadas.length === 0) m = claveDe(PROBLEMAS[indice]);
    else m = mates(juego)[0];
    if (!m) return;
    pistaVista++; st.pistas++; guardarPartida(); estado();
    if (pistaVista === 1) { pintar([m.from]); aviso('Pista: mueve esa pieza.'); }
    else { pintar([m.from, m.to]); aviso('Pista: de ahí a ahí.'); }
  });
  $('#solucion').addEventListener('click', () => modal({ titulo: '¿Ver la solución?', texto: 'Si la ves, este problema ya no suma cocos.', botones: [{ texto: 'Verla', clase: 'primario', accion: () => {
    const g = new Chess(PROBLEMAS[indice]); const k = claveDe(PROBLEMAS[indice]);
    g.move(k); const d = mejorDefensa(g); g.move(d); const mt = mates(g)[0];
    st.rendido = true; crono.parar(); guardarPartida(); juego = g; juego.move(mt); pintar(); estado();
    modal({ titulo: 'La solución', texto: ['1. ' + k.san + '! — es la clave.', 'Si las negras juegan ' + d.san + ', 2. ' + mt.san + ' es mate. Contra las demás defensas también hay mate.'] });
  } }, { texto: 'Sigo pensando' }] }));
  $('#otro').addEventListener('click', () => { modo = 'libre'; nueva(true); });
  $('#reiniciar').addEventListener('click', () => { if (st.resuelto || st.rendido || bloqueado || !st.jugadas.length) return; juego = new Chess(PROBLEMAS[indice]); st.jugadas = []; pintar(); estado(); guardarPartida(); });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { guardarPartida(); modo = b.dataset.modo; nueva(false); }));
  document.addEventListener('visibilitychange', () => { if (!st || st.resuelto || st.rendido || !st.empezado) return; if (document.hidden) { crono.parar(); guardarPartida(); } else crono.empezar(); });

  nueva(false);
})();
