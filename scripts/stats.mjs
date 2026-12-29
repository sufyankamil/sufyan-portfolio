// Prints demo opens and CV downloads: npm run stats
// Needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (permission: Account Analytics, Read)
// in .env.local, which git ignores.

const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
if (!account || !token) {
  console.error("Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to .env.local first.");
  process.exit(1);
}

const since = (days) => `SUM(IF(timestamp > NOW() - INTERVAL '${days}' DAY, _sample_interval, 0))`;
const query = `SELECT blob1 AS event, ${since(7)} AS week, ${since(30)} AS month, SUM(_sample_interval) AS total
  FROM portfolio_events GROUP BY event ORDER BY total DESC FORMAT JSON`;

const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}` },
  body: query,
});
if (!response.ok) {
  console.error(`Cloudflare answered ${response.status}: ${await response.text()}`);
  process.exit(1);
}

const { data } = await response.json();
if (!data.length) console.log("Nothing counted yet.");
else console.table(data.map((r) => ({ Event: r.event, "Last 7 days": Number(r.week), "Last 30 days": Number(r.month), "Last 3 months": Number(r.total) })));
