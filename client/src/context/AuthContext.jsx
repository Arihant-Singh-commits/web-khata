import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("wk_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (shgId, memberId, password) => {
    const { data } = await api.post("/auth/login", { shgId, memberId, password });
    localStorage.setItem("wk_token", data.token);
    localStorage.setItem("wk_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const registerShg = async (payload) => {
    const { data } = await api.post("/auth/register-shg", payload);
    localStorage.setItem("wk_token", data.token);
    localStorage.setItem("wk_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("wk_token");
    localStorage.removeItem("wk_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, registerShg, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);