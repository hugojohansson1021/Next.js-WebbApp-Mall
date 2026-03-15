// app/admin/layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AdminDashboardLayout from "./components/dashboard";
import InactivityLogout from "./components/InactivityLogout";


interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen">
      <InactivityLogout timeoutMinutes={10} />
      <AdminDashboardLayout session={session}>
        {children}
      </AdminDashboardLayout>
    </div>
  );
}