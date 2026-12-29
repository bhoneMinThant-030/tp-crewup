import { createContext } from "react";

// 1. The "box" that holds the logged-in user so any component can read it
const AuthContext = createContext(null);

export default AuthContext;
