import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { increment, decrement, incrementByAmount, reset } from "../redux/counterSlice";

/**
 * REDUX DEMO SCREEN
 * Màn hình demo ngắn gọn minh họa cách truy xuất và cập nhật State qua Redux Toolkit
 */
export default function ReduxDemoScreen() {
  // 1. Lấy dữ liệu state từ Redux Store bằng `useSelector`
  const count = useSelector((state) => state.counter.value);

  // 2. Lấy hàm `dispatch` để gửi các Action lên Redux Store
  const dispatch = useDispatch();

  return (
    <View style={styles.container}>
      {/* Tiêu đề Màn hình */}
      <View style={styles.cardHeader}>
        <Text style={styles.badgeText}>⚡ REDUX TOOLKIT DEMO</Text>
        <Text style={styles.subTitle}>Quản lý State tập trung - Không cần truyền Props</Text>
      </View>

      {/* Hiển thị State từ Redux */}
      <View style={styles.counterBox}>
        <Text style={styles.counterLabel}>Giá trị State (Redux Counter):</Text>
        <Text style={styles.counterValue}>{count}</Text>
      </View>

      {/* Các nút Dispatch Action */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnDanger]}
          onPress={() => dispatch(decrement())}
        >
          <Text style={styles.btnText}>- 1</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.btnSuccess]}
          onPress={() => dispatch(increment())}
        >
          <Text style={styles.btnText}>+ 1</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.btnPrimary]}
          onPress={() => dispatch(incrementByAmount(5))}
        >
          <Text style={styles.btnText}>+ 5</Text>
        </TouchableOpacity>
      </View>

      {/* Nút Reset */}
      <TouchableOpacity
        style={[styles.btn, styles.btnReset]}
        onPress={() => dispatch(reset())}
      >
        <Text style={styles.btnResetText}>🔄 Reset về 0</Text>
      </TouchableOpacity>

      {/* Ghi chú hướng dẫn nhanh */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>💡 Tóm tắt kiến thức Redux Toolkit:</Text>
        <Text style={styles.infoLine}>• `useSelector`: Đọc biến state từ Redux Store.</Text>
        <Text style={styles.infoLine}>• `useDispatch`: Bắn Action thay đổi state.</Text>
        <Text style={styles.infoLine}>• `createSlice`: Nơi chứa Reducer & tự sinh Action.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F8FAFC",
  },
  cardHeader: {
    backgroundColor: "#4F46E5",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  badgeText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 4,
  },
  subTitle: {
    color: "#E0E7FF",
    fontSize: 12,
  },
  counterBox: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  counterLabel: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 8,
  },
  counterValue: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#4F46E5",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 4,
  },
  btnDanger: { backgroundColor: "#EF4444" },
  btnSuccess: { backgroundColor: "#10B981" },
  btnPrimary: { backgroundColor: "#3B82F6" },
  btnReset: {
    backgroundColor: "#E2E8F0",
    paddingVertical: 10,
    marginHorizontal: 4,
    marginTop: 4,
  },
  btnText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  btnResetText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 14,
  },
  infoBox: {
    marginTop: 20,
    padding: 14,
    backgroundColor: "#EFF6FF",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
  },
  infoTitle: {
    fontWeight: "bold",
    color: "#1E40AF",
    marginBottom: 6,
  },
  infoLine: {
    fontSize: 13,
    color: "#1E3A8A",
    marginVertical: 2,
  },
});
