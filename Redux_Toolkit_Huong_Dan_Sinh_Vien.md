# 📚 Tài Liệu Hướng Dẫn Redux Toolkit (Dành Cho Sinh Viên)

Tài liệu này giúp các bạn sinh viên nắm vững **Redux Toolkit (RTK)** trong React / React Native một cách nhanh chóng, dễ hiểu nhất thông qua ẩn dụ thực tế và mã nguồn thực tiễn.

---

## 1. 💡 Tại Sao Cần Redux Toolkit? (Vấn Đề & Giải Pháp)

### ❌ Vấn đề: Truyền dữ liệu kiểu truyền thống (Props Drilling)
Khi ứng dụng phình to ra có hàng chục Component:
- **Component Cha** (App) phải quản lý State.
- Nếu **Component Con ở tầng thứ 5** muốn dùng hoặc đổi State đó, ta phải truyền Props liên tục qua tầng 1 ➡️ tầng 2 ➡️ tầng 3 ➡️ tầng 4 ➡️ tầng 5.
- 👉 **Hậu quả:** Code bị rối ("Prop Drilling"), khó bảo trì, dễ lỗi.

```
App (State) ──> Header ──> Nav ──> UserProfile ──> Avatar (Dùng State)
```

### ✅ Giải pháp: Redux Toolkit (Quản lý State tập trung)
Redux Toolkit tạo ra một **Kho lưu trữ trung tâm (Redux Store)** nằm độc lập ngoài cây Component. 
- Bất kỳ Component nào muốn đọc dữ liệu ➡️ **Vào thẳng Store lấy (`useSelector`)**.
- Bất kỳ Component nào muốn thay đổi dữ liệu ➡️ **Gửi yêu cầu tới Store (`useDispatch`)**.

```
                 ┌───────────────────────────┐
                 │    REDUX STORE (Tập trung)│
                 └─────────────┬─────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
     Component Header                      Component ProductCard
 (Lấy số lượng giỏ hàng)                    (Thêm sản phẩm vào giỏ)
```

---

## 2. 🏪 Ví Dụ Ẩn Dụ Thực Tế: "Ngân Hàng VIB"

Hãy hình dung Redux Toolkit giống như một hệ thống Ngân hàng:

| Khái niệm Redux | Ẩn dụ thực tế | Vai trò trong Code |
| :--- | :--- | :--- |
| **State** | **Số dư tài khoản** (VD: 1.000.000đ) | Dữ liệu ứng dụng cần quản lý. |
| **Redux Store** | **Hệ thống két sắt Ngân hàng** | Nơi lưu giữ tất cả State tập trung. |
| **Action** | **Tờ phiếu Nộp / Rút tiền** | Yêu cầu muốn thay đổi State (VD: "Tăng count", "Thêm giỏ hàng"). |
| **Reducer** | **Máy đếm tiền / Quy trình ngân hàng** | Hàm xử lý tính toán lại số dư mới. |
| **`useSelector`** | **Ứng dụng Mobile Banking** | Giúp Sinh viên soi số dư tài khoản của mình. |
| **`useDispatch`** | **Nhân viên giao dịch** | Người tiếp nhận phiếu yêu cầu và chuyển cho máy xử lý. |

---

## 3. 🔄 Luồng Dữ Liệu Trong Redux Toolkit (Data Flow)

```mermaid
graph TD
    A["📱 Component UI (ReduxDemoScreen)"] -- "1. dispatch(increment())" --> B["⚙️ Reducer (counterSlice)"]
    B -- "2. Cập nhật state.value += 1" --> C["📦 Redux Store"]
    C -- "3. useSelector() nhận state mới" --> A
```

---

## 4. 🛠️ 3 Bước Đơn Giản Để Cấu Hình Redux Toolkit

### Bước 1: Tạo Slice (`src/redux/counterSlice.js`)
*Slice là nơi vừa khai báo biến State vừa viết các logic thay đổi state.*

```javascript
import { createSlice } from "@reduxjs/toolkit";

const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 }, // 1. Khai báo State ban đầu
  reducers: {
    // 2. Viết các hàm thay đổi State
    increment: (state) => {
      state.value += 1;
    },
    decrement: (state) => {
      state.value -= 1;
    },
    incrementByAmount: (state, action) => {
      state.value += action.payload; // payload là giá trị truyền vào
    },
    reset: (state) => {
      state.value = 0;
    },
  },
});

// Export Action Creators để Component dùng `dispatch`
export const { increment, decrement, incrementByAmount, reset } = counterSlice.actions;

// Export Reducer để gắn vào Store
export default counterSlice.reducer;
```

---

### Bước 2: Tạo Store Trung Tâm (`src/redux/store.js`)
*Store gom tất cả các Slice lại thành kho tổng.*

```javascript
import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export const store = configureStore({
  reducer: {
    counter: counterReducer, // Đăng ký slice counter vào store
  },
});
```

---

### Bước 3: Bọc Ứng Dụng Với `<Provider>` (`App.js`)
*Giúp tất cả các Component con bên trong truy cập được vào Redux Store.*

```javascript
import React from "react";
import { Provider } from "react-redux";
import { store } from "./src/redux/store";
import ReduxDemoScreen from "./src/components/ReduxDemoScreen";

export default function App() {
  return (
    // Bọc ứng dụng trong Provider
    <Provider store={store}>
      <ReduxDemoScreen />
    </Provider>
  );
}
```

---

## 5. 🎯 Cách Dụng Redux Trong Component (2 Hook Cần Nhớ)

Sinh viên chỉ cần nhớ **đúng 2 Hook** khi viết Component:

```javascript
import React from "react";
import { View, Text, Button } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { increment, decrement } from "../redux/counterSlice";

export default function ReduxDemoScreen() {
  // HOOK 1: useSelector -> Dùng để ĐỌC dữ liệu từ Store
  const count = useSelector((state) => state.counter.value);

  // HOOK 2: useDispatch -> Dùng để BẮN ACTION thay đổi dữ liệu
  const dispatch = useDispatch();

  return (
    <View>
      {/* Hiển thị dữ liệu đếm */}
      <Text>Số hiện tại: {count}</Text>

      {/* Gọi dispatch khi bấm nút */}
      <Button title="Tăng 1" onPress={() => dispatch(increment())} />
      <Button title="Giảm 1" onPress={() => dispatch(decrement())} />
    </View>
  );
}
```

---

## ⚡ Bảng Tóm Tắt Nhanh (Cheatsheet)

| Bạn muốn làm gì? | Dùng hàm / Hook nào? | Ví dụ mẫu |
| :--- | :--- | :--- |
| **Đọc biến `count`** | `useSelector` | `const count = useSelector(state => state.counter.value)` |
| **Tạo bộ gửi lệnh** | `useDispatch` | `const dispatch = useDispatch()` |
| **Gửi lệnh tăng 1** | `dispatch(action)` | `dispatch(increment())` |
| **Gửi lệnh kèm dữ liệu** | `dispatch(action(data))` | `dispatch(incrementByAmount(5))` |

---

> [!TIP]
> **Lời khuyên khi đi thi / làm Đồ án:**
> Redux Toolkit đã lược bỏ những sự rườm rà của Redux cũ (không cần viết action types thủ công, không cần `switch-case` rắc rối). Nhớ bộ 3: **`createSlice`** ➔ **`configureStore`** ➔ **`useSelector / useDispatch`** là bạn đã nắm chắc 90% kiến thức!
