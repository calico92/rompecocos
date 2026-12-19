/* Rompecocos — Letras bonitas: convierte el texto a estilos Unicode para copiar y pegar */
(function () {
  'use strict';
  const { guardar } = RC; const { copiar } = RC.herr;
  const $ = s => document.querySelector(s);
  const cp = n => String.fromCodePoint(n);

  // Alfabetos matemáticos de Unicode: [mayúsculas, minúsculas, dígitos, excepciones]
  function alfabeto(may, min, dig, exc) {
    return ch => {
      if (exc && exc[ch]) return exc[ch];
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90 && may) return cp(may + c - 65);
      if (c >= 97 && c <= 122 && min) return cp(min + c - 97);
      if (c >= 48 && c <= 57 && dig) return cp(dig + c - 48);
      return null;
    };
  }
  function mapa(de, a) { const A = [...a]; const m = {}; [...de].forEach((c, i) => { m[c] = A[i]; }); return ch => m[ch] || null; }

  const ABC = 'abcdefghijklmnopqrstuvwxyz';
  const ESTILOS = [
    { n: 'Negrita', f: alfabeto(0x1D400, 0x1D41A, 0x1D7CE) },
    { n: 'Cursiva', f: alfabeto(0x1D434, 0x1D44E, 0, { h: 'ℎ' }) },
    { n: 'Negrita cursiva', f: alfabeto(0x1D468, 0x1D482, 0x1D7CE) },
    { n: 'Caligrafía', f: alfabeto(0x1D4D0, 0x1D4EA, 0x1D7CE) },
    { n: 'Caligrafía fina', f: alfabeto(0x1D49C, 0x1D4B6, 0, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }) },
    { n: 'Gótica', f: alfabeto(0x1D56C, 0x1D586, 0x1D7CE) },
    { n: 'Gótica fina', f: alfabeto(0x1D504, 0x1D51E, 0, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }) },
    { n: 'Doble trazo', f: alfabeto(0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }) },
    { n: 'Sin serifa negrita', f: alfabeto(0x1D5D4, 0x1D5EE, 0x1D7EC) },
    { n: 'Sin serifa cursiva', f: alfabeto(0x1D608, 0x1D622, 0x1D7E2) },
    { n: 'Sin serifa negrita cursiva', f: alfabeto(0x1D63C, 0x1D656, 0x1D7EC) },
    { n: 'Máquina de escribir', f: alfabeto(0x1D670, 0x1D68A, 0x1D7F6) },
    { n: 'Burbujas', f: alfabeto(0x24B6, 0x24D0, 0, { 0: '⓪', 1: '①', 2: '②', 3: '③', 4: '④', 5: '⑤', 6: '⑥', 7: '⑦', 8: '⑧', 9: '⑨' }) },
    { n: 'Burbujas negras', mayus: true, f: alfabeto(0x1F150, 0, 0, { 0: '⓿', 1: '❶', 2: '❷', 3: '❸', 4: '❹', 5: '❺', 6: '❻', 7: '❼', 8: '❽', 9: '❾' }) },
    { n: 'Cuadrados', mayus: true, f: alfabeto(0x1F130, 0, 0) },
    { n: 'Cuadrados negros', mayus: true, f: alfabeto(0x1F170, 0, 0) },
    { n: 'Ancho completo', f: alfabeto(0xFF21, 0xFF41, 0xFF10, { ' ': '\u3000', '!': '！', '?': '？' }) },
    { n: 'Versalitas', minus: true, f: mapa(ABC, 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ') },
    { n: 'Pequeñito', minus: true, f: mapa(ABC + '0123456789', 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹') },
    { n: 'Boca abajo', alreves: true, f: mapa(ABC + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ.,!?¡¿\'"()[]{}<>&_', 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁HIſꓘ⅂WNOԀꝹꓤSꓕՈɅMX⅄Z˙\'¡¿!?,„)(][}{><⅋‾') },
    { n: 'Tachado', comb: '\u0336' },
    { n: 'Subrayado', comb: '\u0332' },
    { n: 'Glitch', glitch: true }
  ];
  const DECORADOS = [
    t => '★彡 ' + t + ' 彡★', t => '꧁ ' + t + ' ꧂', t => '•°¯`•• ' + t + ' ••´¯°•', t => '✿ ' + t + ' ✿',
    t => '『 ' + t + ' 』', t => '♡ ' + t + ' ♡', t => '⚡ ' + t + ' ⚡', t => '【 ' + t + ' 】', t => '·.¸¸.·♩♪♫ ' + t + ' ♫♪♩·.¸¸.·', t => [...t].join(' ')
  ];

  // Cada letra con tilde o ñ se separa en letra + tilde, para que la tilde se conserve en los estilos
  function convertir(texto, e) {
    if (e.comb) return [...texto].map(c => c === ' ' ? c : c + e.comb).join('');
    if (e.glitch) {
      let r = 0; return [...texto].map(c => { if (c === ' ') return c; let s = c; for (let k = 0; k < 2; k++) { r = (r * 9301 + 49297 + c.charCodeAt(0)) % 233280; s += cp(0x0300 + (r % 0x60)); } return s; }).join('');
    }
    // Grupos de letra + sus tildes, para poder darles la vuelta sin descolocarlas
    const grupos = [];
    [...texto.normalize('NFD')].forEach(ch => {
      if (/[\u0300-\u036f]/.test(ch) && grupos.length) grupos[grupos.length - 1].push(ch); else grupos.push([ch]);
    });
    if (e.alreves) grupos.reverse();
    return grupos.map(([ch, ...marcas]) => {
      const base = e.mayus ? ch.toUpperCase() : e.minus ? ch.toLowerCase() : ch;
      return (e.f(base) || ch) + marcas.join('');
    }).join('').normalize('NFC');
  }

  const entrada = $('#texto'), lista = $('#estilos');
  function pintar() {
    const t = entrada.value || 'Escribe aquí tu texto';
    guardar.escribir('letras:texto', entrada.value);
    lista.innerHTML = '';
    const fila = (nombre, valor) => {
      const d = document.createElement('div'); d.className = 'estilo';
      d.innerHTML = '<small></small><span class="muestra"></span><button class="btn" type="button">Copiar</button>';
      d.querySelector('small').textContent = nombre; d.querySelector('.muestra').textContent = valor;
      d.querySelector('button').addEventListener('click', () => copiar(valor, 'Copiado en «' + nombre + '»'));
      lista.appendChild(d);
    };
    ESTILOS.forEach(e => fila(e.n, convertir(t, e)));
    const negrita = convertir(t, ESTILOS[0]);
    DECORADOS.forEach((d, i) => fila('Decorado ' + (i + 1), d(i % 2 ? t : negrita)));
  }
  entrada.value = guardar.leer('letras:texto', '');
  entrada.addEventListener('input', pintar);
  RC.letras = { convertir, ESTILOS };
  pintar();
})();
