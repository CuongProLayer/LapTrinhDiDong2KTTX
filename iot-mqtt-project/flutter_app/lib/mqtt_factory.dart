// Chon dung loai client theo nen tang:
// - Web (Edge/Chrome): MqttBrowserClient, di qua WebSocket (cong 8083)
// - Android / iOS / Windows: MqttServerClient, di qua TCP (cong 1883)
export 'mqtt_factory_io.dart' if (dart.library.js_interop) 'mqtt_factory_web.dart';
