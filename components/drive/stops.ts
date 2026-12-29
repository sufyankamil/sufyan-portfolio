import type { DemoId } from "@/lib/demo";

export type LandmarkId = "difc" | "metro" | "museum" | "frame" | "burjAlArab";

export interface DriveStop {
  landmark: LandmarkId;
  name: string;
  sign: string;
  /** Position along the drive, in scene units (the scene is 900 units tall) */
  x: number;
  /** Stops without a project scroll to the contact section instead */
  project?: {
    /** Matches the id in components/projects.tsx */
    id: number;
    context: string;
    summary: string;
    highlights: string[];
    tags: string[];
    image?: string;
    /** CSS object-position for the pop-up banner; defaults to "top" */
    imagePosition?: string;
    link?: { href: string; label: string };
    /** Opens a playable demo (components/demo-dialog.tsx) */
    demo?: DemoId;
    /** Path of the case study page */
    caseStudy?: string;
  };
}

export const stops: DriveStop[] = [
  {
    landmark: "difc",
    name: "Axis Bank",
    sign: "Internet banking",
    x: 820,
    project: {
      id: 10,
      context: "Client project at Lauren Information Technologies",
      summary: "Internet banking features for India's 4th largest bank, serving a 50M+ user base.",
      highlights: [
        "OAuth sign-in and transaction flows",
        "Fraud and dispute management",
        "Encrypted API calls and secure on-device storage",
      ],
      tags: ["Flutter", "OAuth", "Fintech"],
    },
  },
  {
    landmark: "metro",
    name: "TransitMS",
    sign: "School transport apps",
    x: 1540,
    project: {
      id: 2,
      context: "Client project at Lauren Information Technologies",
      summary: "One React Native app with separate builds for drivers, parents and paras, so everyone can follow a school trip live.",
      highlights: [
        "Live GPS tracking and trip management",
        "Pre-trip vehicle inspections",
        "Notifications, maps and localization on iOS and Android",
      ],
      tags: ["React Native", "Live GPS", "Maps"],
      image: "/projects/sentryms_cover.webp",
      demo: "transit",
    },
  },
  {
    landmark: "museum",
    name: "Pathways DXB",
    sign: "Education marketplace",
    x: 2260,
    project: {
      id: 1,
      context: "Client project at Lauren Information Technologies",
      summary: "A Dubai education marketplace targeting 400,000+ students, matching each one with schools and universities that fit.",
      highlights: [
        "AI matching by fees, course interests and location",
        "Verified microsites for each institution",
        "Multi-stage admissions with status tracking",
      ],
      tags: ["Next.js 16", "React 19", "AI matching", "Turborepo"],
      image: "/projects/pathways_dxb_cover.webp",
      demo: "pathways",
    },
  },
  {
    landmark: "frame",
    name: "CivicNet",
    sign: "Community app",
    x: 2980,
    project: {
      id: 8,
      context: "Personal project, designed and built solo",
      summary: "Neighbours post what they need, and AI finds the people nearby who can help.",
      highlights: [
        "AI matching by meaning, not keywords",
        "Chat messages encrypted on the phone before they're sent",
        "Live on the App Store, with its own website",
      ],
      tags: ["Flutter", "Supabase", "Gemini", "pgvector"],
      image: "/projects/civicnet_feature_graphic.webp",
      imagePosition: "center",
      link: { href: "https://apps.apple.com/app/id6761416586", label: "View on the App Store" },
      demo: "civicnet",
      caseStudy: "/work/civicnet",
    },
  },
  {
    landmark: "burjAlArab",
    name: "Your project?",
    sign: "Let's talk",
    x: 3720,
  },
];
