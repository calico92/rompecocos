/* Rompecocos — Pilla la Croqueta: test de reflejos. Pulsa con la croqueta, nunca con el pimiento. */
(function () {
  'use strict';
  const { hoy, guardar, modal, compartir } = RC;
  const $ = s => document.querySelector(s);

  const RONDAS = 12;
  const CASTIGO = 1000;        // ms que suma pulsar antes de tiempo, pulsar el pimiento o dejar escapar la croqueta
  const VIDA_CROQUETA = 1500;  // ms que está la croqueta en la mesa
  const VIDA_PIMIENTO = 1100;
  const RANGOS = [
    [230, '🦅 Reflejos de portero de discoteca', 'Pillas la croqueta antes de que nadie diga «¿alguien quiere la última?».'],
    [290, '🐈 Gato de la abuela', 'Rápido, elegante y siempre cerca de la comida.'],
    [350, '🍽️ Camarero de terraza en agosto', 'Buenos reflejos. La bandeja no se te cae.'],
    [450, '🧓 Cuñado en la sobremesa', 'Llegas, pero cuando ya han cogido las mejores.'],
    [Infinity, '🦥 Tortuga con siesta', 'La croqueta se ha enfriado esperándote. Otra vez será.']
  ];

  const zona = $('#zona'), msg = $('#mensaje'), plato = $('#plato');
  let st = null, temporizador = null;

  function rango(media) { return RANGOS.find(r => media < r[0]); }

  function empezar() {
    clearTimeout(temporizador);
    // 9 croquetas y 3 pimientos, en orden aleatorio (nunca empieza con pimiento)
    const orden = Array(RONDAS).fill('c');
    for (let n = 0; n < 3;) { const k = 1 + Math.floor(Math.random() * (RONDAS - 1)); if (orden[k] === 'c') { orden[k] = 'p'; n++; } }
    st = { orden, ronda: 0, tiempos: [], castigos: 0, fase: 'espera', inicio: Date.now(), aparece: 0 };
    $('#empezar').hidden = true;
    siguiente();
  }

  function siguiente() {
    if (st.ronda >= RONDAS) return fin();
    st.fase = 'espera';
    zona.className = 'zona espera';
    plato.innerHTML = '';
    msg.textContent = 'Ronda ' + (st.ronda + 1) + ' de ' + RONDAS + '… espera…';
    temporizador = setTimeout(aparecer, 900 + Math.random() * 2600);
  }

  function aparecer() {
    const tipo = st.orden[st.ronda];
    st.fase = tipo === 'c' ? 'croqueta' : 'pimiento';
    st.aparece = performance.now();
    zona.className = 'zona ' + st.fase;
    plato.innerHTML = tipo === 'c' ? '<span class="croqueta" aria-label="Croqueta"></span>' : '<span class="pimiento" aria-label="Pimiento">🫑</span>';
    msg.textContent = tipo === 'c' ? '¡CROQUETA!' : 'Pimiento de Padrón: ni lo toques';
    temporizador = setTimeout(() => {
      if (tipo === 'c') { st.castigos++; st.tiempos.push(CASTIGO); aviso('Se te ha escapado. La croqueta se la ha llevado tu primo.'); }
      else { aviso('Bien: el pimiento, ni tocarlo. Unos pican y otros no.'); }
      st.ronda++;
    }, tipo === 'c' ? VIDA_CROQUETA : VIDA_PIMIENTO);
  }

  function aviso(texto) {
    st.fase = 'aviso'; plato.innerHTML = ''; zona.className = 'zona aviso'; msg.textContent = texto;
    temporizador = setTimeout(siguiente, 1100);
  }

  function pulsar(e) {
    if (e) e.preventDefault();
    if (!st || st.fase === 'fin' || st.fase === 'aviso') return;
    clearTimeout(temporizador);
    if (st.fase === 'espera') {
      st.castigos++; st.tiempos.push(CASTIGO); st.ronda++;
      return aviso('¡Quieto! Te has adelantado. Eso es de ansioso de boda.');
    }
    if (st.fase === 'pimiento') {
      st.castigos++; st.tiempos.push(CASTIGO); st.ronda++;
      return aviso('🔥 ¡Era un pimiento! Y este picaba.');
    }
    const ms = Math.round(performance.now() - st.aparece);
    st.tiempos.push(ms); st.ronda++;
    aviso('¡Pillada en ' + ms + ' ms! 🤤');
  }

  function fin() {
    st.fase = 'fin';
    zona.className = 'zona espera';
    plato.innerHTML = '';
    const media = Math.round(st.tiempos.reduce((a, b) => a + b, 0) / st.tiempos.length);
    const limpias = st.tiempos.filter(t => t !== CASTIGO);
    const mejor = limpias.length ? Math.min(...limpias) : null;
    const [, titulo, frase] = rango(media);
    const record = guardar.leer('croqueta:record', null);
    if (record === null || media < record) guardar.escribir('croqueta:record', media);
    pintarRecord();
    msg.textContent = 'Media: ' + media + ' ms';
    $('#empezar').hidden = false; $('#empezar').textContent = 'Otra vez';
    const seg = Math.round((Date.now() - st.inicio) / 1000);
    const txt = '🥥 Rompecocos · Pilla la Croqueta\n🍤 Media: ' + media + ' ms' + (st.castigos ? ' (' + st.castigos + ' sustos)' : ' (sin fallos)') + '\n' + titulo;
    modal({
      titulo,
      texto: ['Tiempo medio: ' + media + ' ms' + (mejor ? ' · Mejor: ' + mejor + ' ms' : '') + '.', st.castigos ? 'Fallos: ' + st.castigos + ' (cada uno cuenta como 1 segundo).' : 'Sin un solo fallo.', frase],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otra vez', accion: empezar }]
    });
    // La primera partida de cada día es el reto del día; las demás son libres
    const yaHoy = guardar.leer('croqueta:dia', '') === hoy();
    guardar.escribir('croqueta:dia', hoy());
    if (RC.liga) RC.liga.resultado({ juego: 'croqueta', modo: yaHoy ? 'extra' : 'dia', nivel: 'normal', segundos: seg, datos: { media, fallos: st.castigos } });
  }

  function pintarRecord() {
    const r = guardar.leer('croqueta:record', null);
    $('#record').textContent = r === null ? '—' : r + ' ms';
  }

  zona.addEventListener('pointerdown', pulsar);
  document.addEventListener('keydown', e => { if (e.code === 'Space' && st && st.fase !== 'fin') pulsar(e); });
  $('#empezar').addEventListener('click', e => { e.stopPropagation(); empezar(); });
  $('#empezar').addEventListener('pointerdown', e => e.stopPropagation());
  pintarRecord();
})();
