// apps/frontend/src/lib/auth.ts
export function setToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
    window.dispatchEvent(new Event("token-changed")); // 🔔 Notify Navbar
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("token-changed")); // 🔔 Notify Navbar
  }
}
