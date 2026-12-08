
import { Navigate, Outlet } from "react-router-dom";

function GuestRoute() {
  const token = localStorage.getItem("iris_token");
  const refreshToken = localStorage.getItem("iris_refreshToken");

  if (token || refreshToken) {
    return <Navigate to="/chat" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
