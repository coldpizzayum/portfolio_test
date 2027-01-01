import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { caseStudies, type CaseStudy } from "@/data/caseStudies";
import { Reveal, RevealGroup, RevealItem } from "../Reveal";
import CaseStudySideNav from "./CaseStudySideNav";
import CaseStudyBlock from "./CaseStudyBlock";
import AmbientVideoCard from "./AmbientVideoCard";
import { CursorNote } from "../CursorLabel";
import LiveDemoHero from "./LiveDemoHero";
import { cn } from "@/lib/utils";
import MoreCaseStudies from "./MoreCaseStudies";
import TagChip from "../TagChip";
import { renderInline } from "../renderInline";

/** Shared by all 3 case study pages (web3-marketing-dashboard /
 *  influencer-marketing-tool / coolwallet-pro) — token/style changes here
 *  apply to all three automatically. coolwallet-pro doesn't render the
 *  Overview/My role/Team/Impact card block below because its data has no
 *  `meta`/`impactStats`, not because of a style difference. */
export default function CaseStudyView({ caseStudy }: { caseStudy: CaseStudy }) {
  const otherCaseStudies = caseStudies
    .filter((cs) => cs.slug !== caseStudy.slug && !cs.draft)
    .map((cs) => ({ slug: cs.slug, title: cs.title, description: cs.subtitle, image: cs.heroImage, tags: cs.tags }));

  const renderImpactOverview = (className?: string) =>
    caseStudy.impactStats && (
      <div className={cn("rounded-xl bg-bg p-6", className)}>
        {/* mb-heading-gap-h4 — was mb-5 (20px, the h3 tier's gap),
            mismatched against this being a text-h4 heading like
            its Overview/My role/Team siblings above. */}
        <p className="mb-heading-gap-h4 text-h4 tracking-[-0.01em] text-fg">Impact Overview</p>
        {/* Shared context for every stat below (e.g. a date
            range) — shown once here instead of repeating the
            same sentence in each card, which is what
            impactStatsNote is for (see its doc comment in
            data/caseStudies.ts). Only coolwallet-pro sets it;
            web3-marketing-dashboard/influencer-marketing-tool
            leave it unset and just rely on each stat's own
            ImpactStat.text (rendered per-card below) instead. */}
        {caseStudy.impactStatsNote && (
          // text-fg (was text-fg-secondary) — matches the
          // Overview/My role/Team paragraphs above, not a
          // separate "muted note" treatment.
          <p className="mb-5 text-body-sm text-fg">{renderInline(caseStudy.impactStatsNote)}</p>
        )}
        {/* Layout (flex-row/min-w-0/flex-1) still mirrors
            CaseStudyBlock's statRow — see that block for the
            min-w-0 rationale. Padding is deliberately its own
            p-card-compact/-lg (not statRow's p-4): these two
            cards hold different content (a label + secondary
            description text here, vs. one big stat number
            there) and are kept independent on purpose, not
            synced to always match. */}
        <RevealGroup className="my-7 flex flex-col gap-4 sm:flex-row">
          {caseStudy.impactStats.map((stat) => (
            <RevealItem
              key={stat.label}
              className="min-w-0 flex-1 rounded-lg bg-white p-card-compact md:p-card-compact-lg"
            >
              {/* mb-3 (12px) — this site's "value → its label
                  caption" gap, same as CaseStudyBlock's statRow
                  cards (see that mb-3 in CaseStudyBlock.tsx). */}
              {stat.trend && (
                (() => {
                  const TrendIcon = stat.trend === "up" ? ArrowUpRight : ArrowDownRight;
                  return <TrendIcon aria-hidden="true" className="mb-4 h-6 w-6 text-cta-text" strokeWidth={2.25} />;
                })()
              )}
              {stat.eyebrow && <p className="mb-1 text-body-sm text-fg">{stat.eyebrow}</p>}
              {stat.delta ? (
                <p className="mb-3 flex flex-wrap items-baseline gap-x-2 text-fg" aria-label={stat.label}>
                  <span className="text-h3 tracking-[-0.02em]">{stat.delta.from}</span>
                  <span className="text-body-sm">{stat.delta.joiner}</span>
                  <span className="text-h3 tracking-[-0.02em]">{stat.delta.to}</span>
                </p>
              ) : (
                <p className="mb-3 text-h4 tracking-[-0.01em] text-fg">
                  {stat.label}
                </p>
              )}
              {stat.text && <p className="text-body-sm text-fg">{renderInline(stat.text)}</p>}
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    );

  return (
    <>
      <div className="mx-auto max-w-[1100px] px-shell md:px-shell-lg">
        <header className={`pt-hero-top md:pt-hero-top-lg ${caseStudy.meta ? "pb-8" : "pb-16"}`}>
          {/* hover:text-fg (from text-fg-secondary) — same hover-color group
              as ActivityHeatmap's source toggle, not the sitewide
              hover:bg-bg-alt group (this is plain text, no chip background). */}
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-caption text-fg-secondary">
            <Link href="/" className="transition-colors duration-300 hover:text-fg">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/case-study" className="transition-colors duration-300 hover:text-fg">
              Case Study
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-fg" aria-current="page">
              {caseStudy.title}
            </span>
          </nav>
          <Reveal amount="some">
            <div className={`flex flex-col gap-10 md:flex-row md:items-center ${caseStudy.meta ? "mb-10" : ""}`}>
              {/* md:w-3/5 / md:w-2/5 below — proportional split, not a fixed
                  px width, so the 60/40 ratio holds at any viewport width
                  instead of "fixed left column, right side eats whatever's
                  left." */}
              <div className="md:w-3/5 md:shrink-0">
                <p className="mb-3 text-h5 text-fg-secondary">{renderInline(caseStudy.year)}</p>
                <h1 className="mb-5 text-h2 tracking-[-0.03em] text-fg">
                  {caseStudy.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3">
                  {caseStudy.tags.map((tag) => (
                    <TagChip key={tag}>{tag}</TagChip>
                  ))}
                </div>
              </div>

              {caseStudy.liveDemo ? (
                <LiveDemoHero heroImage={caseStudy.heroImage} title={caseStudy.title} demo={caseStudy.liveDemo} />
              ) : (
                <div className="hover-tilt relative aspect-video w-full overflow-hidden rounded-2xl bg-bg-alt md:w-2/5">
                  <Image
                    src={caseStudy.heroImage}
                    alt={`${caseStudy.title} — hero screenshot`}
                    fill
                    priority
                    sizes="(min-width: 768px) 620px, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            {caseStudy.meta && (
              <div id="overview" className="scroll-mt-24 rounded-2xl bg-white p-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                  <div>
                    {/* mb-heading-gap-h4 — was a hardcoded mb-2 that happened
                        to equal the same 8px, now actually using the token
                        since this is a text-h4 heading. */}
                    <p className="mb-heading-gap-h4 text-h4 tracking-[-0.01em] text-fg">Overview</p>
                    <p className="text-body-sm text-fg">{caseStudy.subtitle}</p>
                  </div>
                  <div>
                    <p className="mb-heading-gap-h4 text-h4 tracking-[-0.01em] text-fg">My role</p>
                    <p className="text-body-sm text-fg">{caseStudy.meta.role}</p>
                  </div>
                  <div>
                    <p className="mb-heading-gap-h4 text-h4 tracking-[-0.01em] text-fg">Team</p>
                    <div className="flex flex-col gap-1">
                      {caseStudy.meta.team.map((member) => (
                        <p key={member.initials} className="text-body-sm text-fg">
                          {member.label}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                {caseStudy.overviewVideo &&
                  (caseStudy.overviewVideo.note ? (
                    <CursorNote note={caseStudy.overviewVideo.note} className="mt-8">
                      <AmbientVideoCard
                        src={caseStudy.overviewVideo.src}
                        alt={caseStudy.overviewVideo.alt}
                        bg="bg"
                        padding="x"
                      />
                    </CursorNote>
                  ) : (
                    <AmbientVideoCard
                      src={caseStudy.overviewVideo.src}
                      alt={caseStudy.overviewVideo.alt}
                      className="mt-8"
                      bg="bg"
                      padding="x"
                    />
                  ))}

                {caseStudy.impactStats && renderImpactOverview("mt-8")}
              </div>
            )}
          </Reveal>
        </header>
      </div>

      {/* Left-right two-column layout (on request, replacing an earlier
          fixed/floating TOC overlay) — TOC as a normal sticky column
          alongside the reading column, not chrome pinned over it. gap-16
          between the ~220px TOC column and the content gives the reading
          column roughly the same width (~760px within this 1040px shell)
          as it had before this was a grid. Single column below md — the
          TOC track only exists at md+ (CaseStudySideNav itself is also
          `hidden` below md, but omitting the grid there too so the content
          column doesn't reserve dead gap space for a column that isn't
          shown). */}
      <div className="mx-auto max-w-[1040px] px-shell pt-10 pb-cs-section-gap md:px-shell-lg md:pb-cs-section-gap-lg">
        <div className="md:flex md:items-start md:gap-16">
          <CaseStudySideNav sections={caseStudy.sections} hasOverview={!!caseStudy.meta} />

          <article className="min-w-0 flex-1">
            {caseStudy.sections.map((section, index) => (
              <Reveal
                key={section.id}
                id={section.id}
                className={`scroll-mt-24 ${index === 0 ? "pt-0" : "pt-cs-section-gap md:pt-cs-section-gap-lg"}`}
                amount="some"
              >
                {!section.hideHeading && (
                  <h2 className="mb-heading-gap-h3 text-h3 tracking-[-0.02em] text-fg">
                    {section.heading}
                  </h2>
                )}
                {section.blocks.map((block, blockIndex) => (
                  <CaseStudyBlock key={blockIndex} block={block} />
                ))}
              </Reveal>
            ))}

          </article>
        </div>
      </div>

      <MoreCaseStudies items={otherCaseStudies} />
    </>
  );
}
