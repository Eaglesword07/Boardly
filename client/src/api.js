const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

async function request(path, { method = "GET", body } = {}) {
  const headers = {};

  const token = localStorage.getItem("token");
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.error ?? "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  register: (email, name, password) =>
    request("/api/auth/register", { method: "POST", body: { email, name, password } }),
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", body: { email, password } }),
  getBoards: () => request("/api/boards"),
  createBoard: (title) =>
    request("/api/boards", { method: "POST", body: { title } }),
  getBoard: (id) => request(`/api/boards/${id}`),
};