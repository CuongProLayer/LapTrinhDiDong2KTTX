import { createSlice } from "@reduxjs/toolkit";

/**
 * BANK SLICE: Quản lý State cho Ngân hàng VIB
 * Ẩn dụ thực tế:
 * - State: Số dư tài khoản, tên chủ TK, lịch sử giao dịch.
 * - Reducers: Các quy trình xử lý nộp tiền, rút tiền, chuyển khoản.
 */
const bankSlice = createSlice({
  name: "bank",
  initialState: {
    owner: "NGUYEN VAN A (SINH VIEN)",
    accountNumber: "006704060012345",
    balance: 5000000, // 5,000,000 VNĐ
    history: [
      { id: 1, type: "IN", title: "Khởi tạo tài khoản VIB", amount: 5000000, time: "Hệ thống" }
    ],
  },
  reducers: {
    // 1. Nộp / Nhận tiền vào tài khoản
    deposit: (state, action) => {
      const amount = action.payload;
      state.balance += amount;
      state.history.unshift({
        id: Date.now(),
        type: "IN",
        title: `Nộp tiền vào TK (+${amount.toLocaleString()}đ)`,
        amount: amount,
        time: new Date().toLocaleTimeString("vi-VN"),
      });
    },

    // 2. Rút tiền / Chi tiêu
    withdraw: (state, action) => {
      const amount = action.payload;
      if (state.balance >= amount) {
        state.balance -= amount;
        state.history.unshift({
          id: Date.now(),
          type: "OUT",
          title: `Rút tiền ATM (-${amount.toLocaleString()}đ)`,
          amount: amount,
          time: new Date().toLocaleTimeString("vi-VN"),
        });
      }
    },

    // 3. Nhận Học Bổng (+1.000.000đ)
    receiveScholarship: (state) => {
      const amount = 1000000;
      state.balance += amount;
      state.history.unshift({
        id: Date.now(),
        type: "IN",
        title: "🎓 Nhận Thưởng Học Bổng Xuất Sắc",
        amount: amount,
        time: new Date().toLocaleTimeString("vi-VN"),
      });
    },

    // 4. Thanh toán Học Phí (-2.000.000đ)
    payTuition: (state) => {
      const tuitionFee = 2000000;
      if (state.balance >= tuitionFee) {
        state.balance -= tuitionFee;
        state.history.unshift({
          id: Date.now(),
          type: "OUT",
          title: "🏫 Nộp Học Phí Kỳ I",
          amount: tuitionFee,
          time: new Date().toLocaleTimeString("vi-VN"),
        });
      }
    },
  },
});

export const { deposit, withdraw, receiveScholarship, payTuition } = bankSlice.actions;
export default bankSlice.reducer;
