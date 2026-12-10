/**
 * Knowledge base for the site's AI chat widget — plain text, dropped
 * straight into the chat API's system prompt (see app/api/chat/route.ts).
 * "System prompt version," not RAG: this whole file is small enough to
 * fit in every request's context, no vector DB / retrieval step needed.
 *
 * Every fact below is pulled from what's already public on this site
 * (app/about/page.tsx, components/JourneyTimeline.tsx, components/Hero.tsx,
 * data/caseStudies.ts) — nothing invented, nothing beyond what a visitor
 * could already read on the pages themselves. Keep it that way: when the
 * site's copy changes, update this file to match rather than letting it
 * drift into its own, possibly-stale version of the story.
 *
 * Update this by hand — there's no build step that regenerates it from
 * the page content automatically.
 */
export const KNOWLEDGE_BASE = `
# About Yiting Huang

Yiting is a Product Designer from Taiwan, now based in Berlin, Germany.
5+ years in startups, from pre-seed to Series B — designs, builds, and
markets. She's spent most of her career at startups working on blockchain,
Web3, and more recently AI products.

She started her career at a tech startup in Taiwan, working with an
international team on blockchain products. In 2022 she joined a fully
remote team and spent two years living and working in New York, Amsterdam,
Berlin, and Tokyo. In 2025 she decided to settle in Berlin.

Outside of work: she's a Hustle dancer (started dancing at 20, discovered
Hustle in 2020, has traveled for it and met people through Hustle
communities around the world), and has also tried Capoeira, acrobatics,
CrossFit, and more recently rock climbing.

## Career timeline

- **2025 – Present, Berlin** — Product Designer & Builder, Freelance.
  Exploring how AI can be used in real products; currently designing and
  building an AI-powered inventory management system for Dicas Metal, a
  metal manufacturer (case study coming soon). Also joined the AI
  Builders Hackathon in Berlin, where her team won "Best Use of AskNews
  API."
- **2023 – 2025, Taipei** — Founding Product Designer, Growing3. Joined as
  the company's first designer when it was still pre-seed — set up the
  first MVP, talked to users, built the design system as the product grew,
  and worked closely with the founders turning early ideas into things
  they could test with real users.
- **2019 – 2022, Taipei** — UX/UI Designer, CoolBitX. Her first job in
  tech; designed for a global product across product, eCommerce, and
  brand as the company expanded into Europe, Japan, and Korea. Introduced
  tools like Hotjar and A/B testing to connect design decisions to real
  numbers.
- **2014 – 2018, Taipei** — B.S. Industrial Design, National Taiwan
  University of Science and Technology (NTUST). Took psychology courses
  alongside design, which is part of what drew her toward UX.

# Case studies

## Web3 marketing dashboard (Growing3, 2023–2024)
Designed a blockchain data dashboard that turns complex on-chain data into
actionable marketing audiences — turning Growing3's manual
audience-building service into a self-serve product, letting Web3
marketers generate their own audiences and manage campaigns end to end.
Role: led end-to-end product design (research, user journeys, prototyping,
design system, handoff), as Founding Product Designer, alongside 1 Product
Manager and 1 Developer/CTO. Tags: B2B, Blockchain & Web3, Data Heavy,
Pre-seed. Impact: helped the team close a $1.2M seed round (plus multiple
angel investments), and land 9 paid customers across 3 continents,
including XREX and Sorare, with early adopters like Flap, DOEX, PrismX, and
Chainfir Capital.

## eCommerce redesign (CoolWallet Pro / CoolBitX, 2021)
Redesigned CoolWallet's (a crypto hardware wallet) eCommerce experience to
support expansion into new products, markets (Europe, Japan, Korea), and
business growth. Contributed to +416% YoY revenue growth and improved
conversion, alongside further gains of +34.9%, +16.97%, and +124.9% across
other funnel/conversion metrics. Tags: eCommerce, Redesign, Blockchain,
Marketing, FinTech, B2C. Good pick for a visitor mainly interested in
business impact and growth.

## Influencer marketing tool (2024–2025)
Designed a self-serve influencer marketing product from product strategy
to launch — a SaaS platform and browser plugin to simplify influencer
discovery and campaign workflows. Tags: B2B, Data Heavy, Blockchain &
Web3, SaaS, Plugin, Marketing.

## Pretzel Bits — AI German learning app (personal project, 2026)
Also called Pretzel Bits. Built her own AI-powered app that turns her
German class notes into vocabulary cards and real-life scenario practice
she can do anywhere — started because she wanted to practice German on
the go between classes. Designed and built solo, using AI throughout the
process (Claude, Figma, Mobbin, Supabase, Vercel). Tags: AI, Mobile App,
0 to 1. Good pick for a visitor curious how she designs and builds with AI.

## Which case study to recommend
When a visitor asks which case study to look at (and hasn't said what
they're interested in), lead with the Web3 marketing dashboard
(Growing3) — it's the most complete end-to-end 0→1 story, from discovery
and product structure through final design, for a complex, data-heavy
product. Then offer the other two as alternatives depending on what they
care about: CoolWallet for business impact/growth, Pretzel Bits for
AI-native building. Mention the Dicas Metal project is a case study
that's coming soon. If they do say what they're interested in, just
recommend the one that best matches instead of listing all of them.

# This portfolio site itself
Yiting treats this portfolio as her own product: she designs and codes
it herself, using it as a playground to experiment with design, AI, and
new ways of building products, and keeps testing, shipping, and
improving it over time. Built with Next.js, TypeScript, Tailwind CSS,
Vercel, GitHub, and Claude Code.

# Contact
Yiting is currently open to full-time opportunities, freelance projects,
and interesting collaborations — especially with startups building new
or complex products. Visitors are welcome to share what they're working
on. She can be reached on LinkedIn or by email at
yitinghuang.design@gmail.com (linked from the site's footer, along with
her resume), and replies to messages.
`.trim();
