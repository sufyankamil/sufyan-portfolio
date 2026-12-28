import { BurjKhalifa, Landmark } from "./landmarks";
import { stops } from "./stops";

// Scene units: 900 tall, ground line at y = 690. x = 0 is where the car starts.
export const GROUND = 690;
const LEFT = -1100;
const RIGHT = 6000;
const SEA_START = 3400;

/** A strip of scenery whose x = 0 sits at the car, sized by the --u scene unit. */
function Strip({ from, to, children }: { from: number; to: number; children: React.ReactNode }) {
  return (
    <svg
      viewBox={`${from} 0 ${to - from} 900`}
      className="absolute top-0 block max-w-none"
      style={{ left: `calc(var(--u) * ${from})`, width: `calc(var(--u) * ${to - from})`, height: "calc(var(--u) * 900)" }}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const FAR_HEIGHTS = [150, 230, 180, 280, 205, 330, 160, 250, 215, 300, 175, 240];

export function FarSkyline() {
  return (
    <Strip from={LEFT} to={2900}>
      <g fill="var(--far)">
        {Array.from({ length: 58 }, (_, i) => {
          const h = FAR_HEIGHTS[(i * 5) % 12];
          const x = LEFT + i * 69;
          return i % 4 === 1
            ? <path key={i} d={`M${x} ${GROUND + 10}V${GROUND - h + 30}L${x + 58} ${GROUND - h}V${GROUND + 10}Z`} />
            : <path key={i} d={`M${x} ${GROUND + 10}V${GROUND - h}H${x + 24}V${GROUND - h - (i % 3) * 14}H${x + 30}V${GROUND - h}H${x + 58}V${GROUND + 10}Z`} />;
        })}
      </g>
    </Strip>
  );
}

function MidTower({ x, h, w, kind }: { x: number; h: number; w: number; kind: number }) {
  const top = GROUND - h;
  const shapes = [
    `M${x} 700V${top}H${x + w}V700Z`,
    `M${x} 700V${top + 46}L${x + w} ${top}V700Z`,
    `M${x} 700V${top + 34}Q${x + w / 2} ${top - 30} ${x + w} ${top + 34}V700Z`,
    `M${x} 700V${top + 40}H${x + w * 0.2}V${top}H${x + w * 0.8}V${top + 40}H${x + w}V700Z`,
    // Cayan-style twisting tower
    `M${x} 700C${x + 26} ${GROUND - h * 0.6} ${x - 12} ${GROUND - h * 0.35} ${x + 12} ${top}H${x + w - 4}C${x + w - 26} ${GROUND - h * 0.35} ${x + w + 12} ${GROUND - h * 0.6} ${x + w} 700Z`,
  ];
  return (
    <g>
      {(kind === 2 || kind === 3) && <path d={`M${x + w / 2} ${top + 4}V${top - 46}`} stroke="var(--mid-b)" strokeWidth="4" />}
      <path d={shapes[kind]} fill="url(#d-mid)" />
      <path d={shapes[kind]} fill="url(#d-win-mid)" />
    </g>
  );
}

const MID_HEIGHTS = [210, 300, 170, 350, 250, 190, 390, 230, 280, 160, 330];

export function MidSkyline() {
  return (
    <Strip from={LEFT} to={3900}>
      {Array.from({ length: 34 }, (_, i) => (
        <MidTower key={i} x={LEFT + 20 + i * 146 + ((i * 37) % 30)} h={MID_HEIGHTS[(i * 4) % 11]} w={76 + ((i * 29) % 34)} kind={(i * 3) % 5} />
      ))}
    </Strip>
  );
}

function Palm({ x, s = 1 }: { x: number; s?: number }) {
  const fronds = ["Q-34 -34 -66 -2", "Q-40 -12 -56 26", "Q-22 -46 -46 -44", "Q34 -34 66 -2", "Q40 -12 56 26", "Q22 -46 46 -44", "Q-4 -42 8 -58"];
  return (
    <g transform={`translate(${x} ${GROUND + 8}) scale(${s})`}>
      <path d="M-6 0Q3 -70 -2 -138H5Q12 -70 7 0Z" fill="var(--trunk)" />
      <path d="M-4 -20H7M-2 -44H8M0 -68H9M0 -92H8M-1 -116H6" stroke="var(--sand)" strokeWidth="2" opacity=".35" />
      <g transform="translate(1 -138)">
        {fronds.map((d, i) => {
          const [cx, cy, ex, ey] = d.slice(1).split(" ").map(Number);
          return <path key={d} d={`M0 0Q${cx} ${cy - 5} ${ex} ${ey}Q${cx * 0.8} ${cy + 13} 0 5Z`} fill={i % 2 ? "var(--green-b)" : "var(--green)"} />;
        })}
        <circle cx="-5" cy="8" r="5" fill="var(--gold-b)" /><circle cx="6" cy="9" r="5" fill="var(--gold)" />
      </g>
    </g>
  );
}

function StreetLamp({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${GROUND + 10})`}>
      <path d="M0 0V-190Q0 -210 26 -212H48" fill="none" stroke="var(--metal-b)" strokeWidth="5" />
      <path d="M34 -216H62V-209H34Z" fill="var(--metal-b)" />
      <circle cx="50" cy="-205" r="38" fill="url(#d-lamp)" />
      <path d="M40 -208H60L112 -2H-12Z" fill="url(#d-lamp)" opacity=".35" />
    </g>
  );
}

function MetroLine() {
  const end = 3340;
  return (
    <g>
      {Array.from({ length: 24 }, (_, i) => {
        const x = LEFT + 40 + i * 205;
        return <path key={i} d={`M${x - 8} 700V622Q${x - 8} 612 ${x - 24} 606H${x + 24}Q${x + 8} 612 ${x + 8} 622V700Z`} fill="url(#d-stone)" />;
      })}
      {/* Clipped so the train ends with the track instead of running out to sea */}
      <clipPath id="d-track"><rect x={LEFT} y="540" width={end - LEFT} height="60" /></clipPath>
      <g clipPath="url(#d-track)"><g className="drive-train">
        {[0, 1, 2, 3, 4].map((c) => (
          <g key={c} transform={`translate(${c * 92} 0)`}>
            <path d={c === 4 ? "M0 562H66Q86 566 92 592H0Z" : c === 0 ? "M22 562H89V592H0Q4 568 22 562Z" : "M0 562H89V592H0Z"} fill="var(--metal)" />
            <path d="M12 568H78V580H12Z" fill="var(--glass-b)" />
            <path d="M14 574H76" stroke="var(--win)" strokeWidth="8" strokeDasharray="13 5" />
            <path d="M2 587H89" stroke="hsl(var(--accent))" strokeWidth="3" />
          </g>
        ))}
      </g></g>
      <path d={`M${LEFT} 592H${end}V608H${LEFT}Z`} fill="var(--stone)" />
      <path d={`M${LEFT} 604H${end}V610H${LEFT}Z`} fill="var(--stone-b)" />
    </g>
  );
}

function Sea() {
  return (
    <g>
      <path d={`M${SEA_START} 700Q${SEA_START + 60} 646 ${SEA_START + 170} 640H${RIGHT}V700Z`} fill="url(#d-sea)" />
      <g stroke="var(--foam)" strokeWidth="3" strokeLinecap="round" opacity=".7">
        {Array.from({ length: 26 }, (_, i) => {
          const x = SEA_START + 170 + i * 74;
          const y = 652 + ((i * 17) % 34);
          return <path key={i} d={`M${x} ${y}h${22 + ((i * 13) % 26)}`} />;
        })}
      </g>
      {/* Dhow */}
      <g transform="translate(4260 668)">
        <path d="M-70 -14Q-40 -6 40 -8L84 -26L62 12H-48Z" fill="var(--trunk)" />
        <path d="M-10 -10L4 -150" stroke="var(--trunk)" strokeWidth="5" />
        <path d="M-40 -28Q6 -60 30 -160Q64 -80 58 -34Z" fill="var(--metal)" />
        <path d="M58 -34Q64 -80 30 -160Q38 -80 20 -31Z" fill="var(--stone-b)" />
      </g>
    </g>
  );
}

const PALMS = [-1000, -840, -560, -380, -230, 330, 440, 540, 1318, 2038, 2758, 3480, 4120, 4440, 4620, 4840, 5060];
const LAMPS = [-700, -110, 1035, 1755, 2475, 3195, 3960, 4560, 5180];

export function MainScene() {
  return (
    <Strip from={LEFT} to={RIGHT}>
      <Sea />
      <MetroLine />
      {/* Hides the end of the metro line before the coast */}
      <path d="M3250 700V470H3400V700Z" fill="url(#d-glass)" />
      <path d="M3250 700V470H3400V700Z" fill="url(#d-win)" />
      <path d="M3242 462H3408V474H3242Z" fill="var(--stone)" />

      <g transform={`translate(-60 ${GROUND - 600})`}><g className="drive-khalifa"><BurjKhalifa /></g></g>
      {stops.map((s) => (
        <g key={s.landmark} transform={`translate(${s.x - 200} ${GROUND - 600})`}>
          <Landmark id={s.landmark} />
        </g>
      ))}

      <path d={`M${LEFT} ${GROUND}H${RIGHT}V722H${LEFT}Z`} fill="var(--sand)" />
      <g fill="var(--green)">
        {Array.from({ length: 52 }, (_, i) => <rect key={i} x={LEFT + 20 + i * 136} y={GROUND - 7 - (i % 3) * 3} width={74 + ((i * 11) % 34)} height={20 + (i % 3) * 3} rx="9" />)}
      </g>
      {LAMPS.map((x) => <StreetLamp key={x} x={x} />)}
      {PALMS.map((x, i) => <Palm key={x} x={x} s={0.85 + (i % 3) * 0.16} />)}

      <path d={`M${LEFT} 720H${RIGHT}V729H${LEFT}Z`} fill="var(--kerb)" />
      <path d={`M${LEFT} 729H${RIGHT}V862H${LEFT}Z`} fill="var(--road)" />
      <path d={`M${LEFT} 795H${RIGHT}`} stroke="var(--lane)" strokeWidth="5" strokeDasharray="62 48" />
      <path d={`M${LEFT} 738H${RIGHT}M${LEFT} 852H${RIGHT}`} stroke="var(--lane)" strokeWidth="2.5" opacity=".55" />
      <path d={`M${LEFT} 860H${RIGHT}V870H${LEFT}Z`} fill="var(--kerb)" />
      <path d={`M${LEFT} 869H${RIGHT}V901H${LEFT}Z`} fill="var(--sand)" />
    </Strip>
  );
}

/** Side view, facing right. Wheels carry data-wheel so the drive loop can spin them. */
export function Car() {
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 72)`}>
      <circle r="19" fill="#10162b" />
      <g data-wheel>
        <circle r="12" fill="var(--metal)" />
        <path d="M0 -11V11M-11 0H11M-8 -8L8 8M-8 8L8 -8" stroke="#59658a" strokeWidth="2.5" />
      </g>
      <circle r="3.5" fill="#10162b" />
    </g>
  );
  return (
    <svg viewBox="0 0 460 100" className="block h-full w-full overflow-visible" aria-hidden="true">
      <path d="M212 50L460 30V98L212 62Z" fill="url(#d-beam)" />
      <ellipse cx="112" cy="91" rx="108" ry="6" fill="#050a1c" opacity=".35" />
      <path d="M6 70Q2 52 12 45L40 41Q66 20 98 18H124Q146 19 172 41Q206 44 217 55Q222 63 218 71Q214 76 206 76H16Q8 76 6 70Z" fill="url(#d-car)" />
      <path d="M52 41Q74 26 98 25V41ZM105 25H123Q140 26 158 41H105Z" fill="var(--car-glass)" />
      <path d="M12 54H214" stroke="var(--car-b)" strokeWidth="2" />
      <path d="M101 42V72M112 49H124" stroke="var(--car-b)" strokeWidth="2.5" />
      <path d="M205 48L217 54V59H203Z" fill="#fff3cf" />
      <path d="M8 49H20V56H6Z" fill="#e5484d" />
      {wheel(52)}
      {wheel(172)}
    </svg>
  );
}
