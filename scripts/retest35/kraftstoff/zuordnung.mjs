// Rolle kraftstoff: Reiter « Zuordnung » lesen (K3), Desktop 1280 und Telefon 390. Nur lesen.
import { oeffnen, text, SHOTS } from "./lib.mjs";
const geraet = process.argv[2] || "desktop";
const s = await oeffnen("kraftstoff", geraet);
const p = s.page;
const marke = s.schreib.length;
if (geraet === "desktop") await p.click(".side >> text=Kraftstoff");
else await p.locator(".side >> text=Kraftstoff").first().evaluate((e) => e.click());   // Telefon : Seitenleiste eingeklappt
await p.waitForTimeout(6000);
await p.getByText("Zuordnung", { exact: false }).filter({ hasText: "🛠" }).first().click({ timeout: 8000 }).catch((e) => console.log("FEHLER tab", e.message.split("\n")[0]));
await p.waitForTimeout(3000);
const t = await text(p, 999999);
const z = (re) => (t.match(new RegExp(re.source, "gi")) || []).length;
console.log("automatisch zugeordnet", z(/automatisch zugeordnet/g), "· manuell zugeordnet", z(/manuell zugeordnet/g), "· automatisch (Schicht)", z(/automatisch \(Schicht\)/g), "· Vorschlag", z(/Vorschlag/g), "· ohne Zuordnung", z(/ohne Zuordnung/g));
const i = t.search(/ZUORDNUNG|Zuordnung der Tankbelege|TANKBELEG/i);
console.log(t.slice(Math.max(0, i), i + 3500));
(await import("node:fs")).writeFileSync(process.env.RT_DUMP || "/dev/null", t);
const auto = p.locator(".kf-item").filter({ hasText: "RETEST35" }).first();
if (await auto.count()) await auto.scrollIntoViewIfNeeded();
await p.screenshot({ path: `${SHOTS}/k2-06-kraftstoff-${geraet}-zuordnung.png` });
console.log("SCHREIB", JSON.stringify(s.schreib.slice(marke).map((x) => [x.m, x.pfad.slice(0, 80), x.status])));
console.log("pageerror", s.fehler.length, s.fehler.slice(0, 3));
await s.browser.close();
