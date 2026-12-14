import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/lib/auth";

export function isVerifiedAdminSession(
  user?: { email?: string | null; role?: string | null } | null
): boolean {
  if (!user || user.role !== "ADMIN") return false;
  const envAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (envAdmin) {
    return (user.email ?? "").trim().toLowerCase() === envAdmin;
  }
  return true;
}

export async function adminGuard() {
  const session = await getServerSession(authOptions);
  if (!isVerifiedAdminSession(session?.user)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
