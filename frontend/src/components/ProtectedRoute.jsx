import { Navigate } from "react-router-dom";

// Redirects to Login if there is no token
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}
