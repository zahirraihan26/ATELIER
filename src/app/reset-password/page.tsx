"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

function ResetContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const token = sp.get("token") || "";
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm<{ password: string }>();

  const onSubmit = async (data: { password: string }) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: data.password }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Password reset successfully. Please sign in.");
        router.push("/login");
      } else {
        toast.error(json.error || "Reset failed. The link may have expired.");
      }
    } catch {
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <p className="text-center text-sm text-red-600 mt-20">Invalid or missing reset token.</p>;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl font-medium">New Password</h1>
          <p className="mt-2 text-sm text-stone-500">Enter a strong new password for your account</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-2">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              {...register("password")}
              className="w-full border border-stone-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-stone-900"
              placeholder="Minimum 8 characters"
            />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Updating..." : "Reset Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="p-16 text-center text-sm">Loading...</div>}><ResetContent /></Suspense>;
}
