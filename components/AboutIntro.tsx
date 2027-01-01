import type { ReactNode } from "react";
import Image from "next/image";
import Flag from "./Flag";
import GlassCard from "./GlassCard";

/** Keeps a place name, its flag and the punctuation after it on one line. */
function Place({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

/** The About page's opening card: intro text and photo. */
export default function AboutIntro() {
  return (
    <GlassCard>
      <div className="relative z-[1] grid items-center gap-card-work md:grid-cols-[2fr_1fr] md:gap-card-glass-lg">
        <div>
          <h1 className="mb-heading-gap-h3 text-h2 tracking-[-0.03em] text-fg">Hi, I&apos;m Yiting!</h1>
          <div className="space-y-5 text-body-sm text-fg">
            <p>
              I&apos;m a Product Designer from{" "}
              <Place>
                Taiwan <Flag country="taiwan" />,
              </Place>{" "}
              currently based in{" "}
              <Place>
                Berlin <Flag country="germany" />.
              </Place>
            </p>
            <p>
              I studied Industrial Design at university, where I explored both digital and physical product design.
            </p>
            <p>
              After graduating, I started my career in startups, where I learned to code and developed an understanding
              of data, marketing, and how businesses grow.
            </p>
            <p>
              Working with international teams also taught me how to collaborate with people from different cultural
              backgrounds and perspectives.
            </p>
            <p>
              In 2022, I joined a fully remote team and spent the next two years living and working across{" "}
              <Place>
                New York <span aria-hidden="true">🗽</span>,
              </Place>{" "}
              <Place>
                Amsterdam <Flag country="netherlands" />,
              </Place>{" "}
              <Place>
                Berlin <Flag country="germany" />,
              </Place>{" "}
              and{" "}
              <Place>
                Tokyo <Flag country="japan" />.
              </Place>
            </p>
            <p>In 2025, I decided to settle in Berlin and continue building my career here.</p>
            <p>
              Now I&apos;m growing into a Product Builder, continuing to deepen my knowledge of both the business and
              technical sides of building products.
            </p>
          </div>
        </div>

        <div className="relative aspect-square w-full max-w-64 rotate-[2.5deg] overflow-hidden rounded-2xl shadow-float md:max-w-none md:rounded-[20px]">
          <Image
            src="/images/Yiting_smile.jpg"
            alt="Portrait of Yiting smiling"
            fill
            preload
            sizes="(min-width: 768px) 344px, 256px"
            className="object-cover"
          />
        </div>
      </div>
    </GlassCard>
  );
}
