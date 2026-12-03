import 'package:flutter/material.dart';

import 'mqtt_service.dart';

void main() => runApp(const IotApp());

class IotApp extends StatelessWidget {
  const IotApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'IoT MQTT',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: Colors.teal, useMaterial3: true),
      home: const HomePage(),
    );
  }
}

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final mqtt = MqttService();

  @override
  void initState() {
    super.initState();
    mqtt.connect();
  }

  @override
  void dispose() {
    mqtt.dispose();
    super.dispose();
  }

  // Man hinh cai dat ket noi: Host / Port / User / Pass (muc 3 trong so do cua thay)
  Future<void> openSettings() async {
    final host = TextEditingController(text: mqtt.host);
    final port = TextEditingController(text: mqtt.port.toString());
    final user = TextEditingController(text: mqtt.user);
    final pass = TextEditingController(text: mqtt.pass);

    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Ket noi MQTT Broker'),
        content: SingleChildScrollView(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            TextField(controller: host, decoration: const InputDecoration(labelText: 'Host')),
            TextField(
              controller: port,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Port (web: 8083, mobile/Windows: 1883)'),
            ),
            TextField(controller: user, decoration: const InputDecoration(labelText: 'Username')),
            TextField(controller: pass, obscureText: true, decoration: const InputDecoration(labelText: 'Password')),
          ]),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Huy')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Ket noi')),
        ],
      ),
    );

    if (ok == true) {
      mqtt.host = host.text.trim();
      mqtt.port = int.tryParse(port.text.trim()) ?? mqtt.port;
      mqtt.user = user.text.trim();
      mqtt.pass = pass.text;
      mqtt.connect();
    }
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: mqtt,
      builder: (context, _) {
        final fanOn = mqtt.fan == 'ON';
        final ledOn = mqtt.led == 'ON';

        return Scaffold(
          appBar: AppBar(
            title: const Text('Giam sat IoT - MQTT'),
            actions: [
              Icon(
                mqtt.connected ? Icons.cloud_done : Icons.cloud_off,
                color: mqtt.connected ? Colors.green : Colors.red,
              ),
              IconButton(onPressed: openSettings, icon: const Icon(Icons.settings)),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (mqtt.connecting) const LinearProgressIndicator(),
              if (mqtt.error != null)
                Card(
                  color: Colors.red.shade100,
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Text('${mqtt.error!}\n\nBam bieu tuong cai dat de sua host/port/user/pass.'),
                  ),
                ),
              Row(children: [
                Expanded(
                  child: _InfoCard(
                    icon: Icons.thermostat,
                    label: 'Nhiet do',
                    value: '${mqtt.temp ?? '--'} °C',
                    color: Colors.deepOrange,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _InfoCard(
                    icon: Icons.water_drop,
                    label: 'Do am',
                    value: '${mqtt.hum ?? '--'} %',
                    color: Colors.blue,
                  ),
                ),
              ]),
              const SizedBox(height: 12),
              Card(
                child: Column(children: [
                  SwitchListTile(
                    secondary: Icon(Icons.mode_fan_off, color: fanOn ? Colors.green : Colors.grey),
                    title: const Text('Quat'),
                    subtitle: Text(fanOn ? 'Dang bat' : 'Dang tat'),
                    value: fanOn,
                    onChanged: (mqtt.connected && !mqtt.auto) ? mqtt.setFan : null,
                  ),
                  SwitchListTile(
                    secondary: Icon(Icons.lightbulb, color: ledOn ? Colors.amber : Colors.grey),
                    title: const Text('Den LED'),
                    subtitle: Text(ledOn ? 'Dang bat' : 'Dang tat'),
                    value: ledOn,
                    onChanged: mqtt.connected ? mqtt.setLed : null,
                  ),
                  SwitchListTile(
                    secondary: const Icon(Icons.auto_mode),
                    title: const Text('Che do tu dong'),
                    subtitle: const Text('Nong qua 32°C tu bat quat, duoi 29°C tu tat'),
                    value: mqtt.auto,
                    onChanged: mqtt.connected ? mqtt.setAuto : null,
                  ),
                ]),
              ),
              const SizedBox(height: 12),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Text('Nhiet do (do) va do am (xanh) gan nhat', style: TextStyle(fontWeight: FontWeight.bold)),
                    const SizedBox(height: 12),
                    SizedBox(
                      height: 160,
                      width: double.infinity,
                      child: CustomPaint(painter: _ChartPainter(mqtt.tempHistory, mqtt.humHistory)),
                    ),
                  ]),
                ),
              ),
              const SizedBox(height: 12),
              Text(
                'Broker: ${mqtt.host}:${mqtt.port}   ·   ${mqtt.connected ? 'Da ket noi' : 'Chua ket noi'}',
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.grey),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _InfoCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;
  const _InfoCard({required this.icon, required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          Icon(icon, size: 32, color: color),
          const SizedBox(height: 8),
          Text(value, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.bold)),
          Text(label),
        ]),
      ),
    );
  }
}

class _ChartPainter extends CustomPainter {
  final List<double> temps;
  final List<double> hums;
  _ChartPainter(this.temps, this.hums);

  void _line(Canvas canvas, Size size, List<double> data, double min, double max, Color color) {
    if (data.length < 2) return;
    final paint = Paint()
      ..color = color
      ..strokeWidth = 3
      ..style = PaintingStyle.stroke;
    final path = Path();
    for (var i = 0; i < data.length; i++) {
      final x = i / (data.length - 1) * size.width;
      final y = size.height - (data[i] - min) / (max - min) * size.height;
      i == 0 ? path.moveTo(x, y) : path.lineTo(x, y);
    }
    canvas.drawPath(path, paint);
  }

  @override
  void paint(Canvas canvas, Size size) {
    _line(canvas, size, temps, 20, 45, Colors.deepOrange);
    _line(canvas, size, hums, 30, 100, Colors.blue);
  }

  @override
  bool shouldRepaint(covariant _ChartPainter old) => true;
}
