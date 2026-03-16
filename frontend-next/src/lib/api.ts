import { API_BASE } from "./constants";

async function fetchWithAuth(path: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  
  const headers = {
    ...options.headers,
    "Content-Type": options.body instanceof FormData ? undefined : "application/json",
  };

  if (token) {
    (headers as any)["Authorization"] = `Bearer ${token}`;
  }

  // Remove Content-Type if it's FormData to let the browser set it with the boundary
  if (options.body instanceof FormData) {
    delete (headers as any)["Content-Type"];
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Network error" }));
    throw new Error(error.error || error.message || "Something went wrong");
  }

  return response.json();
}

export const api = {
  get: (path: string) => fetchWithAuth(path, { method: "GET" }),
  post: (path: string, body: any) =>
    fetchWithAuth(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
};
