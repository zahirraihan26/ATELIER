import { redirect } from "next/navigation";

export default function AddressAddPage() {
  redirect("/addresses?action=add");
}
