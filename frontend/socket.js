import { io } from "socket.io-client";
import { API_BASE_URL } from "./src/api.js";

const socket = io(import.meta.env.VITE_SOCKET_URL || API_BASE_URL || undefined, {
  autoConnect: false,
});

export default socket;