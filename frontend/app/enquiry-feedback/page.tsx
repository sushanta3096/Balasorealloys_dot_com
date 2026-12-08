import type { Metadata } from "next";

import DynamicForm from "@/components/DynamicForm";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Enquiry / Feedback Form" };

export default function FormPage() {
  return (
    <PageShell title="Enquiry / Feedback Form" banner="/images/banners/enquiry_form.jpg" crumbs={[{ title: "Contact", url: null }, { title: "Enquiry / Feedback Form", url: null }]}>
      <DynamicForm formKey="enquiry-feedback" />
    </PageShell>
  );
}
