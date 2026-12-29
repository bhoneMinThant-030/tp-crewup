import { useState } from "react";
import AuthContext from "./AuthContext";

// localStorage key for the logged-in user
const STORAGE_KEY = "crewup-user";

// 1. Wraps the whole app (in main.jsx) and shares user, login and logout
const AuthProvider = ({ children }) => {
  // 2. Start with the user saved in localStorage, so a page refresh keeps you logged in.
  //    The function form runs only once, on the first render.
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  // 3. Save the user (without the password) in state and in localStorage
  const login = (userData) => {
    const safeUser = { ...userData }; // copy, so we don't change the original object
    delete safeUser.password;
    setUser(safeUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
  };

  // 4. Clear the user from state and localStorage
  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  // 5. Every component inside AuthProvider can now read these three values
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
