import Image from "next/image";
import type { PlatformPick } from "@/lib/types";

export const PLATFORMS: Record<PlatformPick["platform"], { logo: string; border: string }> = {
  LinkedIn: { logo: "/logos/linkedin.svg", border: "border-t-[#0a66c2]" },
  Naukri: { logo: "/logos/naukri.png", border: "border-t-[#275df5]" },
  Indeed: { logo: "/logos/indeed.svg", border: "border-t-[#003a9b]" },
  Wellfound: { logo: "/logos/wellfound.svg", border: "border-t-black" },
};

export function PlatformLogo({ platform, size }: { platform: PlatformPick["platform"]; size: number }) {
  return <Image src={PLATFORMS[platform].logo} alt="" width={size} height={size} unoptimized className="shrink-0" />;
}
