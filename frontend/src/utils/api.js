const API = import.meta.env.VITE_API_URL || "/api";

export async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      body.detail ||
      Object.entries(body)
        .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(" ") : value}`)
        .join(" ");
    throw new Error(message || "Request failed.");
  }

  return response.status === 204 ? null : response.json();
}
