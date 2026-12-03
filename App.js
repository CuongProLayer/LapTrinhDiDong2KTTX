import React, { useState } from "react";
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Provider } from "react-redux";
import { store } from "./src/redux/store";
import Header from "./src/components/Header";
import ProductList from "./src/components/ProductList";
import Cart from "./src/components/Cart";
import ReduxDemoScreen from "./src/components/ReduxDemoScreen";
import VIBBankDemoScreen from "./src/components/VIBBankDemoScreen";
import { PRODUCTS } from "./src/data/mockProducts";

function MainApp() {
  // Trạng thái chuyển đổi Tab: "props", "redux", hoặc "bank"
  const [activeTab, setActiveTab] = useState("bank");
  const [cartItems, setCartItems] = useState([]);

  function handleAddToCart(product) {
    setCartItems((prev) => [...prev, product]);
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Thanh Navigation Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "props" && styles.activeTab]}
          onPress={() => setActiveTab("props")}
        >
          <Text style={[styles.tabText, activeTab === "props" && styles.activeTabText]}>
            📦 Props
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === "redux" && styles.activeTab]}
          onPress={() => setActiveTab("redux")}
        >
          <Text style={[styles.tabText, activeTab === "redux" && styles.activeTabText]}>
            ⚡ Counter
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === "bank" && styles.activeTab]}
          onPress={() => setActiveTab("bank")}
        >
          <Text style={[styles.tabText, activeTab === "bank" && styles.activeTabText]}>
            🏦 Ngân Hàng VIB
          </Text>
        </TouchableOpacity>
      </View>

      {/* Render nội dung màn hình theo Tab được chọn */}
      {activeTab === "props" ? (
        <>
          <Header cartCount={cartItems.length} />
          <View style={styles.content}>
            <ProductList products={PRODUCTS} onAddToCart={handleAddToCart} />
          </View>
          <Cart cartItems={cartItems} />
        </>
      ) : activeTab === "redux" ? (
        <ReduxDemoScreen />
      ) : (
        <VIBBankDemoScreen />
      )}
    </SafeAreaView>
  );
}

// Wrap toàn bộ Ứng dụng bằng Provider của Redux
export default function App() {
  return (
    <Provider store={store}>
      <MainApp />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    padding: 4,
    marginHorizontal: 12,
    marginTop: 12,
    marginBottom: 4,
    borderRadius: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontWeight: "600",
    color: "#64748B",
    fontSize: 13,
  },
  activeTabText: {
    color: "#4F46E5",
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    padding: 16,
  },
});


