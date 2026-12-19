/* Rompecocos — Motor de tests: de humor (en el navegador) y de saber / Concursillo (corrige el servidor) */
(function () {
  'use strict';
  const { rng, hash, barajar, hoy, numeroDia, guardar, compartir } = RC;
  const L = RC.liga, esc = L.esc;
  const caja = document.getElementById('test');
  const id = caja.dataset.cuest || new URLSearchParams(location.search).get('t') || '';
  const humor = (window.TESTS_HUMOR || []).find(t => t.id === id);
  const saber = id === 'concursillo'
    ? { id, emoji: '🍺', titulo: 'El Concursillo del Día', intro: '10 preguntas de cultura general, iguales para todo el mundo. Cada acierto, 10 cocos.' }
    : (window.TESTS_SABER || []).find(t => t.id === id);
  const test = humor || saber;
  const $ = s => document.querySelector(s);
  let inicio = 0;

  if (!test) {
    caja.innerHTML = '<p>Ese test no existe (o se lo ha llevado el becario). <a href="tests.html">Ver todos los tests</a>.</p>';
    return;
  }
  if (!caja.dataset.cuest) {
    document.title = test.titulo + (humor ? ' · Test con humor' : ' · Test de saber') + ' | Rompecocos';
    $('#titulo-test').textContent = test.emoji + ' ' + test.titulo;
  }
  $('#intro-test').textContent = test.intro;

  function portada(texto, boton, accion) {
    caja.innerHTML = '<div class="tarjeta test-caja"><p>' + texto + '</p><button class="btn primario" id="empezar">' + boton + '</button></div>';
    $('#empezar').onclick = accion;
  }

  // Pinta una pregunta y llama a alElegir(índice) al pulsar.
  function preguntar(i, total, texto, opciones, alElegir) {
    caja.innerHTML = '<div class="tarjeta test-caja"><div class="suave">Pregunta ' + (i + 1) + ' de ' + total + '</div>' +
      '<div class="progreso"><span style="width:' + Math.round(100 * i / total) + '%"></span></div>' +
      '<div class="pregunta">' + esc(texto) + '</div><div class="opciones">' +
      opciones.map((o, k) => '<button data-k="' + k + '">' + esc(o) + '</button>').join('') + '</div></div>';
    caja.querySelectorAll('[data-k]').forEach(b => b.onclick = () => alElegir(+b.dataset.k));
    window.scrollTo({ top: caja.offsetTop - 80, behavior: 'smooth' });
  }

  // ---------------------------------------------------------------- humor
  function jugarHumor() {
    inicio = Date.now();
    const qs = humor.preguntas.map((q, i) => ({ p: q[0], o: barajar(rng(hash(humor.id + i)), q[1]) }));
    const valores = [];
    const siguiente = i => {
      if (i === qs.length) return finHumor(valores.reduce((a, b) => a + b, 0), qs.length * 3);
      preguntar(i, qs.length, qs[i].p, qs[i].o.map(o => o[0]), k => { valores.push(qs[i].o[k][1]); siguiente(i + 1); });
    };
    siguiente(0);
  }
  function finHumor(suma, max) {
    const pct = Math.round(100 * suma / max);
    const tramo = pct <= 25 ? 0 : pct <= 50 ? 1 : pct <= 75 ? 2 : 3;
    const [titulo, texto] = humor.resultados[tramo];
    guardar.escribir('test:' + humor.id, { pct, fecha: hoy() });
    const url = location.origin + location.pathname + '?t=' + humor.id;
    const compartirTxt = '🥥 Rompecocos · ' + humor.titulo + '\nSoy un ' + pct + ' % ' + humor.medida + ': «' + titulo + '» ' + humor.emoji + '\n¿Y tú? ' + url;
    caja.innerHTML = '<div class="tarjeta test-caja resultado-test"><div class="suave">Eres un</div><div class="grande">' + pct + ' %</div>' +
      '<div class="suave">' + esc(humor.medida) + '</div><h2>' + humor.emoji + ' ' + esc(titulo) + '</h2><p>' + esc(texto) + '</p>' +
      '<div class="barra" style="justify-content:center"><button class="btn primario" id="compartir">Compartir resultado</button><button class="btn" id="repetir">Repetir</button><a class="btn" href="tests.html">Más tests</a></div></div>';
    $('#compartir').onclick = () => compartir(compartirTxt);
    $('#repetir').onclick = jugarHumor;
    L.resultado({ juego: 'humor', modo: 'dia', nivel: humor.id, segundos: Math.round((Date.now() - inicio) / 1000) });
  }

  // ---------------------------------------------------------------- saber y Concursillo
  async function jugarSaber() {
    caja.innerHTML = '<div class="tarjeta test-caja"><p>Preparando las preguntas…</p></div>';
    let datos;
    try { datos = await L.api('/cuestionario/' + saber.id); }
    catch (e) { caja.innerHTML = '<div class="tarjeta test-caja"><p>' + esc(e.message) + '</p></div>'; return; }
    inicio = Date.now();
    const resp = [];
    const siguiente = i => {
      if (i === datos.preguntas.length) return corregir(datos, resp);
      const q = datos.preguntas[i];
      preguntar(i, datos.preguntas.length, q.p, q.o, k => { resp.push(k); siguiente(i + 1); });
    };
    siguiente(0);
  }
  async function corregir(datos, resp) {
    caja.innerHTML = '<div class="tarjeta test-caja"><p>Corrigiendo… (sin chuleta)</p></div>';
    let r;
    try { r = await L.api('/cuestionario/' + saber.id, { metodo: 'POST', datos: { respuestas: resp, segundos: Math.round((Date.now() - inicio) / 1000) } }); }
    catch (e) { caja.innerHTML = '<div class="tarjeta test-caja"><p>' + esc(e.message) + '</p></div>'; return; }
    guardar.escribir('cuest:' + saber.id + ':' + datos.fecha, { aciertos: r.aciertos, preguntas: r.preguntas });
    const n = r.preguntas;
    const frase = r.aciertos === n ? '¡Sabelotodo de barra de bar!' : r.aciertos >= n - 1 ? 'Casi perfecto. Por un pelo.' : r.aciertos >= 7 ? 'Cerebrito del barrio.' : r.aciertos >= 4 ? 'Ni tan mal. Tu abuela te aprobaría.' : 'Hoy no era tu día. Mañana, más.';
    const cuadros = resp.map((k, i) => k === r.correctas[i] ? '🟩' : '🟥').join('');
    const nombre = saber.id === 'concursillo' ? 'Concursillo del Día #' + numeroDia(datos.fecha) : saber.titulo;
    const compartirTxt = '🥥 Rompecocos · ' + nombre + '\n' + cuadros + ' ' + r.aciertos + '/' + n + '\n' + location.origin + location.pathname + location.search;
    let extra = '';
    if (!L.sesion.token) extra = '<p class="suave">Con un nick habrías sumado <b>' + r.aciertos * (saber.id === 'concursillo' ? 10 : 6) + ' 🥥</b>. <a href="perfil.html">Crear mi nick</a></p>';
    else if (r.mensaje) extra = '<p class="suave">' + esc(r.mensaje) + '</p>';
    caja.innerHTML = '<div class="tarjeta test-caja resultado-test"><div class="grande">' + r.aciertos + '/' + n + '</div><p style="font-size:1.4rem">' + cuadros + '</p><h2>' + esc(frase) + '</h2>' + extra +
      '<div class="barra" style="justify-content:center"><button class="btn primario" id="compartir">Compartir</button><a class="btn" href="tests.html">Más tests</a></div></div>' +
      '<div class="tarjeta test-caja" style="margin-top:14px"><h3>Repaso</h3><ol class="repaso">' +
      datos.preguntas.map((q, i) => {
        const bien = resp[i] === r.correctas[i];
        return '<li><b>' + esc(q.p) + '</b><br><span class="' + (bien ? 'bien' : 'mal') + '">' + (bien ? '✔ ' : '✘ ') + esc(q.o[resp[i]]) + '</span>' +
          (bien ? '' : ' · Buena: <b>' + esc(q.o[r.correctas[i]]) + '</b>') + '<small>' + esc(r.explicaciones[i] || '') + '</small></li>';
      }).join('') + '</ol></div>';
    $('#compartir').onclick = () => compartir(compartirTxt);
    if (L.sesion.token && r.total !== undefined) L.mostrarRespuesta(r);
  }

  // ---------------------------------------------------------------- portada
  if (humor) {
    const previo = guardar.leer('test:' + humor.id, null);
    portada(humor.preguntas.length + ' preguntas · 2 minutos · Resultado para compartir' + (previo ? '<br><span class="suave">La última vez te salió un ' + previo.pct + ' %.</span>' : ''), 'Empezar el test', jugarHumor);
  } else if (!L.abierta) {
    caja.innerHTML = '<div class="tarjeta test-caja"><p>Este test necesita la liga, que abre muy pronto. ¡Vuelve en unos días!</p><a class="btn" href="tests.html">Ver los tests de humor</a></div>';
  } else {
    const previo = guardar.leer('cuest:' + saber.id + ':' + hoy(), null);
    portada('10 preguntas · Las respuestas se ven al final' + (previo ? '<br><span class="suave">Hoy ya lo hiciste: ' + previo.aciertos + '/' + previo.preguntas + '. Puedes repetir, pero ya no suma cocos.</span>' : ''), previo ? 'Repetir (sin cocos)' : '¡Empezar!', jugarSaber);
  }
})();
