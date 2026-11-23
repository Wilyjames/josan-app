import { start, seite, geh } from "./lib.mjs"; import fs from "node:fs";
const [W, OUT, CARTE] = process.argv.slice(2); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const env = await start(W);
const { ctx, page } = await seite(env, 2560, 1080, "Unterkunft", prod); await geh(page, "unterkunft");
fs.writeFileSync(OUT, await page.evaluate(() => document.querySelector(".uk-bereich").outerHTML.replace(/></g, ">\n<")));
const { ctx: c2, page: p2 } = await seite(env, 2560, 1080, "Kraftstoff", prod); await geh(p2, "fuel");
fs.writeFileSync(OUT + ".fuel", await p2.evaluate(() => document.querySelector("[data-anker=fuel]").outerHTML.replace(/></g, ">\n<")));
await env.browser.close(); await env.server.close(); process.exit(0);
