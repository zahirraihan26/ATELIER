"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProfilePageShell } from "@/components/dashboard/CustomerDashboardLayout";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addressSchema } from "@/validations/checkout";
import { z } from "zod";

type AddressForm = z.infer<typeof addressSchema>;

interface Address {
  _id: string;
  label?: string;
  fullName: string;
  phone: string;
  district: string;
  city: string;
  area: string;
  detailedAddress: string;
  postalCode?: string;
  isDefault: boolean;
}

function AddressFormModal({ address, onClose, onSaved }: { address?: Address | null; onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: address?.label || "Home",
      fullName: address?.fullName || "",
      phone: address?.phone || "",
      district: address?.district || "",
      city: address?.city || "",
      area: address?.area || "",
      detailedAddress: address?.detailedAddress || "",
      postalCode: address?.postalCode || "",
      isDefault: address?.isDefault || false,
    },
  });

  const onSubmit = async (data: AddressForm) => {
    setLoading(true);
    try {
      const url = address ? `/api/addresses/${address._id}` : "/api/addresses";
      const method = address ? "PATCH" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) {
        toast.success(address ? "Address updated." : "Address added.");
        onSaved();
        onClose();
      } else {
        const json = await res.json();
        toast.error(json.error || "Failed to save address.");
      }
    } catch { toast.error("Network error."); }
    finally { setLoading(false); }
  };

  const fields = [
    { name: "label" as const, label: "Label", placeholder: "Home / Office / Other" },
    { name: "fullName" as const, label: "Full Name *", placeholder: "Recipient name" },
    { name: "phone" as const, label: "Phone *", placeholder: "+880 17XX-XXXXXX" },
    { name: "district" as const, label: "District *", placeholder: "Dhaka" },
    { name: "city" as const, label: "City/Thana *", placeholder: "Gulshan" },
    { name: "area" as const, label: "Area *", placeholder: "Gulshan 2" },
    { name: "detailedAddress" as const, label: "Detailed Address *", placeholder: "House, Road, Block..." },
    { name: "postalCode" as const, label: "Postal Code", placeholder: "1212" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg p-6 my-6">
        <h2 className="text-base font-semibold mb-5">{address ? "Edit Address" : "Add New Address"}</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3.5">
            {fields.map(({ name, label, placeholder }) => (
              <div key={name} className={name === "detailedAddress" ? "col-span-2" : ""}>
                <label className="block text-xs uppercase tracking-[0.12em] font-medium text-stone-700 mb-1">{label}</label>
                <input {...register(name)} placeholder={placeholder} className="w-full border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
                {errors[name] && <p className="mt-0.5 text-xs text-red-600">{String(errors[name]?.message)}</p>}
              </div>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register("isDefault")} className="accent-stone-900" />
            Set as default address
          </label>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-1">{loading ? "Saving..." : "Save Address"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const refresh = () => {
    setLoading(true);
    fetch("/api/addresses").then(r => r.json()).then(json => {
      if (json.data?.addresses) setAddresses(json.data.addresses);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletingLoading(true);
    try {
      const res = await fetch(`/api/addresses/${deleting}`, { method: "DELETE" });
      if (res.ok) { toast.success("Address deleted."); setDeleting(null); refresh(); }
      else toast.error("Failed to delete address.");
    } catch { toast.error("Network error."); }
    finally { setDeletingLoading(false); }
  };

  return (
    <ProfilePageShell title="Saved Addresses">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button onClick={() => { setEditing(null); setModalOpen(true); }} size="sm">
            <Plus className="w-4 h-4" />Add Address
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-stone-500">Loading addresses...</p>
        ) : addresses.length === 0 ? (
          <div className="bg-white border border-stone-200 p-10 text-center">
            <p className="text-sm text-stone-500">No saved addresses. Add one for faster checkout.</p>
          </div>
        ) : (
          addresses.map((address) => (
            <div key={address._id} className="bg-white border border-stone-200 p-5 flex items-start justify-between gap-4">
              <div className="text-sm space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-stone-900">{address.label || "Home"}</span>
                  {address.isDefault && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider bg-stone-900 text-white px-2 py-0.5">
                      <Star className="w-2.5 h-2.5" />Default
                    </span>
                  )}
                </div>
                <p className="text-stone-800 font-medium">{address.fullName}</p>
                <p className="text-stone-600">{address.phone}</p>
                <p className="text-stone-600">{address.detailedAddress}, {address.area}, {address.city}, {address.district}{address.postalCode ? ` - ${address.postalCode}` : ""}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => { setEditing(address); setModalOpen(true); }} className="p-2 text-stone-500 hover:text-stone-900 cursor-pointer">
                  <Pencil className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setDeleting(address._id)} className="p-2 text-stone-500 hover:text-red-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <AddressFormModal
          address={editing}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSaved={refresh}
        />
      )}

      <ConfirmationDialog
        open={!!deleting}
        title="Delete Address?"
        description="This address will be permanently removed from your account."
        confirmLabel="Delete"
        destructive
        loading={deletingLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </ProfilePageShell>
  );
}
