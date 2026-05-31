"use client";

import { useState } from "react";
import { Megaphone, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import { useStore } from "@/lib/store";

export function LoginScreen() {
  const login = useStore((s) => s.login);
  const logoText = useStore((s) => s.settings.logoText);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(false);
    const ok = await login(username, password);
    setLoading(false);
    if (!ok) setError(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-muted px-4">
      <form
        onSubmit={submit}
        className="card w-full max-w-sm animate-in p-7"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white">
            <Megaphone size={26} />
          </div>
          <h1 className="mt-4 text-xl font-extrabold">لوحة عملاء الإعلانات</h1>
          <p className="mt-1 text-sm text-content-muted">{logoText}</p>
        </div>

        <label className="label">اسم المستخدم</label>
        <input
          className="input mb-4"
          dir="ltr"
          autoComplete="username"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setError(false);
          }}
          placeholder="اسم المستخدم"
        />

        <label className="label">الرقم السري</label>
        <div className="relative mb-1">
          <input
            className="input pl-10"
            dir="ltr"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(false);
            }}
            placeholder="الرقم السري"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-content-muted hover:bg-surface-muted"
            aria-label={show ? "إخفاء" : "إظهار"}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-rose-500">
            <AlertCircle size={16} /> اسم المستخدم أو الرقم السري غير صحيح
          </p>
        )}

        <button type="submit" className="btn-brand mt-5 w-full" disabled={loading}>
          <LogIn size={18} /> {loading ? "جارٍ الدخول..." : "تسجيل الدخول"}
        </button>
      </form>
    </div>
  );
}
