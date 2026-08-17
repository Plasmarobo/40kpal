/* unzip.js — minimal ZIP reader for .rosz (BattleScribe) using the browser's
   built-in DecompressionStream. No third-party dependency. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';

  function u16(d, o) { return d[o] | (d[o + 1] << 8); }
  function u32(d, o) { return (d[o] | (d[o + 1] << 8) | (d[o + 2] << 16) | (d[o + 3] << 24)) >>> 0; }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('This browser can\u2019t unzip .rosz. Export a plain .ros (XML) or JSON instead.');
    }
    var ds = new DecompressionStream('deflate-raw');
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    var buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  }

  // Returns [{ name, data:Uint8Array }] for every entry in the zip.
  async function unzip(bytes) {
    var d = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    // Locate End Of Central Directory record (scan backwards; allow comment).
    var eocd = -1;
    for (var i = d.length - 22; i >= 0; i--) {
      if (u32(d, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Not a valid .rosz / .zip archive.');
    var count = u16(d, eocd + 10);
    var cd = u32(d, eocd + 16);
    var out = [];
    for (var n = 0; n < count; n++) {
      if (u32(d, cd) !== 0x02014b50) break;            // central directory header
      var method = u16(d, cd + 10);
      var compSize = u32(d, cd + 20);
      var nameLen = u16(d, cd + 28);
      var extraLen = u16(d, cd + 30);
      var commentLen = u16(d, cd + 32);
      var lho = u32(d, cd + 42);                        // local header offset
      var name = new TextDecoder().decode(d.subarray(cd + 46, cd + 46 + nameLen));
      // jump to local header to compute true data offset
      var lNameLen = u16(d, lho + 26);
      var lExtraLen = u16(d, lho + 28);
      var start = lho + 30 + lNameLen + lExtraLen;
      var comp = d.subarray(start, start + compSize);
      var data;
      if (method === 0) data = comp.slice();
      else if (method === 8) data = await inflateRaw(comp);
      else throw new Error('Unsupported zip compression (method ' + method + ').');
      out.push({ name: name, data: data });
      cd += 46 + nameLen + extraLen + commentLen;
    }
    return out;
  }

  Pal.unzip = unzip;
})(window.Pal);
