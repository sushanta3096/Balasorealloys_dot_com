import type { Metadata } from "next";

import DynamicForm from "@/components/DynamicForm";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Apply Online" };

export default async function CareerApply({ searchParams }: PageProps<"/career-apply">) {
  const raw = (await searchParams).position;
  const position = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 200);
  return (
    <PageShell title="Apply Online" banner="/images/banners/career.jpg" crumbs={[{ title: "Career", url: null }, { title: "Apply Online", url: null }]}>
      <DynamicForm formKey="career-apply" initial={position ? { position } : {}} />
    </PageShell>
  );
}
