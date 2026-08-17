/* relay.js — dependency-free LAN WebSocket relay for 40K PAL multi-client play.
 *
 * Two players, two machines, one shared game: each client connects here and the relay
 * rebroadcasts every message to the OTHER clients. It is deliberately "dumb" — it does
 * not understand the game protocol; the clients do the state handshake themselves (a
 * joining client announces itself and the existing client replies with a full snapshot).
 *
 * No npm dependencies: the RFC 6455 handshake + framing are implemented with Node's
 * built-in `http` and `crypto` only (same spirit as the hand-rolled js/unzip.js).
 *
 * Run:   node server/relay.js [port]      (default port 8088)
 * Then:  host client connects to  ws://localhost:8088
 *        other machine connects to ws://<this-machine-LAN-IP>:8088
 */
'use strict';
var http = require('http');
var crypto = require('crypto');
var os = require('os');

var PORT = parseInt(process.argv[2], 10) || 8088;
var GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
var clients = [];     // [{ id, socket, alive }]
var nextId = 1;

var server = http.createServer(function (req, res) {
  // Tiny health endpoint so a browser/host can verify the relay is up.
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, service: '40kpal-relay', clients: clients.length }));
});

server.on('upgrade', function (req, socket) {
  var key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  var accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  addClient(socket);
});

function addClient(socket) {
  var client = { id: nextId++, socket: socket, buf: Buffer.alloc(0), alive: true };
  clients.push(client);
  log('client ' + client.id + ' connected (' + clients.length + ' total)');

  socket.on('data', function (chunk) {
    client.buf = Buffer.concat([client.buf, chunk]);
    parseFrames(client);
  });
  socket.on('close', function () { dropClient(client); });
  socket.on('error', function () { dropClient(client); });
}

function dropClient(client) {
  if (!client.alive) return;
  client.alive = false;
  clients = clients.filter(function (c) { return c !== client; });
  log('client ' + client.id + ' disconnected (' + clients.length + ' total)');
  try { client.socket.destroy(); } catch (e) { }
}

/* ---------- RFC 6455 frame parsing (client->server frames are masked) ---------- */
function parseFrames(client) {
  var buf = client.buf;
  while (buf.length >= 2) {
    var b0 = buf[0], b1 = buf[1];
    var opcode = b0 & 0x0f;
    var masked = (b1 & 0x80) !== 0;
    var len = b1 & 0x7f;
    var off = 2;
    if (len === 126) { if (buf.length < off + 2) break; len = buf.readUInt16BE(off); off += 2; }
    else if (len === 127) { if (buf.length < off + 8) break; var hi = buf.readUInt32BE(off); var lo = buf.readUInt32BE(off + 4); len = hi * 0x100000000 + lo; off += 8; }
    var maskKey;
    if (masked) { if (buf.length < off + 4) break; maskKey = buf.slice(off, off + 4); off += 4; }
    if (buf.length < off + len) break;     // wait for the full payload
    var payload = buf.slice(off, off + len);
    if (masked) { for (var i = 0; i < payload.length; i++) payload[i] ^= maskKey[i & 3]; }
    buf = buf.slice(off + len);

    if (opcode === 0x8) { dropClient(client); return; }            // close
    else if (opcode === 0x9) { client.socket.write(encodeFrame(payload, 0xA)); } // ping -> pong
    else if (opcode === 0x1) { broadcast(client, payload.toString('utf8')); }    // text
    // opcode 0x0 (continuation) / 0xA (pong) ignored — messages here are small JSON
  }
  client.buf = buf;
}

/* ---------- server->client text frame (unmasked) ---------- */
function encodeFrame(payload, opcode) {
  if (typeof payload === 'string') payload = Buffer.from(payload, 'utf8');
  opcode = opcode || 0x1;
  var len = payload.length, header;
  if (len < 126) { header = Buffer.alloc(2); header[1] = len; }
  else if (len < 65536) { header = Buffer.alloc(4); header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[1] = 127; header.writeUInt32BE(Math.floor(len / 0x100000000), 2); header.writeUInt32BE(len >>> 0, 6); }
  header[0] = 0x80 | opcode;   // FIN + opcode
  return Buffer.concat([header, payload]);
}

function broadcast(from, text) {
  var frame = encodeFrame(text, 0x1);
  clients.forEach(function (c) {
    if (c === from || !c.alive) return;
    try { c.socket.write(frame); } catch (e) { dropClient(c); }
  });
}

function lanIPs() {
  var out = [], ifaces = os.networkInterfaces();
  Object.keys(ifaces).forEach(function (name) {
    (ifaces[name] || []).forEach(function (i) { if (i.family === 'IPv4' && !i.internal) out.push(i.address); });
  });
  return out;
}
function log(msg) { console.log('[relay] ' + msg); }

server.listen(PORT, function () {
  log('listening on port ' + PORT);
  log('host client URL:  ws://localhost:' + PORT);
  lanIPs().forEach(function (ip) { log('LAN client URL:   ws://' + ip + ':' + PORT); });
});

// Never crash the host app if the port is already in use (e.g. a relay is already running).
server.on('error', function (e) { log('server error: ' + (e && e.code || e)); });

module.exports = { server: server };
