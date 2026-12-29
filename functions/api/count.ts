// Cloudflare Pages Function: adds one to an event sent by lib/stats.ts.
// Stores the event name only: no IP address, cookie or browser details.

interface Context {
  request: Request;
  env: { STATS?: { writeDataPoint(point: { indexes: string[]; blobs: string[] }): void } };
}

const SITE = "https://sufyankamil.com";
const events = [
  "demo-transit", "demo-pathways", "demo-civicnet", "demo-rider", "demo-portal", "demo-scrapeflow", "demo-crypto", "demo-donor",
  "cv-download",
];

export async function onRequestPost({ request, env }: Context) {
  // Leaves out preview deployments and other websites
  if (request.headers.get("Origin") !== SITE) return new Response(null, { status: 204 });
  if (Number(request.headers.get("Content-Length") ?? 0) > 50) return new Response(null, { status: 413 });

  const event = await request.text();
  if (!events.includes(event)) return new Response(null, { status: 400 });

  env.STATS?.writeDataPoint({ indexes: [event], blobs: [event] });
  return new Response(null, { status: 204 });
}
