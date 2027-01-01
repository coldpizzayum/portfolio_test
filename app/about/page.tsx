import type { Metadata } from "next";
import AboutIntro from "@/components/AboutIntro";
import JourneyTimeline from "@/components/JourneyTimeline";
import OutsideWork from "@/components/OutsideWork";

const DESCRIPTION =
  "Yiting Huang, Product Designer in Berlin with 6 years of industry experience and a design education. Open to full-time, founding, and freelance roles.";

export const metadata: Metadata = {
  title: "About",
  description: DESCRIPTION,
  // openGraph/twitter here shallow-replace layout.tsx's (not deep-merge),
  // so image/card have to be restated per page — see app/page.tsx's
  // comment on the same pattern.
  openGraph: {
    description: DESCRIPTION,
    images: [{ url: "/images/summary_large_image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    description: DESCRIPTION,
    images: ["/images/summary_large_image.png"],
  },
};

export default function AboutPage() {
  return (
    <>
      <section className="px-shell pt-hero-top pb-section md:px-shell-lg md:pt-hero-top-lg md:pb-section-lg">
        <AboutIntro />
      </section>

      <JourneyTimeline />
      <OutsideWork />
    </>
  );
}
