import 'package:mqtt_client/mqtt_browser_client.dart';
import 'package:mqtt_client/mqtt_client.dart';

MqttClient createMqttClient(String host, int port, String clientId) {
  final client = MqttBrowserClient('ws://$host', clientId);
  client.port = port;
  return client;
}
