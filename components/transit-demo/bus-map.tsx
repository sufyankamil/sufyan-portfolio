import { memo, useEffect, useRef, useState } from "react";
import { canTakeDetour, headingAt, MAP, pointAt, ROADS, routes, SCHOOL, stops, type Trip } from "./simulation";
import "./map.css";

const ROAD = 24;
const xs = [-20, ...ROADS.x, MAP.width + 20];
const ys = [MAP.top, ...ROADS.y, MAP.bottom];
const PARKS = new Set(["1-4", "3-1", "4-2", "2-5"]);
const LAKE = "2-3";
const SCHOOL_BLOCK = "4-4";

/** Streets, buildings and labels. Never changes, so it is drawn once. */
const Streets = memo(function Streets() {
  const blocks = [];
  for (let c = 0; c < xs.length - 1; c++) {
    for (let r = 0; r < ys.length - 1; r++) {
      const key = `${c}-${r}`;
      const gap = ROAD / 2 + 9;
      const x = xs[c] + gap;
      const y = ys[r] + gap;
      const w = xs[c + 1] - xs[c] - gap * 2;
      const h = ys[r + 1] - ys[r] - gap * 2;

      if (PARKS.has(key) || key === LAKE) {
        blocks.push(
          <g key={key}>
            <rect x={x} y={y} width={w} height={h} rx="12" fill="var(--park)" />
            {key === LAKE && <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 0.36} ry={h * 0.32} fill="var(--water)" />}
            {[[0.12, 0.2], [0.88, 0.16], [0.1, 0.82], [0.9, 0.84], ...(key === LAKE ? [] : [[0.35, 0.5], [0.62, 0.36], [0.7, 0.72]])].map(([tx, ty]) => (
              <circle key={`${tx}${ty}`} cx={x + w * tx} cy={y + h * ty} r="7" fill="var(--tree)" />
            ))}
          </g>
        );
        continue;
      }
      if (key === SCHOOL_BLOCK) {
        blocks.push(
          <g key={key}>
            <rect x={x} y={y} width={w} height={h} rx="12" fill="var(--park)" />
            <path d={`M${x + 12} ${y + 12}h${w - 24}v${h - 24}h-22v-${h - 48}h-${w - 46}Z`} fill="var(--route-done)" />
          </g>
        );
        continue;
      }
      const cols = Math.max(1, Math.round(w / 40));
      const rows = Math.max(1, Math.round(h / 40));
      const cw = w / cols;
      const rh = h / rows;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const n = (c * 7 + r * 13 + i * 5 + j * 11) % 9;
          if (n === 4) continue;
          blocks.push(
            <rect key={`${key}-${i}-${j}`} x={x + i * cw + 3} y={y + j * rh + 3} width={cw - 6 - (n % 3) * 3} height={rh - 6 - (n % 4) * 2} rx="4" fill="var(--building)" />
          );
        }
      }
    }
  }
  const lines = [
    ...ROADS.x.map((x) => `M${x} ${MAP.top}V${MAP.bottom}`),
    ...ROADS.y.map((y) => `M-20 ${y}H${MAP.width + 20}`),
  ].join("");
  return (
    <>
      <rect x="-20" y={MAP.top} width={MAP.width + 40} height={MAP.bottom - MAP.top} fill="var(--land)" />
      {blocks}
      <path d={lines} stroke="var(--road-edge)" strokeWidth={ROAD + 4} fill="none" />
      <path d={lines} stroke="var(--road)" strokeWidth={ROAD} fill="none" />
      <g fill="var(--label)" fontSize="14" fontWeight="600" textAnchor="middle" stroke="var(--land)" strokeWidth="4" paintOrder="stroke">
        <text x="360" y="189">Al Noor Road</text>
        <text x="360" y="69">Palm Road</text>
      </g>
    </>
  );
});

function Bus() {
  return (
    <>
      <rect x="-20" y="-10" width="40" height="20" rx="5" fill="var(--bus)" stroke="var(--bus-dark)" strokeWidth="2" />
      <path d="M11 -7h4q2 0 2 2v10q0 2-2 2h-4Z" fill="var(--bus-dark)" />
      <path d="M-14 -4H6M-14 4H6" stroke="var(--bus-dark)" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

const labelSide = [
  { dx: -22, dy: 5, anchor: "end" },
  { dx: 0, dy: 34, anchor: "middle" },
  { dx: -22, dy: 5, anchor: "end" },
  { dx: -22, dy: 5, anchor: "end" },
  { dx: 0, dy: 32, anchor: "middle" },
] as const;

export function BusMap({ trip, highlight }: { trip: Trip; highlight: number | null }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 660, h: 620 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setBox({ w: width, h: height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const route = routes[trip.route];
  const [bx, by] = pointAt(trip.route, trip.distance);

  // Fill the box, but never shrink so far that labels stop being readable. When
  // the whole map doesn't fit, the view follows the bus.
  const scale = Math.max(box.w / MAP.width, box.h / (MAP.bottom - MAP.top), 0.85);
  const w = box.w / scale;
  const h = box.h / scale;
  const vx = Math.max(0, Math.min(MAP.width - w, bx - w / 2));
  const vy = Math.max(MAP.top, Math.min(MAP.bottom - h, by - h / 2));

  return (
    <div ref={boxRef} className="transit-map absolute inset-0">
      <svg
        viewBox={`${vx} ${vy} ${w} ${h}`}
        className="h-full w-full"
        role="img"
        aria-label={`Map of the school bus route. ${trip.done ? "The bus is at Sunrise School." : `The next stop is ${stops[trip.next].name}.`}`}
      >
        <Streets />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {canTakeDetour(trip) && <path d={routes.detour.d} stroke="var(--other)" strokeWidth="5" strokeDasharray="2 11" />}
          <path d={route.d} stroke="var(--route)" strokeWidth="7" strokeLinecap="butt" />
          <path d={route.d} stroke="var(--route-done)" strokeWidth="7" strokeDasharray={`${trip.distance} ${route.length + 50}`} strokeLinecap="butt" />
          {trip.traffic && <path d="M370 210H530" stroke="var(--jam)" strokeWidth="9" strokeDasharray="14 9" strokeLinecap="butt" />}
        </g>
        {trip.traffic && (
          <text x="520" y="242" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--jam)" stroke="var(--land)" strokeWidth="4" paintOrder="stroke">Heavy traffic</text>
        )}

        {stops.map((stop, i) => {
          const [x, y] = stop.at;
          const passed = i < trip.next || trip.done;
          const { dx, dy, anchor } = labelSide[i];
          return (
            <g key={stop.name}>
              {i === highlight && <circle cx={x} cy={y} r="19" fill="var(--route)" opacity="0.25" />}
              <circle cx={x} cy={y} r={i === highlight ? 12 : 10} fill={passed ? "var(--route-done)" : "var(--stop)"} stroke={passed ? "var(--route-done)" : "var(--route)"} strokeWidth="4" />
              {i === SCHOOL && <circle cx={x} cy={y} r="4" fill="var(--route)" />}
              <text x={x + dx} y={y + dy} textAnchor={anchor} fontSize="15" fontWeight="700" fill="var(--label)" stroke="var(--land)" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
                {i === SCHOOL ? "School" : stop.name}
              </text>
            </g>
          );
        })}

        <g transform={`translate(${bx} ${by}) rotate(${headingAt(trip.route, trip.distance)})`}>
          <Bus />
        </g>
      </svg>
    </div>
  );
}
