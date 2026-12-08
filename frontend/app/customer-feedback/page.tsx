import type { Metadata } from "next";

import DynamicForm from "@/components/DynamicForm";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Customer Feedback" };

export default function FormPage() {
  return (
    <PageShell title="Customer Feedback" banner="/images/banners/customer_feedback.jpg" crumbs={[{ title: "Customers", url: null }, { title: "Customer Feedback", url: null }]} wide>
      <DynamicForm formKey="customer-feedback" />
    </PageShell>
  );
}
