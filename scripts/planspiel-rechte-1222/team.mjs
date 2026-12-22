// C2-KONZEPT-RECHTE · AU-8.9 (22.12.2026) — « Im Team zeigen » sur l'app montée : dans chaque bâtiment ouvert, aucun nom de personne, de
// Baustelle ou de client du monde inventé, aucun motif, dans aucun texte, bulle ou étiquette ; la conséquence reste ; « Beenden » rend tout.
// node scripts/planspiel-rechte-1222/team.mjs --dist <build> --karte <CLES.tsv> [--rolle chefin] [--breite 1440] [--aus dir]
import fs from "node:fs"; import path from "node:path";
import { buehne } from "./buehne.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, AUS = arg("aus", "");
const B = await buehne({ dist: path.resolve(arg("dist")), karte: arg("karte"), dazu: { "planspiel:team_ansicht_1222": "an" } });
const sd = await B.wert("app:stammdaten"), namen = new Set(sd.mitarbeiter.map((m) => m.name));
const orte = new Set([...Object.keys(sd.baustellenAdr || {}), ...(sd.baustellen || []).map((b) => (typeof b === "string" ? b : b.name))].filter(Boolean));
for (const breite of arg("breite", "1440,390").split(",").map(Number)) await B.sitzung(arg("rolle", "chefin"), breite, async ({ page, netz, konsole, ruhig, anmelden, stadt }) => {
  await anmelden(); const zu = await stadt(); if (zu) throw new Error(zu); if (AUS) fs.mkdirSync(AUS, { recursive: true });
  const bild = (n) => (AUS ? page.screenshot({ path: path.join(AUS, `team-${n}-${breite}.png`) }) : null);
  const suchen = () => page.evaluate(({ N, O }) => { const t = []; const w = document.createTreeWalker(document.body, 5); let x; while ((x = w.nextNode())) { if (x.nodeType === 3) { const e = x.parentElement; if (!/SCRIPT|STYLE/.test(e.tagName) && !e.closest("[data-ta-leiste]")) t.push(x.nodeValue); } else for (const a of ["aria-label", "title", "placeholder", "alt"]) { const v = x.getAttribute(a); if (v) t.push(v); } }
    const f = []; for (const s of t) { for (const n of N) if (s.includes(n) || n.split(" ").some((y) => y.length > 3 && new RegExp(`(?<!\\p{L})${y}(?!\\p{L})`, "u").test(s))) f.push(s.trim().slice(0, 90)); for (const o of O) if (s.includes(o)) f.push(s.trim().slice(0, 90)); if (/(?<!\p{L})(krank|urlaub|attest)/iu.test(s)) f.push(s.trim().slice(0, 90)); } return [...new Set(f)]; }, { N: [...namen], O: [...orte] });
  await page.waitForSelector("[data-ta-knopf]", { timeout: 90000 }); const vorher = (await suchen()).length; await bild("vorher"); const nNetz = netz.length;
  await page.click("[data-ta-knopf]"); await page.waitForSelector('[data-ta-leiste][role="region"]', { timeout: 90000 }); await page.waitForTimeout(800);
  const lecks = {}; const an = await suchen(); if (an.length) lecks.Ankunft = an; await bild("ankunft"); let geprueft = 1;
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 .o[data-o]")].map((g) => g.getAttribute("data-o")))]);
  for (const o of ids) { await page.keyboard.press("Escape"); await page.evaluate((q) => { try { window.PL_APP.innen.schliessen(); } catch { /* fermé */ } const g = document.querySelector(`.ps1215 .o[data-o="${CSS.escape(q)}"]`); if (!g) return; for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, o);
    await page.waitForTimeout(500); await ruhig(3000, 250); const l = await suchen(); geprueft += 1; if (l.length) lecks[o] = l.slice(0, 6); if (/^(prof\.chefin|prof\.einsatzleiter|g3)$/.test(o) || o === ids.find((x) => /^bau\./.test(x))) await bild(o.replace(/\W/g, "-")); }
  const offen = await page.evaluate(() => !!document.querySelector('[data-ta-leiste][role="region"]')), schreiben = netz.slice(nNetz).filter((n) => n.neu).map((n) => n.was);
  await page.click("[data-ta-ende]"); await page.waitForTimeout(600); const nachher = (await suchen()).length;
  console.log(JSON.stringify({ breite, vorher, geprueft, lecks, offenBisZuletzt: offen, nachher, schreiben: [...new Set(schreiben)], fehler: konsole.slice(0, 3) }, null, 1));
});
B.ende(); process.exit(0);
