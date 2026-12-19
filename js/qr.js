/* Rompecocos — Generador de códigos QR. Todo se hace en el navegador: no se envía nada. */
(function () {
  'use strict';
  const { guardar } = RC;
  const $ = s => document.querySelector(s);
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  let tipo = 'enlace', qr = null;

  // Escapa los caracteres especiales del formato WIFI:
  const esc = s => s.replace(/([\\;,:"])/g, '\\$1');
  const soloNum = s => s.replace(/[^\d+]/g, '');

  function contenido() {
    const v = id => ($('#' + id).value || '').trim();
    switch (tipo) {
      case 'enlace': { const u = v('enlace'); return u && !/^[a-z][a-z0-9+.-]*:/i.test(u) && /\.[a-z]{2,}/i.test(u) ? 'https://' + u : u; }
      case 'texto': return $('#texto').value;
      case 'wifi': {
        if (!v('wifi-red')) return '';
        const cif = $('#wifi-cifrado').value;
        return 'WIFI:T:' + cif + ';S:' + esc(v('wifi-red')) + ';' + (cif !== 'nopass' ? 'P:' + esc($('#wifi-clave').value) + ';' : '') + ($('#wifi-oculta').checked ? 'H:true;' : '') + ';';
      }
      case 'telefono': return v('telefono') ? 'tel:' + soloNum(v('telefono')) : '';
      case 'whatsapp': {
        let n = soloNum(v('wa-numero')).replace(/^\+/, '');
        if (!n) return '';
        if (n.length === 9) n = '34' + n; // número español sin prefijo
        return 'https://wa.me/' + n + (v('wa-mensaje') ? '?text=' + encodeURIComponent(v('wa-mensaje')) : '');
      }
      case 'correo': {
        if (!v('correo')) return '';
        const p = [];
        if (v('correo-asunto')) p.push('subject=' + encodeURIComponent(v('correo-asunto')));
        if (v('correo-texto')) p.push('body=' + encodeURIComponent(v('correo-texto')));
        return 'mailto:' + v('correo') + (p.length ? '?' + p.join('&') : '');
      }
    }
    return '';
  }

  function generar() {
    const datos = contenido();
    const lienzo = $('#lienzo');
    $('#descargas').hidden = !datos;
    $('#vacio').hidden = !!datos;
    lienzo.hidden = !datos;
    $('#info').textContent = '';
    if (!datos) { qr = null; return; }
    try {
      qr = qrcode(0, $('#correccion').value);
      qr.addData(datos); qr.make();
    } catch (e) { qr = null; $('#info').textContent = '⚠️ Demasiado texto para un QR. Acórtalo un poco.'; lienzo.hidden = true; $('#descargas').hidden = true; return; }
    pintar(lienzo, 300);
    const n = qr.getModuleCount();
    $('#info').textContent = n + '×' + n + ' cuadritos · ' + datos.length + ' caracteres';
    const fg = $('#color').value, bg = $('#fondo').value;
    $('#aviso-contraste').hidden = contraste(fg, bg) >= 3;
  }

  function pintar(lienzo, tamCss) {
    const n = qr.getModuleCount(), margen = 4, total = n + margen * 2;
    const dpr = lienzo === $('#lienzo') ? (window.devicePixelRatio || 1) : 1;
    const px = Math.floor(tamCss * dpr / total) || 1;
    lienzo.width = lienzo.height = px * total;
    if (lienzo === $('#lienzo')) lienzo.style.width = lienzo.style.height = Math.round(px * total / dpr) + 'px';
    const c = lienzo.getContext('2d');
    c.fillStyle = $('#fondo').value; c.fillRect(0, 0, lienzo.width, lienzo.height);
    c.fillStyle = $('#color').value;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) c.fillRect((x + margen) * px, (y + margen) * px, px, px);
  }

  function nombreArchivo(ext) { return 'qr-' + tipo + '.' + ext; }
  function descargar(url, nombre) { const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); }

  $('#png').addEventListener('click', () => {
    if (!qr) return;
    const c = document.createElement('canvas'); pintar(c, parseInt($('#tamano').value, 10));
    c.toBlob(b => { const u = URL.createObjectURL(b); descargar(u, nombreArchivo('png')); setTimeout(() => URL.revokeObjectURL(u), 2000); });
  });
  $('#svg').addEventListener('click', () => {
    if (!qr) return;
    const n = qr.getModuleCount(), m = 4, t = n + m * 2;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += 'M' + (x + m) + ' ' + (y + m) + 'h1v1h-1z';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + ' ' + t + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="' + $('#fondo').value + '"/><path d="' + d + '" fill="' + $('#color').value + '"/></svg>';
    const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    descargar(u, nombreArchivo('svg')); setTimeout(() => URL.revokeObjectURL(u), 2000);
  });

  // Contraste entre dos colores (fórmula WCAG)
  function contraste(a, b) {
    const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05);
  }

  function elegirTipo(t) {
    tipo = t;
    document.querySelectorAll('[data-tipo]').forEach(b => { b.classList.toggle('activo', b.dataset.tipo === t); b.setAttribute('aria-pressed', b.dataset.tipo === t); });
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== t; });
    guardar.escribir('qr:tipo', t);
    generar();
  }
  document.querySelectorAll('[data-tipo]').forEach(b => b.addEventListener('click', () => elegirTipo(b.dataset.tipo)));
  let t; document.querySelectorAll('.campos input, .campos textarea, .campos select').forEach(el => el.addEventListener('input', () => { clearTimeout(t); t = setTimeout(generar, 120); }));
  $('#wifi-cifrado').addEventListener('change', () => { $('#fila-clave').hidden = $('#wifi-cifrado').value === 'nopass'; generar(); });
  $('#ver-clave').addEventListener('change', e => { $('#wifi-clave').type = e.target.checked ? 'text' : 'password'; });
  elegirTipo(guardar.leer('qr:tipo', 'enlace'));
})();
