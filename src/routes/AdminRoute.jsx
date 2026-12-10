import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Wait until AuthContext finishes loading user data
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Allowed roles to access the /admin system
  const allowedRoles = ["admin", "director", "owner", "business_head", "hr", "employee"];
  
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />; // Normal users kicked out to home
  }

  return children ? children : <Outlet />;
};

export default AdminRoute;