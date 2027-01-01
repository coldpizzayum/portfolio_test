"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Briefcase, GraduationCap, Hammer, Trophy, type LucideIcon } from "lucide-react";
import { journey, type JourneyEntry, type JourneyType } from "@/data/journey";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import Button from "./Button";
import GlassCard from "./GlassCard";
import TagChip from "./TagChip";

const RESUME_URL = "https://drive.google.com/file/d/1KM6TpI6lt9DeF4MrBPkeSC7PpCNzwrxZ/view?usp=sharing";

const TYPE_ICONS: Record<JourneyType, LucideIcon> = {
  Work: Briefcase,
  Project: Hammer,
  Award: Trophy,
  Education: GraduationCap,
};

/** One row. It draws the piece of the line from its own dot to the next one,
 *  filled as the row scrolls past the middle of the screen. Rows touch each
 *  other, so the pieces read as one line. Reduced motion is handled in CSS
 *  (motion-reduce:), which shows the finished state from the first paint. */
function JourneyRow({ entry, isLast }: { entry: JourneyEntry; isLast: boolean }) {
  const { period, title, org, location, type, description, href } = entry;
  const Icon = TYPE_ICONS[type];

  const rowRef = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: rowRef, offset: ["start 0.6", "end 0.6"] });
  const [isPassed, setIsPassed] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (progress) => setIsPassed(progress > 0));

  return (
    <li
      ref={rowRef}
      className={cn(
        "relative col-span-full grid grid-cols-subgrid items-start gap-y-heading-gap-h4",
        !isLast && "pb-card-work lg:pb-card-work-lg"
      )}
    >
      {!isLast && (
        <span aria-hidden="true" className="absolute top-3.5 -bottom-3.5 left-[5px] w-0.5 bg-border">
          <motion.span
            style={{ scaleY: scrollYProgress }}
            className="block h-full origin-top bg-fg motion-reduce:transform-none!"
          />
        </span>
      )}
      <span
        aria-hidden="true"
        className={cn(
          "relative row-span-2 mt-2 size-3 rounded-full border-2 transition-colors duration-300 lg:row-span-1",
          type === "Award" ? "border-cta bg-cta" : "border-fg motion-reduce:bg-fg",
          type !== "Award" && (isPassed ? "bg-fg" : "bg-white")
        )}
      />

      <p className="text-h4 tracking-[-0.01em] whitespace-nowrap text-fg">{period}</p>

      <div className="flex justify-self-end lg:col-start-4">
        <TagChip>
          <span className="flex items-center gap-1.5">
            <Icon aria-hidden="true" className="size-3.5" />
            {type}
          </span>
        </TagChip>
      </div>

      <div className="col-span-2 col-start-2 text-body-sm text-fg lg:col-span-1 lg:col-start-3 lg:row-start-1">
        <h3 className="text-h4 tracking-[-0.01em]">
          {href ? (
            // The link stretches over the whole row.
            <Button variant="links" href={href} className="after:absolute after:inset-0">
              {title}
            </Button>
          ) : (
            title
          )}
        </h3>
        <p className="font-semibold">{[org, location].filter(Boolean).join(" · ")}</p>
        {description && <p className="mt-heading-gap-h4">{description}</p>}
      </div>
    </li>
  );
}

/** "My story": a vertical timeline of everything in data/journey.ts. */
export default function JourneyTimeline() {
  return (
    <section className="px-shell py-section md:px-shell-lg md:py-section-lg">
      <GlassCard>
        <div className="relative z-[1]">
          <div className="mb-card-work flex items-center justify-between gap-4 md:mb-card-work-lg">
            <h2 className="text-h2 tracking-[-0.03em] text-fg">My story</h2>
            <Button
              href={RESUME_URL}
              target="_blank"
              rel="noreferrer"
              variant="secondary"
              className="shrink-0"
              onClick={() => trackEvent("cv_download", { location: "about" })}
            >
              My Resume
            </Button>
          </div>

          {/* Rows share these columns through subgrid. Below lg: line, year,
              type, with the text under the last two. */}
          <ol className="grid grid-cols-[auto_1fr_auto] gap-x-card-compact lg:grid-cols-[auto_auto_1fr_auto] lg:gap-x-card-compact-lg">
            {journey.map((entry, i) => (
              <JourneyRow key={entry.title} entry={entry} isLast={i === journey.length - 1} />
            ))}
          </ol>
        </div>
      </GlassCard>
    </section>
  );
}
