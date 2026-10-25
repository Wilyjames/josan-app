// T15-B · DIAGNOSTIC (jetable) : quel hôte la garde abandonne-t-elle ?
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, abandonsDuGeste } from "./comptes.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
console.log("hotes .env :", JSON.stringify(supabaseHosts()));
nouveauGeste("DIAG");
const c = await ouvrirCompte(browser, process.argv[2] || "p-rolle-qm", { pfad: "/" });
await c.page.waitForTimeout(6000);
const notes = abandonsDuGeste();
const parHote = {};
for (const n of notes) { const k = `${n.host}`; parHote[k] = (parHote[k] || 0) + 1; }
console.log("abandons par hote :", JSON.stringify(parHote, null, 2));
console.log("3 premiers :", JSON.stringify(notes.slice(0, 3), null, 2));
console.log("titre :", await c.page.title().catch(() => null));
console.log("url :", c.page.url());
const txt = await c.page.locator("body").innerText().catch(() => "");
console.log("corps (300) :", txt.slice(0, 300).replace(/\n+/g, " | "));
await fermerCompte(c);
await browser.close();
