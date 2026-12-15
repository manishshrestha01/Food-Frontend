import { createSlice } from "@reduxjs/toolkit";
import API from "../http/index";
import { STATUS } from "../global/status/status";

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    status: STATUS.SUCCESS,
    message: "",
  },
  reducers: {
    setCart(state, action) {
      state.items = action.payload;
    },
    setStatus(state, action) {
      state.status = action.payload;
    },
    setMessage(state, action) {
      state.message = action.payload;
    },
    clearCart(state) {
      state.items = [];
      state.status = STATUS.SUCCESS;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder.addCase("auth/clearAuth", (state) => {
      state.items = [];
      state.status = STATUS.SUCCESS;
      state.message = "";
    });
  },
});

export const { setCart, setStatus, setMessage, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

// The backend cart keeps products, not quantities, so every line starts at 1.
function normalizeItem(product) {
  return {
    ...product,
    id: product?._id ?? product?.id,
    name: product?.productName ?? product?.name ?? "Untitled item",
    price: Number(product?.productPrice ?? product?.price ?? 0),
    image: product?.productImage ?? product?.image ?? "",
    max: Math.max(1, Number(product?.productQuantity) || 1),
    qty: 1,
  };
}

export function fetchCart() {
  return async function fetchCartThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await API.get("/api/carts");
      const items = Array.isArray(response.data?.cart) ? response.data.cart : [];
      dispatch(setCart(items.map(normalizeItem)));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      dispatch(setMessage(error?.response?.data?.message || "Could not load the cart."));
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function addToCart(product) {
  return async function addToCartThunk(dispatch) {
    const productId = product?._id ?? product?.id;
    if (!productId) return { ok: false };
    dispatch(setMessage(""));
    try {
      await API.post(`/api/cart/${productId}`);
      await dispatch(fetchCart());
      dispatch(setMessage(`${product?.productName ?? "Item"} added to your cart.`));
      return { ok: true };
    } catch (error) {
      dispatch(setMessage(error?.response?.data?.message || "Could not add the item to your cart."));
      return { ok: false };
    }
  };
}

export function removeFromCart(productId) {
  return async function removeFromCartThunk(dispatch) {
    if (!productId) return { ok: false };
    try {
      await API.delete(`/api/cart/${productId}`);
      await dispatch(fetchCart());
      return { ok: true };
    } catch (error) {
      dispatch(setMessage(error?.response?.data?.message || "Could not remove the item from your cart."));
      return { ok: false };
    }
  };
}
