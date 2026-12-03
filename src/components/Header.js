import React from "react";
import { View, Text, StyleSheet } from "react-native";

/**
 * Header - Component hiển thị tiêu đề và giỏ hàng
 * PROPS (Cha -> Con): Nhận `cartCount` từ App truyền xuống
 */
export default function Header({ cartCount }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>🛍️ E-Commerce Store</Text>
      <Text style={styles.cartBadge}>🛒 Giỏ hàng: {cartCount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#1E293B",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  cartBadge: {
    color: "#38BDF8",
    fontSize: 15,
    fontWeight: "bold",
  },
});
