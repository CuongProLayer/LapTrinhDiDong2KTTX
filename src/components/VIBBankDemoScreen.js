import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { deposit, withdraw, receiveScholarship, payTuition } from "../redux/bankSlice";

/**
 * DEMO REDUX TOOLKIT: MINH HỌA ỨNG DỤNG NGÂN HÀNG VIB
 * - useSelector: Đọc số dư tài khoản & lịch sử giao dịch từ Redux Store.
 * - useDispatch: Gọi nộp tiền, rút tiền, nhận học bổng, đóng học phí.
 */
export default function VIBBankDemoScreen() {
  // 1. Đọc State ngân hàng từ Redux Store
  const { balance, owner, accountNumber, history } = useSelector((state) => state.bank);

  // 2. Khởi tạo dispatch để gửi Action
  const dispatch = useDispatch();

  return (
    <ScrollView style={styles.container}>
      {/* Thẻ ATM VIB Ngân hàng */}
      <View style={styles.bankCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.logoText}>VIB Bank</Text>
          <Text style={styles.cardType}>DIGITAL CARD</Text>
        </View>

        <Text style={styles.balanceLabel}>SỐ DƯ KHẢ DỤNG (REDUX STATE)</Text>
        <Text style={styles.balanceValue}>{balance.toLocaleString()} VNĐ</Text>

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.cardHolderLabel}>CHỦ TÀI KHOẢN</Text>
            <Text style={styles.cardHolderName}>{owner}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.cardHolderLabel}>SỐ TÀI KHOẢN</Text>
            <Text style={styles.accountNo}>{accountNumber}</Text>
          </View>
        </View>
      </View>

      {/* Các phím giao dịch Dispatch Action */}
      <Text style={styles.sectionTitle}>⚡ THỰC HIỆN GIAO DỊCH (DISPATCH ACTIONS)</Text>

      <View style={styles.gridAction}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.btnIn]}
          onPress={() => dispatch(deposit(500000))}
        >
          <Text style={styles.actionText}>💵 +500K Nộp tiền</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.btnOut]}
          onPress={() => dispatch(withdraw(200000))}
        >
          <Text style={styles.actionText}>💸 -200K Rút ATM</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.gridAction}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.btnSpecialIn]}
          onPress={() => dispatch(receiveScholarship())}
        >
          <Text style={styles.actionText}>🎓 Nhận Học Bổng (+1Tr)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.btnSpecialOut]}
          onPress={() => dispatch(payTuition())}
        >
          <Text style={styles.actionText}>🏫 Nộp Học Phí (-2Tr)</Text>
        </TouchableOpacity>
      </View>

      {/* Lịch sử giao dịch */}
      <Text style={styles.sectionTitle}>📋 LỊCH SỬ GIAO DỊCH (STATE HISTORY)</Text>
      <View style={styles.historyContainer}>
        {history.map((item) => (
          <View key={item.id} style={styles.historyItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.historyTitle}>{item.title}</Text>
              <Text style={styles.historyTime}>{item.time}</Text>
            </View>
            <Text
              style={[
                styles.historyAmount,
                item.type === "IN" ? styles.textGreen : styles.textRed,
              ]}
            >
              {item.type === "IN" ? "+" : "-"}{item.amount.toLocaleString()} đ
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F1F5F9",
  },
  bankCard: {
    backgroundColor: "#0F172A",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#334155",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  logoText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#F59E0B", // VIB Amber / Gold
    letterSpacing: 1,
  },
  cardType: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "bold",
    letterSpacing: 1,
  },
  balanceLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  balanceValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginVertical: 6,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    paddingTop: 12,
  },
  cardHolderLabel: {
    fontSize: 9,
    color: "#64748B",
    fontWeight: "bold",
  },
  cardHolderName: {
    fontSize: 13,
    color: "#E2E8F0",
    fontWeight: "bold",
    marginTop: 2,
  },
  accountNo: {
    fontSize: 13,
    color: "#F59E0B",
    fontWeight: "600",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#475569",
    marginBottom: 10,
    marginTop: 6,
  },
  gridAction: {
    flexDirection: "row",
    marginBottom: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 4,
    elevation: 1,
  },
  btnIn: { backgroundColor: "#10B981" },
  btnOut: { backgroundColor: "#EF4444" },
  btnSpecialIn: { backgroundColor: "#3B82F6" },
  btnSpecialOut: { backgroundColor: "#8B5CF6" },
  actionText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },
  historyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E293B",
  },
  historyTime: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 2,
  },
  historyAmount: {
    fontSize: 14,
    fontWeight: "bold",
  },
  textGreen: { color: "#10B981" },
  textRed: { color: "#EF4444" },
});
