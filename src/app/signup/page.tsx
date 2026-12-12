"use client";

import { SignupForm } from "@/components/auth/AuthForms";

export default function SignupPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-tg-bg px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-tg-border bg-tg-sidebar p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Join DearMe</h1>
        <p className="mb-6 mt-1 text-sm text-tg-muted">
          Strict 18+ age check. No charges, ever.
        </p>
        <SignupForm />
      </div>
    </div>
  );
}
