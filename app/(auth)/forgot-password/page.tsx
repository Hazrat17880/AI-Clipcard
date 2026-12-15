
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Film,
  Mail,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);

    try {
      // Connect your forgot-password API here.
      console.log("Password reset requested for:", email);

      setSubmitted(true);
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090f] px-4 py-12 text-white">
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-violet-700/20 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-blue-700/20 blur-[130px]" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
       

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-[#12121c]/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          {!submitted ? (
            <>
              {/* Icon */}
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
                  <Mail className="h-7 w-7 text-violet-400" />
                </div>
              </div>

              <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight">
                  Forgot password?
                </h1>

                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  No worries! Enter your registered email address and
                  we'll send you a link to reset your password.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Sending..." : "Send Reset Link"}

                  {!loading && (
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="py-5 text-center">
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-green-500/20 bg-green-500/10">
                  <CheckCircle2 className="h-8 w-8 text-green-400" />
                </div>
              </div>

              <h1 className="text-2xl font-bold">
                Check your email
              </h1>

              <p className="mt-3 text-sm leading-6 text-zinc-400">
                If an account exists for{" "}
                <span className="font-medium text-white">{email}</span>,
                you'll receive instructions to reset your password.
              </p>

              <button
                onClick={() => setSubmitted(false)}
                className="mt-6 text-sm font-medium text-violet-400 transition hover:text-violet-300"
              >
                Try another email
              </button>
            </div>
          )}

          {/* Back to Login */}
          <div className="mt-7 border-t border-white/10 pt-6">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          © {new Date().getFullYear()} AI Clipcard. All rights reserved.
        </p>
      </div>
    </main>
  );
}
