// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A, S1 résidu) — Heute, carte « Für dich / Vor deiner Schicht / Noch offen » : le
//  PREMIER compte affiché porte déjà la rangée « Leistungsnachweis offen » (state:ln) — avant : « 8/9 offen » puis
//  « 10 offen » ~780 ms plus tard, state:ln semé APRÈS la première lecture. D'autres retards (autres lots) : notés.
//  Un MutationObserver posé avant tout script de l'app (addInitScript) note chaque compte « N offen » de la carte,
//  du premier rendu jusqu'à 4 s après ; l'app s'ouvre sur le Plan et l'on passe sur Heute dès qu'elle est là. Vert : la
//  rangée LN dans chaque compte vu, dès le premier. App réelle, serveur de dev LOCAL
//  (?dev=ma&welt=palette, MA-13), deux heures du lundi 09.11 (avant la Schicht et pendant) — jamais prod.
//  `--mutant` : sert un seedPalette.zvorab.js qui ne sème rien (le chemin d'avant) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-heute-ln-erstlesung.mjs [url] [sortie.json] [--mutant]
// ============================================================
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-heute-ln-erstlesung.json";
const ZEITEN = ["2026-11-09T06:40:00+01:00", "2026-11-09T10:00:00+01:00"];
const TITEL = ["Für dich", "Vor deiner Schicht", "Noch offen"];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const z of ZEITEN) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date(z));
  if (MUTANT) await p.route(/seedPalette\.zvorab\.js/, (r) => r.fulfill({ contentType: "application/javascript",
    body: "export const reihenfolge = 99; export const VORAB = {}; export default function vorab() { return []; }" }));
  await p.addInitScript((titel) => {
    window.__werte = [];
    const sieh = () => { for (const h of document.querySelectorAll(".mx-sec-h h3")) if (titel.includes(h.textContent.trim())) {
      const s = h.parentElement.querySelector("small"); const t = s ? s.textContent.trim() : "";
      const karte = h.closest(".mx-card") || h.parentElement.parentElement;
      const ln = [...karte.querySelectorAll("b")].some((x) => /^Leistungsnachweis/.test(x.textContent.trim()));
      const z = t + (ln ? " [LN]" : "");
      if (/offen|erledigt/.test(t) && window.__werte[window.__werte.length - 1] !== z) window.__werte.push(z); } };
    new MutationObserver(sieh).observe(document, { subtree: true, childList: true, characterData: true });
  }, TITEL);
  // l'app s'ouvre sur le Plan (MA_START_REITER, choix de l'Inhaber), qui lit déjà state:ln : la cache de React Query
  // garde ce premier relevé. On passe sur Heute DÈS que l'app est là (le geste d'un utilisateur pressé).
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp nav button, .maapp .mx-side button", { timeout: 60000 });
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Heute" }).first().click();
  await p.waitForTimeout(4000);
  const werte = await p.evaluate(() => window.__werte);
  // vert : la rangée « Leistungsnachweis offen » (state:ln) est là dès le PREMIER compte affiché ; les autres retards
  // (sources d'autres lots) sont notés à part, sans rougir ce banc.
  const f = { werte, ok: werte.length > 0 && werte.every((x) => x.endsWith("[LN]")), andereSpaet: werte.length > 1 }; if (!f.ok) rot++; out.faelle[z] = f; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.faelle).map(([k, v]) => `${k.slice(11, 16)}:${v.werte.join(" → ")}`).join(" | "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
