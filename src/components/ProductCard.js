import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useState } from "react";

/**
 * ProductCard - Component Con (Child)
 * 1. PROPS (Cha -> Con): Nhận `product` để hiển thị dữ liệu (read-only)
 * 2. CALLBACK (Con -> Cha): Gọi `onAddToCart(product)` khi bấm nút
 */
export default function ProductCard({ product, onAddToCart }) {
  const [selected, setSelected] = useState(false)

  return (
    <TouchableOpacity style={[styles.card, selected && styles.cardSelected]} activeOpacity={0.8} onPress={() => setSelected(!selected)}>
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{product.price.toLocaleString()} đ</Text>
      </View>

      {/* Khi người dùng bấm, gọi hàm callback do Cha truyền xuống */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => onAddToCart(product)}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>+ Thêm vào giỏ</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardSelected: {
    backgroundColor: "#f1f95cff",
  },
  infoContainer: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  price: {
    fontSize: 14,
    color: "#2E7D32",
    fontWeight: "bold",
    marginTop: 4,
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
