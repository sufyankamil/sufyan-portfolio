import { Bus, CityMap } from "./city-map";
import { canTakeDetour, headingAt, pointAt, routes, SCHOOL, stops, type Trip } from "./simulation";

const labelSide = [
  { dx: -22, dy: 5, anchor: "end" },
  { dx: 0, dy: 34, anchor: "middle" },
  { dx: -22, dy: 5, anchor: "end" },
  { dx: -22, dy: 5, anchor: "end" },
  { dx: 0, dy: 32, anchor: "middle" },
] as const;

export function BusMap({ trip, highlight }: { trip: Trip; highlight: number | null }) {
  const route = routes[trip.route];
  const [bx, by] = pointAt(trip.route, trip.distance);

  return (
    <CityMap
      focus={[bx, by]}
      label={`Map of the school bus route. ${trip.done ? "The bus is at Sunrise School." : `The next stop is ${stops[trip.next].name}.`}`}
    >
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
    </CityMap>
  );
}
