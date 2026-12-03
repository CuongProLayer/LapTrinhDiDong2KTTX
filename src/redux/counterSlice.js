import { createSlice } from "@reduxjs/toolkit";

/**
 * REDUX SLICE: Định nghĩa State ban đầu và các Reducer (xử lý logic)
 * Redux Toolkit tự động tạo ra Action Creators tương ứng từ tên của reducers.
 */
const counterSlice = createSlice({
  name: "counter",
  initialState: {
    value: 0,
  },
  reducers: {
    // Tăng 1 đơn vị
    increment: (state) => {
      // Redux Toolkit cho phép thay đổi trực tiếp nhờ tích hợp sẵn Immer JS
      state.value += 1;
    },
    // Giảm 1 đơn vị
    decrement: (state) => {
      state.value -= 1;
    },
    // Tăng theo số lượng tùy chọn (payload)
    incrementByAmount: (state, action) => {
      state.value += action.payload;
    },
    // Đặt lại về 0
    reset: (state) => {
      state.value = 0;
    },
  },
});

// Export các Action Creators để Component gọi qua `dispatch`
export const { increment, decrement, incrementByAmount, reset } = counterSlice.actions;

// Export Reducer mặc định để đăng ký vào Redux Store
export default counterSlice.reducer;
