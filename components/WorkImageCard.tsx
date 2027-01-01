import Image from "next/image";
import Link from "next/link";
import type { WorkItem } from "@/data/caseStudies";
import { renderInline } from "./renderInline";
import TagChip from "./TagChip";
import WorkCardVideo from "./WorkCardVideo";

/**
 * Case study card for the /case-study grid: year and title always
 * visible above the image. Hovering (or tabbing to it) covers the image with the
 * short line and the scope chips. The whole card is the link. Touch screens
 * can't hover (`can-hover:` in globals.css), so there the short line and
 * chips sit below the image instead.
 */
export default function WorkImageCard({ item }: { item: WorkItem }) {
  const title = item.title.replace(/\*\*/g, "");
  const summary = item.summary ?? item.highlight ?? item.description;
  const chips = item.scope.map((entry) => (
    <li key={entry} className="flex">
      <TagChip tone="inherit">{entry}</TagChip>
    </li>
  ));

  const className = "group/card flex h-full flex-col text-fg";

  const content = (
    <>
      <div className="mb-4">
        {item.period && <p className="mb-2 text-caption">{item.period}</p>}
        <h2 className="font-serif text-h4 tracking-[-0.01em]">{renderInline(item.title)}</h2>
      </div>
      {/* mt-auto: when one title in a row wraps, the images still line up */}
      <div className="relative mt-auto aspect-10/9 w-full overflow-hidden rounded-2xl bg-bg-alt md:rounded-[20px]">
        {item.video ? (
          <WorkCardVideo {...item.video} />
        ) : (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 420px, 100vw"
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 hidden flex-col justify-between gap-6 bg-fg/90 p-card-work text-white opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-visible/card:opacity-100 can-hover:flex">
          <p className="text-body-sm">{summary}</p>
          <ul className="flex flex-wrap gap-2">{chips}</ul>
        </div>
      </div>
      <div className="mt-4 can-hover:hidden">
        <p className="text-body-sm">{summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2">{chips}</ul>
      </div>
    </>
  );

  // No case study page yet (e.g. the AI Bot): same card, just not a link.
  return item.caseStudySlug ? (
    <Link href={`/case-study/${item.caseStudySlug}`} aria-label={`Read Story: ${title}`} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
