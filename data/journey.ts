export type JourneyType = "Work" | "Project" | "Award" | "Education";

export interface JourneyEntry {
  period: string;
  title: string;
  org: string;
  location?: string;
  type: JourneyType;
  /** Keep to about 120 characters, so it fits two lines on desktop. */
  description?: string;
  /** Makes the whole row a link. */
  href?: string;
}

/** About page's "My story", newest first. */
export const journey: JourneyEntry[] = [
  {
    period: "2025 – Now",
    title: "Product Designer & Builder",
    org: "Freelance",
    location: "Berlin",
    type: "Work",
    description: "Exploring how AI can be used in real products, from design to code.",
  },
  {
    period: "2025 – Now",
    title: "Product Builder",
    org: "Dicas · Part-time",
    type: "Work",
    description: "Designing and building an AI-powered inventory management system for a metal manufacturer.",
  },
  {
    period: "2026",
    title: "Best Use of AskNews API",
    org: "AI Builders Hackathon",
    location: "Berlin",
    type: "Award",
    description: "Won as a team.",
  },
  {
    period: "2023 – 2025",
    title: "Founding Product Designer",
    org: "Growing3",
    type: "Work",
    description: "Joined pre-seed as the first designer. Shaped the first MVP, talked to users, and set up the design system.",
  },
  {
    period: "2019 – 2022",
    title: "UX/UI Designer",
    org: "CoolBitX",
    location: "Taipei",
    type: "Work",
    description:
      "Worked across product, eCommerce, and brand as the company expanded into Europe, Japan, and Korea. Introduced A/B testing.",
  },
  {
    period: "2014 – 2018",
    title: "B.S. Industrial Design",
    org: "National Taiwan University of Science and Technology",
    location: "Taipei",
    type: "Education",
  },
];
