"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { maxDobForAdult } from "@/lib/age";
import { useAppStore } from "@/store/useAppStore";
import type { Gender } from "@/types";

export function SignupForm() {
  const router = useRouter();
  const signup = useAppStore((s) => s.signup);
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    phone: "",
    password: "",
    dob: "",
    gender: "woman" as Gender,
    city: "",
    confirmAdult: false,
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signup({ ...form, method });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace("/discover");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="flex rounded-xl bg-tg-chip p-1 text-sm">
        {(["email", "phone"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethod(m)}
            className={`flex-1 rounded-lg py-2 capitalize ${method === m ? "bg-tg-sidebar shadow" : "text-tg-muted"}`}
          >
            {m}
          </button>
        ))}
      </div>
      <Input
        placeholder="Display name"
        value={form.displayName}
        onChange={(e) => setForm({ ...form, displayName: e.target.value })}
        required
      />
      {method === "email" ? (
        <Input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
      ) : (
        <Input
          type="tel"
          placeholder="Phone (+919876543210)"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />
      )}
      <Input
        type="password"
        placeholder="Password (min 6 characters)"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />
      <label className="block text-sm text-tg-muted">
        Date of birth (18+ verification)
        <Input
          type="date"
          className="mt-1"
          max={maxDobForAdult()}
          value={form.dob}
          onChange={(e) => setForm({ ...form, dob: e.target.value })}
          required
        />
      </label>
      <select
        value={form.gender}
        onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
        className="w-full rounded-xl border border-tg-border bg-tg-input px-3 py-2.5 text-sm"
      >
        <option value="woman">Woman</option>
        <option value="man">Man</option>
        <option value="nonbinary">Non-binary</option>
      </select>
      <Input
        placeholder="City"
        value={form.city}
        onChange={(e) => setForm({ ...form, city: e.target.value })}
      />
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={form.confirmAdult}
          onChange={(e) => setForm({ ...form, confirmAdult: e.target.checked })}
        />
        I confirm I am 18 or older and this platform is for adults only.
      </label>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account..." : "Create free account"}
      </Button>
      <p className="text-center text-sm text-tg-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-tg-accent">
          Log in
        </Link>
      </p>
    </form>
  );
}

export function LoginForm() {
  const router = useRouter();
  const login = useAppStore((s) => s.login);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login({ identifier, password });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace("/discover");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Input
        placeholder="Email"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        required
      />
      <Input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Logging in..." : "Log in"}
      </Button>
      <p className="text-center text-sm text-tg-muted">
        New here?{" "}
        <Link href="/signup" className="text-tg-accent">
          Create a free account
        </Link>
      </p>
    </form>
  );
}