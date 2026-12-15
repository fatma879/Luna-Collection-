import { createContext, useContext, useState, useEffect } from "react";
import api from "../api";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load: if a token exists, ask the server who we are
  useEffect(() => {
    const token = localStorage.getItem("luna_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem("luna_token"))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("luna_token", data.token);
    setUser(data.user);
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    saveSession(res.data);
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password });
    saveSession(res.data);
  };

  const logout = () => {
    localStorage.removeItem("luna_token");
    setUser(null);
  };

  const toggleWishlist = async (productId) => {
    const res = await api.post(`/wishlist/${productId}`);
    setUser({ ...user, wishlist: res.data });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, toggleWishlist }}>
      {children}
    </AuthContext.Provider>
  );
}