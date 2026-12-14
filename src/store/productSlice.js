import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { STATUS } from "../global/status/status";
import API from "../http/index";

const productSlice = createSlice({
  name: "product",
  initialState: {
    data: [],
    status: STATUS.SUCCESS,
    selectedProduct: {},
  },
  reducers: {
    setProducts(state, action) {
        state.data= action.payload
    },
    setStatus(state, action) {
        state.status = action.payload;
    },
    setSelectedProduct(state, action) {
        state.selectedProduct = action.payload;
    }
  },
});

export const { setProducts, setStatus, setSelectedProduct } = productSlice.actions;
export default productSlice.reducer;

export function fetchProducts() {
  return async function fetchProductsThunk(dispatch, getState) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await axios.get("http://localhost:3000/api/products");
      dispatch(setProducts(response.data.data));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function fetchSingleProduct(id) {
  return async function fetchSingleProductThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await API.get(`products/${id}`);
      // console.log("Single product response:", response.data);
      dispatch(setSelectedProduct(response.data.product));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      console.log(error);
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

