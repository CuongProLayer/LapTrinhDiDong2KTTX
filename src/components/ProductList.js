import React from "react";
import { FlatList } from "react-native";
import ProductCard from "./ProductCard";

/**
 * ProductList - Component Cha của ProductCard
 * 1. PROPS (Cha -> Con): Nhận danh sách `products`
 * 2. CALLBACK (Con -> Cha): Truyền tiếp hàm `onAddToCart` xuống ProductCard
 */
export default function ProductList({ products, onAddToCart }) {
  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          onAddToCart={onAddToCart}
        />
      )}
    />
  );
}
