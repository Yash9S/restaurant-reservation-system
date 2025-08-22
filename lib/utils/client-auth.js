// Client-side authentication utilities
export const getAuthData = () => {
  if (typeof window === "undefined") {
    return { user: null, token: null, isAuthenticated: false };
  }

  try {
    const userStr = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!userStr || !token) {
      return { user: null, token: null, isAuthenticated: false };
    }

    const user = JSON.parse(userStr);
    return { user, token, isAuthenticated: true };
  } catch (error) {
    console.error("Error parsing auth data:", error);
    // Clear invalid data
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return { user: null, token: null, isAuthenticated: false };
  }
};

export const clearAuthData = () => {
  if (typeof window === "undefined") return;

  localStorage.removeItem("user");
  localStorage.removeItem("token");
};

export const setAuthData = (user, token) => {
  if (typeof window === "undefined") return;

  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("token", token);
};

export const isTokenExpired = (token) => {
  if (!token) {
    console.log("Token expiration check: No token provided");
    return true;
  }

  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      console.log("Token expiration check: Invalid token format");
      return true;
    }

    const payload = JSON.parse(atob(parts[1]));
    const now = Date.now() / 1000;
    const isExpired = payload.exp < now;

    console.log("Token expiration check:");
    console.log("- Token expires at:", new Date(payload.exp * 1000));
    console.log("- Current time:", new Date(now * 1000));
    console.log("- Is expired?", isExpired);

    return isExpired;
  } catch (error) {
    console.error("Error checking token expiration:", error);
    return true;
  }
};
