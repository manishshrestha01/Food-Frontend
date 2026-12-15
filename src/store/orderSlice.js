import { createSlice } from "@reduxjs/toolkit";
import API from "../http/index";
import { STATUS } from "../global/status/status";

const orderSlice = createSlice({
  name: "order",
  initialState: {
    data: [],
    selected: null,
    status: STATUS.LOADING,
    message: "",
  },
  reducers: {
    setOrders(state, action) {
      state.data = action.payload;
    },
    setSelected(state, action) {
      state.selected = action.payload;
    },
    setStatus(state, action) {
      state.status = action.payload;
    },
    setMessage(state, action) {
      state.message = action.payload;
    },
    clearOrders(state) {
      state.data = [];
      state.selected = null;
      state.status = STATUS.LOADING;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder.addCase("auth/clearAuth", (state) => {
      state.data = [];
      state.status = STATUS.LOADING;
      state.message = "";
    });
  },
});

export const { setOrders, setSelected, setStatus, setMessage, clearOrders } = orderSlice.actions;
export default orderSlice.reducer;

const errorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function fetchOrders() {
  return async function fetchOrdersThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await API.get("/api/orders");
      const orders = response.data?.data ?? [];
      dispatch(setOrders(Array.isArray(orders) ? orders : []));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      dispatch(setMessage(errorMessage(error, "Could not load your orders.")));
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function fetchOrder(orderId) {
  return async function fetchOrderThunk(dispatch) {
    if (!orderId) return { ok: false };
    try {
      const response = await API.get(`/api/order/${orderId}`);
      dispatch(setSelected(response.data?.data ?? null));
      return { ok: true };
    } catch (error) {
      const message = errorMessage(error, "Could not load the order.");
      dispatch(setMessage(message));
      return { ok: false, message };
    }
  };
}

export function deleteOrder(orderId) {
  return async function deleteOrderThunk(dispatch) {
    if (!orderId) return { ok: false };
    dispatch(setMessage(""));
    try {
      await API.delete(`/api/order/${orderId}`);
      await dispatch(fetchOrders());
      dispatch(setMessage("Order deleted."));
      return { ok: true };
    } catch (error) {
      const message = errorMessage(error, "Could not delete the order.");
      dispatch(setMessage(message));
      return { ok: false, message };
    }
  };
}

export function updateOrder(orderId, data) {
  return async function updateOrderThunk(dispatch) {
    if (!orderId) return { ok: false };
    dispatch(setMessage(""));
    try {
      await API.patch(`/api/order/${orderId}`, data);
      await dispatch(fetchOrders());
      dispatch(setMessage("Order updated."));
      return { ok: true };
    } catch (error) {
      const message = errorMessage(error, "Could not update the order.");
      dispatch(setMessage(message));
      return { ok: false, message };
    }
  };
}

export function cancelOrder(orderId) {
  return async function cancelOrderThunk(dispatch) {
    if (!orderId) return { ok: false };
    dispatch(setMessage(""));
    try {
      // The backend needs a status value in the body to cancel an order.
      await API.put(`/api/order/${orderId}`, { status: "pending" });
      await dispatch(fetchOrders());
      dispatch(setMessage("Order cancelled."));
      return { ok: true };
    } catch (error) {
      const message = errorMessage(error, "Could not cancel the order.");
      dispatch(setMessage(message));
      return { ok: false, message };
    }
  };
}
