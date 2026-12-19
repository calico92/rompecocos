/* Rompecocos — Lío en la Comunidad: juego de misterio online con salas, amigos y bots */
(function () {
  'use strict';
  const { guardar, aviso, modal, compartir } = RC;
  const L = RC.liga;
  const $ = s => document.querySelector(s);
  const esc = L.esc;

  const CARTAS = {
    v0: ['vecino', 'Doña Encarna del 2ºA', '👵'], v1: ['vecino', 'El Presidente Vitalicio', '👔'], v2: ['vecino', 'El Opositor Eterno', '📚'],
    v3: ['vecino', 'La Influencer del 4º', '🤳'], v4: ['vecino', 'El Portero Jubilado', '🧹'], v5: ['vecino', 'El Del Bar', '🍺'],
    f0: ['fechoria', 'Robar el wifi', '📶'], f1: ['fechoria', 'Dejar la basura en el rellano', '🗑️'], f2: ['fechoria', 'Romper la maceta de la presidenta', '🪴'],
    f3: ['fechoria', 'Poner reguetón a las 3:00', '🔊'], f4: ['fechoria', 'Quitar el sitio del garaje', '🚗'], f5: ['fechoria', 'Llevarse la fiambrera del tendedero', '🍱'],
    l0: ['lugar', 'El portal', '🚪'], l1: ['lugar', 'El ascensor', '🛗'], l2: ['lugar', 'La azotea', '🌇'],
    l3: ['lugar', 'El trastero', '📦'], l4: ['lugar', 'El garaje', '🅿️'], l5: ['lugar', 'La piscina comunitaria', '🏊']
  };
  const TIPOS = [['vecino', '¿Quién?'], ['fechoria', '¿Qué hizo?'], ['lugar', '¿Dónde?']];
  const CHISMES = {
    mirar: ['👁️ Mirar por la mirilla', 'Ves una carta al azar de otro jugador.', 'jugador'],
    saltar: ['🗣️ Entretener en el rellano', 'Un jugador pierde su próximo turno.', 'jugador'],
    portero: ['🧹 El portero lo vio todo', 'Te chiva una carta inocente del tipo que elijas.', 'tipo']
  };
  const carta = c => CARTAS[c][2] + ' ' + CARTAS[c][1];

  // Identificador de esta persona en las salas (para volver si se corta la conexión)
  let miId = guardar.leer('lio:id', null);
  if (!miId) { miId = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''); guardar.escribir('lio:id', miId); }

  let ws = null, v = null, frases = [], sala = null, reintentos = 0, cerradoAPosta = false, seleccion = {}, plan = null, reloj = null;

  // ---------------------------------------------------------------- pantallas
  function pantalla(nombre) { document.querySelectorAll('[data-pantalla]').forEach(p => { p.hidden = p.dataset.pantalla !== nombre; }); }

  function nombreParaJugar() {
    if (L.sesion.token) return L.sesion.nick;
    const n = $('#mi-nombre').value.trim();
    if (n.length < 3) { aviso('Escribe un nombre para jugar (3 letras o más).'); $('#mi-nombre').focus(); return null; }
    guardar.escribir('lio:nombre', n);
    return n;
  }

  async function crear(modo) {
    if (!L.abierta) return aviso('Las salas todavía no están abiertas.');
    if (!nombreParaJugar()) return;
    try {
      const r = await L.api(modo === 'publica' ? '/lio/publica' : '/lio/crear', { metodo: 'POST' });
      plan = modo === 'bots' ? 'bots' : null;
      entrar(r.codigo);
    } catch (e) { aviso(e.message); }
  }

  function entrar(codigo) {
    codigo = String(codigo || '').replace(/\D/g, '');
    if (codigo.length !== 5) return aviso('El código de sala tiene 5 números.');
    if (!nombreParaJugar()) return;
    sala = codigo; guardar.escribir('lio:sala', { codigo, hasta: Date.now() + 3 * 3600e3 });
    history.replaceState(null, '', '?sala=' + codigo);
    conectar();
  }

  function conectar() {
    cerradoAPosta = false;
    if (ws) { try { ws.close(); } catch (e) {} }
    $('#estado-conexion').textContent = 'Conectando…';
    ws = new WebSocket(L.base.replace(/^http/, 'ws') + '/lio/sala/' + sala);
    ws.onopen = () => { reintentos = 0; $('#estado-conexion').textContent = ''; ws.send(JSON.stringify({ t: 'hola', id: miId, nombre: L.sesion.nick || guardar.leer('lio:nombre', ''), token: L.sesion.token || undefined })); };
    ws.onmessage = e => recibir(JSON.parse(e.data));
    ws.onclose = e => {
      if (cerradoAPosta) return;
      if (e.code === 4000) { $('#estado-conexion').textContent = 'Esta sala está abierta en otra pestaña.'; return; }
      if (v && v.fase === 'fin') return;
      if (reintentos++ < 8) { $('#estado-conexion').textContent = 'Se ha cortado la conexión. Reconectando…'; setTimeout(conectar, Math.min(8000, 800 * reintentos)); }
      else { $('#estado-conexion').textContent = 'No hay conexión con la sala.'; if (!v) salirASalon('No existe esa sala o ya ha terminado.'); }
    };
  }

  function enviar(m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); else aviso('Sin conexión. Reintentando…'); }
  function accion(a) { enviar({ t: 'accion', a }); }

  function salirASalon(mensaje) {
    cerradoAPosta = true; if (ws) try { ws.close(); } catch (e) {}
    ws = null; v = null; sala = null; plan = null; guardar.borrar('lio:sala');
    history.replaceState(null, '', location.pathname);
    pantalla('entrada');
    if (mensaje) aviso(mensaje);
  }

  function recibir(m) {
    if (m.t === 'error') {
      aviso(m.texto);
      if (!v && /ya ha empezado|llena/.test(m.texto)) salirASalon();
      return;
    }
    if (m.t === 'frase') return bocadillo(m.de, m.texto);
    if (m.t === 'premio') return m.r && L.mostrarRespuesta(m.r);
    if (m.t !== 'estado') return;
    const antes = v;
    v = m.v; frases = m.frases || frases;
    if (plan === 'bots' && v.fase === 'espera' && v.anfitrion === miId) {
      plan = null;
      for (let k = 0; k < 3; k++) enviar({ t: 'bot' });
      setTimeout(() => enviar({ t: 'empezar' }), 400);
    }
    if (v.fase === 'espera') pintarEspera(); else pintarPartida(antes);
  }

  // ---------------------------------------------------------------- sala de espera
  function enlace() { return location.origin + location.pathname + '?sala=' + sala; }
  function pintarEspera() {
    pantalla('espera');
    const soy = v.anfitrion === miId;
    $('#codigo-sala').textContent = v.codigo;
    $('#tipo-sala').textContent = v.publica ? 'Sala pública: empieza sola en unos segundos, con bots si falta gente.' : 'Sala privada: pásale el código o el enlace a tus amigos.';
    $('#copiar-enlace').hidden = v.publica;
    $('#lista-espera').innerHTML = v.jugadores.map(j => '<li>' + (j.bot ? '🤖 ' : '🙂 ') + esc(j.nombre) + (j.id === v.anfitrion ? ' <small>(anfitrión)</small>' : '') +
      (j.bot && soy ? ' <button class="btn mini" data-quitar="' + esc(j.id) + '">Quitar</button>' : '') + '</li>').join('');
    $('#contador-espera').textContent = v.jugadores.length + ' de 6 jugadores (mínimo 3: si falta gente, entran bots)';
    $('#controles-anfitrion').hidden = !soy || v.publica;
    $('#espera-invitado').hidden = soy || v.publica;
    $('#anadir-bot').disabled = v.jugadores.length >= 6;
  }

  // ---------------------------------------------------------------- partida
  const yo = () => v.jugadores[v.yo];
  const miTurno = () => v.fase === 'juego' && v.turno === v.yo && !v.pendiente;

  function pintarPartida(antes) {
    pantalla('partida');
    // Jugadores
    $('#jugadores').innerHTML = v.jugadores.map((j, i) => '<div class="lio-jugador' + (v.fase === 'juego' && v.turno === i ? ' turno' : '') + (j.sospecha ? ' sospecha' : '') + (i === v.yo ? ' soy' : '') + '">' +
      '<b>' + (j.bot ? '🤖 ' : (j.ausente ? '💤 ' : '🙂 ')) + esc(j.nombre) + (i === v.yo ? ' (tú)' : '') + '</b>' +
      '<small>🃏 ' + j.cartas + (j.chisme ? ' · 💬 chisme' : '') + (j.saltar ? ' · 🗣️ pierde turno' : '') + (j.sospecha ? ' · 😬 bajo sospecha' : '') + (v.ganador === i ? ' · 🏆' : '') + '</small></div>').join('');
    // Mis cartas
    $('#mis-cartas').innerHTML = (v.mano || []).map(c => '<span class="lio-carta ' + CARTAS[c][0] + '">' + carta(c) + '</span>').join('') || '<small class="suave">Miras la partida como público.</small>';
    pintarTurno();
    pintarLibreta();
    // Registro
    const log = $('#registro');
    const abajo = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
    log.innerHTML = v.log.map(l => '<li' + (l.para !== null ? ' class="privado"' : '') + '>' + esc(l.texto) + '</li>').join('');
    if (abajo || !antes) log.scrollTop = log.scrollHeight;
    // Enseñar carta
    if (v.pendiente && v.pendiente.opciones) pedirEnsenar();
    // Fin
    if (v.fase === 'fin' && (!antes || antes.fase !== 'fin')) finPartida();
    if (antes && antes.fase === 'juego' && v.fase === 'juego' && antes.turno !== v.turno && miTurno()) { aviso('¡Te toca!'); if (navigator.vibrate) navigator.vibrate(120); }
  }

  function pintarTurno() {
    const t = $('#turno');
    clearInterval(reloj);
    if (v.fase === 'fin') { t.innerHTML = v.ganador === null ? '🤷 Nadie lo ha resuelto.' : '🏆 Gana ' + esc(v.jugadores[v.ganador].nombre); $('#acciones').hidden = true; return; }
    const limite = v.pendiente ? v.pendiente.limite : v.limite;
    const quien = v.pendiente ? v.jugadores[v.pendiente.de].nombre + ' está eligiendo qué carta enseñar' : (miTurno() ? '<b>¡Te toca!</b>' : 'Turno de ' + esc(v.jugadores[v.turno].nombre));
    const pinta = () => { const s = Math.max(0, Math.round((limite - Date.now()) / 1000)); t.innerHTML = quien + ' · ⏱️ ' + s + ' s · Ronda ' + v.ronda; };
    pinta(); reloj = setInterval(pinta, 1000);
    $('#acciones').hidden = !miTurno();
    if (!miTurno()) return;
    $('#btn-registrar').disabled = !(yo().registros > 0);
    $('#btn-registrar').textContent = '🔦 Registrar el edificio' + (yo().registros > 0 ? ' (1 vez)' : ' (gastado)');
    const ch = v.chisme && !v.chismeUsado ? CHISMES[v.chisme] : null;
    $('#btn-chisme').hidden = !ch;
    if (ch) $('#btn-chisme').textContent = ch[0];
    pintarSelectores();
  }

  function pintarSelectores() {
    $('#selectores').innerHTML = TIPOS.map(([t, titulo]) => '<div class="lio-grupo"><small>' + titulo + '</small><div class="lio-opciones">' +
      Object.keys(CARTAS).filter(c => CARTAS[c][0] === t).map(c => {
        const marca = v.libreta[c];
        const pista = marca === v.yo ? ' (tuya)' : (marca === 'sobre' ? ' ⭐' : (marca !== null && marca !== undefined ? ' ✖' : ''));
        return '<button class="lio-op' + (seleccion[t] === c ? ' elegida' : '') + (marca !== null && marca !== 'sobre' ? ' descartada' : '') + '" data-elegir="' + c + '">' + CARTAS[c][2] + ' ' + CARTAS[c][1] + pista + '</button>';
      }).join('') + '</div></div>').join('');
    const listo = TIPOS.every(([t]) => seleccion[t]);
    $('#btn-cotillear').disabled = !listo; $('#btn-acusar').disabled = !listo;
  }

  // Libreta: lo que el juego sabe por ti, más tus marcas a mano
  function marcas() { return guardar.leer('lio:marcas:' + v.codigo, {}); }
  function pintarLibreta() {
    if (!v.libreta) { $('#libreta').innerHTML = ''; return; }
    const mm = marcas();
    $('#libreta').innerHTML = TIPOS.map(([t, titulo]) => '<div class="lio-col"><h4>' + titulo + '</h4>' + Object.keys(CARTAS).filter(c => CARTAS[c][0] === t).map(c => {
      const s = v.libreta[c];
      let estado, clase;
      if (s === v.yo) { estado = 'Tuya'; clase = 'fuera'; }
      else if (s === 'sobre') { estado = '⭐ ¡Es esta!'; clase = 'sobre'; }
      else if (s !== null && s !== undefined) { estado = 'La tiene ' + esc(v.jugadores[s].nombre); clase = 'fuera'; }
      else { estado = { '?': '❓ Sospecho', 'x': '✖ Descartada a mano' }[mm[c]] || 'Sin saber'; clase = mm[c] === 'x' ? 'fuera mano' : (mm[c] === '?' ? 'duda' : ''); }
      return '<button class="lio-nota ' + clase + '" data-nota="' + c + '"' + (s !== null && s !== undefined ? ' disabled' : '') + '><span>' + carta(c) + '</span><small>' + estado + '</small></button>';
    }).join('') + '</div>').join('');
  }

  function pedirEnsenar() {
    const p = v.pendiente;
    modal({ titulo: '🤫 Enseña una carta a ' + v.jugadores[p.a].nombre, texto: 'Tienes alguna de las cartas por las que ha preguntado. Solo la verá esa persona.',
      botones: p.opciones.map(c => ({ texto: carta(c), clase: 'primario', accion: () => accion({ tipo: 'ensenar', carta: c }) })) });
  }

  function usarChisme() {
    const ch = CHISMES[v.chisme];
    if (ch[2] === 'tipo') return modal({ titulo: ch[0], texto: ch[1] + ' ¿De qué quieres que te hable el portero?', botones: TIPOS.map(([t, titulo]) => ({ texto: titulo, accion: () => accion({ tipo: 'chisme', objetivo: t }) })).concat([{ texto: 'Cancelar' }]) });
    const otros = v.jugadores.filter((j, i) => i !== v.yo && (v.chisme === 'saltar' ? !j.sospecha : j.cartas > 0));
    modal({ titulo: ch[0], texto: ch[1] + ' ¿A quién?', botones: otros.map(j => ({ texto: j.nombre, accion: () => accion({ tipo: 'chisme', objetivo: j.id }) })).concat([{ texto: 'Cancelar' }]) });
  }

  function finPartida() {
    const gano = v.ganador === v.yo;
    const sol = v.sobre ? TIPOS.map(([t]) => carta(v.sobre[t])).join(' · ') : '';
    const titulo = gano ? '🏆 ¡Lo has resuelto!' : (v.ganador === null ? '🤷 Nadie lo ha resuelto' : '🕵️ ' + v.jugadores[v.ganador].nombre + ' lo ha resuelto');
    const txt = '🥥 Rompecocos · Lío en la Comunidad\n' + (gano ? '🏆 He resuelto el lío de mi comunidad: ' : '🕵️ El culpable era: ') + sol + '\n¿Juegas conmigo?';
    setTimeout(() => modal({ titulo, texto: ['La solución: ' + sol + '.', L.sesion.token ? (gano ? 'Ganar da 50 cocos 🥥.' : 'Jugar da 10 cocos 🥥.') : 'Con un nick de la liga, esta partida te habría dado cocos.'],
      botones: [{ texto: 'Compartir', clase: 'primario', accion: () => compartir(txt) }, { texto: 'Otra partida', accion: () => salirASalon() }] }), 600);
  }

  function bocadillo(de, texto) {
    const b = document.createElement('div');
    b.className = 'lio-bocadillo'; b.textContent = de + ': ' + texto;
    $('#bocadillos').appendChild(b);
    setTimeout(() => b.remove(), 4000);
  }

  // ---------------------------------------------------------------- eventos
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-elegir],[data-nota],[data-quitar],[data-frase]');
    if (!el) return;
    if (el.dataset.elegir) { const c = el.dataset.elegir; seleccion[CARTAS[c][0]] = c; pintarSelectores(); }
    if (el.dataset.nota) { const mm = marcas(); const c = el.dataset.nota; mm[c] = { undefined: '?', '?': 'x', x: undefined }[mm[c]]; guardar.escribir('lio:marcas:' + v.codigo, mm); pintarLibreta(); }
    if (el.dataset.quitar) enviar({ t: 'quitarBot', id: el.dataset.quitar });
    if (el.dataset.frase !== undefined) enviar({ t: 'frase', k: Number(el.dataset.frase) });
  });
  $('#btn-bots').onclick = () => crear('bots');
  $('#btn-amigos').onclick = () => crear('amigos');
  $('#btn-publica').onclick = () => crear('publica');
  $('#form-codigo').onsubmit = e => { e.preventDefault(); plan = null; entrar($('#codigo').value); };
  $('#anadir-bot').onclick = () => enviar({ t: 'bot' });
  $('#empezar').onclick = () => enviar({ t: 'empezar' });
  $('#salir-espera').onclick = () => salirASalon();
  $('#copiar-enlace').onclick = () => compartir('🏢 ¡Vente a jugar a Lío en la Comunidad conmigo! Sala ' + sala + ': ' + enlace());
  $('#btn-cotillear').onclick = () => { accion({ tipo: 'cotillear', vecino: seleccion.vecino, fechoria: seleccion.fechoria, lugar: seleccion.lugar }); };
  $('#btn-acusar').onclick = () => modal({ titulo: '☝️ ¿Seguro que acusas?', texto: ['Acusas a ' + carta(seleccion.vecino) + ', ' + carta(seleccion.fechoria) + ', en ' + carta(seleccion.lugar) + '.', 'Si fallas, quedas «bajo sospecha» y ya no puedes ganar.'],
    botones: [{ texto: '¡Acuso!', clase: 'primario', accion: () => accion({ tipo: 'acusar', vecino: seleccion.vecino, fechoria: seleccion.fechoria, lugar: seleccion.lugar }) }, { texto: 'Mejor no' }] });
  $('#btn-registrar').onclick = () => accion({ tipo: 'registrar' });
  $('#btn-chisme').onclick = usarChisme;
  $('#abandonar').onclick = () => modal({ titulo: '¿Te vas de la partida?', texto: 'Un bot jugará en tu lugar. Puedes volver con el mismo código mientras dure.', botones: [{ texto: 'Irme', clase: 'primario', accion: () => salirASalon() }, { texto: 'Me quedo' }] });

  // ---------------------------------------------------------------- arranque
  $('#frases').innerHTML = ['¡Yo no fui!', 'Esto huele a chamusquina…', '¡Te pillé!', 'Qué casualidad…', 'Me voy a por pipas 🍿', '😂', '🤔', '👀', '¡Bien jugado!']
    .map((f, i) => '<button class="btn mini" data-frase="' + i + '">' + esc(f) + '</button>').join('');
  if (L.sesion.token) { $('#nombre-libre').hidden = true; $('#nombre-liga').innerHTML = 'Juegas como <b>' + esc(L.sesion.nick) + '</b>: ganar da 50 cocos 🥥 y jugar, 10.'; }
  else { $('#mi-nombre').value = guardar.leer('lio:nombre', ''); }
  if (!L.abierta) { $('#cerrado').hidden = false; }
  const pedida = new URLSearchParams(location.search).get('sala');
  const anterior = guardar.leer('lio:sala', null);
  pantalla('entrada');
  if (pedida && (L.sesion.token || guardar.leer('lio:nombre', ''))) entrar(pedida);
  else if (pedida) { $('#codigo').value = pedida; $('#mi-nombre').focus(); aviso('Escribe tu nombre y pulsa «Entrar» para unirte a la sala ' + pedida + '.'); }
  else if (anterior && anterior.hasta > Date.now()) { $('#volver').hidden = false; $('#volver-codigo').textContent = anterior.codigo; $('#volver').onclick = () => entrar(anterior.codigo); }
})();
