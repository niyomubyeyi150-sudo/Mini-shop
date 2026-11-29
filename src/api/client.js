import axios from "axios";

export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
});

api.interceptors.request.use(
  (config) => {
    console.log("Sending request:", config.url);

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    console.log("Response received:", response.status);

    return response;
  },
  (error) => {
    console.error("API Error:", error.message);

    return Promise.reject(error);
  },
);
