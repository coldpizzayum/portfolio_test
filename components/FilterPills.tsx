"use client";

import { cn } from "@/lib/utils";

interface FilterPillsProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}

/** One titled, multi-select group of toggle pills for /case-study. Same shape
 *  as TagChip, but interactive. */
export default function FilterPills({ label, options, selected, onToggle }: FilterPillsProps) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-3 text-body-sm text-fg">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(option)}
              className={cn(
                "rounded-full border border-fg px-3.5 py-1.5 text-xs font-medium transition-colors duration-300",
                isSelected ? "bg-fg text-bg" : "text-fg hover:bg-bg-alt"
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
