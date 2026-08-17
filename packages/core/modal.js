/* modal.js — a tiny reusable modal/popover for Play Mode confirmations.
 *
 * Pal.modal.open({
 *   title, body,            // body: HTML string or a DOM node
 *   actions: [{ id, label, kind:'primary'|'ghost'|'danger' }],
 *   onAction(id, panelEl),  // called on a footer button; default closes
 *   onOpen(panelEl),        // optional, after mount (e.g. focus a field)
 *   dismissible             // default true: backdrop click / Esc closes
 * }) -> panel element.   Pal.modal.close().
 *
 * One modal at a time (opening replaces any existing one).
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var overlay = null, onAct = null, dismissible = true;

  function onKey(e) { if (e.key === 'Escape' && dismissible) close(); }

  function close() {
    if (!overlay) return;
    document.removeEventListener('keydown', onKey);
    overlay.parentNode && overlay.parentNode.removeChild(overlay);
    overlay = null; onAct = null;
  }

  function open(opts) {
    close();
    opts = opts || {};
    dismissible = opts.dismissible !== false;
    var actions = opts.actions || [{ id: 'ok', label: 'OK', kind: 'primary' }];

    overlay = U.el('div', { class: 'modal-overlay no-print' });
    var panel = U.el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' });
    var foot = '<div class="modal__foot">' + actions.map(function (a) {
      var c = a.kind === 'ghost' ? ' btn--ghost' : a.kind === 'danger' ? ' btn--danger' : '';
      return '<button class="btn' + c + '" data-mid="' + esc(a.id) + '" type="button">' + esc(a.label) + '</button>';
    }).join('') + '</div>';
    panel.innerHTML = '<div class="modal__head">' + esc(opts.title || '') + '</div>' +
      '<div class="modal__body"></div>' + foot;
    var bodyEl = panel.querySelector('.modal__body');
    if (typeof opts.body === 'string') bodyEl.innerHTML = opts.body;
    else if (opts.body) bodyEl.appendChild(opts.body);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    onAct = opts.onAction || function () { close(); };
    overlay.addEventListener('click', function (e) { if (e.target === overlay && dismissible) close(); });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mid]'); if (b) onAct(b.getAttribute('data-mid'), panel);
    });
    document.addEventListener('keydown', onKey);
    if (opts.onOpen) try { opts.onOpen(panel); } catch (e) { }
    return panel;
  }

  Pal.modal = { open: open, close: close, isOpen: function () { return !!overlay; } };

  // Convenience: a yes/no confirmation. onConfirm runs only on the affirmative button.
  Pal.modal.confirm = function (opts, onConfirm) {
    opts = opts || {};
    open({
      title: opts.title || 'Confirm',
      body: '<div class="modal-msg">' + esc(opts.message || '') + '</div>',
      dismissible: opts.dismissible !== false,
      actions: [
        { id: 'cancel', label: opts.cancelLabel || 'Cancel', kind: 'ghost' },
        { id: 'ok', label: opts.confirmLabel || 'Confirm', kind: opts.danger ? 'danger' : 'primary' }
      ],
      onAction: function (id) { close(); if (id === 'ok' && onConfirm) onConfirm(); }
    });
  };
})(window.Pal);
