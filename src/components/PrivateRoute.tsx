
import { Navigate, Outlet } from "react-router-dom";

function PrivateRoute() {
  const token = localStorage.getItem("iris_token");
  const refreshToken = localStorage.getItem("iris_refreshToken");

  if (!token && !refreshToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default PrivateRoute;
