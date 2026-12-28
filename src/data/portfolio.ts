export const assetBase = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export const portfolio = {
  name: "Christian Ray C. Enriquez",
  brand: "CRCE",
  title: "Developer & Automation Builder",
  email: "cr.enriquez2026@gmail.com",
  location: "Philippines",
  socials: [
    { label: "Facebook", url: "https://example.org/" },
    { label: "X", url: "https://example.org/" },
    { label: "Instagram", url: "https://example.org/" },
    { label: "LinkedIn", url: "https://example.org/" },
  ],
  heroHeadline: "Building for the web.",
  heroSubheadline: "Automating the rest.",
  heroSummary:
    "A practical mix of development, problem-solving, and thoughtful automation.",
  bio: "I build accessible web experiences and connect software tools through practical automations. I care about clear interfaces, dependable systems, and work that removes friction.",
};
export const skills = [
  "Frontend development",
  "Astro and TypeScript",
  "Responsive interfaces",
  "Web accessibility",
  "API integrations",
  "Workflow automation",
  "Process optimization",
];
export const services = [
  {
    title: "Web development",
    detail:
      "Responsive pages, reusable components and keyboard-friendly navigation.",
  },
  {
    title: "Workflow automation",
    detail:
      "Connecting tools through APIs and webhooks to reduce manual data entry.",
  },
];

export interface Project {
  number: string;
  title: string;
  type: string;
  year: string;
  summary: string;
  stack: string[];
  image: string;
  detail: string;
  repo?: string;
  demo?: string;
}

export const projects: Project[] = [
  {
    number: "01",
    title: "Forma Studio",
    type: "Brand experience",
    year: "2025",
    summary: "A calm, editorial home for an independent creative studio.",
    stack: ["Astro", "TypeScript", "CSS"],
    image: `${assetBase}images/project-forma.webp`,
    detail:
      "A studio home page that puts the work first. Large project previews and a restrained type scale let visitors browse the collection before reading the studio story.",
  },
  {
    number: "02",
    title: "Field Notes",
    type: "Digital product",
    year: "2024",
    summary: "A lightweight space to collect ideas from everyday life.",
    stack: ["React", "PostgreSQL", "Accessibility"],
    image: `${assetBase}images/project-fieldnotes.webp`,
    detail:
      "A notes interface built around quick capture. A compact list keeps recent ideas in view while a separate reading area gives each note room to grow.",
  },
  {
    number: "03",
    title: "Good Measure",
    type: "Data storytelling",
    year: "2024",
    summary: "Making community data easier to understand and act on.",
    stack: ["D3.js", "TypeScript", "REST APIs"],
    image: `${assetBase}images/project-goodmeasure.webp`,
    detail:
      "A dashboard concept that pairs each chart with a plain-language takeaway. Comparing periods in the same view makes changes easier to spot.",
  },
  {
    number: "04",
    title: "Sunday Supply",
    type: "E-commerce concept",
    year: "2023",
    summary: "A warmer shopping experience for considered essentials.",
    stack: ["Shopify", "Liquid", "Webhooks"],
    image: `${assetBase}images/project-sunday.webp`,
    detail:
      "A storefront concept connecting the product catalog to order updates. The proposed workflow uses a webhook to pass new orders to fulfillment.",
  },
  {
    number: "05",
    title: "Sunday Supply",
    type: "E-commerce concept",
    year: "2023",
    summary: "A warmer shopping experience for considered essentials.",
    stack: ["Shopify", "Liquid", "Webhooks"],
    image: `${assetBase}images/project-sunday.webp`,
    detail:
      "A storefront concept connecting the product catalog to order updates. The proposed workflow uses a webhook to pass new orders to fulfillment.",
  },
];
