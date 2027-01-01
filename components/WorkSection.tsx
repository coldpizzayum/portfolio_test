"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { workItems } from "@/data/caseStudies";
import Button from "./Button";
import { Reveal, RevealGroup } from "./Reveal";
import WorkCard, { STACK_CARD_HEIGHT, STACK_STEP, STACK_TOP } from "./WorkCard";
import WorkIndexRail from "./WorkIndexRail";

// Homepage only shows a curated subset — hideFromHome items (see WorkItem in
// data/caseStudies.ts) still list on the full /case-study index, just not
// featured here.
const homeItems = workItems.filter((item) => !item.hideFromHome);
const railLabels = homeItems.map((item) => item.title);

export default function WorkSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);

  // Tracks the whole list, not the cards: a pinned element's own position
  // doesn't move, so it can't be measured against scroll. Progress 0 = the
  // first card pins, and 1 = one full list height later.
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: [`start ${STACK_TOP}px`, `end ${STACK_TOP}px`],
  });

  // Splits the distance until the last card pins evenly between the cards.
  const covered = useTransform(scrollYProgress, (progress) => {
    const list = listRef.current;
    const spacer = spacerRef.current;
    const lastCard = spacer?.previousElementSibling as HTMLElement | null | undefined;
    if (!list || !spacer || !lastCard) return 0;
    const steps = homeItems.length - 1;
    const lastPin = list.offsetHeight - spacer.offsetHeight - lastCard.offsetHeight - steps * STACK_STEP;
    return Math.min((progress * list.offsetHeight * steps) / lastPin, steps);
  });

  const [activeIndex, setActiveIndex] = useState(0);

  // The cards' outer (pinning) elements: everything in the list but the spacer.
  const getCards = () => Array.from(spacerRef.current?.parentElement?.children ?? []).slice(0, -1) as HTMLElement[];

  // A card becomes current once it covers half of the one before it. The same
  // line works for the plain, un-stacked list.
  useMotionValueEvent(scrollYProgress, "change", () => {
    const line = STACK_TOP + STACK_CARD_HEIGHT / 2;
    const passed = getCards().filter((card) => card.getBoundingClientRect().top <= line).length;
    setActiveIndex(Math.max(passed - 1, 0));
  });

  // Adds up the cards above instead of reading the card's own position (or
  // using a #hash link): once pinned, a card reports where it is stuck, not
  // where it belongs in the list.
  const scrollToCard = (index: number) => {
    const list = listRef.current;
    const cards = getCards();
    if (!list || !cards[index]) return;
    const gap = parseFloat(getComputedStyle(cards[index].parentElement!).rowGap) || 0;
    const offset = cards
      .slice(0, index)
      .reduce((sum, card) => sum + card.offsetHeight + parseFloat(getComputedStyle(card).marginBottom) + gap, 0);
    const isStacked = getComputedStyle(cards[index]).position === "sticky";
    const pinTop = STACK_TOP + (isStacked ? index * STACK_STEP : 0);
    // Smooth or instant comes from `scroll-behavior` in globals.css, which
    // already respects reduced motion.
    window.scrollTo({ top: window.scrollY + list.getBoundingClientRect().top + offset - pinTop });
  };

  return (
    <section id="works" className="bg-bg py-section md:py-section-lg">
      <div className="mx-auto max-w-[1200px] px-shell md:px-shell-lg">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="mb-heading-gap-h2 text-h2 tracking-[-0.03em] text-fg">Selected works</h2>
            <p className="text-body-sm text-fg">Works from 2020 - 2026</p>
          </div>
          <Button href="/case-study">All Works</Button>
        </Reveal>

        <div className="lg:flex lg:gap-16">
          <WorkIndexRail labels={railLabels} activeIndex={activeIndex} onSelect={scrollToCard} />
          <div ref={listRef} className="relative min-w-0 flex-1">
            <RevealGroup className="flex flex-col gap-6 md:gap-12" stagger={0.12}>
              {homeItems.map((item, index) => (
                <WorkCard
                  key={item.slug}
                  item={item}
                  id={`work-${item.slug}`}
                  index={index}
                  count={homeItems.length}
                  covered={covered}
                  onHiddenFocus={scrollToCard}
                />
              ))}
              {/* Keeps the finished pile pinned for another 30vh of scroll.
                  The negative margin cancels the list's gap. */}
              <div ref={spacerRef} aria-hidden="true" className="hidden h-[30vh] stack:-mt-12 stack:block" />
            </RevealGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
