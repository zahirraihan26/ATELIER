"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ProfilePageShell } from "@/components/dashboard/CustomerDashboardLayout";
import { useAuth } from "@/components/providers/AppProviders";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || "", phone: user?.phone || "" },
  });

  const { register: regPassword, handleSubmit: handlePassword, reset: resetPassword, formState: { errors: passwordErrors } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileForm) => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        await refreshUser();
        toast.success("Profile updated successfully.");
      } else {
        toast.error(json.error || "Update failed.");
      }
    } catch { toast.error("Network error."); }
    finally { setSavingProfile(false); }
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        resetPassword();
        toast.success("Password changed successfully.");
      } else {
        toast.error(json.error || "Password change failed.");
      }
    } catch { toast.error("Network error."); }
    finally { setSavingPassword(false); }
  };

  return (
    <ProfilePageShell title="My Profile">
      <div className="space-y-8">
        {/* Profile Info */}
        <div className="bg-white border border-stone-200 p-6">
          <h2 className="text-xs uppercase tracking-[0.14em] font-semibold text-stone-700 mb-5">Personal Information</h2>
          <form onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
            {[
              { name: "name" as const, label: "Full Name", type: "text" },
              { name: "phone" as const, label: "Phone Number", type: "tel" },
            ].map(({ name, label, type }) => (
              <div key={name}>
                <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">{label}</label>
                <input
                  type={type}
                  {...regProfile(name)}
                  className="w-full border border-stone-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                {profileErrors[name] && <p className="mt-1 text-xs text-red-600">{profileErrors[name]?.message}</p>}
              </div>
            ))}
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">Email Address</label>
              <input type="email" value={user?.email || ""} disabled className="w-full border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-stone-500 cursor-not-allowed" />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white border border-stone-200 p-6">
          <h2 className="text-xs uppercase tracking-[0.14em] font-semibold text-stone-700 mb-5">Change Password</h2>
          <form onSubmit={handlePassword(onPasswordSubmit)} className="space-y-4">
            {[
              { name: "currentPassword" as const, label: "Current Password" },
              { name: "newPassword" as const, label: "New Password" },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">{label}</label>
                <input
                  type="password"
                  {...regPassword(name)}
                  className="w-full border border-stone-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                {passwordErrors[name] && <p className="mt-1 text-xs text-red-600">{passwordErrors[name]?.message}</p>}
              </div>
            ))}
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </ProfilePageShell>
  );
}
