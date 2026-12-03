import React from "react";
import { View, Text, StyleSheet } from "react-native";

/**
 * Cart - Component hiển thị giỏ hàng
 * PROPS (Cha -> Con): Nhận danh sách `cartItems` từ App
 */
export default function Cart({ cartItems }) {
  const total = cartItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <View style={styles.cart}>
      <Text style={styles.title}>🛒 Giỏ hàng ({cartItems.length} sản phẩm)</Text>
      {cartItems.length === 0 ? (
        <Text style={styles.empty}>Chưa có sản phẩm nào trong giỏ.</Text>
      ) : (
        cartItems.map((item, index) => (
          <Text key={index} style={styles.item}>
            • {item.name}: {item.price.toLocaleString()} đ
          </Text>
        ))
      )}
      <Text style={styles.total}>Tổng tiền: {total.toLocaleString()} đ</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cart: {
    padding: 14,
    backgroundColor: "#F1F5F9",
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#0F172A",
  },
  empty: {
    fontSize: 13,
    color: "#64748B",
    fontStyle: "italic",
  },
  item: {
    fontSize: 14,
    marginVertical: 2,
    color: "#334155",
  },
  total: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#DC2626",
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 6,
  },
});
