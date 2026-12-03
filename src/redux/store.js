import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";
import bankReducer from "./bankSlice";

/**
 * REDUX STORE: Kho chứa State trung tâm duy nhất của ứng dụng.
 * Gom các Reducers (counter, bank) vào chung một Store.
 */
export const store = configureStore({
  reducer: {
    counter: counterReducer,
    bank: bankReducer,
  },
});
