import type { Metadata } from "next";

import DynamicForm from "@/components/DynamicForm";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Vendor Offer Form for Consumables" };

export default function FormPage() {
  return (
    <PageShell title="Vendor Offer Form for Consumables" banner="/images/banners/vendor_offer.jpg" crumbs={[{ title: "Suppliers", url: null }, { title: "Vendor Offer Form for Consumables", url: null }]}>
      <DynamicForm formKey="vendor-offer-consumables" />
    </PageShell>
  );
}
