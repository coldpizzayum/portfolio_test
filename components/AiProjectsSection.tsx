import Image from "next/image";
import GlassCard from "@/components/GlassCard";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import HeroDomainWord from "@/components/HeroDomainWord";
import PopupLink from "@/components/PopupLink";
import CaseStudyBlock from "@/components/case-study/CaseStudyBlock";
import { getCaseStudy } from "@/data/caseStudies";

// Small rounded-square glyph badge set inline in the heading text (on
// request, referenced from audienceful.com's section headings). Sized in
// em so it tracks the fluid text-h2 size; aria-hidden since the word next
// to it already says the same thing.
/** Hand-drawn sticker shown inline before a headline word; decorative
 *  (the word next to it carries the meaning). em-sized so it follows the
 *  fluid text-h2 size. */
function InlineSticker({ src, tilt }: { src: string; tilt: "left" | "right" }) {
  return (
    <Image
      src={src}
      alt=""
      aria-hidden="true"
      width={240}
      height={240}
      className={`mr-[0.12em] inline-block h-[1em] w-auto align-[-0.12em] transition-[rotate] duration-300 motion-reduce:transition-none ${
        tilt === "left" ? "group-hover:-rotate-8" : "group-hover:rotate-8"
      }`}
    />
  );
}

/** Headline word with its sticker: same cta-text underline and hover color
 *  as the Hero's headline words, and the sticker tilts a little on hover. */
function StickerWord({ src, tilt, children }: { src: string; tilt: "left" | "right"; children: string }) {
  return (
    <span className="group whitespace-nowrap">
      <InlineSticker src={src} tilt={tilt} />
      <span className="underline decoration-cta-text decoration-[0.07em] underline-offset-[0.12em] transition-colors group-hover:text-cta-text">
        {children}
      </span>
    </span>
  );
}

/** The "how I built it with AI" toggle at the end of the Dicas case study; the
 *  popup shows the same blocks, so the copy lives in one place. */
const builtWithAiBlocks = (getCaseStudy("dicas")?.sections ?? [])
  .flatMap((section) => section.blocks)
  .flatMap((block) => (block.type === "toggle" && block.icon === "idea" ? (block.blocks ?? []) : []));

export default function AiProjectsSection() {
  return (
    <section className="px-shell py-section md:px-shell-lg md:py-section-lg">
      <GlassCard surface="white">
        <div className="relative z-[1] flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[480px] shrink-0">
            <h2 className="mb-heading-gap-h2 text-h2 tracking-[-0.03em] text-fg">
              Build for both{" "}
              <StickerWord src="/images/stickers/human.png" tilt="left">
                humans
              </StickerWord>{" "}
              and{" "}
              <StickerWord src="/images/stickers/ai-agent.png" tilt="right">
                AI agents
              </StickerWord>
            </h2>
            <p className="mb-4 text-body-sm text-fg">
              I design and build end-to-end products, creating systems that both humans and AI agents can understand and
              work with.
              <br />
              Recently, I won{" "}
              <HeroDomainWord
                images={[{ src: "/images/hackathon/berlin-ai-builders.jpg", alt: "" }]}
                className="font-bold"
              >
                Best Use of AskNews API
              </HeroDomainWord>{" "}
              at the Berlin AI Builders Hackathon.
            </p>
            {builtWithAiBlocks.length > 0 && (
              <PopupLink label="How I built with AI" title="How I built with AI">
                {builtWithAiBlocks.map((block, index) => (
                  <CaseStudyBlock key={index} block={block} />
                ))}
              </PopupLink>
            )}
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
