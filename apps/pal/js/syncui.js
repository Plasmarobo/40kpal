/* syncui.js — Play Mode multiplayer (LAN) connection panel. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var root = null, els = {};

  function defaultUrl() {
    // Over http(s) (dev server / a peer browsing to the host) use the page's host so a
    // joiner gets the host automatically. Over app:// (Electron) or file:// use localhost.
    var host = (location.protocol === 'http:' || location.protocol === 'https:') ? location.hostname : 'localhost';
    if (!host || host === 'null') host = 'localhost';
    return 'ws://' + host + ':8088';
  }

  function render() {
    root.innerHTML =
      '<div class="sy">' +
        '<div class="sy-head"><span class="sy-title">Multiplayer (LAN)</span>' +
          '<span class="sy-status" id="syStatus">Offline</span></div>' +
        '<div class="sy-row">' +
          '<label class="ctl">Relay <input id="syUrl" type="text" value="' + esc(defaultUrl()) + '" size="22"></label>' +
          '<label class="ctl">Seat <select id="sySeat">' +
            '<option value="attacker">Attacker</option><option value="defender">Defender</option>' +
          '</select></label>' +
          '<label class="ctl">Name <input id="syName" type="text" placeholder="optional" size="10"></label>' +
          '<button class="btn" id="syBtn" type="button">Connect</button>' +
        '</div>' +
        '<div class="sy-peers" id="syPeers"></div>' +
        '<div class="sy-hint">Host runs <code>node server/relay.js</code> on one machine, then both clients ' +
          'enter that machine\u2019s <code>ws://&lt;LAN-IP&gt;:8088</code>. Each player sets their own seat. ' +
          'Copyrighted text is never sent.</div>' +
      '</div>';
    els.status = root.querySelector('#syStatus');
    els.btn = root.querySelector('#syBtn');
    els.peers = root.querySelector('#syPeers');
    els.url = root.querySelector('#syUrl');
    els.seat = root.querySelector('#sySeat');
    els.name = root.querySelector('#syName');
    wire();
    paint(Pal.sync.status());
  }

  function paint(st) {
    if (!els.status) return;
    els.status.textContent = st.connected ? (st.mismatch ? 'Connected \u2014 ruleset mismatch!' : 'Connected') : 'Offline';
    els.status.className = 'sy-status' + (st.connected ? (st.mismatch ? ' is-warn' : ' is-on') : '');
    els.btn.textContent = st.connected ? 'Disconnect' : 'Connect';
    els.seat.disabled = false;
    var peers = st.peers || [];
    els.peers.innerHTML = peers.length
      ? '<span class="sy-peers__lbl">Peers:</span> ' + peers.map(function (p) {
          return '<span class="sy-peer">' + esc(p.name || p.seat) + ' \u00b7 ' + esc(p.seat) + '</span>';
        }).join(' ')
      : (st.connected ? '<span class="sy-peers__lbl">Waiting for the other player\u2026</span>' : '');
  }

  function wire() {
    els.btn.addEventListener('click', function () {
      if (Pal.sync.isConnected()) { Pal.sync.disconnect(); }
      else { Pal.sync.connect(els.url.value.trim(), { seat: els.seat.value, name: els.name.value.trim() }); }
    });
    els.seat.addEventListener('change', function () { Pal.sync.setSeat(this.value); });
  }

  function init(container) {
    root = container;
    Pal.sync.onStatus(paint);
    render();
  }

  Pal.syncui = { init: init };
})(window.Pal);
