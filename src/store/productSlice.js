import { createSlice } from "@reduxjs/toolkit";
import { STATUS } from "../global/status/status";
import API from "../http/index";

const productSlice = createSlice({
  name: "product",
  initialState: {
    data: [],
    status: STATUS.LOADING,
    selectedProduct: {},
    message: "",
  },
  reducers: {
    setProducts(state, action) {
      state.data = action.payload;
    },
    setStatus(state, action) {
      state.status = action.payload;
    },
    setSelectedProduct(state, action) {
      state.selectedProduct = action.payload;
    },
    setMessage(state, action) {
      state.message = action.payload;
    },
  },
});

export const { setProducts, setStatus, setSelectedProduct, setMessage } =
  productSlice.actions;
export default productSlice.reducer;

export function fetchProducts() {
  return async function fetchProductsThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await API.get("/api/products");
      const products = response.data?.data ?? response.data?.products ?? [];
      dispatch(setProducts(Array.isArray(products) ? products : []));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      // The backend answers 404 with an empty list when there are no products yet.
      if (error?.response?.status === 404) {
        dispatch(setProducts([]));
        dispatch(setStatus(STATUS.SUCCESS));
        return;
      }
      dispatch(setMessage(error?.response?.data?.message || "Could not load products."));
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function fetchSingleProduct(id) {
  return async function fetchSingleProductThunk(dispatch) {
    if (!id) return;
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await API.get(`/api/products/${id}`);
      dispatch(setSelectedProduct(response.data?.product ?? {}));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      dispatch(setMessage(error?.response?.data?.message || "Could not load this product."));
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function createReview({ productId, rating, comment }) {
  return async function createReviewThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      await API.post(`/api/reviews/${productId}`, { rating, comment });
      await dispatch(fetchSingleProduct(productId));
      dispatch(setMessage("Review posted."));
      dispatch(setStatus(STATUS.SUCCESS));
      return { ok: true };
    } catch (error) {
      const message =
        error?.response?.data?.message || "Could not post your review.";
      dispatch(setMessage(message));
      dispatch(setStatus(STATUS.ERROR));
      return { ok: false, message };
    }
  };
}
