/* Rompecocos — utilidades comunes de las herramientas */
(function () {
  'use strict';
  // Copia un texto al portapapeles y avisa
  async function copiar(texto, mensaje) {
    try {
      await navigator.clipboard.writeText(texto);
    } catch (e) {
      const t = document.createElement('textarea');
      t.value = texto; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e2) { /* nada */ }
      t.remove();
    }
    RC.aviso(mensaje || '¡Copiado!');
  }
  // Quita tildes y pasa a minúsculas para buscar
  const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  RC.herr = { copiar, normal };
})();
