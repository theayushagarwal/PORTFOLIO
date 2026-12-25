// Tells Bing (which DuckDuckGo draws on) and the other IndexNow engines that the pages changed.
// Run after a deploy is live: npm run indexnow
// The key is public by design: engines check it against /<key>.txt on the site.
import { readFileSync } from "node:fs";

const KEY = "4fd5aa2c138fb6ae4d2dae6fe5dfd743";
const HOST = "theayush.pages.dev";
const keyLocation = `https://${HOST}/${KEY}.txt`;

const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const live = await fetch(keyLocation);
const liveKey = (await live.text()).trim();

if (!live.ok || liveKey !== KEY) {
  console.error(`The key file is not live at ${keyLocation}. Deploy first, then run this again.`);
  process.exitCode = 1;
} else {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList }),
  });
  console.log(`IndexNow answered ${res.status} for ${urlList.length} pages`, await res.text());
  if (!res.ok) process.exitCode = 1;
}
