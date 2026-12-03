// Bỏ qua lỗi xung đột từ các Browser Extension ví tiền điện tử (MetaMask, Phantom,...) khi chạy Web
if (typeof window !== 'undefined') {
  const originalDefineProperty = Object.defineProperty;
  Object.defineProperty = function (obj, prop, descriptor) {
    if (obj === window && prop === 'ethereum') {
      try {
        return originalDefineProperty.apply(this, arguments);
      } catch (e) {
        return obj;
      }
    }
    return originalDefineProperty.apply(this, arguments);
  };
}

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);

