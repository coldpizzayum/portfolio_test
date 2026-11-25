import type { ReactNode } from "react";
import Button from "@/components/Button";
import GlassCard from "@/components/GlassCard";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import { renderInline } from "@/components/renderInline";

const GITHUB_URL = "https://github.com/coldpizzayum";

// Small rounded-square glyph badge set inline in the heading text (on
// request, referenced from audienceful.com's section headings). Sized in
// em so it tracks the fluid text-h2 size; aria-hidden since the word next
// to it already says the same thing.
function InlineIcon({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`mr-[0.18em] inline-flex h-[0.8em] w-[0.8em] items-center justify-center rounded-[0.24em] border align-[0.05em] ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[68%] w-[68%]">
        {children}
      </svg>
    </span>
  );
}

export default function AiProjectsSection() {
  return (
    <section className="px-shell py-section md:px-shell-lg md:py-section-lg">
      <GlassCard surface="white">
        <div className="relative z-[1] flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[480px] shrink-0">
            <h2 className="mb-heading-gap-h2 text-h2 tracking-[-0.03em] text-fg">
              Build for both{" "}
              <span className="whitespace-nowrap">
                <InlineIcon className="border-card-jade bg-card-jade/25 text-cta-text">
                  <circle cx="12" cy="7.5" r="4.5" />
                  <path d="M12 13.5c-5 0-8.5 3-8.5 8h17c0-5-3.5-8-8.5-8Z" />
                </InlineIcon>
                humans
              </span>{" "}
              and{" "}
              <span className="whitespace-nowrap">
                <InlineIcon className="border-card-salmon bg-card-salmon/25 text-card-salmon-text">
                  <path d="M12 2c.6 4.9 2.6 7.4 10 10-7.4 2.6-9.4 5.1-10 10-.6-4.9-2.6-7.4-10-10 7.4-2.6 9.4-5.1 10-10Z" />
                </InlineIcon>
                AI agents
              </span>
            </h2>
            <p className="mb-8 text-body-sm text-fg">
              I design and build end-to-end products, creating systems that both humans and AI agents can understand and
              work with.
              <br />
              {renderInline("Recently, I won **Best Use of AskNews API** at the Berlin AI Builders Hackathon.")}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button href="/case-study" variant="secondary">
                AI Projects
              </Button>
              <Button href={GITHUB_URL} target="_blank" rel="noreferrer" variant="third">
                My GitHub
              </Button>
            </div>
          </div>

          {/* The real, live component directly in this slot (not a static
              teaser) — no max-w-[420px] cap on purpose, this needs real
              room for its own month grid / YEAR select / source toggle.
              min-w-0 is required here — a flex child's default min-width
              is auto, which lets it grow past its flex-basis to fit
              content instead of respecting the row's width; without it,
              ActivityHeatmap's own overflow-x-auto grid never actually
              triggers (nothing forces it narrower than its content), and
              the whole section pushes wider than the viewport instead of
              scrolling internally. */}
          <div className="w-full min-w-0 md:flex-1">
            <ActivityHeatmap background="translucent" />
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
