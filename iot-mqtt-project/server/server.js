// Server Node.js: subscribe topic -> luu DB -> REST API cho web (+ che do tu dong)
const path = require('path');
const express = require('express');
const cors = require('cors');
const mqtt = require('mqtt');
const cfg = require('../config');
const { createStore } = require('./db');

async function main() {
  const store = await createStore();

  // Trang thai hien tai (REST API van tra truong "humi" cho web)
  const state = { temp: null, humi: null, fan: 'OFF', led: 'OFF', auto: false, updatedAt: null };

  const client = mqtt.connect(cfg.MQTT_URL, {
    clientId: 'iot-server',
    username: cfg.MQTT_USER,
    password: cfg.MQTT_PASS,
  });

  client.on('connect', () => {
    console.log('[MQTT] da ket noi broker', cfg.MQTT_URL);
    client.subscribe([cfg.TOPIC_SENSOR, cfg.TOPIC_FAN_STATE, cfg.TOPIC_LED_STATE, cfg.TOPIC_AUTO]);
    client.publish(cfg.TOPIC_AUTO_STATE, state.auto ? 'ON' : 'OFF', { retain: true });
  });
  client.on('error', (e) => console.error('[MQTT] loi:', e.message));

  client.on('message', async (topic, payload) => {
    const v = payload.toString().trim();

    if (topic === cfg.TOPIC_SENSOR) {
      let data;
      try { data = JSON.parse(v); } catch (_) { return console.log('[MQTT] JSON loi:', v); }
      if (typeof data.temp !== 'number' || typeof data.hum !== 'number') return;
      state.temp = data.temp;
      state.humi = data.hum;
      state.updatedAt = new Date().toISOString();
      await store.insert({ time: state.updatedAt, temp: state.temp, humi: state.humi, fan: state.fan, led: state.led });
      autoControl();
    } else if (topic === cfg.TOPIC_FAN_STATE) {
      state.fan = v;
    } else if (topic === cfg.TOPIC_LED_STATE) {
      state.led = v;
    } else if (topic === cfg.TOPIC_AUTO) {
      setAuto(v.toUpperCase() === 'ON');
    }
  });

  function setAuto(enabled) {
    state.auto = enabled;
    client.publish(cfg.TOPIC_AUTO_STATE, enabled ? 'ON' : 'OFF', { retain: true });
    console.log('[AUTO] che do tu dong =', enabled);
    autoControl();
  }

  function autoControl() {
    if (!state.auto || state.temp == null) return;
    if (state.temp > cfg.AUTO_TEMP_ON && state.fan !== 'ON') {
      client.publish(cfg.TOPIC_FAN, 'ON');
      console.log('[AUTO] nong qua -> bat quat');
    } else if (state.temp < cfg.AUTO_TEMP_OFF && state.fan !== 'OFF') {
      client.publish(cfg.TOPIC_FAN, 'OFF');
      console.log('[AUTO] da mat -> tat quat');
    }
  }

  // ---------- REST API (cho web admin) ----------
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'web')));

  // GET /api/status : gia tri hien tai
  app.get('/api/status', (req, res) => res.json({ ...state, db: store.type }));

  // GET /api/history?limit=50 : lich su
  app.get('/api/history', async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit) || 50, 500);
    res.json(await store.latest(limit));
  });

  // POST /api/control  body: { device: "fan"|"led", state: "ON"|"OFF" }
  app.post('/api/control', (req, res) => {
    const { device } = req.body;
    const cmd = String(req.body.state || '').toUpperCase();
    if (!['fan', 'led'].includes(device) || !['ON', 'OFF'].includes(cmd)) {
      return res.status(400).json({ error: 'device phai la fan|led, state phai la ON|OFF' });
    }
    client.publish(device === 'fan' ? cfg.TOPIC_FAN : cfg.TOPIC_LED, cmd);
    res.json({ ok: true, device, state: cmd });
  });

  // POST /api/auto  body: { enabled: true|false }
  app.post('/api/auto', (req, res) => {
    setAuto(!!req.body.enabled);
    res.json({ ok: true, auto: state.auto });
  });

  app.listen(cfg.HTTP_PORT, '0.0.0.0', () => {
    console.log(`[API] http://localhost:${cfg.HTTP_PORT}  (web admin: cung dia chi)`);
  });
}

main();
