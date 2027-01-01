import { STACK_CARD_HEIGHT, STACK_STEP, STACK_TOP } from "./WorkCard";

interface WorkIndexRailProps {
  labels: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

/** Progress lines beside the homepage work cards: one line per card, the
 *  current card's line is longer and darker, clicking one scrolls to its
 *  card. Which card is current is worked out in WorkSection. */
export default function WorkIndexRail({ labels, activeIndex, onSelect }: WorkIndexRailProps) {
  return (
    // As tall as the finished pile of cards, so it un-pins together with it.
    <nav
      aria-label="Selected works"
      style={{ top: STACK_TOP, height: STACK_CARD_HEIGHT + (labels.length - 1) * STACK_STEP }}
      className="sticky hidden w-10 shrink-0 flex-col self-start lg:flex"
    >
      {labels.map((label, index) => (
        // py-2.5 makes the 1px line a comfortable click target.
        <button
          key={label}
          type="button"
          aria-label={label}
          aria-current={index === activeIndex ? "true" : undefined}
          onClick={() => onSelect(index)}
          className="group w-full cursor-pointer py-2.5"
        >
          <span
            className={`block h-px transition-[width,background-color] duration-300 ${
              index === activeIndex ? "w-10 bg-fg" : "w-6 bg-fg-secondary group-hover:bg-fg"
            }`}
          />
        </button>
      ))}
    </nav>
  );
}
