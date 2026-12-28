// Made-up universities and a simple, explainable score. The real product uses
// AI matching; this only shows the idea.

export const interests = ["Computing", "Business", "Design", "Health"] as const;
export type Interest = (typeof interests)[number];

/** Rough positions in km, enough to tell near from far */
const AREAS = {
  "Dubai Marina": [0, 0],
  "Al Barsha": [8, 3],
  Downtown: [22, 4],
  Deira: [32, 8],
  "Academic City": [30, 22],
} as const;
export type Area = keyof typeof AREAS;
export const areas = Object.keys(AREAS) as Area[];

export interface University {
  id: string;
  name: string;
  area: Area;
  fee: number;
  offers: Interest[];
}

const universities: University[] = [
  { id: "northern", name: "Northern Star Institute", area: "Academic City", fee: 52000, offers: ["Computing", "Business"] },
  { id: "harbour", name: "Blue Harbour University", area: "Dubai Marina", fee: 78000, offers: ["Business", "Design"] },
  { id: "oasis", name: "Oasis College of Design", area: "Al Barsha", fee: 45000, offers: ["Design"] },
  { id: "dune", name: "Golden Dune University", area: "Downtown", fee: 66000, offers: ["Computing", "Health", "Business"] },
  { id: "crescent", name: "Crescent Health College", area: "Deira", fee: 58000, offers: ["Health"] },
  { id: "grove", name: "Palm Grove University", area: "Al Barsha", fee: 38000, offers: ["Computing", "Design"] },
];

export const BUDGET = { min: 30000, max: 90000, step: 5000 };

export interface Preferences {
  interest: Interest;
  budget: number;
  area: Area;
}

export interface Match extends University {
  score: number;
  reasons: { good: boolean; text: string }[];
}

export const money = (amount: number) => `AED ${amount.toLocaleString("en-US")}`;

export function rank({ interest, budget, area }: Preferences): Match[] {
  return universities
    .map((u) => {
      const [ax, ay] = AREAS[area];
      const [bx, by] = AREAS[u.area];
      const km = Math.round(Math.hypot(ax - bx, ay - by));
      const offered = u.offers.includes(interest);
      const over = u.fee - budget;
      const fee = over <= 0 ? 1 : Math.max(0, 1 - over / (budget * 0.4));
      const near = Math.max(0, 1 - km / 40);
      return {
        ...u,
        score: Math.round((offered ? 50 : 0) + fee * 30 + near * 20),
        reasons: [
          { good: offered, text: offered ? `Teaches ${interest}` : `Doesn't teach ${interest}` },
          { good: over <= 0, text: over <= 0 ? `${money(u.fee)} a year, in budget` : `${money(over)} over budget` },
          { good: km <= 15, text: km === 0 ? `In ${u.area}` : `${u.area}, about ${km} km away` },
        ],
      };
    })
    .sort((a, b) => b.score - a.score || a.fee - b.fee);
}
