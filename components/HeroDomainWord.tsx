"use client";

import Link from "next/link";
import { CursorLabel, useCursorLabel } from "./CursorLabel";
import { PreviewFan, type HeroPreviewImage } from "./HeroPreviewWord";

/**
 * Underlined domain word in the Hero intro (B2B, FinTech…), linking
 * straight to its case study page. On mouse hover the word turns
 * text-cta-text and a CursorLabel lists the case study title behind it.
 * Hover also slides a preview image up from behind the word — the same
 * PreviewFan the headline words use, sized up in em for body text.
 */
export default function HeroDomainWord({
  children,
  href,
  titles,
  images,
}: {
  children: string;
  href: string;
  titles: string[];
  images: HeroPreviewImage[];
}) {
  const { pos, handlers } = useCursorLabel();

  return (
    <>
      <Link
        href={href}
        className="group relative inline-block cursor-pointer transition-colors hover:z-10 hover:text-cta-text"
        {...handlers}
      >
        <PreviewFan images={images} cardClassName="h-[4em] w-[6em]" />
        <span className="relative z-[2] underline underline-offset-2">{children}</span>
      </Link>
      {pos && <CursorLabel pos={pos} lines={titles} />}
    </>
  );
}
