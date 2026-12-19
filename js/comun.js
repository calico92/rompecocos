/* Rompecocos — utilidades comunes (sin dependencias) */
(function (g) {
  'use strict';

  // Generador pseudoaleatorio con semilla (mulberry32): mismo número = misma partida.
  function rng(semilla) {
    let a = semilla >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Convierte un texto en número (para semillas tipo "sudoku-2027-01-05-facil").
  function hash(texto) {
    let h = 1779033703 ^ texto.length;
    for (let i = 0; i < texto.length; i++) {
      h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }

  function entero(r, min, max) { return min + Math.floor(r() * (max - min + 1)); }
  function elegir(r, lista) { return lista[Math.floor(r() * lista.length)]; }
  function barajar(r, lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Fecha de hoy en hora peninsular (Europe/Madrid), formato AAAA-MM-DD.
  function hoy() {
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      return p; // en-CA da AAAA-MM-DD
    } catch (e) {
      const d = new Date();
      return d.toISOString().slice(0, 10);
    }
  }
  // Número de día desde el lanzamiento (para "Caso #N", "Sudoku #N").
  // Cámbialo al día en que publiques la web para que el primero sea el #1.
  const LANZAMIENTO = [2026, 12, 19];
  function numeroDia(fecha) {
    const f = fecha || hoy();
    const [y, m, d] = f.split('-').map(Number);
    const ms = Date.UTC(y, m - 1, d) - Date.UTC(LANZAMIENTO[0], LANZAMIENTO[1] - 1, LANZAMIENTO[2]);
    return Math.max(1, Math.floor(ms / 86400000) + 1);
  }
  function fechaBonita(fecha) {
    const [y, m, d] = (fecha || hoy()).split('-').map(Number);
    const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    return d + ' de ' + meses[m - 1] + ' de ' + y;
  }

  // Almacenamiento local seguro (si el navegador lo bloquea, no rompe el juego).
  const guardar = {
    leer(clave, porDefecto) {
      try { const v = localStorage.getItem('rc:' + clave); return v === null ? porDefecto : JSON.parse(v); }
      catch (e) { return porDefecto; }
    },
    escribir(clave, valor) {
      try { localStorage.setItem('rc:' + clave, JSON.stringify(valor)); } catch (e) { /* sin espacio o bloqueado */ }
    },
    borrar(clave) { try { localStorage.removeItem('rc:' + clave); } catch (e) {} }
  };

  // Mensaje flotante.
  let toastTimer;
  function aviso(texto) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = texto;
    t.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('visible'), 2200);
  }

  // Compartir resultado (móvil: menú nativo; ordenador: copiar al portapapeles).
  async function compartir(texto) {
    if (navigator.share) {
      try { await navigator.share({ text: texto }); return; } catch (e) { /* cancelado */ }
    }
    try { await navigator.clipboard.writeText(texto); aviso('Resultado copiado. ¡Pégalo donde quieras!'); }
    catch (e) { prompt('Copia tu resultado:', texto); }
  }

  // Ventana modal sencilla.
  function modal({ titulo, texto, botones }) {
    let velo = document.getElementById('velo-modal');
    if (!velo) {
      velo = document.createElement('div');
      velo.id = 'velo-modal'; velo.className = 'velo';
      velo.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h3></h3><p></p><div class="barra"></div></div>';
      document.body.appendChild(velo);
      velo.addEventListener('click', (e) => { if (e.target === velo) velo.classList.remove('abierto'); });
    }
    velo.querySelector('h3').textContent = titulo || '';
    const p = velo.querySelector('p');
    p.innerHTML = '';
    (Array.isArray(texto) ? texto : [texto]).forEach((linea, i) => {
      if (i) p.appendChild(document.createElement('br'));
      p.appendChild(document.createTextNode(linea || ''));
    });
    const barra = velo.querySelector('.barra');
    barra.innerHTML = '';
    (botones || [{ texto: 'Vale' }]).forEach((b) => {
      const el = document.createElement('button');
      el.className = 'btn ' + (b.clase || '');
      el.textContent = b.texto;
      el.addEventListener('click', () => { velo.classList.remove('abierto'); if (b.accion) b.accion(); });
      barra.appendChild(el);
    });
    velo.classList.add('abierto');
  }

  // Cronómetro reutilizable.
  function cronometro(el) {
    let inicio = 0, acumulado = 0, id = null;
    const pintar = () => { el.textContent = formatoTiempo(segundos()); };
    function segundos() { return Math.floor((acumulado + (id ? Date.now() - inicio : 0)) / 1000); }
    return {
      empezar() { if (id) return; inicio = Date.now(); id = setInterval(pintar, 500); pintar(); },
      parar() { if (!id) return; acumulado += Date.now() - inicio; clearInterval(id); id = null; pintar(); },
      reiniciar(seg) { if (id) { clearInterval(id); id = null; } acumulado = (seg || 0) * 1000; pintar(); },
      segundos,
      enMarcha() { return !!id; }
    };
  }
  function formatoTiempo(s) {
    const m = Math.floor(s / 60), r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  g.RC = { rng, hash, entero, elegir, barajar, hoy, numeroDia, fechaBonita, guardar, aviso, compartir, modal, cronometro, formatoTiempo };
})(window);
