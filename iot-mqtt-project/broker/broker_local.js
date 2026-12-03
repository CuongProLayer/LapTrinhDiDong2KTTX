// Broker MQTT tu lap trinh bang Aedes (co xac thuc user/pass)
// TCP: mqtt://<host>:1883   |   WebSocket: ws://<host>:8083
const aedes = require('aedes')();
const net = require('net');
const http = require('http');
const ws = require('websocket-stream');
const cfg = require('../config');

// Kiem tra user/pass khi client ket noi
aedes.authenticate = (client, username, password, callback) => {
  const ok = username === cfg.MQTT_USER && password && password.toString() === cfg.MQTT_PASS;
  if (!ok) {
    console.log(`[BROKER] TU CHOI ket noi: ${client.id} (sai user/pass)`);
    const err = new Error('Bad user name or password');
    err.returnCode = 4;
    return callback(err, false);
  }
  callback(null, true);
};

net.createServer(aedes.handle).listen(cfg.BROKER_TCP_PORT, '0.0.0.0', () => {
  console.log(`[BROKER] MQTT TCP dang chay tai cong ${cfg.BROKER_TCP_PORT}`);
});

const httpServer = http.createServer();
ws.createServer({ server: httpServer }, aedes.handle);
httpServer.listen(cfg.BROKER_WS_PORT, '0.0.0.0', () => {
  console.log(`[BROKER] MQTT WebSocket dang chay tai cong ${cfg.BROKER_WS_PORT}`);
});

console.log(`[BROKER] Tai khoan: ${cfg.MQTT_USER} / ${cfg.MQTT_PASS}`);

aedes.on('client', (c) => console.log(`[BROKER] client ket noi: ${c.id}`));
aedes.on('clientDisconnect', (c) => console.log(`[BROKER] client ngat: ${c.id}`));
aedes.on('publish', (p, c) => {
  if (c && !p.topic.startsWith('$SYS')) {
    console.log(`[BROKER] ${p.topic} = ${p.payload.toString()}`);
  }
});
