import { PageFade } from "@/components/Motion";

/** Re-mounted on every navigation: each page fades in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageFade>{children}</PageFade>;
}
