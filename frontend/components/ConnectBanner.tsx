import { ExternalLink } from "lucide-react";

export default function ConnectBanner() {
  return (
    <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener"
       className="card card-hover group mt-10 block overflow-hidden">
      <img src="/images/banners/Banner_Light_Hexagon_BG.jpg" alt="Balasore Connect portal" className="w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
      <span className="flex items-center justify-between gap-4 border-t border-ink-100 px-6 py-4">
        <span className="font-display font-semibold text-ink-900">Visit Balasore Connect</span>
        <span className="btn-gold">Open portal <ExternalLink className="h-4 w-4" /></span>
      </span>
    </a>
  );
}
