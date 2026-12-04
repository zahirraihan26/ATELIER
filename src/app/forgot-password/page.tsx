"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm<{ email: string }>();

  const onSubmit = async (data: { email: string }) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        toast.error(json.error || "Request failed.");
      }
    } catch {
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        {submitted ? (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-2xl">✉️</div>
            <h2 className="font-serif text-2xl font-medium">Check your inbox</h2>
            <p className="text-sm text-stone-500">If an account exists for that email address, a password reset link has been sent. Check your spam folder if you don&apos;t see it.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-10">
              <h1 className="font-serif text-3xl font-medium">Reset Password</h1>
              <p className="mt-2 text-sm text-stone-500">Enter your email to receive a reset link</p>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  {...register("email")}
                  className="w-full border border-stone-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-stone-900"
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
