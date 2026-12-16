import {
  Award, ChartNoAxesColumnIncreasing, Compass, Cpu, Globe, Handshake, Leaf, Send, ShieldCheck, Target,
  TrendingUp, Trophy, Users, type LucideIcon,
} from "lucide-react";

/**
 * Vision, Mission & Values. The CMS page is two pictures of text (Vision2030ImageWebsite.png
 * and CoreValuesImageNew.png); their words are set here as real text instead, so they read on a
 * phone, can be searched and translated, and match the site. app/[slug]/page.tsx shows this
 * while the CMS page still holds those two pictures: replace them in the admin and the page
 * shows whatever is put there instead.
 */

type Tone = { text: string; soft: string; bar: string; ring: string };
const TONES: Record<string, Tone> = {
  green:  { text: "text-[#1f8a3b]", soft: "bg-[#eaf7ee]", bar: "bg-[#1f8a3b]", ring: "ring-[#1f8a3b]/25" },
  blue:   { text: "text-[#1559b7]", soft: "bg-[#eaf1fc]", bar: "bg-[#1559b7]", ring: "ring-[#1559b7]/25" },
  orange: { text: "text-[#e2700f]", soft: "bg-[#fdf1e6]", bar: "bg-[#e2700f]", ring: "ring-[#e2700f]/25" },
  purple: { text: "text-[#6b3fa0]", soft: "bg-[#f3edfa]", bar: "bg-[#6b3fa0]", ring: "ring-[#6b3fa0]/25" },
  gold:   { text: "text-[#c08a12]", soft: "bg-[#fbf4e2]", bar: "bg-[#d4a017]", ring: "ring-[#d4a017]/30" },
  red:    { text: "text-[#c0262d]", soft: "bg-[#fcebec]", bar: "bg-[#c0262d]", ring: "ring-[#c0262d]/25" },
  navy:   { text: "text-[#143a7b]", soft: "bg-[#e9eef8]", bar: "bg-[#143a7b]", ring: "ring-[#143a7b]/25" },
};

const MISSION: { icon: LucideIcon; title: string; text: string; tone: string }[] = [
  { icon: Leaf, title: "Sustainability", text: "Embedding sustainable and transformative practices.", tone: "green" },
  { icon: TrendingUp, title: "Growth & Innovation", text: "Fostering growth, diversification, and innovation.", tone: "blue" },
  { icon: Cpu, title: "Technology Excellence", text: "Building competitive edge through technology and optimization.", tone: "orange" },
  { icon: Users, title: "Agile Workforce", text: "Having an agile & resilient workforce.", tone: "purple" },
  { icon: Trophy, title: "Product Leadership", text: "Differentiating in products, services, ethics, and culture.", tone: "gold" },
];

const VALUES: { icon: LucideIcon; title: string; text: string; tone: string }[] = [
  { icon: Award, title: "Excellence", text: "We achieve key deliverables by focusing on quality, sustainability and innovation in everything we do.", tone: "blue" },
  { icon: Handshake, title: "Integrity", text: "We act ethically and take responsibility for our actions with unwavering commitment to honesty.", tone: "red" },
  { icon: ShieldCheck, title: "Safety", text: "We provide a safe working environment for the well-being and protection of our people.", tone: "green" },
  { icon: ChartNoAxesColumnIncreasing, title: "Efficiency", text: "We operate effectively and continuously create sustainable value for all stakeholders.", tone: "navy" },
  { icon: Send, title: "Agility", text: "We adapt and respond quickly to challenges with resilience and innovative thinking.", tone: "orange" },
  { icon: Users, title: "Respect", text: "We value relationships with stakeholders based on transparency, cooperation and trust.", tone: "purple" },
];

const GOALS = [
  { icon: Globe, label: "Top five select Metal & Ferroalloys producers worldwide" },
  { icon: Handshake, label: "Value creation for all stakeholders" },
  { icon: Leaf, label: "Sustainable pathways" },
  { icon: Award, label: "Organizational excellence" },
];

function Heading({ id, icon: Icon, kicker, title, accent, sub }: { id: string; icon: LucideIcon; kicker: string; title: string; accent: string; sub: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#13679f]">
        <Icon className="h-4 w-4" aria-hidden />{kicker}
      </span>
      <h2 id={id} className="mt-3 text-3xl sm:text-4xl">{title} <span className="text-[#13679f]">{accent}</span></h2>
      <div aria-hidden className="mx-auto mt-4 h-1 w-14 rounded-full bg-gradient-to-r from-[#13679f] to-gold-400" />
      <p className="mt-4 text-base text-ink-500">{sub}</p>
    </div>
  );
}

export default function VisionMissionValues() {
  return (
    <div className="space-y-24">
      {/* ---- Vision 2030 */}
      <section aria-labelledby="vision" className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0d2650] via-[#143a7b] to-[#1b5fae] text-white shadow-[var(--shadow-card-hover)]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_20%,rgb(120_190_255/0.28),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-10 -right-6 select-none font-display text-[11rem] font-bold leading-none text-white/[0.06] sm:text-[16rem]">2030</div>
        <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:p-16">
          <div>
            <span className="inline-flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/25">
                <Compass className="h-7 w-7 text-gold-300" aria-hidden />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">Global Leadership</span>
            </span>
            <h2 id="vision" className="mt-6 text-4xl text-white sm:text-5xl">Vision <span className="font-bold text-gold-300">2030</span></h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">
              By 2030, to become one of the world&rsquo;s <strong className="font-semibold text-white">top five select Metal &amp; Ferroalloys producers</strong>,
              enabling value creation for all stakeholders through sustainable pathways and organizational excellence.
            </p>
          </div>
          <ul className="grid content-center gap-3">
            {GOALS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-4 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/15 backdrop-blur-sm transition hover:bg-white/[0.12]">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#f0d27a] to-[#c9a227] text-[#3a2e05]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-sm font-medium leading-snug text-white sm:text-base">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- Mission */}
      <section aria-labelledby="mission">
        <Heading id="mission" icon={Target} kicker="How we achieve our vision" title="Our" accent="Mission" sub="We will achieve our Vision by:" />
        <ol className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {/* the path the five steps sit on (wide screens) */}
          <div aria-hidden className="absolute left-[10%] right-[10%] top-9 hidden h-0.5 bg-gradient-to-r from-[#1f8a3b] via-[#e2700f] to-[#d4a017] opacity-40 lg:block" />
          {MISSION.map(({ icon: Icon, title, text, tone }, i) => {
            const t = TONES[tone];
            return (
              <li key={title} className="card card-hover relative flex flex-col items-center overflow-hidden px-5 pb-7 pt-6 text-center">
                <span className={`relative grid h-16 w-16 place-items-center rounded-full bg-white ring-4 ${t.ring} ${t.text} shadow-md`}>
                  <Icon className="h-7 w-7" aria-hidden />
                  <span className={`absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold text-white ${t.bar}`}>{i + 1}</span>
                </span>
                <h3 className={`mt-5 text-base font-bold uppercase tracking-wide ${t.text}`}>{title}</h3>
                <span aria-hidden className={`mt-3 h-0.5 w-8 rounded-full ${t.bar}`} />
                <p className="mt-3 text-sm leading-relaxed text-ink-600">{text}</p>
                <span aria-hidden className={`absolute inset-x-0 bottom-0 h-1 ${t.bar}`} />
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---- Core values */}
      <section aria-labelledby="values">
        <Heading id="values" icon={ShieldCheck} kicker="What we stand for" title="Our Core" accent="Values" sub="The principles that guide our decisions and actions" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text, tone }) => {
            const t = TONES[tone];
            return (
              <li key={title} className="card card-hover group relative flex gap-5 overflow-hidden p-7">
                {/* a corner of the value's colour, as in the original artwork */}
                <span aria-hidden className={`absolute -left-10 -top-10 h-28 w-28 rotate-45 opacity-90 ${t.bar}`} />
                <span className={`relative z-10 mt-1 grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white ring-4 ${t.ring} ${t.text} shadow-md transition duration-300 group-hover:scale-110`}>
                  <Icon className="h-7 w-7" aria-hidden />
                </span>
                <div className="relative">
                  <h3 className={`text-xl font-bold uppercase tracking-wide ${t.text}`}>{title}</h3>
                  <span aria-hidden className={`mt-2 block h-0.5 w-8 rounded-full ${t.bar}`} />
                  <p className="mt-3 text-sm leading-relaxed text-ink-600">{text}</p>
                </div>
                <span aria-hidden className={`absolute inset-x-0 bottom-0 h-1 ${t.bar}`} />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
