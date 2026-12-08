import type { Metadata } from "next";
import { Mail, MapPin, Phone, Users } from "lucide-react";

import ConnectBanner from "@/components/ConnectBanner";
import PageShell from "@/components/PageShell";
import { SectionHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Customer Connect" };

const KAMS = [
  { name: "Mr Rajender Singh Gadry", email: "rajender.gadry@balasorealloys.com", phone: "+91 7044059708" },
  { name: "Mr Suman Mondal", email: "suman.mondal@balasorealloys.com", phone: "+91 9073975541" },
  { name: "Ms Shaoni Das", email: "shaoni.das@balasorealloys.com", phone: "+91 9147709723" },
  { name: "Mr Aditya Bhaumik", email: "aditya.bhaumik@balasorealloys.com", phone: "+91 9903608472" },
];

const initials = (name: string) => name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("");

export default function CustomerConnect() {
  return (
    <PageShell title="Customer Connect" badge="Customers" badgeIcon={Users}
      subtitle="Your dedicated key account managers are here to help with enquiries, quotations and orders."
      crumbs={[{ title: "Customers", url: null }, { title: "Customer Connect", url: null }]} wide>
      <SectionHeading title={<>Key Account <span className="text-gold">Managers</span></>} className="!mb-10" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {KAMS.map((k) => (
          <div key={k.email} className="card card-hover flex flex-col items-center p-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 font-display text-xl font-bold text-ink-900 shadow-[var(--shadow-gold)]">
              {initials(k.name)}
            </span>
            <p className="mt-4 font-display font-semibold text-ink-900">{k.name}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-ink-400"><MapPin className="h-3.5 w-3.5 text-gold-500" /> Kolkata</p>
            <div className="mt-5 w-full space-y-2 border-t border-ink-100 pt-4 text-sm">
              <a href={`mailto:${k.email}`} className="flex items-center justify-center gap-2 break-all text-ink-600 hover:text-gold-700">
                <Mail className="h-4 w-4 shrink-0 text-gold-500" /> {k.email}
              </a>
              <a href={`tel:${k.phone.replace(/\s/g, "")}`} className="flex items-center justify-center gap-2 text-ink-600 hover:text-gold-700">
                <Phone className="h-4 w-4 shrink-0 text-gold-500" /> {k.phone}
              </a>
            </div>
          </div>
        ))}
      </div>
      <SectionHeading title={<>Balasore <span className="text-gold">Connect</span> portal</>} className="!mb-0 mt-20" />
      <div className="mx-auto max-w-5xl"><ConnectBanner /></div>
    </PageShell>
  );
}
