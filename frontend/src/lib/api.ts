import { API_BASE } from "./constants";

async function fetchWithAuth(path: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  
  const headers = {
    ...options.headers,
    "Content-Type": options.body instanceof FormData ? undefined : "application/json",
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  // Remove Content-Type if it's FormData to let the browser set it with the boundary
  if (options.body instanceof FormData) {
    delete (headers as Record<string, string>)["Content-Type"];
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user_email");
      // Use window.location as a last resort if state-based redirect fails
      if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
        window.location.href = "/login";
      }
    }
    const error = await response.json().catch(() => ({ error: "Network error" }));
    throw new Error(error.error || error.message || "Something went wrong");
  }

  return response.json();
}

export const api = {
  get: (path: string) => fetchWithAuth(path, { method: "GET" }),
  post: (path: string, body: unknown) =>
    fetchWithAuth(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
};
