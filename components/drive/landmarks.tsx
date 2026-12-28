import type { LandmarkId } from "./stops";

/** Shared gradients and window patterns. Render once, outside anything hidden. */
export function DriveDefs() {
  const horizontal = (id: string, stops: [number, string][]) => (
    <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={`var(--${c})`} />)}
    </linearGradient>
  );
  const vertical = (id: string, a: string, b: string, end = 1) => (
    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor={`var(--${a})`} />
      <stop offset="1" stopColor={`var(--${b})`} stopOpacity={end} />
    </linearGradient>
  );
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {horizontal("d-glass", [[0, "glass-c"], [0.35, "glass-b"], [0.62, "glass-a"], [1, "glass-b"]])}
        {horizontal("d-glass-lit", [[0, "glass-a"], [1, "glass-b"]])}
        {horizontal("d-stone", [[0, "stone-b"], [0.4, "stone"], [1, "stone-b"]])}
        {horizontal("d-mid", [[0, "mid-a"], [1, "mid-b"]])}
        {horizontal("d-gold", [[0, "gold-b"], [0.45, "gold"], [1, "gold-b"]])}
        {vertical("d-gold-v", "gold", "gold-b")}
        {vertical("d-metal", "metal", "metal-b")}
        {vertical("d-sail", "metal", "stone-b")}
        {vertical("d-sea", "sea", "sea-b")}
        {vertical("d-hill", "green", "green-b")}
        {vertical("d-car", "car", "car-b")}
        <linearGradient id="d-beam" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--beam)" stopOpacity="0.6" />
          <stop offset="1" stopColor="var(--beam)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="d-lamp">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.6" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </radialGradient>
        <pattern id="d-win" width="33" height="36" patternUnits="userSpaceOnUse">
          <g fill="var(--win)">
            <rect x="2" y="3" width="6" height="5" /><rect x="13" y="3" width="6" height="5" opacity=".35" /><rect x="24" y="3" width="6" height="5" opacity=".8" />
            <rect x="2" y="15" width="6" height="5" opacity=".4" /><rect x="13" y="15" width="6" height="5" /><rect x="24" y="15" width="6" height="5" opacity=".3" />
            <rect x="2" y="27" width="6" height="5" opacity=".75" /><rect x="13" y="27" width="6" height="5" opacity=".5" /><rect x="24" y="27" width="6" height="5" />
          </g>
        </pattern>
        <pattern id="d-win-mid" width="36" height="42" patternUnits="userSpaceOnUse">
          <g fill="var(--mid-win)">
            <rect x="4" y="4" width="6" height="7" /><rect x="16" y="4" width="6" height="7" opacity=".3" /><rect x="28" y="4" width="6" height="7" opacity=".6" />
            <rect x="4" y="18" width="6" height="7" opacity=".3" /><rect x="16" y="18" width="6" height="7" opacity=".7" /><rect x="28" y="18" width="6" height="7" opacity=".25" />
            <rect x="4" y="32" width="6" height="7" opacity=".6" /><rect x="16" y="32" width="6" height="7" opacity=".25" /><rect x="28" y="32" width="6" height="7" />
          </g>
        </pattern>
        <pattern id="d-ribs" width="7" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0V12M0 .5H7" stroke="var(--edge)" strokeWidth=".9" opacity=".45" />
        </pattern>
        <pattern id="d-lattice" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="7" fill="none" stroke="var(--metal)" strokeWidth="1.3" opacity=".6" />
          <path d="M0 10H20M10 0V20" stroke="var(--metal)" strokeWidth=".8" opacity=".4" />
        </pattern>
      </defs>
    </svg>
  );
}

// Every landmark is drawn in a 400 x 600 box, standing on y = 600.

const KHALIFA = [
  [118, 284, 548], [128, 272, 500], [138, 264, 448], [146, 252, 396], [156, 244, 340],
  [164, 236, 286], [172, 229, 232], [179, 222, 182], [186, 215, 136], [192, 209, 96],
] as const;

export function BurjKhalifa() {
  return (
    <g>
      <path d="M199 -14L196 100H205L202 -14Z" fill="var(--metal-b)" />
      {KHALIFA.map(([l, r, top]) => {
        const d = `M${l} 600V${top + 7}Q${l} ${top} ${l + 7} ${top}H${r - 7}Q${r} ${top} ${r} ${top + 7}V600Z`;
        return (
          <g key={top}>
            <path d={d} fill="url(#d-glass)" />
            <path d={d} fill="url(#d-ribs)" />
            <path d={`M${l + 5} ${top + 1}H${r - 5}`} stroke="var(--edge)" strokeWidth="2" />
          </g>
        );
      })}
      <path d="M200.5 98V600" stroke="var(--edge)" strokeWidth="2.5" opacity=".7" />
      <path d="M104 600V576H296V600Z" fill="url(#d-stone)" />
    </g>
  );
}

function Difc() {
  return (
    <g>
      {/* Emirates Towers */}
      <path d="M36 600V196L92 96V600Z" fill="url(#d-glass)" />
      <path d="M92 96L126 172V600H92Z" fill="var(--glass-c)" />
      <path d="M36 600V206L92 130V600Z" fill="url(#d-win)" />
      <path d="M92 96V40" stroke="var(--metal-b)" strokeWidth="4" />
      <path d="M36 196L92 96L126 172" fill="none" stroke="var(--edge)" strokeWidth="2.5" />
      <path d="M284 600V262L340 172V600Z" fill="url(#d-glass)" />
      <path d="M340 172L370 240V600H340Z" fill="var(--glass-c)" />
      <path d="M284 600V272L340 200V600Z" fill="url(#d-win)" />
      <path d="M340 172V122" stroke="var(--metal-b)" strokeWidth="4" />
      <path d="M284 262L340 172L370 240" fill="none" stroke="var(--edge)" strokeWidth="2.5" />
      {/* The Gate */}
      <path fillRule="evenodd" d="M116 600V388H292V600ZM164 600V446H244V600Z" fill="url(#d-stone)" />
      <path d="M108 376H300V396H108Z" fill="var(--stone)" />
      {[126, 140, 256, 270].map((x) => <path key={x} d={`M${x} 412V590`} stroke="var(--glass-b)" strokeWidth="6" strokeDasharray="12 7" />)}
      <path d="M128 422H280" stroke="var(--glass-b)" strokeWidth="9" strokeDasharray="13 7" />
      <path d="M164 600V446H244V600" fill="none" stroke="var(--edge)" strokeWidth="2.5" />
    </g>
  );
}

function Metro() {
  return (
    <g>
      <path d="M52 600V540H120V600ZM280 600V540H348V600Z" fill="url(#d-stone)" />
      <path d="M22 506H378V546H22Z" fill="url(#d-stone)" />
      <path d="M34 454H366V508H34Z" fill="url(#d-glass)" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${46 + i * 25.5} 454V508`} stroke="var(--edge)" strokeWidth="1.5" opacity=".6" />)}
      {/* Shell roof */}
      <path d="M-14 474C20 376 110 330 200 330S380 376 414 474L386 480C350 456 280 444 200 444S50 456 14 480Z" fill="url(#d-gold-v)" />
      {Array.from({ length: 11 }, (_, i) => {
        const t = (i - 5) / 5;
        return <path key={i} d={`M${200 + t * 200} ${446 + t * t * 28}Q${200 + t * 170} ${384 + t * t * 28} ${200 + t * 112} ${331 + t * t * 26}`} fill="none" stroke="var(--gold-b)" strokeWidth="2.5" opacity=".75" />;
      })}
      <path d="M-14 474C20 376 110 330 200 330S380 376 414 474" fill="none" stroke="var(--metal)" strokeWidth="3" opacity=".8" />
      <path d="M150 600V560H250V600Z" fill="var(--glass-b)" />
      <path d="M140 552H260V562H140Z" fill="url(#d-gold)" />
      <circle cx="200" cy="528" r="11" fill="var(--glass-b)" />
      <path d="M194 533V523L200 529L206 523V533" fill="none" stroke="var(--metal)" strokeWidth="2.5" />
    </g>
  );
}

function Museum() {
  return (
    <g>
      <path d="M-20 600Q50 498 200 494T420 600Z" fill="url(#d-hill)" />
      <path d="M12 580Q90 520 200 516T388 580" fill="none" stroke="var(--edge)" strokeWidth="2" opacity=".35" />
      <g transform="rotate(-14 200 350)">
        <path fillRule="evenodd" d="M200 196C312 196 384 262 384 350S312 506 200 506S16 440 16 350S88 196 200 196ZM216 276C160 276 124 310 124 356S160 434 216 434S304 402 304 356S272 276 216 276Z" fill="url(#d-metal)" />
        <path d="M216 276C160 276 124 310 124 356S160 434 216 434S304 402 304 356S272 276 216 276Z" fill="none" stroke="var(--glass-b)" strokeWidth="7" opacity=".3" />
        {/* Glazed script, suggested with flowing strokes rather than real lettering */}
        <g fill="none" stroke="var(--script)" strokeWidth="6" strokeLinecap="round">
          <path d="M44 322Q58 262 112 234Q128 256 102 272Q78 288 92 306" />
          <path d="M136 224Q180 208 222 212M150 246Q186 232 214 244Q236 250 246 230" />
          <path d="M262 222Q318 240 346 284Q322 296 304 272Q286 254 268 260" />
          <path d="M362 318Q372 352 358 394M330 316Q346 348 334 384Q326 402 340 414" />
          <path d="M40 368Q46 418 86 450M68 350Q66 392 98 412Q112 420 106 436" />
          <path d="M122 472Q170 492 222 486M136 448Q176 470 214 458Q236 452 248 470" />
          <path d="M276 474Q316 458 336 432M284 446Q304 436 312 418" />
        </g>
        <g fill="var(--script)">
          {[[128, 262], [238, 262], [318, 312], [80, 332], [116, 454], [262, 448], [350, 300]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" />)}
        </g>
      </g>
      <path d="M148 600V560Q200 540 252 560V600Z" fill="var(--glass-b)" />
      <path d="M148 560Q200 540 252 560" fill="none" stroke="var(--edge)" strokeWidth="3" />
    </g>
  );
}

function Frame() {
  return (
    <g>
      <path d="M50 600V572H350V600Z" fill="url(#d-stone)" />
      <path fillRule="evenodd" d="M74 580V176H326V580ZM116 552V222H284V552Z" fill="url(#d-gold)" />
      <path fillRule="evenodd" d="M74 580V176H326V580ZM116 552V222H284V552Z" fill="url(#d-lattice)" />
      <path d="M124 190H276V210H124Z" fill="var(--glass-b)" />
      <path d="M124 200H276" stroke="var(--win)" strokeWidth="6" strokeDasharray="10 6" />
      <path d="M74 176H326V580H74Z M116 222H284V552H116Z" fill="none" stroke="var(--metal)" strokeWidth="2.5" opacity=".75" />
      <path d="M170 600V566H230V600Z" fill="var(--glass-b)" />
    </g>
  );
}

function BurjAlArab() {
  return (
    <g>
      <path d="M20 600Q36 572 96 570H330Q384 574 396 600Z" fill="url(#d-stone)" />
      <path d="M116 40V572" stroke="var(--metal-b)" strokeWidth="7" />
      {/* Sail */}
      <path d="M120 92C226 168 304 340 312 572H120Z" fill="url(#d-sail)" />
      <path d="M120 128C196 196 262 350 270 572H120Z" fill="url(#d-glass-lit)" />
      <path d="M120 128C196 196 262 350 270 572H120Z" fill="url(#d-win)" opacity=".8" />
      <g stroke="var(--metal)" strokeWidth="5" fill="none">
        <path d="M120 92C226 168 304 340 312 572" />
        <path d="M120 250L228 278M120 380L286 408M120 500L304 520" />
        <path d="M120 250L270 392M120 380L296 512" opacity=".7" strokeWidth="3.5" />
      </g>
      {/* Helipad and restaurant */}
      <path d="M146 142L206 134" stroke="var(--metal-b)" strokeWidth="6" />
      <ellipse cx="216" cy="130" rx="34" ry="7" fill="var(--metal)" />
      <ellipse cx="216" cy="129" rx="22" ry="4" fill="var(--green)" />
      <path d="M62 176H132V190H74Z" fill="var(--metal)" />
      <path d="M78 183H126" stroke="var(--glass-b)" strokeWidth="4" strokeDasharray="7 4" />
      <path d="M120 548H290" stroke="var(--win)" strokeWidth="5" strokeDasharray="9 7" />
    </g>
  );
}

const ART: Record<LandmarkId, () => React.JSX.Element> = {
  difc: Difc,
  metro: Metro,
  museum: Museum,
  frame: Frame,
  burjAlArab: BurjAlArab,
};

export function Landmark({ id }: { id: LandmarkId }) {
  const Art = ART[id];
  return <Art />;
}
