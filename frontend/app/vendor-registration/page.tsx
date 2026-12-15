import type { Metadata } from "next";

import DynamicForm from "@/components/DynamicForm";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Vendor Registration Form" };

export default function FormPage() {
  return (
    <PageShell title="Vendor Registration Form" crumbs={[{ title: "Suppliers", url: null }, { title: "Vendor Registration Form", url: null }]}>
      <DynamicForm formKey="vendor-registration" />
    </PageShell>
  );
}
