/* Daily: fetch your public GitHub contributions for the last year into data/activity.json.
   Runs in the GitHub Action. Needs a token in ACTIVITY_TOKEN or GITHUB_TOKEN.
   Only public contributions are counted, as long as "Include private contributions on my profile"
   stays OFF in your GitHub settings. Fails soft: on any error the old file is kept. */
import { writeFileSync } from "node:fs";
import site from "../content/site.js";

const user = site.github?.username;
const token = process.env.ACTIVITY_TOKEN || process.env.GITHUB_TOKEN;
if (!user) { console.log("fetch-activity: no github.username in content/site.js, skipping"); process.exit(0); }
if (!token) { console.log("fetch-activity: no token, skipping"); process.exit(0); }

const query = `query($login:String!){ user(login:$login){ contributionsCollection { contributionCalendar {
  weeks { contributionDays { date contributionCount } } } } } }`;

try {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "personal-site-build" },
    body: JSON.stringify({ query, variables: { login: user } })
  });
  const json = await res.json();
  const weeks = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!res.ok || !weeks) throw new Error(`HTTP ${res.status} ${JSON.stringify(json.errors || json.message || "")}`);
  const days = weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount]));
  writeFileSync("data/activity.json", JSON.stringify({ generated: new Date().toISOString(), days }) + "\n");
  console.log(`fetch-activity: ${days.length} days written`);
} catch (e) {
  console.warn("fetch-activity: failed, keeping the old file:", e.message);
  /* Shows as a warning on the workflow run's summary page. */
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=GitHub activity fetch failed::${e.message} (the site keeps the last good values)`);
}
