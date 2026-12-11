import Link from "next/link";
import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { Palette, Hammer, Megaphone } from "lucide-react";
import Button from "./Button";
import GlassCard from "./GlassCard";
import HeroVideoCard from "./HeroVideoCard";
import HeroPhoto from "./HeroPhoto";
import HeroTagCard, { type HeroTagCardProps } from "./HeroTagCard";
import HeroDomainWord from "./HeroDomainWord";
import { workItems } from "@/data/caseStudies";
import HeroPreviewWord, { type HeroPreviewImage } from "./HeroPreviewWord";

interface FanCard {
  key: string;
  bg: string;
  rotation: number;
  href: string;
  title: string;
  description: string;
  cta: string;
  isPhoto?: boolean;
}

// Peeking photo stack, keyed by fan card — originally built for "work"
// only (on request, referenced from a "Recent work" hero card with 3
// overlapping product screenshots above it that fan out on hover), then
// reused as-is for "about" with 3 personal photos instead of case study
// covers. Rest state: hidden (opacity-0). Hover (driven by the card
// Link's own `group` class, same mechanism as its CTA button below): each
// tile fades in and slides further up/apart with a per-tile
// transition-delay, so they cascade out one after another instead of
// snapping together. Any card key not listed here just renders without a
// preview stack.
const PREVIEW_TILES: Record<string, { src: string; alt: string }[]> = {
  work: [
    { src: "/images/Web3/Web3 Console.png", alt: "" },
    { src: "/images/CoolWallet.png", alt: "" },
    { src: "/images/Influencer Marketing/Influencer Matcher.png", alt: "" },
  ],
  about: [
    { src: "/images/outside-work/kayaking.jpg", alt: "" },
    { src: "/images/outside-work/col4-top.jpg", alt: "" },
    { src: "/images/outside-work/mount-fuji.jpg", alt: "" },
  ],
};

// Hand-drawn arrow + note pointing at a specific fan card (on request,
// referenced from a screenshot: "In case you are tired of reading" with a
// sketchy curved arrow into a video-play card). Same opacity-0/
// group-hover:opacity-100 reveal as PREVIEW_TILES (see SketchNote below).
// className is the position knob — negative top lifts the note above the
// card's own rounded top edge (positive/small values sit right on/inside
// it and overlap the card face, a real bug we hit once already); but the
// intro text block right above the deck has zero gap under it at md+
// (`pb-12 md:pb-0` on the intro div, `gap-0` on their shared flex parent),
// so going too far negative reaches past the card and onto that
// paragraph instead. Nudge these by eye in the browser if a card's size
// changes.
const SKETCH_NOTES: Record<string, { text: string; className: string }> = {
  photo: { text: "In case you are tired of reading", className: "-top-6 -left-2 -rotate-2 xl:-top-8" },
  ai: { text: "Coming soon", className: "-top-6 left-4 rotate-1 xl:-top-8" },
};

function SketchNote({ text, className }: { text: string; className: string }) {
  return (
    // flex row, not stacked — the arrow continues right after the text on
    // the same line instead of wrapping onto its own line below it (which
    // is also what let the text block grow tall enough to reach the
    // paragraph above). whitespace-nowrap keeps the phrase from wrapping
    // onto 2 lines within its own width, which was also compounding the
    // height/overlap problem.
    // Hidden at rest, fades in on hover — same opacity-0/group-hover:opacity-100
    // pattern as PREVIEW_TILES above. Needs `group` on the ancestor
    // fan-card-item (not the card Link itself, since the "photo" card has
    // no Link/group wrapper at all — see fan-card-item's className).
    <div
      className={`pointer-events-none absolute z-20 flex items-start gap-1 text-available opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${className}`}
    >
      <p className="font-caveat text-2xl leading-none whitespace-nowrap xl:text-3xl">{text}</p>
      {/* Open chevron arrowhead (two strokes meeting at the tip), not a
       *  filled triangle — reads as sketchier/less "clip-art", matching
       *  the reference. Curves down-right, continuing the line of the
       *  text into the card below/beside it. */}
      <svg
        viewBox="0 0 60 50"
        className="mt-1 h-8 w-10 shrink-0 xl:h-9 xl:w-12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 4 C 20 8, 34 22, 48 40" />
        <path d="M36 33 L50 40 L42 24" />
      </svg>
    </div>
  );
}

// Sticker-style label pinned to the hero photo's frame (on request,
// referenced from a mockup: "Based in Berlin" + döner). Filled card-sand
// pill with white text, the emoji overlapping one end. Placement/rotation come in via className so each
// sticker can sit on a different corner of the frame. hover-tilt gives it
// the same small tilt-on-hover as the photo itself (Tailwind's rotate-*
// sets the separate `rotate` property, so it composes with hover-tilt's
// `transform` instead of being replaced by it).
function HeroSticker({
  label,
  emoji,
  emojiSide,
  className,
}: {
  label: string;
  emoji: string;
  emojiSide: "start" | "end";
  className: string;
}) {
  return (
    <span className={`hover-tilt absolute z-10 ${className}`}>
      <span className="relative block whitespace-nowrap rounded-full bg-card-sand px-4 py-1 text-body font-semibold text-white shadow-float">
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute text-4xl leading-none ${emojiSide === "start" ? "-top-9 left-0" : "-right-6 -bottom-2"}`}
      >
        {emoji}
      </span>
    </span>
  );
}

// Referenced from creatiie.framer.website's hero — 3 rotated "sticky note"
// tags scattered around the headline (see HeroTagCard, which is
// desktop-only — see its own comment). Positions are tuned against a real
// render (measured element bounding boxes, not eyeballed) — re-check these
// if the headline's line count/wrap changes.
const HERO_TAGS_VISIBLE = false;

const HERO_TAGS: HeroTagCardProps[] = [
  { label: "Design", icon: Palette, badgeBg: "bg-card-sand", rotate: -10, position: "top-[-32px] left-[-16px]" },
  // Sits in the gap beside the shorter first line ("Hi, I'm Yiting.") —
  // vertically aligned with that line's own row. right-290 (not the
  // smaller offset that'd match Design's left-16) clears the avatar's
  // narrower headline column *and* the "Based in Berlin" badge floating
  // top-right of the whole Hero block — both eat into this side's
  // available space in a way the left side doesn't have to deal with.
  { label: "Build", icon: Hammer, badgeBg: "bg-card-jade", rotate: 7, position: "top-[16px] right-[290px]" },
  // Below the avatar circle, in the empty margin to the headline's left —
  // not "below the headline block" (measured: there's only ~30px between
  // the sub-paragraph's bottom and the card row's top at this width, not
  // enough to tuck a rotated tag into without clipping one or the other).
  { label: "Market", icon: Megaphone, badgeBg: "bg-card-salmon", rotate: -6, position: "top-[162px] left-[-168px]" },
];

// Fanned/rotated deck superseded by a flat 3-up row (on request) — flip
// back to true for a one-line revert instead of redoing the deck.
const FAN_DECK_VISIBLE = false;

// Flat 3-up row hidden too (on request) — same flip-to-revert convention,
// not a delete.
const FLAT_CARDS_VISIBLE = false;

const FAN_CARDS: FanCard[] = [
  {
    key: "work",
    bg: "bg-card-sand",
    rotation: 6.5,
    href: "/#works",
    title: "Recent work",
    description: "I've designed B2B and B2C products, with a focus on FinTech and complex digital products.",
    cta: "Recent case studies",
  },
  {
    key: "photo",
    bg: "bg-card-photo",
    rotation: -5,
    href: "",
    title: "",
    description: "",
    cta: "",
    isPhoto: true,
  },
  {
    key: "ai",
    bg: "bg-card-sky",
    rotation: 5,
    href: "/case-study",
    title: "Build with AI",
    description: "I've been using AI to prototype, code, and build my own products.",
    cta: "Projects I'm building",
  },
  {
    key: "about",
    bg: "bg-card-mint",
    rotation: -5,
    href: "/about",
    title: "About me",
    description: "From Taiwan, now based in Berlin. Designer, builder, and dancer outside of work.",
    cta: "My story",
  },
];

// Flat 3-up row's cards — same 3 non-photo entries as FAN_CARDS (the
// "photo" self-intro video now lives as the avatar next to the headline
// instead), filtered rather than duplicated so copy stays single-sourced.
const FLAT_CARDS = FAN_CARDS.filter((card) => !card.isPhoto);

// Images that fan out above the underlined headline words on hover (see
// HeroPreviewWord) — "Designer" gets the former "design" preview,
// "Builder" the former "code" ones. Last entry is the front card.
const HEADLINE_PREVIEWS: Record<"designer" | "builder", HeroPreviewImage[]> = {
  designer: [{ src: "/images/CoolWallet.png", alt: "CoolWallet Pro rebrand" }],
  builder: [
    { src: "/images/Web3/Web3 Console.png", alt: "Web3 wallet DeFi dashboard" },
    { src: "/images/Influencer Marketing/Influencer Matcher.png", alt: "Influencer marketing management tool" },
  ],
};

// Photos that pop out from behind the hero photo frame on hover — reused
// from OutsideWork's grid. x/y are offsets of each card's center from the
// frame's center; the frame is 300px square at md+. They fan out to the
// left/top-left: straight up gets clipped by GlassCard's overflow-hidden
// top edge, and the top-right corner is taken by the Berlin sticker.
const PHOTO_POPS: { src: string; x: string; y: string; r: string }[] = [
  { src: "/images/outside-work/dance in prague.JPG", x: "-235px", y: "-45px", r: "-12deg" },
  { src: "/images/outside-work/col3-top.jpeg", x: "-135px", y: "-135px", r: "-5deg" },
  { src: "/images/outside-work/col3-bottom.jpeg", x: "-200px", y: "100px", r: "9deg" },
];

// Domains named in the intro paragraph (on request, replacing the old
// bordered skill-tag pills). Each links straight to one case study (on
// request) and, on hover, shows that case study's title next to the
// cursor plus a preview image (see HeroDomainWord). Mapped by workItems
// slug rather than derived from workItems.tags, since "MarTech" isn't a
// tag and the paragraph's short labels don't match the tag names
// ("eCom" vs "eCommerce").
// `note` is the cursor label shown on hover (on request, a short one-line
// summary instead of the full case study title).
const HERO_DOMAINS: { label: string; slug: string; image: string; note: string }[] = [
  {
    label: "B2B",
    slug: "web3-wallet-defi-dashboard",
    image: "/images/Web3/Web3 Console.png",
    note: "Blockchain Data Analytics Dashboard",
  },
  {
    label: "FinTech",
    slug: "coolwallet-pro-rebrand",
    image: "/images/CoolWallet.png",
    note: "Top 3 Crypto Hardware Wallet",
  },
  {
    label: "MarTech",
    slug: "influencer-marketing-management-tool",
    image: "/images/Influencer Marketing/Influencer Matcher.png",
    note: "Ad Targeting & Influencer Marketing",
  },
  {
    label: "eCom",
    slug: "coolwallet-pro-rebrand",
    image: "/images/CaseStudy-eCom/buy with.png",
    note: "Global Expansion, 4x Revenue",
  },
];

const domainLinks = HERO_DOMAINS.map((domain) => {
  const item = workItems.find((w) => w.slug === domain.slug);
  return {
    ...domain,
    href: item?.caseStudySlug ? `/case-study/${item.caseStudySlug}` : "/case-study",
  };
});

export default function Hero() {
  // No bottom padding on the section: the next section's own py-section
  // top padding is then the whole Hero → AI gap — half the usual
  // section-to-section gap (bottom + top padding), on request.
  return (
    <section id="hero" className="px-shell pt-hero-top md:px-shell-lg md:pt-hero-top-lg">
      {/* overflow-visible: the Berlin sticker's emoji sits above the photo
          frame, close enough to the card's top edge that overflow-hidden
          clips it. */}
      <GlassCard surface="white" className="overflow-visible">
        <div className="relative z-[1] flex flex-col items-start gap-0">
          {/* Headline + framed photo row (on request, from a mockup).
              Photo is still the self-intro video (hover-pause/click-
              lightbox), now in HeroVideoCard's tilted white "polaroid"
              frame with two stickers on its corners. Stacked on mobile
              (photo first), side by side from md+. */}
          <div className="flex w-full flex-col items-start gap-12 md:flex-row-reverse md:items-center md:justify-between md:gap-16">
            <HeroPhoto>
              {/* Pop-out photos (on request, referenced from maggie-app.com's
                  "our story" card stack): tucked behind the frame at rest,
                  they spring up and out from behind it while the photo
                  block is hovered. Rendered before the frame so the frame
                  paints on top of them; hover:z-10 on this block lifts
                  them above the headline column they overlap. Offsets are kept small enough to
                  stay inside GlassCard's overflow-hidden padding box. */}
              <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 hidden h-0 w-0 md:block">
                {PHOTO_POPS.map((pop, i) => (
                  <span
                    key={pop.src}
                    className="absolute top-0 left-0 h-[150px] w-[124px] overflow-hidden rounded-xl border-4 border-white bg-white opacity-0 shadow-float transition-[translate,rotate,scale,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] [scale:0.6] [translate:-50%_-50%] group-hover/photo:opacity-100 group-hover/photo:[rotate:var(--r)] group-hover/photo:[scale:1] group-hover/photo:[transition-delay:var(--d)] group-hover/photo:[translate:calc(-50%+var(--x))_calc(-50%+var(--y))] motion-reduce:transition-none"
                    style={{ "--x": pop.x, "--y": pop.y, "--r": pop.r, "--d": `${i * 60}ms` } as CSSProperties}
                  >
                    <Image src={pop.src} alt="" fill sizes="124px" className="object-cover" />
                  </span>
                ))}
              </div>
              <HeroVideoCard bg="bg-card-photo" rotation={0} shape="polaroid" />
              <HeroSticker label="Based in Berlin" emoji="🥙" emojiSide="start" className="-top-4 -right-10 rotate-[18deg]" />
            </HeroPhoto>

            <div className="max-w-full md:flex-1">
              {/* relative wrapper around the h1 itself (not a separate empty
                  sibling) — its size comes entirely from the h1's own
                  normal-flow content, so the absolutely-positioned tags
                  below resolve their top/left/right against the headline's
                  real rendered box, not a collapsed zero-size container. */}
              <div className="relative mb-7">
                <h1 className="text-h1 tracking-[-0.03em] text-fg">
                  Hi, I&apos;m Yiting
                  <br />
                  A Product <HeroPreviewWord images={HEADLINE_PREVIEWS.designer}>Designer</HeroPreviewWord> &amp;{" "}
                  <HeroPreviewWord images={HEADLINE_PREVIEWS.builder}>Builder</HeroPreviewWord>
                </h1>
                {HERO_TAGS_VISIBLE && HERO_TAGS.map((tag) => <HeroTagCard key={tag.label} {...tag} />)}
              </div>

              <p className="text-body text-fg">
                6 years in startups, from pre-seed to Series B. I&apos;ve tackled challenges across{" "}
                {domainLinks.map((domain, i) => (
                  <Fragment key={domain.label}>
                    <HeroDomainWord
                      href={domain.href}
                      titles={[domain.note]}
                      images={[{ src: domain.image, alt: "" }]}
                    >
                      {domain.label}
                    </HeroDomainWord>
                    {i < domainLinks.length - 2 ? ", " : i === domainLinks.length - 2 ? ", and " : ""}
                  </Fragment>
                ))}
                . Now building{" "}
                <HeroDomainWord
                  href="https://inventory-os-demo-tau.vercel.app/p/parts/c13d56e2-4fac-41e5-964a-3f24a8b3e02e"
                  titles={["Live demo"]}
                  images={[{ src: "/images/Dicas/dicas-inventory.png", alt: "" }]}
                  className="font-bold"
                >
                  Dicas Inventory.
                </HeroDomainWord>
              </p>
            </div>
          </div>

          {/* Flat 3-up card row (on request, replacing the fanned deck's
              overlapping/rotated look below) — plain equal-width cards, no
              rotation, no overlap, no hover preview tiles/sketch notes.
              Reuses FAN_CARDS' non-photo entries so copy stays in one
              place. Hidden for now (on request) behind FLAT_CARDS_VISIBLE,
              same flip-to-revert convention as FAN_DECK_VISIBLE below. */}
          {FLAT_CARDS_VISIBLE && (
          <div className="grid w-full grid-cols-1 gap-5 pt-4 sm:grid-cols-3 sm:gap-6">
            {FLAT_CARDS.map((card) => (
              <Link
                key={card.key}
                href={card.href}
                aria-label={card.title}
                className={`group relative flex flex-col justify-between gap-8 overflow-hidden rounded-[20px] p-6 shadow-[0_4px_16px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-hover ${card.bg}`}
              >
                <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white/24 to-[60%] to-transparent" />
                <div className="relative">
                  <h2 className="mb-heading-gap-h4 text-h4 tracking-[-0.01em] text-fg">{card.title}</h2>
                  <p className="text-caption text-fg">{card.description}</p>
                </div>
                <Button as="span" variant="secondary" hoverTrigger="group" className="relative self-start">
                  {card.cta}
                </Button>
              </Link>
            ))}
          </div>
          )}

          {/* Fanned card deck — superseded by the flat row above (on
              request), kept disabled rather than deleted so it's a
              one-line flip back instead of a redo, same convention as
              HERO_TAGS_VISIBLE. */}
          {FAN_DECK_VISIBLE && (
          <div className="fan-card-deck relative hidden h-[340px] w-full items-center md:flex xl:h-[420px]">
            {FAN_CARDS.map((card, index) => (
              <div
                key={card.key}
                className="group fan-card-item relative flex h-[310px] w-[280px] flex-shrink-0 items-center justify-center -mr-7 last:mr-0 hover:z-10 xl:h-[386px] xl:w-[350px] xl:-mr-[40px]"
                style={{ zIndex: FAN_CARDS.length - index }}
              >
                {SKETCH_NOTES[card.key] && (
                  <SketchNote text={SKETCH_NOTES[card.key].text} className={SKETCH_NOTES[card.key].className} />
                )}
                {card.isPhoto ? (
                  <HeroVideoCard bg={card.bg} rotation={card.rotation} />
                ) : (
                  <Link
                    href={card.href}
                    aria-label={card.title}
                    className={`group fan-card-rotate relative flex h-[286px] w-[256px] flex-col justify-between rounded-[20px] p-6 pt-6 pb-7 shadow-[0_4px_16px_rgba(16,24,40,0.08),0_0_0_1px_rgba(0,0,0,0.04)] hover:shadow-hover xl:h-[360px] xl:w-[320px] xl:rounded-[24px] xl:px-8 xl:pt-8 xl:pb-10 ${PREVIEW_TILES[card.key] ? "overflow-visible" : "overflow-hidden"} ${card.bg}`}
                    style={{ "--rotate": `${card.rotation}deg` } as CSSProperties}
                  >
                    {PREVIEW_TILES[card.key] && (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10">
                        {PREVIEW_TILES[card.key].map((tile, i) => {
                          const REST = [
                            { left: 26, top: -60, z: 10 },
                            { left: 78, top: -60, z: 20 },
                            { left: 150, top: -60, z: 30 },
                          ][i];
                          // Hidden at rest (opacity-0) — only appears once the card is
                          // hovered, per explicit correction (was visible-but-tucked
                          // before, which read as "always on"). Base rotate + hover's
                          // translate/rotate/opacity are separate Tailwind transform
                          // utilities that compose onto the same element (each sets its
                          // own --tw-* var; standard Tailwind behavior, same as e.g.
                          // WorkImageCard's group-hover:scale-105) — not a conflict, just
                          // don't also set `transform` via inline style on top of these,
                          // since inline style would always win and silently kill the
                          // hover motion. left/top/zIndex below are plain position
                          // offsets instead, safe to inline. `transition` (not
                          // `transition-transform`) so opacity animates alongside the
                          // slide instead of snapping.
                          const ROTATE_HOVER = [
                            "rotate-[-6deg] group-hover:-translate-x-4 group-hover:-translate-y-9 group-hover:rotate-[-14deg]",
                            "rotate-[2deg] group-hover:-translate-y-12 group-hover:rotate-0",
                            "rotate-[8deg] group-hover:translate-x-4 group-hover:-translate-y-9 group-hover:rotate-[14deg]",
                          ][i];
                          const DELAY = ["", "delay-75", "delay-150"][i];
                          return (
                            <div
                              key={tile.src}
                              className={`absolute h-[74px] w-[100px] overflow-hidden rounded-lg border-2 border-white opacity-0 shadow-hover transition duration-500 ease-out group-hover:opacity-100 xl:h-[92px] xl:w-[124px] ${ROTATE_HOVER} ${DELAY}`}
                              style={{ left: REST.left, top: REST.top, zIndex: REST.z }}
                            >
                              <Image src={tile.src} alt={tile.alt} fill sizes="124px" className="object-cover" />
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white/24 to-[60%] to-transparent" />
                    <div className="relative">
                      {/* mb-heading-gap-h4 lives directly on this heading,
                          not as a gap on some outer flex/space-y wrapper —
                          this card's title-to-description spacing doesn't
                          share a container with anything else that would
                          need a different gap. */}
                      <h2 className="mb-heading-gap-h4 text-h4 tracking-[-0.01em] text-fg xl:text-[40px] xl:leading-[0.9]">{card.title}</h2>
                      <p className="text-caption text-fg xl:text-[19px] xl:leading-[1.5]">{card.description}</p>
                    </div>
                    <Button as="span" variant="secondary" hoverTrigger="group" className="relative">
                      {card.cta}
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
          )}
        </div>
      </GlassCard>
    </section>
  );
}
