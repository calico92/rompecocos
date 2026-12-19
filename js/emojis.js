/* Rompecocos — Emojis para copiar: buscador en español, grupos, recientes y frase */
(function () {
  'use strict';
  const { guardar } = RC; const { copiar, normal } = RC.herr;
  const $ = s => document.querySelector(s);
  const TODOS = window.EMOJIS.map(([e, nombre, tags, grupo]) => ({ e, nombre, grupo, busca: normal(nombre + ' ' + tags) }));
  const POR_EMOJI = new Map(TODOS.map(x => [x.e, x]));
  const POPULARES = ['😂', '❤️', '🤣', '👍', '😭', '🙏', '😘', '🥰', '😍', '😊', '🎉', '😁', '💕', '🥺', '😅', '🔥', '☺️', '🤦', '♥️', '🤷', '🙄', '😆', '🤗', '😉', '🎂', '🤔', '👏', '🙂', '😳', '🥳', '😎', '👌', '💜', '😔', '💪', '✨', '💖', '👀', '😋', '😏', '😢', '👉', '💗', '😩', '💯', '🌹', '💞', '🎈', '💙', '😃', '😡', '💐', '😜', '🙈', '🤞', '😄', '🤤', '🙌', '🤪', '❣️', '😀', '💋', '💀', '👇', '💔', '😌', '💓', '🤩', '🙃', '😬', '😱', '😴', '🤭', '😐', '🌞', '😒', '😇', '🌸', '😈', '🎶', '✌️', '🎊', '🥵', '😞', '💚', '☀️', '🖤', '💰', '😚', '👑', '🎁', '💥', '🙋', '☹️', '😑', '🥴', '👈', '💩', '✅'];
  const grupos = window.EMOJI_GRUPOS;
  let recientes = guardar.leer('emojis:recientes', []);
  let grupoActivo = 'populares';
  const rejilla = $('#rejilla'), buscar = $('#buscar'), frase = $('#frase');

  function pestanas() {
    const p = $('#grupos');
    const lista = [['populares', '⭐ Más usados'], ['recientes', '🕘 Recientes']].concat(grupos.map(([n, t]) => [String(n), t.charAt(0).toUpperCase() + t.slice(1)]));
    p.innerHTML = '';
    lista.forEach(([k, t]) => {
      const b = document.createElement('button');
      b.className = 'btn' + (k === grupoActivo && !buscar.value.trim() ? ' activo' : '');
      b.textContent = t; b.type = 'button';
      b.addEventListener('click', () => { grupoActivo = k; buscar.value = ''; pintar(); });
      p.appendChild(b);
    });
  }

  function lista() {
    const q = normal(buscar.value.trim());
    if (q) {
      const palabras = q.split(/\s+/);
      return TODOS.filter(x => palabras.every(w => x.busca.includes(w)))
        .sort((a, b) => (normal(b.nombre).startsWith(q) ? 1 : 0) - (normal(a.nombre).startsWith(q) ? 1 : 0)).slice(0, 300);
    }
    if (grupoActivo === 'populares') return POPULARES.map(e => POR_EMOJI.get(e) || { e, nombre: '' });
    if (grupoActivo === 'recientes') return recientes.map(e => POR_EMOJI.get(e) || { e, nombre: '' });
    return TODOS.filter(x => String(x.grupo) === grupoActivo);
  }

  function pintar() {
    pestanas();
    const l = lista();
    rejilla.innerHTML = '';
    const frag = document.createDocumentFragment();
    l.forEach(x => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'emoji'; b.textContent = x.e;
      b.title = x.nombre; b.setAttribute('aria-label', 'Copiar ' + (x.nombre || x.e));
      frag.appendChild(b);
    });
    rejilla.appendChild(frag);
    const q = buscar.value.trim();
    $('#resultado').textContent = q ? (l.length ? l.length + (l.length === 1 ? ' emoji' : ' emojis') + ' para «' + q + '»' : 'Nada para «' + q + '». Prueba con otra palabra: «risa», «comida», «fiesta»…')
      : grupoActivo === 'recientes' && !l.length ? 'Aún no has copiado ninguno. Los que copies aparecerán aquí.' : '';
  }

  rejilla.addEventListener('click', e => {
    const b = e.target.closest('.emoji'); if (!b) return;
    const em = b.textContent;
    copiar(em, em + ' copiado' + (b.title ? ' · ' + b.title : ''));
    recientes = [em].concat(recientes.filter(x => x !== em)).slice(0, 48);
    guardar.escribir('emojis:recientes', recientes);
    if ($('#anadir').checked) { frase.value += em; guardar.escribir('emojis:frase', frase.value); }
  });
  let t; buscar.addEventListener('input', () => { clearTimeout(t); t = setTimeout(pintar, 120); });
  frase.value = guardar.leer('emojis:frase', '');
  frase.addEventListener('input', () => guardar.escribir('emojis:frase', frase.value));
  $('#copiar-frase').addEventListener('click', () => frase.value ? copiar(frase.value, 'Frase copiada') : RC.aviso('La frase está vacía'));
  $('#borrar-frase').addEventListener('click', () => { frase.value = ''; guardar.escribir('emojis:frase', ''); });
  $('#anadir').checked = guardar.leer('emojis:anadir', false);
  $('#anadir').addEventListener('change', e => guardar.escribir('emojis:anadir', e.target.checked));
  const q = new URLSearchParams(location.search).get('q');
  if (q) buscar.value = q.slice(0, 40);
  pintar();
})();
