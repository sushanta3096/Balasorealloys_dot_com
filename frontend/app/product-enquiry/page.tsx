import type { Metadata } from "next";

import DynamicForm from "@/components/DynamicForm";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Customer Enquiry Form for Products" };

export default function FormPage() {
  return (
    <PageShell title="Customer Enquiry Form for Products" banner="/images/banners/customer_enquiry.jpg" crumbs={[{ title: "Customers", url: null }, { title: "Customer Enquiry Form for Products", url: null }]}>
      <DynamicForm formKey="product-enquiry" />
    </PageShell>
  );
}
