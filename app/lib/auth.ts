import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/app/lib/prisma";
import bcrypt from "bcryptjs";

function resolveEffectiveRole(email: string | null | undefined, dbRole: string): "ADMIN" | "CUSTOMER" {
  const envAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (envAdmin) {
    return email?.trim().toLowerCase() === envAdmin && dbRole === "ADMIN" ? "ADMIN" : "CUSTOMER";
  }
  return dbRole === "ADMIN" ? "ADMIN" : "CUSTOMER";
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions["adapter"],
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const inputEmail = credentials.email.trim().toLowerCase();
        const inputPass = credentials.password;

        const envAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const envPass = process.env.ADMIN_PASSWORD;

        // Direct .env Admin verification (guarantees .env ADMIN_EMAIL + ADMIN_PASSWORD work even before seed)
        if (envAdmin && envPass && inputEmail === envAdmin && inputPass === envPass) {
          const hashedPassword = await bcrypt.hash(envPass, 10);
          const adminUser = await prisma.user.upsert({
            where: { email: envAdmin },
            update: { role: "ADMIN", password: hashedPassword },
            create: {
              email: envAdmin,
              name: "Admin",
              password: hashedPassword,
              role: "ADMIN",
            },
          });
          return {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            role: "ADMIN",
          };
        }

        const user = await prisma.user.findUnique({
          where: { email: inputEmail },
        });

        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(inputPass, user.password);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: resolveEffectiveRole(user.email, user.role),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = resolveEffectiveRole(user.email, user.role ?? "CUSTOMER");
        token.id = user.id;
        token.email = user.email;
      } else {
        token.role = resolveEffectiveRole(token.email, String(token.role ?? "CUSTOMER"));
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = resolveEffectiveRole(token.email, String(token.role ?? "CUSTOMER"));
        session.user.id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
