import { Navigate } from "react-router-dom";
import { getStoredAdmin } from "@/lib/auth";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const isAdmin = getStoredAdmin();
  if (!isAdmin) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}
