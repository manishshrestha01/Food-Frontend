import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { STATUS } from "../global/status/status";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    data: [],
    status: null,
    token: localStorage.getItem("token") || null,
  },
  reducers: {
    setUsers(state, action) {
      state.data = action.payload;
    },
    setStatus(state, action) {
      state.status = action.payload;
    },
    setToken(state, action) {
      state.token = action.payload;
    },
  },
});

export const { setUsers, setStatus, setToken } = authSlice.actions;
export default authSlice.reducer;

export function registerUser(data) {
  return async function registerUserThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await axios.post("http://localhost:3000/register", data);
      dispatch(setUsers(response.data.data));
      dispatch(setStatus(STATUS.SUCCESS));
    } catch (error) {
      console.log(error);
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function loginUser(data) {
  return async function loginUserThunk(dispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const response = await axios.post("http://localhost:3000/login", data);
      if (response.status === 200) {
        const { token } = response.data;
        dispatch(setToken(token));
        localStorage.setItem("token", token);
        dispatch(setStatus(STATUS.SUCCESS));
      }
    } catch (error) {
      console.log(error);
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}