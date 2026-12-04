"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AppProviders";
import { useCartStore } from "@/store/cart.store";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const mergeGuestCartOnLogin = useCartStore((s) => s.mergeGuestCartOnLogin);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Registration failed.");
        return;
      }
      await mergeGuestCartOnLogin();
      await refreshUser();
      toast.success("Account created successfully!");
      router.push("/");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl font-medium">Create Account</h1>
          <p className="mt-2 text-sm text-stone-500">Join ATELIER for exclusive access and seamless checkout</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {[
            { name: "name", label: "Full Name", type: "text", placeholder: "Amina Rahman", autoComplete: "name" },
            { name: "email", label: "Email Address", type: "email", placeholder: "you@example.com", autoComplete: "email" },
            { name: "phone", label: "Phone Number (optional)", type: "tel", placeholder: "+880 17XX-XXXXXX", autoComplete: "tel" },
          ].map(({ name, label, type, placeholder, autoComplete }) => (
            <div key={name}>
              <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-2">{label}</label>
              <input
                type={type}
                autoComplete={autoComplete}
                {...register(name as keyof RegisterForm)}
                className="w-full border border-stone-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                placeholder={placeholder}
              />
              {errors[name as keyof RegisterForm] && (
                <p className="mt-1.5 text-xs text-red-600">{errors[name as keyof RegisterForm]?.message}</p>
              )}
            </div>
          ))}

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password")}
                className="w-full border border-stone-300 bg-white px-4 py-3 pr-11 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                placeholder="Minimum 8 characters"
              />
              <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-stone-900 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
