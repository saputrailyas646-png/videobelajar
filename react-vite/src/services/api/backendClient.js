import axios from "axios";

// alamat server kita (dari file .env)
const backendClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 15000,
});

// sebelum setiap permintaan dikirim: kalau sudah login, tempelkan token
backendClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("videobelajar_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default backendClient;
