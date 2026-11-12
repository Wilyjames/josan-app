// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A, M17) — FIN DE PAGE du Plan à 390 × 844 : la coque (1b) réserve --sp-6 sous
//  .macontent ; le Plan n'ajoute plus rien (l'ancien espaceur .mx-q-luft + l'écart de colonne = +18 px : 50 au lieu
//  de 32). Mesure, page en bas : bas de .macontent − bas du dernier bloc du Plan ; Stunden pour comparaison.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 46, lun. 10:00) — jamais prod.
//  `--mutant` : remet l'espaceur d'avant dans la colonne — la sonde DOIT voir rouge (50).
//  Usage : node scripts/css-mobil/ma-plan-ende.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-plan-ende.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const tab of ["Plan", "Stunden"]) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => {});
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: tab }).first().click(); await p.waitForTimeout(1800);
  const f = await p.evaluate((mut) => {
    const pg = [...document.querySelectorAll(".mx-page")].find((e) => e.getBoundingClientRect().height > 0);
    const col = pg.querySelector(":scope > .mx-col") || pg;
    if (mut) { const d = document.createElement("div"); d.style.height = "var(--sp-1)"; col.appendChild(d); }
    const kids = [...col.children].filter((e) => e.getBoundingClientRect().height > 0); const last = kids[kids.length - 1];
    const mc = pg.closest(".macontent"); const sc = document.scrollingElement; sc.scrollTop = sc.scrollHeight;
    // dernier bloc VISIBLE (l'espaceur du mutant est vide : on mesure depuis le bloc qui le précède)
    const inhalt = [...kids].reverse().find((e) => e.textContent.trim() || e.querySelector("img,svg,button"));
    return { innen: Math.round(mc.getBoundingClientRect().bottom - inhalt.getBoundingClientRect().bottom), mcPB: getComputedStyle(mc).paddingBottom, letzter: (last.className || last.tagName) + "" };
  }, MUTANT && tab === "Plan");
  f.ok = f.innen === 32; if (!f.ok) rot++; out.faelle[tab] = f; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.faelle).map(([k, v]) => `${k}:${v.innen}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
