import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:mqtt_client/mqtt_client.dart';

import 'mqtt_factory.dart';

// ===== Topic: phai trung voi config.js ben server =====
const kTopicSensor = 'iot/sensor'; // ESP32 publish JSON {"temp":35,"hum":30}
const kTopicFan = 'iot/device/fan'; // app publish ON/OFF
const kTopicLed = 'iot/device/led';
const kTopicFanState = 'iot/state/fan'; // ESP32 bao trang thai
const kTopicLedState = 'iot/state/led';
const kTopicAuto = 'iot/config/auto'; // app publish ON/OFF
const kTopicAutoState = 'iot/state/auto'; // server bao trang thai

class MqttService extends ChangeNotifier {
  // Mac dinh:
  // - Web (Edge/Chrome): ws://localhost:8083
  // - Android Emulator: 10.0.2.2:1883  (dien thoai that: IP may tinh)
  // - Windows: localhost:1883
  String host = kIsWeb ? 'localhost' : (defaultTargetPlatform == TargetPlatform.android ? '10.0.2.2' : 'localhost');
  int port = kIsWeb ? 8083 : 1883;
  String user = 'admin';
  String pass = '123456';

  MqttClient? _client;
  bool connected = false;
  bool connecting = false;
  String? error;

  double? temp;
  double? hum;
  String fan = 'OFF';
  String led = 'OFF';
  bool auto = false;
  final List<double> tempHistory = [];
  final List<double> humHistory = [];

  Future<void> connect() async {
    disconnect();
    connecting = true;
    error = null;
    notifyListeners();

    final id = 'flutter_${DateTime.now().millisecondsSinceEpoch}';
    final c = createMqttClient(host, port, id);
    c.keepAlivePeriod = 20;
    c.logging(on: false);
    c.setProtocolV311();
    c.autoReconnect = true;
    c.onConnected = () {
      connected = true;
      notifyListeners();
    };
    c.onDisconnected = () {
      connected = false;
      notifyListeners();
    };
    c.connectionMessage = MqttConnectMessage().withClientIdentifier(id).startClean();
    _client = c;

    try {
      await c.connect(user, pass);
    } catch (e) {
      error = 'Khong ket noi duoc broker $host:$port\n$e';
      c.autoReconnect = false;
      c.disconnect();
      connecting = false;
      connected = false;
      notifyListeners();
      return;
    }

    if (c.connectionStatus?.state != MqttConnectionState.connected) {
      error = 'Ket noi that bai: ${c.connectionStatus?.returnCode} (kiem tra user/pass)';
      c.autoReconnect = false;
      c.disconnect();
      connecting = false;
      connected = false;
      notifyListeners();
      return;
    }

    connecting = false;
    connected = true;
    c.updates!.listen(_onMessage);
    for (final t in [kTopicSensor, kTopicFanState, kTopicLedState, kTopicAutoState]) {
      c.subscribe(t, MqttQos.atMostOnce);
    }
    notifyListeners();
  }

  void disconnect() {
    final c = _client;
    if (c != null) {
      c.autoReconnect = false;
      c.disconnect();
    }
    _client = null;
    connected = false;
  }

  void _onMessage(List<MqttReceivedMessage<MqttMessage?>> events) {
    for (final e in events) {
      final msg = e.payload as MqttPublishMessage;
      final text = MqttPublishPayload.bytesToStringAsString(msg.payload.message).trim();
      switch (e.topic) {
        case kTopicSensor:
          try {
            final j = jsonDecode(text) as Map<String, dynamic>;
            temp = (j['temp'] as num).toDouble();
            hum = (j['hum'] as num).toDouble();
            tempHistory.add(temp!);
            humHistory.add(hum!);
            if (tempHistory.length > 30) tempHistory.removeAt(0);
            if (humHistory.length > 30) humHistory.removeAt(0);
          } catch (_) {}
          break;
        case kTopicFanState:
          fan = text.toUpperCase();
          break;
        case kTopicLedState:
          led = text.toUpperCase();
          break;
        case kTopicAutoState:
          auto = text.toUpperCase() == 'ON';
          break;
      }
    }
    notifyListeners();
  }

  void _publish(String topic, String value) {
    final c = _client;
    if (c == null || c.connectionStatus?.state != MqttConnectionState.connected) return;
    final b = MqttClientPayloadBuilder()..addString(value);
    c.publishMessage(topic, MqttQos.atLeastOnce, b.payload!);
  }

  void setFan(bool on) => _publish(kTopicFan, on ? 'ON' : 'OFF');
  void setLed(bool on) => _publish(kTopicLed, on ? 'ON' : 'OFF');
  void setAuto(bool on) => _publish(kTopicAuto, on ? 'ON' : 'OFF');

  @override
  void dispose() {
    disconnect();
    super.dispose();
  }
}
