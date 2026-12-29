import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../context/useAuth";

// Wraps pages that need login. Not logged in -> go to /login,
// and remember which page they wanted so Login can send them back.
const ProtectedRoute = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
