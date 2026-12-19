/* Rompecocos — Liga: nick, cocos, rankings e insignias (habla con el servidor de la liga) */
(function (g) {
  'use strict';
  const { guardar, aviso } = g.RC;

  // Dirección del servidor. En tu ordenador usa el de pruebas; en internet, el publicado.
  // Cuando publiques el servidor en Cloudflare, pega aquí su dirección (termina en /api).
  const URL_PUBLICADA = 'https://rompecocos-liga.rompecocos.workers.dev/api';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const API = local ? 'http://127.0.0.1:8787/api' : URL_PUBLICADA;

  const sesion = {
    get token() { return guardar.leer('liga:token', null); },
    get nick() { return guardar.leer('liga:nick', null); },
    get cocos() { return guardar.leer('liga:cocos', 0); },
    poner(token, nick) { guardar.escribir('liga:token', token); guardar.escribir('liga:nick', nick); },
    cocosA(n) { guardar.escribir('liga:cocos', n); pintarChip(); },
    salir() { guardar.borrar('liga:token'); guardar.borrar('liga:nick'); guardar.borrar('liga:cocos'); pintarChip(); }
  };

  async function api(ruta, { metodo = 'GET', datos } = {}) {
    if (!API) throw new Error('La liga todavía no está abierta. ¡Muy pronto!');
    const h = {};
    if (datos) h['Content-Type'] = 'application/json';
    if (sesion.token) h.Authorization = 'Bearer ' + sesion.token;
    let r;
    try { r = await fetch(API + ruta, { method: metodo, headers: h, body: datos ? JSON.stringify(datos) : undefined }); }
    catch (e) { throw new Error('No hay conexión con la liga. Revisa tu internet.'); }
    let j = {};
    try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
    if (r.status === 401 && sesion.token) { sesion.salir(); }
    if (!r.ok) throw new Error(j.error || 'Algo ha fallado. Inténtalo en un rato.');
    return j;
  }

  // ---- Chip de la cabecera: «🥥 250 · Nick» o «Crea tu nick»
  function pintarChip() {
    const dentro = document.querySelector('.cabecera .dentro');
    if (!dentro) return;
    let chip = dentro.querySelector('.chip-liga');
    if (!chip) { chip = document.createElement('a'); chip.className = 'chip-liga'; chip.href = 'perfil.html'; dentro.appendChild(chip); }
    if (sesion.nick) {
      chip.textContent = '🥥 ' + Number(sesion.cocos).toLocaleString('es-ES') + ' · ' + sesion.nick;
      chip.title = 'Tu perfil en la liga';
    } else {
      chip.textContent = '🥥 Crea tu nick';
      chip.title = 'Suma cocos y sal en los rankings';
    }
  }

  // ---- Tarjeta flotante de premio (no tapa las ventanas de los juegos)
  function premio(html, ms) {
    let c = document.querySelector('.liga-premio');
    if (!c) {
      c = document.createElement('div'); c.className = 'liga-premio'; c.setAttribute('role', 'status');
      document.body.appendChild(c);
    }
    c.innerHTML = '<button class="cerrar" aria-label="Cerrar">×</button>' + html;
    c.querySelector('.cerrar').onclick = () => c.classList.remove('visible');
    requestAnimationFrame(() => c.classList.add('visible'));
    clearTimeout(c._t);
    c._t = setTimeout(() => c.classList.remove('visible'), ms || 9000);
  }
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function mostrarRespuesta(r) {
    if (r.total !== undefined) sesion.cocosA(r.total);
    let html = '';
    if (r.cocos > 0) html += '<div class="premio-cocos">+' + r.cocos + ' 🥥</div><div>Llevas ' + Number(r.total).toLocaleString('es-ES') + ' cocos' + (r.racha > 1 ? ' · 🔥 racha de ' + r.racha + ' días' : '') + '</div>';
    else if (r.mensaje) html += '<div>' + esc(r.mensaje) + '</div>';
    (r.nuevas || []).forEach(n => {
      html += '<div class="premio-insignia"><span class="emoji">' + n.emoji + '</span><div><b>¡Insignia nueva!</b><br>' + esc(n.nombre) + '<br><small>' + esc(n.desc) + '</small></div></div>';
    });
    if (r.mensaje && r.cocos > 0) html += '<small>' + esc(r.mensaje) + '</small>';
    if (html) premio(html, (r.nuevas && r.nuevas.length) ? 14000 : 7000);
  }

  // Los juegos llaman a esto al terminar una partida.
  async function resultado(partida) {
    if (!API) return null;
    if (!sesion.token) {
      const hoy = g.RC.hoy();
      if (guardar.leer('liga:invitado', '') !== hoy) {
        guardar.escribir('liga:invitado', hoy);
        premio('<div><b>¿Quieres que esto cuente?</b></div><div>Con un nick sumas cocos 🥥, sales en los rankings y ganas insignias.</div><a class="btn primario" href="perfil.html">Crear mi nick</a>', 12000);
      }
      return null;
    }
    try { const r = await api('/partida', { metodo: 'POST', datos: partida }); mostrarRespuesta(r); return r; }
    catch (e) { aviso(e.message); return null; }
  }

  // Refresca los cocos del chip una vez por visita.
  async function refrescar() {
    if (!API || !sesion.token) return;
    try { const yo = await api('/yo'); sesion.poner(sesion.token, yo.nick); sesion.cocosA(yo.cocos); } catch (e) { /* sin conexión: se queda lo guardado */ }
  }

  g.RC.liga = { api, base: API, sesion, resultado, mostrarRespuesta, premio, esc, abierta: !!API, refrescar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { pintarChip(); refrescar(); });
  else { pintarChip(); refrescar(); }
})(window);
