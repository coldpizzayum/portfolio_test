import Image from "next/image";
import type { CaseStudyBlock as CaseStudyBlockType } from "@/data/caseStudies";
import Button from "../Button";
import ImageCollage from "./ImageCollage";
import ToggleBlock from "./ToggleBlock";
import InfoTip from "./InfoTip";
import SpotlightCard from "./SpotlightCard";
import FeedbackStack from "./FeedbackStack";
import FeatureShowcase from "./FeatureShowcase";
import AmbientVideoCard from "./AmbientVideoCard";
import { renderInline } from "../renderInline";
import { cn } from "@/lib/utils";
import { FileText, PackageCheck, type LucideIcon } from "lucide-react";
import type { CardIcon } from "@/data/caseStudies";

const CARD_ICONS: Record<CardIcon, LucideIcon> = {
  inventory: PackageCheck,
  document: FileText,
};

export default function CaseStudyBlock({ block }: { block: CaseStudyBlockType }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="mb-5 text-body-sm text-fg last:mb-0">
          {renderInline(block.text)}
          {block.href && (
            <>
              {" "}
              <Button
                variant="links"
                href={block.href}
                target={block.href.startsWith("http") ? "_blank" : undefined}
                rel={block.href.startsWith("http") ? "noreferrer" : undefined}
              >
                {block.linkText}
              </Button>
            </>
          )}
        </p>
      );

    case "heading":
      return (
        <h3 id={block.id} className="mt-10 mb-heading-gap-h4 scroll-mt-24 text-h4 tracking-[-0.01em] text-fg">
          {block.text}
        </h3>
      );

    case "bulletList":
      return (
        <ul className="mb-5 list-disc space-y-1.5 pl-5 text-body-sm text-fg last:mb-0">
          {block.items.map((item, index) =>
            typeof item === "string" ? (
              <li key={index}>{renderInline(item)}</li>
            ) : (
              <li key={index}>
                {renderInline(item.text)}
                <InfoTip text={item.info} />
                {item.afterInfo && renderInline(item.afterInfo)}
              </li>
            )
          )}
        </ul>
      );

    case "cardList":
      // rounded-2xl/bg-white/p-card-compact — same card treatment as
      // statRow/videoGrid/embed elsewhere on case study pages, not Ben's
      // rounded-[12px]/bg-white/60. gap-3 (12px) matches this site's
      // existing "value → its label caption" gap (see statRow's mb-3).
      return (
        <div className={cn("my-5 flex flex-col gap-3", block.columns === 2 && "md:grid md:grid-cols-2")}>
          {block.items.map((item) => (
            <article key={item.title} className="rounded-2xl bg-white p-card-compact md:p-card-compact-lg">
              {item.icon &&
                (() => {
                  const Icon = CARD_ICONS[item.icon];
                  return (
                    <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-bg-alt">
                      <Icon aria-hidden="true" className="h-5 w-5 text-fg" strokeWidth={2} />
                    </span>
                  );
                })()}
              <p className="mb-2 text-h4 tracking-[-0.01em] text-fg">{item.title}</p>
              <p className="text-body-sm text-fg">{renderInline(item.description)}</p>
            </article>
          ))}
        </div>
      );

    case "statRow":
      // bg-white + text-fg label — matches the other white cards elsewhere
      // on case study pages (Overview card, Impact Overview stat cards),
      // both a deliberate choice over the default bg-bg-alt / text-fg-secondary.
      // Only usage sitewide: coolwallet-pro's eCom Redesign section — no
      // other page is affected by changes here.
      return (
        <div className="my-7 flex flex-col gap-4 sm:flex-row">
          {block.stats.map((stat) => (
            // min-w-0 — flex-1 alone doesn't guarantee equal widths: a flex
            // item's default min-width is auto (its content's intrinsic
            // width), so a longer value/label (e.g. "+124.9%") can still
            // force its column wider than the others despite the same
            // flex-grow. Same gotcha as AiProjectsSection's heatmap column.
            // p-4 (16px) — deliberately its own value, not the shared
            // p-card-compact token (20/32px): that token is also used by
            // ActivityHeatmap/ImageCollage/other CaseStudyBlock figures, so
            // resizing it here would resize those too.
            <div key={stat.label} className="min-w-0 flex-1 rounded-lg bg-white p-4">
              {/* mb-3 (12px) — this site's "value → its label caption" gap,
                  same as CaseStudyView's Impact Overview stat cards (see
                  that mb-3 in CaseStudyView.tsx). Used to be mb-1.5 (6px,
                  off the 4px grid and inconsistent with that other one). */}
              <p className="mb-3 text-h4 tracking-[-0.01em] text-fg">
                {stat.value}
              </p>
              <p className="text-body-sm text-fg">{stat.label}</p>
            </div>
          ))}
        </div>
      );

    case "flowList":
      return (
        <div className="my-5 flex flex-col overflow-hidden rounded-lg border border-border">
          {block.items.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center gap-4 border-b border-border px-6 py-[18px] text-body text-fg last:border-b-0"
            >
              {/* Row text is text-body now (was text-caption) — name stays
                  font-semibold (bold), description stays regular weight.
                  Description is text-body-sm (one step down from the name's
                  text-body) and text-fg (was text-fg-secondary) — same
                  color as the name now, not a separate muted tone. The
                  number badge stays text-caption: it's a small decorative
                  index, not body content. */}
              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-bg-alt text-caption font-bold">
                {index + 1}
              </div>
              <div>
                <span className="font-semibold">{item.name}</span>
                <span className="ml-1 text-body-sm text-fg"> — {item.description}</span>
              </div>
            </div>
          ))}
        </div>
      );

    case "image":
      return (
        <figure className="my-8">
          {block.width && block.height ? (
            <div className="overflow-hidden rounded-xl bg-bg-alt">
              <Image
                src={block.src}
                alt={block.alt}
                width={block.width}
                height={block.height}
                sizes="(min-width: 900px) 900px, 100vw"
                style={{ width: "100%", height: "auto" }}
              />
            </div>
          ) : (
            <div className="relative aspect-video overflow-hidden rounded-xl bg-bg-alt">
              <Image src={block.src} alt={block.alt} fill sizes="(min-width: 900px) 900px, 100vw" className="object-contain" />
            </div>
          )}
          {/* mt-6 — matches videoGrid/embed's caption gap below (same
              "media → caption" relationship); used to be mt-2.5 (10px,
              not on the 4px grid), inconsistent with those two for no
              documented reason. */}
          {block.caption && (
            <figcaption className="mt-6 text-center text-caption text-fg-secondary italic">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );

    case "videoGrid":
      return (
        <div className="my-8 flex flex-col gap-10">
          {block.videos.map((video) => (
            <figure key={video.youtubeId} className="rounded-2xl bg-white p-card-compact md:p-card-compact-lg">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-bg-alt">
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube.com/embed/${video.youtubeId}?iv_load_policy=3&rel=0&modestbranding=1&playsinline=1&autoplay=1&mute=1&loop=1&playlist=${video.youtubeId}`}
                  title={video.title}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              {video.caption && (
                <figcaption className="mt-6 text-center text-caption text-fg">
                  {renderInline(video.caption)}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      );

    case "videoFile": {
      // Default: `controls`, no autoplay/loop — real content the reader
      // plays on purpose. `autoPlay: true` instead delegates to
      // AmbientVideoCard — no controls, loops silently, reads like a
      // looping background image/GIF (see that component's own doc
      // comment; shared with CaseStudyView's Overview-card video slot).
      if (block.autoPlay) {
        return <AmbientVideoCard src={block.src} alt={block.alt} className="my-8" />;
      }
      return (
        <figure className="my-8 rounded-2xl bg-white p-card-compact md:p-card-compact-lg">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-bg-alt">
            <video
              src={block.src}
              controls
              playsInline
              aria-label={block.alt}
              className="absolute inset-0 h-full w-full object-contain"
            />
          </div>
          {block.caption && (
            <figcaption className="mt-6 text-center text-caption text-fg">{renderInline(block.caption)}</figcaption>
          )}
        </figure>
      );
    }

    case "embed":
      return (
        <figure className="my-8 rounded-2xl bg-white p-card-compact md:p-card-compact-lg">
          <div
            className={
              block.device === "phone"
                ? "relative mx-auto aspect-[39/80] w-full max-w-sm overflow-hidden rounded-xl bg-bg-alt"
                : "relative aspect-video overflow-hidden rounded-xl bg-bg-alt"
            }
          >
            <iframe className="absolute inset-0 h-full w-full" src={block.src} title={block.title} allowFullScreen />
          </div>
          {block.caption && (
            <figcaption className="mt-6 text-center text-caption text-fg">{renderInline(block.caption)}</figcaption>
          )}
        </figure>
      );

    case "imageCollage":
      return <ImageCollage items={block.items} />;

    case "toggle":
      return (
        <ToggleBlock
          id={block.id}
          summary={block.summary}
          items={block.items}
          text={block.text}
          showIcon={!block.hideIcon}
          icon={block.icon}
        >
          {block.blocks?.map((child, index) => <CaseStudyBlock key={index} block={child} />)}
        </ToggleBlock>
      );

    case "spotlight":
      return (
        <SpotlightCard
          summary={block.summary}
          heading={block.heading}
          text={block.text}
          video={block.video}
          images={block.images}
        />
      );

    case "feedbackGrid":
      return <FeedbackStack cards={block.cards} />;

    case "featureShowcase":
      return <FeatureShowcase items={block.items} />;

    default:
      return null;
  }
}
