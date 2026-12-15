import { createSlice } from "@reduxjs/toolkit";
import API from "../http/index";
import { STATUS } from "../global/status/status";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    status: null,
    message: "",
    token: localStorage.getItem("token") || null,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
    setStatus(state, action) {
      state.status = action.payload;
    },
    setMessage(state, action) {
      state.message = action.payload;
    },
    setToken(state, action) {
      state.token = action.payload;
    },
    clearAuth(state) {
      state.token = null;
      state.user = null;
      state.status = null;
      state.message = "";
      localStorage.removeItem("token");
    },
  },
});

export const { setUser, setStatus, setMessage, setToken, clearAuth } =
  authSlice.actions;
export default authSlice.reducer;

const errorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

export function registerUser(data) {
  return async function registerUserThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    dispatch(setMessage(""));
    try {
      const response = await API.post("/register", data);
      dispatch(setMessage(response.data?.message || "Account created."));
      dispatch(setStatus(STATUS.SUCCESS));
      return { ok: true };
    } catch (error) {
      dispatch(setMessage(errorMessage(error)));
      dispatch(setStatus(STATUS.ERROR));
      return { ok: false };
    }
  };
}

export function fetchProfile() {
  return async function fetchProfileThunk(dispatch) {
    try {
      const response = await API.get("/api/profile");
      dispatch(setUser(response.data?.data ?? null));
    } catch (error) {
      if (error?.response?.status === 401) {
        dispatch(clearAuth());
      }
    }
  };
}

export function loginUser(data) {
  return async function loginUserThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    dispatch(setMessage(""));
    try {
      const response = await API.post("/login", data);
      const token = response.data?.token;
      if (!token) throw new Error("The server did not send a login token.");
      localStorage.setItem("token", token);
      dispatch(setToken(token));
      await dispatch(fetchProfile());
      dispatch(setStatus(STATUS.SUCCESS));
      return { ok: true };
    } catch (error) {
      localStorage.removeItem("token");
      dispatch(setToken(null));
      dispatch(setMessage(errorMessage(error)));
      dispatch(setStatus(STATUS.ERROR));
      return { ok: false };
    }
  };
}

export function logout() {
  return function logoutThunk(dispatch) {
    dispatch(clearAuth());
  };
}

export function updateProfile(data) {
  return async function updateProfileThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await API.patch("/api/profile", data);
      dispatch(setUser(response.data?.data ?? null));
      dispatch(setStatus(STATUS.SUCCESS));
      return { ok: true };
    } catch (error) {
      dispatch(setMessage(errorMessage(error)));
      dispatch(setStatus(STATUS.ERROR));
      return { ok: false };
    }
  };
}
