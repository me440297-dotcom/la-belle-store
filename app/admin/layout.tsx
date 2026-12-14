import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/app/lib/auth";
import { isVerifiedAdminSession } from "@/app/lib/admin";
import AdminSidebar from "@/app/components/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  // Return 404 to non-admins so /admin is completely concealed from visitors and customer accounts
  if (!session || !isVerifiedAdminSession(session.user)) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <AdminSidebar />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
