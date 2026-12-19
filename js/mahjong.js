/* Rompecocos — Mahjong solitario: quita parejas de fichas libres. Repartos siempre resolubles. */
(function () {
  'use strict';
  const { rng, hash, barajar, hoy, numeroDia, guardar, modal, compartir, cronometro, formatoTiempo } = RC;
  const $ = s => document.querySelector(s);

  const FICHAS = ['🍊', '🍋', '🍇', '🍓', '🍒', '🍑', '🍐', '🍉', '🥝', '🍅', '🫒', '🥖', '🧀', '🍤', '🥘', '🍷', '☕', '🍪', '⚽', '🎸', '🌻', '🐟', '🐓', '🌶️'];

  // Diseños propios: cada capa es un rectángulo [x0, y0, ancho, alto]; 'quitar' elimina casillas sueltas.
  const DISENOS = {
    facil: { nombre: 'Fácil · La Mesa Camilla', cols: 8, filas: 6, capas: [[[0, 0, 8, 6]], [[2, 1, 4, 4]], [[3, 2, 2, 2]]] },
    normal: { nombre: 'Normal · La Pirámide del Pueblo', cols: 10, filas: 6, capas: [[[0, 0, 10, 6]], [[2, 1, 6, 4]], [[3, 2, 4, 2]], [[4, 2, 2, 2]]], quitar: ['0,0,0', '9,0,0', '0,5,0', '9,5,0'] },
    dificil: { nombre: 'Difícil · El Bloque de Pisos', cols: 10, filas: 7, capas: [[[0, 0, 10, 7]], [[1, 1, 8, 5]], [[2, 1, 6, 5]], [[3, 2, 4, 3]], [[4, 3, 2, 1]]], quitar: ['0,0,0', '9,0,0', '0,6,0', '9,6,0', '0,3,0', '9,3,0'] }
  };

  function posiciones(d) {
    const fuera = new Set(d.quitar || []), out = [];
    d.capas.forEach((rects, z) => rects.forEach(([x0, y0, w, h]) => {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (!fuera.has(x + ',' + y + ',' + z)) out.push({ x, y, z });
    }));
    return out;
  }

  // Una ficha está libre si no tiene nada encima y le queda libre el lado izquierdo o el derecho.
  function libres(pos, vivas) {
    const ocupado = new Set();
    vivas.forEach(i => ocupado.add(pos[i].x + ',' + pos[i].y + ',' + pos[i].z));
    return vivas.filter(i => {
      const { x, y, z } = pos[i];
      if (ocupado.has(x + ',' + y + ',' + (z + 1))) return false;
      return !ocupado.has((x - 1) + ',' + y + ',' + z) || !ocupado.has((x + 1) + ',' + y + ',' + z);
    });
  }

  // Reparto resoluble: se van quitando parejas libres al azar hasta vaciar la mesa, y esas parejas reciben la misma ficha.
  function repartir(pos, vivas, tipos, r) {
    for (let intento = 0; intento < 300; intento++) {
      let quedan = vivas.slice(); const parejas = []; let ok = true;
      while (quedan.length) {
        const l = libres(pos, quedan);
        if (l.length < 2) { ok = false; break; }
        const a = l[Math.floor(r() * l.length)];
        const otras = l.filter(i => i !== a);
        const b = otras[Math.floor(r() * otras.length)];
        parejas.push([a, b]);
        quedan = quedan.filter(i => i !== a && i !== b);
      }
      if (!ok) continue;
      const fichas = {}; const ts = barajar(r, tipos);
      parejas.forEach(([a, b], k) => { fichas[a] = fichas[b] = ts[k]; });
      return fichas;
    }
    return null;
  }

  let modo = 'diario', nivel = guardar.leer('mahjong:nivel', 'normal'), st, pos, sel = null;
  const crono = cronometro($('#tiempo'));
  const mesa = $('#mesa');

  function generar(semilla) {
    const r = rng(semilla); const d = DISENOS[nivel];
    const p = posiciones(d); const n = p.length / 2;
    const tipos = []; const orden = barajar(r, FICHAS);
    for (let k = 0; k < n; k++) tipos.push(orden[k % orden.length]);
    const fichas = repartir(p, p.map((_, i) => i), tipos, r);
    return { fichas: p.map((_, i) => fichas[i]), vivas: p.map((_, i) => i), historial: [], pistas: 0, barajadas: 0, terminado: false, segundos: 0, empezado: false };
  }
  function clave() { return 'mahjong:' + modo + ':' + nivel + (modo === 'diario' ? ':' + hoy() : ''); }
  function guardarPartida() { if (!st) return; st.segundos = crono.segundos(); guardar.escribir(clave(), st); }

  function nueva(forzar) {
    pos = posiciones(DISENOS[nivel]);
    const previa = !forzar && guardar.leer(clave(), null);
    st = previa && previa.fichas && previa.fichas.length === pos.length ? previa : generar(modo === 'diario' ? hash('mahjong-' + hoy() + '-' + nivel) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    sel = null;
    crono.reiniciar(st.segundos || 0);
    if (st.empezado && !st.terminado) crono.empezar();
    $('#titulo-partida').textContent = (modo === 'diario' ? 'Mahjong del día #' + numeroDia() : 'Partida libre') + ' · ' + DISENOS[nivel].nombre;
    document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    $('#nivel').value = nivel;
    pintar();
  }

  function medidas() {
    const d = DISENOS[nivel];
    const ancho = Math.min(mesa.parentElement.clientWidth - 8, 760);
    const capas = d.capas.length;
    const w = Math.max(24, Math.min(58, Math.floor(ancho / (d.cols + capas * 0.14 + 0.2))));
    return { w, h: Math.round(w * 1.3), o: Math.round(w * 0.14), d };
  }

  function pintar() {
    const { w, h, o, d } = medidas();
    const capas = d.capas.length;
    mesa.style.width = (d.cols * w + capas * o + 6) + 'px';
    mesa.style.height = (d.filas * h + capas * o + 6) + 'px';
    mesa.style.setProperty('--w', w + 'px'); mesa.style.setProperty('--h', h + 'px');
    const lib = new Set(libres(pos, st.vivas));
    const ayuda = $('#resaltar').checked;
    mesa.innerHTML = '';
    st.vivas.slice().sort((a, b) => pos[a].z - pos[b].z || pos[a].y - pos[b].y || pos[b].x - pos[a].x).forEach(i => {
      const p = pos[i];
      const b = document.createElement('button');
      b.className = 'ficha' + (lib.has(i) ? ' libre' : (ayuda ? ' tapada' : '')) + (sel === i ? ' elegida' : '');
      b.style.left = (p.x * w + p.z * o + 2) + 'px';
      b.style.top = (p.y * h - p.z * o + capas * o + 2) + 'px';
      b.style.zIndex = p.z * 100 + p.y * 2 + 1;
      b.textContent = st.fichas[i];
      b.dataset.i = i;
      b.setAttribute('aria-label', 'Ficha ' + st.fichas[i] + (lib.has(i) ? ', libre' : ', bloqueada'));
      b.addEventListener('click', () => tocar(i, lib.has(i)));
      mesa.appendChild(b);
    });
    $('#quedan').textContent = st.vivas.length;
    const parejas = parejasLibres();
    $('#movs').textContent = parejas.length;
    $('#deshacer').disabled = !st.historial.length || st.terminado;
    if (!st.terminado && st.vivas.length && !parejas.length) atascado();
  }

  function parejasLibres() {
    const l = libres(pos, st.vivas), out = [];
    for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) if (st.fichas[l[a]] === st.fichas[l[b]]) out.push([l[a], l[b]]);
    return out;
  }

  function tocar(i, libre) {
    if (st.terminado) return;
    if (!libre) { mesa.classList.remove('temblor'); void mesa.offsetWidth; mesa.classList.add('temblor'); return; }
    if (!st.empezado) { st.empezado = true; crono.empezar(); }
    if (sel === null || sel === i) { sel = sel === i ? null : i; return pintar(); }
    if (st.fichas[sel] === st.fichas[i]) {
      st.historial.push([sel, i]);
      st.vivas = st.vivas.filter(k => k !== sel && k !== i);
      sel = null; guardarPartida(); pintar();
      if (!st.vivas.length) fin();
    } else { sel = i; pintar(); }
  }

  function pista() {
    if (st.terminado) return;
    const p = parejasLibres();
    if (!p.length) return atascado();
    st.pistas++; guardarPartida();
    const [a, b] = p[Math.floor(Math.random() * p.length)];
    pintar();
    [a, b].forEach(i => { const el = mesa.querySelector('[data-i="' + i + '"]'); if (el) el.classList.add('pista'); });
  }

  function barajarMesa() {
    const tipos = []; const vistas = {};
    st.vivas.forEach(i => { vistas[st.fichas[i]] = (vistas[st.fichas[i]] || 0) + 1; });
    Object.keys(vistas).forEach(t => { for (let k = 0; k < vistas[t] / 2; k++) tipos.push(t); });
    const r = rng((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    const f = repartir(pos, st.vivas, tipos, r);
    if (!f) return RC.aviso('No se ha podido barajar. Prueba otra vez.');
    st.vivas.forEach(i => { st.fichas[i] = f[i]; });
    st.barajadas++; st.historial = []; sel = null; guardarPartida(); pintar();
  }

  function atascado() {
    modal({ titulo: 'No quedan parejas libres', texto: 'Como cuando en la partida de dominó del bar nadie tiene ficha. Puedes barajar las que quedan (cuenta como ayuda) o empezar otra.',
      botones: [{ texto: '🔀 Barajar', clase: 'primario', accion: barajarMesa }, { texto: 'Deshacer', accion: deshacer }] });
  }

  function deshacer() {
    const u = st.historial.pop();
    if (!u) return;
    st.vivas = st.vivas.concat(u); sel = null; guardarPartida(); pintar();
  }

  function fin() {
    st.terminado = true; crono.parar(); guardarPartida();
    const seg = crono.segundos();
    const ayudas = st.pistas + st.barajadas;
    const txt = '🥥 Rompecocos · ' + $('#titulo-partida').textContent + '\n🀄 Mesa limpia en ' + formatoTiempo(seg) + (ayudas ? ' (' + ayudas + ' ayudas)' : ' sin ayudas');
    modal({ titulo: '¡Mesa limpia!', texto: ['Todas las fichas en ' + formatoTiempo(seg) + (ayudas ? ', con ' + ayudas + ' ayuda' + (ayudas > 1 ? 's' : '') : ', sin ninguna ayuda') + '.', 'Más ordenado que el cajón de los cubiertos de tu madre.'],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otra partida', accion: () => { modo = 'libre'; nueva(true); } }] });
    if (RC.liga) RC.liga.resultado({ juego: 'mahjong', modo: modo === 'diario' ? 'dia' : 'extra', nivel, segundos: seg, datos: { pistas: st.pistas, barajadas: st.barajadas } });
  }

  $('#nueva').addEventListener('click', () => { modo = 'libre'; nueva(true); });
  $('#pista').addEventListener('click', pista);
  $('#deshacer').addEventListener('click', deshacer);
  $('#barajar').addEventListener('click', () => modal({ titulo: '¿Barajar la mesa?', texto: 'Se reparten de nuevo las fichas que quedan, siempre con solución. Cuenta como una ayuda.', botones: [{ texto: '🔀 Barajar', clase: 'primario', accion: barajarMesa }, { texto: 'Mejor no' }] }));
  $('#resaltar').checked = guardar.leer('mahjong:resaltar', true);
  $('#resaltar').addEventListener('change', e => { guardar.escribir('mahjong:resaltar', e.target.checked); pintar(); });
  $('#nivel').addEventListener('change', e => { guardarPartida(); nivel = e.target.value; guardar.escribir('mahjong:nivel', nivel); nueva(false); });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { guardarPartida(); modo = b.dataset.modo; nueva(false); }));
  document.addEventListener('visibilitychange', () => { if (!st || st.terminado || !st.empezado) return; if (document.hidden) { crono.parar(); guardarPartida(); } else crono.empezar(); });
  window.addEventListener('beforeunload', () => st && guardarPartida());
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(pintar, 150); });

  // Para comprobar en pruebas que los diseños tienen un número par de fichas
  RC.mahjong = { DISENOS, posiciones, libres, repartir };
  nueva(false);
})();
