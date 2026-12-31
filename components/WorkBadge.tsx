import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Small highlight label above a work card's content (WorkItem.badge, e.g.
 * "AI | Development"). Shared by WorkCard (homepage) and WorkImageCard
 * (/case-study) so both stay identical. Visually distinct from TagChip on
 * purpose (filled, not outlined) so it doesn't read as one more tag. Same
 * filled-mint pill recipe as ChatWidget's inline pill (bg-card-mint +
 * text-fg + rounded-full + font-medium), only existing tokens.
 */
export default function WorkBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("self-start rounded-full bg-card-mint px-3 py-1 text-caption font-medium text-fg", className)}>
      {children}
    </span>
  );
}
