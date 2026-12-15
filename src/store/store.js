import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import orderReducer from "./orderSlice";
import productReducer from "./productSlice";
import authReducer from "./authSlice";

const store = configureStore({
    reducer: {
        cart: cartReducer,
        order: orderReducer,
        product: productReducer,
        auth: authReducer

    }
})

export default store;