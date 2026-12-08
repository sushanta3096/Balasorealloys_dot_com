import type { Metadata } from "next";

import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Disclaimer" };

export default function Disclaimer() {
  return (
    <PageShell title="Disclaimer" crumbs={[{ title: "Disclaimer", url: null }]}>
      <div className="card prose prose-slate max-w-none p-6 prose-headings:font-display prose-a:text-gold-700 sm:p-10">
        <p>
          The information, material, images, illustrations etc. are collectively stated &quot;the content&quot; in this website. If the said content contains any
          mistakes, omissions, inaccuracies and typographical errors, etc. Balasore Alloys Ltd (BAL) assumes no responsibility thereof. Any resemblance of any
          content of this website to other websites is purely coincidental. BAL makes no warranty or representation regarding any content provided through this
          website and disclaims its liabilities in respect thereof. Any action on your part on the basis of the said content is at your own risk and responsibility.
          BAL reserves its right to correct any part of the said content at any time as and when required at its sole discretion. The content of this website
          shall not be displayed or printed in any form in part or whole without the prior written approval of BAL.
        </p>
      </div>
    </PageShell>
  );
}
