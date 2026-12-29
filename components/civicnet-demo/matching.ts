// Made-up neighbours and a simple, explainable score. The real app uses Gemini
// embeddings and pgvector; here a word list stands in for the AI.

type Skill = "moving" | "plumbing" | "electrics" | "tech" | "tutoring" | "driving" | "errands" | "care";
export type Urgency = "Low" | "Medium" | "High" | "Critical";

interface Topic {
  /** How a neighbour's profile words it */
  label: string;
  category: string;
  words: RegExp;
  tools: string[];
  /** Skills that partly cover this one, from 0 to 1 */
  related: Partial<Record<Skill, number>>;
}

const topics: Record<Skill, Topic> = {
  moving: {
    label: "Moving and lifting",
    category: "Transport",
    words: /\b(mov(e|ing)|shift(ing)?|sofa|couch|furniture|wardrobe|fridge|mattress|heavy|lifting|carry(ing)?|box(es)?)\b/g,
    tools: ["Gloves", "Trolley", "Straps"],
    related: { driving: 0.45 },
  },
  plumbing: {
    label: "Plumbing",
    category: "Household",
    words: /\b(pipes?|leak(s|ing|y)?|taps?|faucet|plumb(er|ing)|sink|toilet|drain|shower|water|flood(ed|ing)?)\b/g,
    tools: ["Wrench", "Bucket", "Sealing tape"],
    related: { electrics: 0.45 },
  },
  electrics: {
    label: "Electrical repairs",
    category: "Household",
    words: /\b(electric(al|s|ity|ian)?|lights?|bulbs?|socket|fuse|power|switch|wiring)\b/g,
    tools: ["Voltage tester", "Screwdriver", "Torch"],
    related: { plumbing: 0.45, tech: 0.35 },
  },
  tech: {
    label: "Computers and phones",
    category: "Tech support",
    words: /\b(laptop|computer|pc|wi-?fi|internet|router|phone|printer|software|password|app|email|tv)\b/g,
    tools: ["Charger", "USB drive"],
    related: { electrics: 0.4, tutoring: 0.3 },
  },
  tutoring: {
    label: "Tutoring",
    category: "Education",
    words: /\b(math(s|ematics)?|homework|exams?|tutor(ing)?|stud(y|ying)|learn(ing)?|lessons?|english|science|reading)\b/g,
    tools: ["Notebook", "Past papers"],
    related: { tech: 0.35 },
  },
  driving: {
    label: "Driving",
    category: "Transport",
    words: /\b(rides?|driv(e|er|ing)|airport|lift to|car|taxi|drop (me|off))\b/g,
    tools: ["Car"],
    related: { errands: 0.45, moving: 0.4 },
  },
  errands: {
    label: "Shopping and errands",
    category: "Errands",
    words: /\b(grocer(y|ies)|shopping|pharmacy|parcel|package|post office|collect|deliver(y)?|dog|cat|pets?|queue)\b/g,
    tools: ["Shopping bag"],
    related: { driving: 0.5, care: 0.45 },
  },
  care: {
    label: "Care and company",
    category: "Health",
    words: /\b(elderly|sick|ill|medicine|hospital|doctor|clinic|check on|company|care|wheelchair)\b/g,
    tools: ["First-aid kit"],
    related: { errands: 0.5, driving: 0.4 },
  },
};

const urgencies: [Urgency, RegExp][] = [
  ["Low", /\b(not urgent|no (rush|hurry)|whenever|some ?time|next (week|month)|(this|next) weekend)\b/],
  ["Critical", /\b(emergency|burst|flood(ed|ing)?|fire|help now)\b/],
  ["High", /\b(urgent(ly)?|asap|now|today|tonight|immediately|right away|quick(ly)?)\b/],
];

export const examples = [
  "Need help moving a sofa this weekend",
  "My pipe burst and the kitchen is flooding",
  "Can someone fix my Wi-Fi today?",
  "Maths tutor for my daughter's exam",
];

export interface Reading {
  skill: Skill;
  category: string;
  urgency: Urgency;
  tools: string[];
}

/** What the request is about, or null if no word is recognised */
export function read(request: string): Reading | null {
  const text = request.toLowerCase();
  let best: Skill | null = null;
  let most = 0;
  for (const skill of Object.keys(topics) as Skill[]) {
    const found = text.match(topics[skill].words)?.length ?? 0;
    if (found > most) [best, most] = [skill, found];
  }
  if (!best) return null;
  const urgency = urgencies.find(([, words]) => words.test(text))?.[0] ?? "Medium";
  const { category, tools } = topics[best];
  return { skill: best, category: urgency === "Critical" ? "Emergency" : category, urgency, tools };
}

export interface Neighbour {
  id: string;
  name: string;
  km: number;
  helped: number;
  skills: Skill[];
}

const neighbours: Neighbour[] = [
  { id: "amina", name: "Amina", km: 0.4, helped: 9, skills: ["errands", "care"] },
  { id: "omar", name: "Omar", km: 1.2, helped: 21, skills: ["moving", "driving"] },
  { id: "priya", name: "Priya", km: 0.8, helped: 14, skills: ["tutoring", "tech"] },
  { id: "lucas", name: "Lucas", km: 2.6, helped: 32, skills: ["plumbing", "electrics"] },
  { id: "mei", name: "Mei", km: 1.9, helped: 17, skills: ["tech", "electrics"] },
  { id: "yusuf", name: "Yusuf", km: 0.6, helped: 6, skills: ["moving", "plumbing"] },
  { id: "elena", name: "Elena", km: 3.1, helped: 26, skills: ["care", "driving"] },
  { id: "daniel", name: "Daniel", km: 2.2, helped: 11, skills: ["tutoring", "errands"] },
];

const RADIUS = 5; // km

/** The more urgent the request, the more distance counts */
const nearWeight: Record<Urgency, number> = { Low: 0.15, Medium: 0.25, High: 0.35, Critical: 0.45 };

export interface Match extends Neighbour {
  score: number;
  reasons: { good: boolean; text: string }[];
}

export function rank({ skill, urgency }: Reading): Match[] {
  const { related } = topics[skill];
  return neighbours
    .map((n) => {
      const fit = Math.max(...n.skills.map((s) => (s === skill ? 1 : related[s] ?? 0)));
      const near = 1 - n.km / RADIUS;
      const weight = nearWeight[urgency];
      const closest = n.skills.reduce((a, b) => ((related[b] ?? 0) > (related[a] ?? 0) ? b : a));
      return {
        ...n,
        score: Math.round(100 * (fit * (1 - weight) + near * weight)),
        reasons: [
          fit === 1
            ? { good: true, text: topics[skill].label }
            : { good: false, text: fit > 0 ? `${topics[closest].label}, a related skill` : "No matching skill" },
          { good: n.km <= 2, text: `${n.km} km away` },
          { good: true, text: `Helped ${n.helped} neighbours` },
        ],
      };
    })
    .sort((a, b) => b.score - a.score || a.km - b.km);
}
