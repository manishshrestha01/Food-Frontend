import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:3000/api", // Replace with your API base URL
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    }
})

export default API;