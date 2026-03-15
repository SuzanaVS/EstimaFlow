// Estima_flow_2025/src/services/socket.js
import { io } from "socket.io-client";

// Conectar ao servidor Socket.IO
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3333";

export const socket = io(SOCKET_URL, {
  autoConnect: false, // Conectar manualmente quando necessário
  withCredentials: true,
  transports: ["websocket", "polling"],
});

// Logs de conexão
socket.on("connect", () => {});

socket.on("disconnect", () => {});

socket.on("connect_error", (error) => {
  console.warn("⚠️ Erro de conexão Socket.IO:", error.message);
});
