"use client";

import { LoginForm } from "@/components/auth/AuthForms";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-tg-bg px-4">
      <div className="w-full max-w-md rounded-2xl border border-tg-border bg-tg-sidebar p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="mb-6 mt-1 text-sm text-tg-muted">
          Log in with email or phone. DearMe is free and 18+ only.
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
