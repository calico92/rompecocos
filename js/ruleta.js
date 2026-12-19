/* Rompecocos — Ruleta para sortear: nombres u opciones, giro animado, quitar al ganador */
(function () {
  'use strict';
  const { guardar, modal, compartir } = RC;
  const $ = s => document.querySelector(s);
  const COLORES = ['#c8462b', '#f2b632', '#1f6f6b', '#7a4fa0', '#e07a3f', '#3d8b4f', '#d45c7a', '#3a6ea5', '#a0522d', '#5f7f1f'];
  const PLANTILLAS = {
    friega: { titulo: '¿Quién friega hoy?', opciones: ['Mamá', 'Papá', 'El mayor', 'La pequeña', 'El abuelo', 'El perro (no cuela)'] },
    cena: { titulo: '¿Qué cenamos?', opciones: ['Tortilla', 'Pizza', 'Sobras de ayer', 'Bocadillo', 'Ensalada (ya, ya)', 'Huevos fritos', 'Lo que haya en el congelador'] },
    paga: { titulo: '¿Quién paga los cafés?', opciones: ['Ana', 'Luis', 'Marta', 'Javi', 'Sara'] },
    sino: { titulo: '¿Sí o no?', opciones: ['Sí', 'No', 'Sí', 'No', 'Pregúntale a tu madre', 'Mañana'] },
    plan: { titulo: 'Plan del sábado', opciones: ['Sofá y manta', 'Terraceo', 'Monte', 'Cine', 'Playa o piscina', 'Visitar a la familia'] },
    numero: { titulo: 'Número del 1 al 10', opciones: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] }
  };
  const lienzo = $('#ruleta'), ctx = lienzo.getContext('2d');
  const area = $('#opciones'), titulo = $('#titulo');
  let angulo = 0, girando = false, historial = guardar.leer('ruleta:historial', []);

  function opciones() { return area.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60); }
  function guardarTodo() { guardar.escribir('ruleta:estado', { titulo: titulo.value, opciones: area.value }); }

  function dibujar() {
    const ops = opciones();
    const dpr = window.devicePixelRatio || 1;
    const tam = lienzo.clientWidth;
    lienzo.width = tam * dpr; lienzo.height = tam * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const r = tam / 2, c = r;
    ctx.clearRect(0, 0, tam, tam);
    if (!ops.length) {
      ctx.fillStyle = '#e9dfcf'; ctx.beginPath(); ctx.arc(c, c, r - 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b5a4a'; ctx.font = '600 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Escribe las opciones', c, c);
      return;
    }
    const n = ops.length, paso = Math.PI * 2 / n;
    ops.forEach((o, i) => {
      const a0 = angulo + i * paso;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r - 4, a0, a0 + paso); ctx.closePath();
      ctx.fillStyle = COLORES[(n % COLORES.length === 1 && i === n - 1) ? 2 : i % COLORES.length]; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(c, c); ctx.rotate(a0 + paso / 2);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      const fs = Math.max(10, Math.min(20, Math.floor(r * paso * 0.55), Math.floor(r / 9)));
      ctx.font = '700 ' + fs + 'px system-ui, sans-serif';
      let txt = o; const max = r * 0.72;
      while (ctx.measureText(txt).width > max && txt.length > 2) txt = txt.slice(0, -2) + '…';
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 3;
      ctx.fillText(txt, r - 16, 0); ctx.restore();
    });
    ctx.beginPath(); ctx.arc(c, c, r * 0.12, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#2b2118'; ctx.stroke();
  }

  // El ganador es el sector que queda bajo la flecha (arriba, en -90°)
  function ganadorActual() {
    const ops = opciones(), n = ops.length, paso = Math.PI * 2 / n;
    let a = (-Math.PI / 2 - angulo) % (Math.PI * 2); if (a < 0) a += Math.PI * 2;
    return { i: Math.floor(a / paso) % n, texto: ops[Math.floor(a / paso) % n] };
  }

  function girar() {
    const ops = opciones();
    if (girando) return;
    if (ops.length < 2) return RC.aviso('Pon al menos dos opciones, una por línea.');
    girando = true; $('#girar').disabled = true; $('#flecha').classList.remove('baila');
    const azar = new Uint32Array(1); crypto.getRandomValues(azar);
    const vueltas = 5 + (azar[0] % 3);
    const extra = (azar[0] / 4294967296) * Math.PI * 2;
    const inicio = angulo, total = vueltas * Math.PI * 2 + extra, dur = 4200 + (azar[0] % 1200);
    const t0 = performance.now();
    const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function paso(t) {
      const p = reducir ? 1 : Math.min(1, (t - t0) / dur);
      const suave = 1 - Math.pow(1 - p, 4);
      angulo = inicio + total * suave; dibujar();
      if (p < 1) requestAnimationFrame(paso); else fin();
    }
    requestAnimationFrame(paso);
  }

  function fin() {
    girando = false; $('#girar').disabled = false; $('#flecha').classList.add('baila');
    angulo %= Math.PI * 2;
    const g = ganadorActual();
    historial = [{ t: titulo.value || 'Ruleta', g: g.texto }].concat(historial).slice(0, 10);
    guardar.escribir('ruleta:historial', historial); pintarHistorial();
    const quitar = $('#quitar').checked;
    const texto = (titulo.value ? titulo.value + ' → ' : 'Ha salido: ') + g.texto;
    modal({ titulo: '🎯 ' + g.texto, texto: [titulo.value || 'La ruleta ha hablado.', quitar ? 'Lo quitamos de la ruleta para la siguiente tirada.' : 'Y lo que dice la ruleta, va a misa.'],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir('🎡 ' + texto + '\n(sorteado en la ruleta de Rompecocos)') }, { texto: 'Vale' }] });
    if (quitar) {
      const l = area.value.split('\n'); let hecho = false;
      area.value = l.filter(s => { if (!hecho && s.trim() === g.texto) { hecho = true; return false; } return true; }).join('\n');
      guardarTodo(); dibujar();
    }
  }

  function pintarHistorial() {
    const h = $('#historial'); h.innerHTML = '';
    historial.forEach(x => { const li = document.createElement('li'); li.textContent = x.t + ': ' + x.g; h.appendChild(li); });
    $('#caja-historial').hidden = !historial.length;
  }

  function plantilla(k) {
    const p = PLANTILLAS[k]; titulo.value = p.titulo; area.value = p.opciones.join('\n'); guardarTodo(); dibujar();
  }

  $('#girar').addEventListener('click', girar);
  lienzo.addEventListener('click', girar);
  area.addEventListener('input', () => { guardarTodo(); dibujar(); });
  titulo.addEventListener('input', guardarTodo);
  $('#mezclar').addEventListener('click', () => { area.value = RC.barajar(RC.rng(Date.now() >>> 0), opciones()).join('\n'); guardarTodo(); dibujar(); });
  $('#vaciar').addEventListener('click', () => { area.value = ''; titulo.value = ''; guardarTodo(); dibujar(); area.focus(); });
  $('#borrar-historial').addEventListener('click', () => { historial = []; guardar.escribir('ruleta:historial', []); pintarHistorial(); });
  document.querySelectorAll('[data-plantilla]').forEach(b => b.addEventListener('click', () => plantilla(b.dataset.plantilla)));
  window.addEventListener('resize', dibujar);

  const previo = guardar.leer('ruleta:estado', null);
  if (previo && previo.opciones) { titulo.value = previo.titulo || ''; area.value = previo.opciones; } else plantilla('friega');
  pintarHistorial(); dibujar();
  RC.ruleta = { ganadorActual, opciones };
})();
