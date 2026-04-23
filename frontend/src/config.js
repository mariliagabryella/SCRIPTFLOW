

export const API_BASE_URL = "http://localhost:3001/api";
export const SOCKET_URL   = "http://localhost:3001";
 
// apiFetch — fetch com credentials: "include" para enviar o cookie automaticamente
export function apiFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
}
 