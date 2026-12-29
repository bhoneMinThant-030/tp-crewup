import { useContext } from "react";
import AuthContext from "./AuthContext";

// Shortcut: const { user, login, logout } = useAuth();
const useAuth = () => useContext(AuthContext);

export default useAuth;
