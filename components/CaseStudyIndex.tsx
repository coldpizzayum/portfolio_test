"use client";

import { useState } from "react";
import type { WorkItem } from "@/data/caseStudies";
import { cn } from "@/lib/utils";
import Button from "./Button";
import FilterPills from "./FilterPills";
import WorkImageCard from "./WorkImageCard";

/** Filter options, in display order. They match WorkItem.skills /
 *  WorkItem.industries; every option should have at least one case study. */
const SKILLS = [
  "AI",
  "UX/UI",
  "SEO",
  "Marketing",
  "Mobile",
  "Product Design",
  "HTML/CSS",
  "TypeScript",
  "Python",
  "AB Testing",
  "SQL",
];
const INDUSTRIES = ["B2B", "B2C", "eCommerce", "FinTech", "Marketing", "Data Heavy", "Blockchain"];

const toggle = (list: string[], option: string) =>
  list.includes(option) ? list.filter((entry) => entry !== option) : [...list, option];

/**
 * Filter sidebar + grid for /case-study. Split out from the page itself (a
 * server component) so `page.tsx` can keep its `export const metadata` —
 * that export isn't allowed in a "use client" file.
 *
 * Phones get no filters, just the cards. Pills in one group widen the result (AI or SEO); the two groups narrow
 * each other (a skill and an industry).
 */
export default function CaseStudyIndex({ items }: { items: WorkItem[] }) {
  const [skills, setSkills] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);

  const matches = (selected: string[], values: string[]) =>
    selected.length === 0 || selected.some((option) => values.includes(option));
  const isFiltering = skills.length > 0 || industries.length > 0;
  const filtered = items.filter((item) => matches(skills, item.skills) && matches(industries, item.industries));

  return (
    <div className="relative grid grid-cols-1 border-t border-dashed border-fg-secondary xl:grid-cols-[2fr_7fr]">
      {/* On phones this shows only if a filter is already on (picked in
          landscape, then rotated), so cards can't stay hidden with no Reset. */}
      <div
        className={cn(
          "min-w-0 flex-col gap-6 py-8 md:flex xl:gap-8 xl:pr-6",
          isFiltering ? "flex" : "hidden"
        )}
      >
        <FilterPills
          label="Skills"
          options={SKILLS}
          selected={skills}
          onToggle={(option) => setSkills(toggle(skills, option))}
        />
        <FilterPills
          label="Industries"
          options={INDUSTRIES}
          selected={industries}
          onToggle={(option) => setIndustries(toggle(industries, option))}
        />
        <Button
          variant="links"
          className="self-start text-body-sm"
          onClick={() => {
            setSkills([]);
            setIndustries([]);
          }}
        >
          Reset
        </Button>
      </div>
      <div className="min-w-0 border-dashed border-fg-secondary pt-8 md:border-t xl:border-t-0 xl:border-l xl:pl-8">
        <p role="status" className="sr-only">
          {filtered.length} of {items.length} projects
        </p>
        {filtered.length === 0 && <p className="text-body-sm text-fg">No case studies match these filters.</p>}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-2">
          {filtered.map((item) => (
            <WorkImageCard key={item.slug} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
