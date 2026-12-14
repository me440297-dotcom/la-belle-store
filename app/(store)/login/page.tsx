"use client";

import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageProvider";

export default function LoginPage() {
  const { data: session } = useSession();
  const { t } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  if (session?.user) {
    const isAdmin = (session.user as { role?: string }).role === "ADMIN";
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-brand-ivory px-4 py-12">
        <div className="bg-white p-8 md:p-10 rounded-xl shadow-sm w-full max-w-md border border-gray-100 text-center space-y-5">
          <h1 className="text-3xl font-serif">{t.auth.signedInAs}</h1>
          <p className="font-semibold text-lg">{session.user.name || session.user.email}</p>
          <p className="text-xs text-gray-500">{session.user.email}</p>

          <div className="space-y-3 pt-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="block w-full bg-black text-white py-3 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800"
              >
                {t.nav.admin}
              </Link>
            )}
            <Link
              href="/shop"
              className="block w-full border border-gray-300 py-3 rounded-lg text-xs font-bold uppercase tracking-widest hover:border-black"
            >
              {t.nav.shop}
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full text-red-600 text-xs font-semibold py-2 hover:underline"
            >
              {t.auth.signOut}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    if (!isLogin) {
      try {
        const reg = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        if (!reg.ok) {
          const data = await reg.json().catch(() => ({}));
          setError(data.error || "Could not create the account");
          setBusy(false);
          return;
        }
      } catch {
        setError("Network error. Please try again.");
        setBusy(false);
        return;
      }
    }

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    setBusy(false);

    if (res?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-brand-ivory px-4 py-12">
      <div className="bg-white p-8 md:p-12 rounded-xl shadow-sm w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif mb-2">
            {isLogin ? t.auth.welcomeBack : t.auth.createAccount}
          </h1>
          <p className="text-sm text-gray-500">
            {isLogin ? t.auth.signInSub : t.auth.registerSub}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">{t.auth.fullName}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-black transition-colors"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">{t.auth.email}</label>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-black transition-colors"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">{t.auth.password}</label>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-black transition-colors"
              placeholder="••••••••"
              required
              minLength={isLogin ? undefined : 8}
            />
            {!isLogin && <p className="text-xs text-gray-400 mt-1">{t.auth.minPass}</p>}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-black text-white py-4 rounded-lg font-semibold text-xs uppercase tracking-widest hover:bg-gray-800 transition-colors mt-2 disabled:opacity-60"
          >
            {busy ? t.auth.pleaseWait : isLogin ? t.auth.signIn : t.auth.register}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          {isLogin ? t.auth.noAccount : t.auth.hasAccount}{" "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="font-semibold text-black underline hover:text-gray-700"
          >
            {isLogin ? t.auth.register : t.auth.signIn}
          </button>
        </div>
      </div>
    </div>
  );
}
