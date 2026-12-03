# Đồ án cuối kỳ: Hệ thống IoT giám sát nhiệt độ - độ ẩm và điều khiển quạt/đèn qua MQTT

## Kiến trúc (theo sơ đồ thầy vẽ)

```
DHT11/22 -> ESP32 --MQTT publish--> BROKER (topic) <--MQTT subscribe--> Server Node.js --> DB --> (Machine learning / Python)
              ^                        |                                    |
              |  relay -> LED/FAN      | MQTT trực tiếp                     | REST API
              +--- nhận lệnh ----------+                                    v
                                       v                                   Web (admin)
                                   App (60%, công tắc ON/OFF)
```

- ESP32 publish JSON `{"temp":35,"hum":30}` lên broker và nhận lệnh bật/tắt LED/quạt (qua relay).
- Server subscribe topic, lưu DB, mở REST API cho Web.
- **App kết nối thẳng vào broker bằng MQTT** (không đi qua server), có màn hình nhập Host / Port / User / Pass.
- Broker: tự lập trình bằng Node.js (mục ③ của thầy), có xác thực user/pass.

## Cấu trúc thư mục

| Thư mục/File | Vai trò |
|---|---|
| `broker/broker_local.js` | Broker MQTT tự lập trình (Aedes): TCP 1883, WebSocket 8083, có user/pass |
| `simulator/device_simulator.js` | ESP32 + DHT22 + relay giả lập |
| `server/server.js`, `server/db.js` | Subscribe MQTT, lưu DB, REST API, chế độ tự động |
| `web/index.html` | Web admin (server phục vụ tại `http://localhost:3000`) |
| `flutter_app/` | App Flutter kết nối MQTT trực tiếp |
| `config.js` | Topic, cổng, tài khoản broker, ngưỡng tự động |

Tài khoản broker mặc định: **admin / 123456** (đổi trong `config.js`).

## Topic MQTT

| Topic | Hướng | Giá trị |
|---|---|---|
| `iot/sensor` | ESP32 → broker | JSON `{"temp":35,"hum":30}` |
| `iot/device/fan` | app/server → ESP32 | `ON` / `OFF` |
| `iot/device/led` | app/server → ESP32 | `ON` / `OFF` |
| `iot/state/fan`, `iot/state/led` | ESP32 → broker (retain) | trạng thái hiện tại |
| `iot/config/auto` | app → server | `ON` / `OFF` bật chế độ tự động |
| `iot/state/auto` | server → broker (retain) | trạng thái chế độ tự động |

## REST API (cho Web)

| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/api/status` | Nhiệt độ, độ ẩm, trạng thái quạt/đèn, chế độ tự động |
| GET | `/api/history?limit=50` | Lịch sử đo |
| POST | `/api/control` | Body `{"device":"fan","state":"ON"}` |
| POST | `/api/auto` | Body `{"enabled":true}` |

## Cách chạy backend

Cần Node.js. Mở 3 terminal trong thư mục dự án:

```bash
npm install          # chỉ lần đầu

npm run broker       # terminal 1
npm run server       # terminal 2
npm run sim          # terminal 3
```

Mở `http://localhost:3000` để xem web admin.

**Test bằng MQTT Explorer:** tạo kết nối `mqtt://127.0.0.1:1883`, nhập **Username `admin`, Password `123456`**, Connect, subscribe `iot/#`.
Publish `ON` vào `iot/device/fan` để bật quạt.

**Database:** có MongoDB (`mongodb://127.0.0.1:27017`) thì server tự dùng; không có thì lưu file `server/data.json`.

## Chạy app Flutter

1. Vào thư mục `flutter_app`, chạy một lần: `flutter create .`
2. `flutter pub get`
3. Chạy:
   - Web: `flutter run -d edge` (hoặc `chrome`). App tự dùng WebSocket `localhost:8083`.
   - Windows: `flutter run -d windows`. App dùng TCP `localhost:1883`.
   - Android Emulator: `flutter run`, host mặc định `10.0.2.2`, cổng 1883.
   - Điện thoại thật: bấm biểu tượng ⚙ trong app, nhập IP máy tính (xem bằng `ipconfig`), cổng 1883.
4. Nếu sai user/pass hoặc broker chưa bật, app hiện ô đỏ. Bấm ⚙ để sửa Host / Port / User / Pass rồi Kết nối lại.

Nếu điện thoại không kết nối được: cho phép cổng 1883 và 3000 trong Windows Firewall.

## Chế độ tự động

Bật trên web hoặc app: nhiệt độ > 32°C tự bật quạt, < 29°C tự tắt (đổi trong `config.js`). Thiết bị giả lập mô phỏng quạt làm nhiệt độ giảm dần nên demo rất rõ.

## Chuyển sang broker Cloud (EMQX) hoặc ESP32 thật

- **EMQX Cloud:** tạo deployment, lấy Host/Port/User/Pass, rồi chạy server và simulator với biến môi trường, ví dụ:
  `set MQTT_URL=mqtt://<host>:1883` / `set MQTT_USER=...` / `set MQTT_PASS=...` (Windows CMD) rồi `npm run server`.
  Trong app chỉ cần đổi Host/Port/User/Pass ở màn hình ⚙ (với web dùng cổng WebSocket của EMQX, thường 8083).
- **ESP32 thật:** thay `simulator` bằng code Arduino (PubSubClient + DHT) publish JSON lên `iot/sensor` và subscribe `iot/device/fan`, `iot/device/led`. Broker, server, web, app không cần sửa.

## Mở rộng: Machine learning bằng Python (mũi tên DB → Python trên bảng)

Đọc dữ liệu từ `/api/history?limit=500` bằng Python, huấn luyện mô hình đơn giản (ví dụ hồi quy tuyến tính) để dự đoán nhiệt độ sắp tới.
