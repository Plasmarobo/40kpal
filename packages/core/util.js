/* util.js — tiny DOM + text helpers on the global Pal namespace */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var util = {};

  // create an element: el('div', {class:'x', text:'hi', onclick:fn, data-id:1}, [children])
  util.el = function (tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null) return;
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v);
      });
    }
    if (children != null) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c == null || c === false) return;
        node.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
      });
    }
    return node;
  };

  util.clear = function (node) { while (node && node.firstChild) node.removeChild(node.firstChild); return node; };

  util.slug = function (s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  util.escapeHtml = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // Render NewRecruit / BattleScribe markup to safe HTML:
  //  **bold**, ^^keyword^^, [WEAPON KEYWORD], ■ bullets, newlines.
  util.fmt = function (s) {
    var h = util.escapeHtml(s);
    h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/\^\^([^^]+)\^\^/g, '<span class="kw">$1</span>');
    h = h.replace(/\[([^\]]+)\]/g, '<span class="wkw">[$1]</span>');
    h = h.replace(/\r?\n+/g, '<br>');
    h = h.replace(/■\s*/g, '&bull;&nbsp;');
    return h;
  };

  // Plain-text version (collapse markup) for short labels.
  util.plain = function (s) {
    return String(s == null ? '' : s)
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\^\^([^^]+)\^\^/g, '$1')
      .replace(/\s+/g, ' ').trim();
  };

  util.toast = function (msg, isError) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast no-print is-show' + (isError ? ' is-error' : '');
    clearTimeout(util.toast._t);
    util.toast._t = setTimeout(function () { t.className = 'toast no-print'; }, 3200);
  };

  // Merge attachments auto-detected from the roster with the user's overrides.
  // An override value of '' or '__none__' detaches an auto-detected attachment.
  util.effectiveAttachments = function (roster, overlay) {
    var eff = Object.assign({}, (roster && roster.autoAttachments) || {});
    var ov = (overlay && overlay.attachments) || {};
    Object.keys(ov).forEach(function (k) {
      if (!ov[k] || ov[k] === '__none__') delete eff[k]; else eff[k] = ov[k];
    });
    return eff;
  };

  Pal.util = util;
})(window.Pal);
