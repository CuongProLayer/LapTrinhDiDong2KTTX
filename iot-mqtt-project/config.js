// Cau hinh chung cho broker, simulator va server
module.exports = {
  // ---- Broker (muc 3 cua thay: tu lap trinh, co host / port / user / pass) ----
  MQTT_URL: process.env.MQTT_URL || 'mqtt://127.0.0.1:1883',
  MQTT_USER: process.env.MQTT_USER || 'admin',
  MQTT_PASS: process.env.MQTT_PASS || '123456',
  BROKER_TCP_PORT: 1883,   // ESP32, server, MQTT Explorer
  BROKER_WS_PORT: 8083,    // App / web (WebSocket)

  // ---- Topic ----
  TOPIC_SENSOR: 'iot/sensor',          // ESP32 publish JSON: {"temp":35,"hum":30}
  TOPIC_FAN: 'iot/device/fan',         // lenh: ON | OFF
  TOPIC_LED: 'iot/device/led',         // lenh: ON | OFF
  TOPIC_FAN_STATE: 'iot/state/fan',    // trang thai (retain)
  TOPIC_LED_STATE: 'iot/state/led',    // trang thai (retain)
  TOPIC_AUTO: 'iot/config/auto',       // app gui ON | OFF de bat che do tu dong
  TOPIC_AUTO_STATE: 'iot/state/auto',  // server bao trang thai (retain)

  // ---- Server ----
  HTTP_PORT: process.env.PORT || 3000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017',
  MONGO_DB: 'iot_db',

  // Che do tu dong: nhiet do > AUTO_TEMP_ON thi bat quat, < AUTO_TEMP_OFF thi tat
  AUTO_TEMP_ON: 32,
  AUTO_TEMP_OFF: 29,
};
