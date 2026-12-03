// Thiet bi gia lap ESP32 + DHT22 + relay: publish JSON {temp, hum}, nhan lenh quat/den
const mqtt = require('mqtt');
const cfg = require('../config');

const client = mqtt.connect(cfg.MQTT_URL, {
  clientId: 'esp32-simulator',
  username: cfg.MQTT_USER,
  password: cfg.MQTT_PASS,
});

let fan = 'OFF';
let led = 'OFF';
let temp = 28;
let hum = 65;

const rand = (min, max) => Math.random() * (max - min) + min;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

client.on('connect', () => {
  console.log('[ESP32-SIM] da ket noi broker', cfg.MQTT_URL);
  client.subscribe([cfg.TOPIC_FAN, cfg.TOPIC_LED]);
  client.publish(cfg.TOPIC_FAN_STATE, fan, { retain: true });
  client.publish(cfg.TOPIC_LED_STATE, led, { retain: true });
});

// Nhan lenh -> dieu khien relay -> quat / den
client.on('message', (topic, payload) => {
  const cmd = payload.toString().trim().toUpperCase();
  if (cmd !== 'ON' && cmd !== 'OFF') return;
  if (topic === cfg.TOPIC_FAN) {
    fan = cmd;
    client.publish(cfg.TOPIC_FAN_STATE, fan, { retain: true });
    console.log(`[ESP32-SIM] QUAT -> ${fan}`);
  } else if (topic === cfg.TOPIC_LED) {
    led = cmd;
    client.publish(cfg.TOPIC_LED_STATE, led, { retain: true });
    console.log(`[ESP32-SIM] DEN -> ${led}`);
  }
});

// Moi 3 giay "doc cam bien" va gui 1 goi JSON. Quat bat thi nhiet do giam dan.
setInterval(() => {
  const drift = fan === 'ON' ? rand(-1.2, 0.1) : rand(-0.3, 0.9);
  temp = clamp(temp + drift, 24, 40);
  hum = clamp(hum + rand(-1.5, 1.5), 40, 90);
  const data = { temp: Number(temp.toFixed(1)), hum: Number(hum.toFixed(1)) };
  client.publish(cfg.TOPIC_SENSOR, JSON.stringify(data));
  console.log(`[ESP32-SIM] publish ${JSON.stringify(data)} fan=${fan} led=${led}`);
}, 3000);

client.on('error', (e) => console.error('[ESP32-SIM] loi:', e.message));
