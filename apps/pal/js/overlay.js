/* overlay.js — user edits (custom triggers, phase overrides, unit notes),
   persisted to localStorage, with JSON import/export. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var KEY = 'pal-overlay-v1';

  function blank() { return { triggers: [], edits: {}, notes: {}, attachments: {} }; }
  var data = blank();

  function normalize() {
    data.triggers = data.triggers || [];
    data.edits = data.edits || {};
    data.notes = data.notes || {};
    data.attachments = data.attachments || {};
  }
  function load() {
    try { var s = localStorage.getItem(KEY); data = s ? JSON.parse(s) : blank(); }
    catch (e) { data = blank(); }
    normalize();
    return data;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode / file:// */ }
  }
  function get() { return data; }
  function reset() { data = blank(); save(); }

  function setNote(unit, text) {
    text = (text || '').trim();
    if (text) data.notes[unit] = text; else delete data.notes[unit];
    save();
  }
  function setEdit(id, patch) {
    data.edits[id] = Object.assign({}, data.edits[id] || {}, patch);
    // drop a no-op edit object to keep storage tidy
    var e = data.edits[id];
    if (!e.phase && !e.turn && !e.hidden && e.detail == null) delete data.edits[id];
    save();
  }
  function clearEdit(id) { delete data.edits[id]; save(); }

  function setAttachment(leaderUid, squadUid) {
    data.attachments = data.attachments || {};
    data.attachments[leaderUid] = squadUid || '__none__';
    save();
  }

  function addTrigger(t) {
    t.id = t.id || ('custom-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36));
    data.triggers.push(t);
    save();
    return t;
  }
  function updateTrigger(id, patch) {
    data.triggers.forEach(function (t) { if (t.id === id) Object.assign(t, patch); });
    save();
  }
  function removeTrigger(id) {
    data.triggers = data.triggers.filter(function (t) { return t.id !== id; });
    save();
  }
  function importObj(obj) { data = Object.assign(blank(), obj || {}); normalize(); save(); }
  function exportText() { return JSON.stringify(data, null, 2); }

  Pal.overlay = {
    KEY: KEY, load: load, save: save, get: get, reset: reset,
    setNote: setNote, setEdit: setEdit, clearEdit: clearEdit, setAttachment: setAttachment,
    addTrigger: addTrigger, updateTrigger: updateTrigger, removeTrigger: removeTrigger,
    importObj: importObj, exportText: exportText
  };
})(window.Pal);
