"use client";

import { useState, type FormEvent } from "react";
import {
  Sparkles,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      
    if (response.status === 429) {
    setError(
        "Too many login attempts. Please wait a minute before trying again."
    );
    return;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.success) {
    setError(data?.error || "Unable to sign in. Please try again.");
    return;
    }

      window.location.replace("/");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#101010] px-6 text-white">

      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-violet-600/[0.07] blur-[140px]" />
      </div>

      {/* Brand */}
      <div className="absolute left-6 top-7 flex items-center gap-2.5 sm:left-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10">
          <Sparkles size={19} className="text-violet-400" />
        </div>

        <span className="text-xl font-semibold tracking-tight">
          Creova
        </span>
      </div>

      {/* Login container */}
      <div className="relative w-full max-w-[400px] py-24">

        {/* Heading */}
        <div className="mb-9 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
            <Sparkles size={30} className="text-violet-400" />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome to Creova
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-zinc-500">
            Your ideas. Reimagined with AI.
          </p>
        </div>

        {/* Login form */}
        <form
          onSubmit={handleLogin}
          className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#161616] p-7"
        >
          <div>
            <h2 className="text-lg font-medium">
              Sign in
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Enter your credentials to access the workspace.
            </p>
          </div>

          {/* Username */}
          <div className="space-y-2">
            <label
              htmlFor="username"
              className="text-xs font-medium text-zinc-300"
            >
              Username
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#101010] px-3.5 focus-within:border-violet-500/50">
              <UserRound size={16} className="text-zinc-500" />

              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={256}
                required
                disabled={isLoading}
                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-600"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-xs font-medium text-zinc-300"
            >
              Password
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#101010] px-3.5 focus-within:border-violet-500/50">
              <LockKeyhole size={16} className="text-zinc-500" />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                maxLength={256}
                required
                disabled={isLoading}
                className="w-full min-w-0 bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-600"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="text-zinc-500 transition hover:text-white"
              >
                {showPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.08] p-3 text-xs text-red-400"
            >
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Sign-in button */}
          <button
            type="submit"
            disabled={isLoading || !username.trim() || !password}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-3 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Security information */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-600">
          <ShieldCheck size={14} />
          Secure access to your creative workspace
        </div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-6 text-center text-xs text-zinc-600">
        © 2026 Creova · AI Creative Studio
      </footer>
    </main>
  );
}