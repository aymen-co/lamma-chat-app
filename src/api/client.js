// Thin client for the Lamma API (server/). In development Vite proxies /api to
// http://localhost:4000 (see vite.config.ts). Set VITE_API_URL to point the
// app at another host. When the API cannot be reached, request() throws an
// ApiError with status 0 and the app falls back to its static preview data.

const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "lamma_token";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const session = {
  get() { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set(token) { try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage unavailable */ } },
  clear() { try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ } },
};

async function request(path, { method = "GET", body } = {}) {
  const token = session.get();
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: { ...(body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "unreachable");
  }
  // A static host answers /api/* with HTML (or a 404 page): treat it as "no API".
  if (!(res.headers.get("content-type") || "").includes("application/json")) throw new ApiError(0, "unreachable");
  const data = await res.json();
  if (!res.ok) throw new ApiError(res.status, data.error || "Request failed");
  return data;
}

const post = (path, body) => request(path, { method: "POST", body: body || {} });

export const api = {
  health: () => request("/health"),
  requestOtp: (phone) => post("/auth/request-otp", { phone }),
  verifyOtp: (phone, code) => post("/auth/verify-otp", { phone, code }),
  bootstrap: () => request("/bootstrap"),
  updateMe: (patch) => request("/me", { method: "PUT", body: patch }),

  createRoom: (data) => post("/rooms", data),
  updateRoom: (id, patch) => request(`/rooms/${id}`, { method: "PATCH", body: patch }),
  deleteRoom: (id) => request(`/rooms/${id}`, { method: "DELETE" }),
  joinRoom: (id, password) => post(`/rooms/${id}/join`, password ? { password } : {}),
  leaveRoom: (id) => post(`/rooms/${id}/leave`),
  sendMessage: (id, text, replyTo) => post(`/rooms/${id}/messages`, { text, replyTo }),
  deleteMessage: (id, messageId) => request(`/rooms/${id}/messages/${messageId}`, { method: "DELETE" }),
  react: (id, messageId, emoji) => post(`/rooms/${id}/messages/${messageId}/reactions`, { emoji }),
  pin: (id, messageId) => request(`/rooms/${id}/pin`, { method: "PUT", body: { messageId } }),
  changeRole: (id, userId, role) => request(`/rooms/${id}/participants/${userId}`, { method: "PATCH", body: { role } }),
  removeParticipant: (id, userId) => request(`/rooms/${id}/participants/${userId}`, { method: "DELETE" }),
  reportRoom: (id, reason, details) => post(`/rooms/${id}/report`, { reason, details }),

  friendRequest: (id) => post(`/users/${id}/friend-request`),
  friendAccept: (id) => post(`/users/${id}/friend-accept`),
  friendReject: (id) => post(`/users/${id}/friend-reject`),
  removeFriend: (id) => request(`/users/${id}/friend`, { method: "DELETE" }),
  follow: (id) => request(`/users/${id}/follow`, { method: "PUT" }),
  unfollow: (id) => request(`/users/${id}/follow`, { method: "DELETE" }),
  block: (id) => request(`/users/${id}/block`, { method: "PUT" }),
  unblock: (id) => request(`/users/${id}/block`, { method: "DELETE" }),
  reportUser: (id, reason, details) => post(`/users/${id}/report`, { reason, details }),

  openConversation: (userId) => post("/conversations", { userId }),
  sendDM: (id, text) => post(`/conversations/${id}/messages`, { text }),
  readConversation: (id) => post(`/conversations/${id}/read`),

  markAllNotificationsRead: () => post("/notifications/read-all"),
  markNotificationRead: (id) => post(`/notifications/${id}/read`),
};
