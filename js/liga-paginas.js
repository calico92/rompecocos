/* Rompecocos — Páginas de la liga: rankings, insignias, Salón de la Fama y perfil */
(function () {
  'use strict';
  const { formatoTiempo, compartir, modal, aviso } = RC;
  const L = RC.liga, esc = L.esc;
  const $ = s => document.querySelector(s);
  const pagina = document.body.dataset.pagina;
  const num = n => Number(n).toLocaleString('es-ES');

  const CATS = {
    coco: ['🥥', 'El Coco de Oro', 'cocos'],
    listo: ['🧠', 'El Cerebrito del Barrio', 'cocos'],
    habil: ['🎯', 'Manos de Cirujano', 'cocos'],
    sherlock: ['🕵️', 'Sherlock de Ultramarinos', 'cocos'],
    constante: ['🔥', 'Más Constante que el Butanero', 'días'],
    sabelotodo: ['🍺', 'Sabelotodo de Barra de Bar', 'aciertos']
  };
  const PER = { semana: 'Esta semana', mes: 'Este mes', historico: 'Histórico' };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const mesBonito = m => { const [y, mm] = m.split('-').map(Number); return MESES[mm - 1] + ' de ' + y; };
  const valorInsignia = (unidad, v) => unidad === 'tiempo' ? formatoTiempo(v) : num(v) + ' ' + unidad;

  function cerrada(el) {
    el.innerHTML = '<div class="tarjeta"><p>🚧 La liga abre muy pronto. Mientras tanto, los juegos y los tests de humor funcionan igual. ¡Ve calentando!</p><a class="btn" href="index.html">Ir a los juegos</a></div>';
  }
  function error(el, e) { el.innerHTML = '<div class="tarjeta"><p>' + esc(e.message) + '</p></div>'; }

  function frasePuesto(p, total) {
    if (p === 1) return '¡Vas el primero! Que no se te suba a la cabeza.';
    if (p <= 3) return 'Estás en el podio. Ya te ven desde el balcón.';
    if (p <= 10) return 'Top 10. El barrio empieza a hablar de ti.';
    if (p <= 50) return 'Estás entre los 50 mejores. Nada mal.';
    if (p > total * 0.8) return 'Vas el ' + num(p) + '. Tranquilo: el que va el último también es alguien.';
    return 'Vas el ' + num(p) + ' de ' + num(total) + '. Hay partido.';
  }

  // ---------------------------------------------------------------- rankings
  async function paginaLiga() {
    const cont = $('#ranking');
    if (!L.abierta) { cerrada(cont); $('#insignias').innerHTML = ''; return; }
    let cat = 'coco', per = 'semana';
    const pestCat = $('#pest-cat'), pestPer = $('#pest-per');
    pestCat.innerHTML = Object.entries(CATS).map(([k, v]) => '<button class="btn" data-cat="' + k + '">' + v[0] + ' ' + v[1] + '</button>').join('');
    pestPer.innerHTML = Object.entries(PER).map(([k, v]) => '<button class="btn" data-per="' + k + '">' + v + '</button>').join('');
    async function cargar() {
      pestCat.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('activo', b.dataset.cat === cat));
      pestPer.querySelectorAll('[data-per]').forEach(b => b.classList.toggle('activo', b.dataset.per === per));
      cont.innerHTML = '<p class="suave">Contando cocos…</p>';
      let r;
      try { r = await L.api('/ranking?cat=' + cat + '&per=' + per); } catch (e) { return error(cont, e); }
      const unidad = CATS[cat][2];
      let html = '<p class="suave">' + CATS[cat][0] + ' <b>' + CATS[cat][1] + '</b> · ' + PER[per] + ' · ' + num(r.total) + ' jugadores</p>';
      if (!r.top.length) html += '<div class="tarjeta"><p>Aquí no hay nadie todavía. ¡El primer puesto está libre, sin colas!</p></div>';
      else {
        html += '<table class="tabla-ranking"><thead><tr><th>#</th><th>Jugador</th><th class="num">' + unidad + '</th></tr></thead><tbody>';
        const medallas = ['🥇', '🥈', '🥉'];
        r.top.forEach(f => {
          const yo = r.yo && r.yo.nick === f.nick;
          html += '<tr' + (yo ? ' class="yo"' : '') + '><td>' + (medallas[f.puesto - 1] ? '<span class="medalla">' + medallas[f.puesto - 1] + '</span>' : f.puesto) + '</td><td><a href="perfil.html?nick=' + encodeURIComponent(f.nick) + '">' + esc(f.nick) + '</a></td><td class="num">' + num(f.valor) + '</td></tr>';
        });
        if (r.yo && r.yo.puesto && r.yo.puesto > 50) html += '<tr><td colspan="3" class="suave">…</td></tr><tr class="yo"><td>' + num(r.yo.puesto) + '</td><td>' + esc(r.yo.nick) + '</td><td class="num">' + num(r.yo.valor) + '</td></tr>';
        html += '</tbody></table>';
      }
      if (r.yo) html += '<p><b>' + (r.yo.puesto ? frasePuesto(r.yo.puesto, r.total) : 'Aún no sales en este ranking. ¡Juega un reto y entras!') + '</b></p>';
      else html += '<p><a class="btn primario" href="perfil.html">Crea tu nick y sal en el ranking</a></p>';
      cont.innerHTML = html;
    }
    pestCat.onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; cargar(); } };
    pestPer.onclick = e => { const b = e.target.closest('[data-per]'); if (b) { per = b.dataset.per; cargar(); } };
    cargar();
    pintarInsignias($('#insignias'));
  }

  // ---------------------------------------------------------------- insignias
  async function pintarInsignias(el, mias) {
    let r;
    try { r = await L.api('/insignias'); } catch (e) { return error(el, e); }
    if (!mias && L.sesion.token) { try { mias = (await L.api('/yo')).insignias; } catch (e) { mias = null; } }
    const tengo = new Set((mias || []).map(i => i.clave));
    el.innerHTML = '<div class="rejilla-insignias">' + r.insignias.map(i => {
      const listo = i.dir === 'menor' ? 'Baja de ' + valorInsignia(i.unidad, i.umbral) : 'Llega a ' + valorInsignia(i.unidad, i.umbral);
      const clase = 'insignia' + (i.legendaria ? ' legendaria' : '') + (mias && !tengo.has(i.clave) ? ' bloqueada' : '');
      return '<div class="' + clase + '"><span class="emoji">' + i.emoji + '</span><b>' + esc(i.nombre) + '</b><small>' + esc(i.desc) + '</small>' +
        '<small>' + (i.clave === 'placa' ? 'Ser top 3 de un ranking al cerrar el mes' : listo) + '</small>' +
        '<small><b>La tiene el ' + i.porcentaje + ' % de los jugadores</b>' + (tengo.has(i.clave) ? ' · ✅ ¡Tuya!' : '') + '</small></div>';
    }).join('') + '</div>';
  }

  // ---------------------------------------------------------------- Salón de la Fama
  async function paginaSalon() {
    const el = $('#salon');
    if (!L.abierta) return cerrada(el);
    let r;
    try { r = await L.api('/salon'); } catch (e) { return error(el, e); }
    let html = '<h2>🏅 Récords absolutos</h2>';
    html += r.records.length ? '<div class="datos-perfil">' + r.records.map(x => '<div class="dato"><small>' + esc(x.nombre) + '</small><b>' + (x.unidad === 'tiempo' ? formatoTiempo(x.valor) : num(x.valor)) + '</b><a href="perfil.html?nick=' + encodeURIComponent(x.nick) + '">' + esc(x.nick) + '</a></div>').join('') + '</div>'
      : '<p class="suave">Todavía no hay récords. El primero que llegue se los queda todos.</p>';
    html += '<h2>🏆 Campeones de cada mes</h2>';
    if (!r.meses.length) html += '<div class="tarjeta"><p>El primer mes aún no ha terminado. Los 3 primeros de cada ranking quedarán aquí grabados para siempre. ¿Serás tú?</p></div>';
    r.meses.forEach(m => {
      html += '<div class="tarjeta" style="margin-bottom:12px"><h3>' + mesBonito(m.mes) + '</h3>' +
        Object.entries(CATS).filter(([k]) => m.categorias[k]).map(([k, v]) => '<p><b>' + v[0] + ' ' + v[1] + ':</b> ' +
          m.categorias[k].map(p => ['🥇', '🥈', '🥉'][p.puesto - 1] + ' <a href="perfil.html?nick=' + encodeURIComponent(p.nick) + '">' + esc(p.nick) + '</a> (' + num(p.valor) + ')').join(' · ') + '</p>').join('') + '</div>';
    });
    el.innerHTML = html;
  }

  // ---------------------------------------------------------------- perfil
  async function paginaPerfil() {
    const el = $('#perfil');
    if (!L.abierta) return cerrada(el);
    const otro = new URLSearchParams(location.search).get('nick');
    if (otro) return verPerfil(el, otro);
    if (L.sesion.token) return verPerfil(el, null);
    formularios(el);
  }

  function formularios(el) {
    el.innerHTML = '<div class="tarjeta"><h2 style="margin-top:0">🥥 Crea tu nick</h2>' +
      '<p>Sin correo ni contraseña. Solo un nick para sumar cocos, salir en los rankings y ganar insignias.</p>' +
      '<form class="formulario" id="f-alta"><input type="text" id="nick" maxlength="16" placeholder="Tu nick (3 a 16 letras o números)" autocomplete="off" required>' +
      '<label class="casilla"><input type="checkbox" id="acepto"> <span>Tengo 14 años o más y acepto la <a href="privacidad.html" target="_blank">política de privacidad</a>.</span></label>' +
      '<p class="suave" style="margin:0">Elige un nick sin tu nombre real ni datos personales. Nada de insultos: se pueden reportar.</p>' +
      '<div class="error-form" id="err-alta"></div><button class="btn primario">Crear mi nick</button></form></div>' +
      '<div class="tarjeta" style="margin-top:14px"><h2 style="margin-top:0">🔑 ¿Ya tenías nick?</h2><p>Escribe tu código de recuperación para seguir jugando en este dispositivo.</p>' +
      '<form class="formulario" id="f-recup"><input type="text" id="codigo" placeholder="COCO-XXXX-XXXX-XXXX" autocomplete="off" required>' +
      '<div class="error-form" id="err-recup"></div><button class="btn">Recuperar mi nick</button></form></div>';
    $('#f-alta').onsubmit = async e => {
      e.preventDefault();
      $('#err-alta').textContent = '';
      try {
        const r = await L.api('/registro', { metodo: 'POST', datos: { nick: $('#nick').value.trim(), acepto: $('#acepto').checked } });
        L.sesion.poner(r.token, r.nick); L.sesion.cocosA(0);
        mostrarCodigo(el, r.codigo, true);
      } catch (err) { $('#err-alta').textContent = err.message; }
    };
    $('#f-recup').onsubmit = async e => {
      e.preventDefault();
      $('#err-recup').textContent = '';
      try {
        const r = await L.api('/recuperar', { metodo: 'POST', datos: { codigo: $('#codigo').value } });
        L.sesion.poner(r.token, r.nick);
        aviso('¡Bienvenido de vuelta, ' + r.nick + '!');
        verPerfil(el, null);
      } catch (err) { $('#err-recup').textContent = err.message; }
    };
  }

  function mostrarCodigo(el, codigo, nuevo) {
    el.innerHTML = '<div class="tarjeta"><h2 style="margin-top:0">' + (nuevo ? '🎉 ¡Ya eres de la liga, ' + esc(L.sesion.nick) + '!' : '🔑 Tu nuevo código') + '</h2>' +
      '<p><b>Guarda este código.</b> Es la única forma de recuperar tu nick si cambias de móvil o se borra el navegador. No lo compartas con nadie.</p>' +
      '<div class="codigo-recup">' + esc(codigo) + '</div>' +
      '<div class="barra" style="margin-top:12px"><button class="btn" id="copiar">Copiar código</button><button class="btn primario" id="seguir">Ya lo he guardado</button></div></div>';
    $('#copiar').onclick = async () => { try { await navigator.clipboard.writeText(codigo); aviso('Código copiado. Guárdalo en un sitio seguro.'); } catch (e) { prompt('Copia tu código:', codigo); } };
    $('#seguir').onclick = () => verPerfil(el, null);
  }

  async function verPerfil(el, nick) {
    el.innerHTML = '<p class="suave">Cargando…</p>';
    let p;
    try { p = nick ? await L.api('/jugador?nick=' + encodeURIComponent(nick)) : await L.api('/yo'); }
    catch (e) { if (!nick && !L.sesion.token) return formularios(el); return error(el, e); }
    const mio = !nick || (L.sesion.nick && L.sesion.nick.toLowerCase() === p.nick.toLowerCase());
    if (!nick) L.sesion.cocosA(p.cocos);
    document.title = p.nick + ' · Liga Rompecocos';
    let html = '<h1>' + esc(p.nick) + '</h1><p class="suave">En la liga desde el ' + RC.fechaBonita(p.creado) + '</p>' +
      '<div class="datos-perfil"><div class="dato"><small>Cocos</small><b>🥥 ' + num(p.cocos) + '</b></div>' +
      '<div class="dato"><small>Racha actual</small><b>🔥 ' + p.racha + '</b></div><div class="dato"><small>Mejor racha</small><b>' + p.racha_max + '</b></div>' +
      '<div class="dato"><small>Días jugados</small><b>' + p.dias + '</b></div><div class="dato"><small>Insignias</small><b>' + p.insignias.length + '</b></div></div>';
    if (p.salon.length) html += '<div class="tarjeta"><b>🏆 En el Salón de la Fama:</b> ' + p.salon.map(s => ['🥇', '🥈', '🥉'][s.puesto - 1] + ' ' + (CATS[s.categoria] ? CATS[s.categoria][1] : s.categoria) + ' (' + mesBonito(s.mes) + ')').join(' · ') + '</div>';
    html += '<h2>Insignias</h2><div id="ins-perfil"><p class="suave">Cargando…</p></div>';
    if (mio) {
      html += '<h2>Tu cuenta</h2><div class="barra"><button class="btn" id="compartir-perfil">Presumir de perfil</button><button class="btn" id="nuevo-codigo">Ver un código de recuperación nuevo</button><button class="btn" id="salir">Salir en este dispositivo</button></div>';
    } else if (L.sesion.token) {
      html += '<p style="margin-top:24px"><button class="btn" id="reportar">🚩 Reportar este nick</button></p>';
    }
    el.innerHTML = html;
    pintarInsignias($('#ins-perfil'), p.insignias);
    if (mio) {
      $('#compartir-perfil').onclick = () => compartir('🥥 Soy ' + p.nick + ' en la Liga Rompecocos: ' + num(p.cocos) + ' cocos y ' + p.insignias.length + ' insignias. ¿Me superas?\n' + location.origin + location.pathname + '?nick=' + encodeURIComponent(p.nick));
      $('#nuevo-codigo').onclick = () => modal({ titulo: '¿Código nuevo?', texto: 'El código anterior dejará de funcionar.', botones: [
        { texto: 'Sí, dame uno nuevo', clase: 'primario', accion: async () => { try { const r = await L.api('/nuevo-codigo', { metodo: 'POST', datos: {} }); mostrarCodigo(el, r.codigo, false); } catch (e) { aviso(e.message); } } },
        { texto: 'Cancelar' }] });
      $('#salir').onclick = () => modal({ titulo: '¿Salir en este dispositivo?', texto: ['Para volver necesitarás tu código de recuperación.', 'Si no lo tienes guardado, perderás tu nick.'], botones: [
        { texto: 'Salir', accion: () => { L.sesion.salir(); formularios(el); } }, { texto: 'Mejor no', clase: 'primario' }] });
    } else if ($('#reportar')) {
      $('#reportar').onclick = () => modal({ titulo: '¿Reportar ' + p.nick + '?', texto: 'Hazlo solo si el nick es ofensivo o tiene datos personales. Si varios jugadores lo reportan, se oculta.', botones: [
        { texto: 'Reportar', clase: 'primario', accion: async () => { try { await L.api('/reportar', { metodo: 'POST', datos: { nick: p.nick } }); aviso('Gracias. Lo revisaremos.'); } catch (e) { aviso(e.message); } } },
        { texto: 'Cancelar' }] });
    }
  }

  if (pagina === 'liga') paginaLiga();
  if (pagina === 'salon') paginaSalon();
  if (pagina === 'perfil') paginaPerfil();
})();
