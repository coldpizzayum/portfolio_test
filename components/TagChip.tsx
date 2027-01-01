import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Small pill label used for tags — case study topics (CaseStudyView) and
 * work-card categories (WorkCard). Used to be hand-rolled slightly
 * differently in each place (px-3/py-1 vs px-3.5/py-1.5, no font-weight vs
 * font-medium); this is the CaseStudyView spec, picked as canonical since
 * medium weight reads better at this size (text-xs, 12px).
 * `tone="inherit"` takes text and outline color from the parent.
 */
export default function TagChip({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "inherit";
}) {
  return (
    <span
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-xs font-medium",
        tone === "inherit" ? "border-current" : "border-border text-fg"
      )}
    >
      {children}
    </span>
  );
}
