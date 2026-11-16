// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A, inventaire MA M20) — CIBLE 44 PX dans Plan et Stunden, à la souris comme au doigt.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 46, lun. 10:00) — jamais prod.
//  Même règle que la sonde de 1b (ziel-44) : elementFromPoint au centre et à ±21,5 px en x et en y doit rendre le
//  geste lui-même (ou son contenu) — la zone invisible ::after compte, un voisin dont la zone mord dessus est rouge.
//   Plan : « Wecker laden », « Push aufs Handy », « Notfall » (pied), « Vorherige / Nächste Woche », et dans le panneau
//          de la Schicht : « Problem », « Kann nicht », « Notfall », « A-Nr. kopieren » (.mx-cpy) ;
//   Stunden : « Tag / Woche / Monat ».
//  L'avis de notification de la coque est fermé d'abord (il couvre la page) ; défilement instantané.
//  `--mutant` : retire la zone des gestes de 2b (::after à 0) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-ziel-44.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-ziel-44.json";
const G = [[320, 568], [360, 740], [390, 844], [1269, 900]];
const MUT = ".maapp :is(.mx-pl-foot button,.mx-sd-links button,.mx-cpy,.mx-seg button,.mx-ib)::after{display:none!important}"
  + ".maapp .mx-wk .mx-ib.mx-q-wkziel{width:40px;height:40px;border:0;margin:0}";

const messen = (sel) => {
  const R = []; const D = 21.5;
  const els = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
  if (!els.length) return [{ art: "fehlt", sel }];
  for (const b of els) {
    b.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const was = (b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 30);
    for (const [x, y] of [[cx, cy], [cx - D, cy], [cx + D, cy], [cx, cy - D], [cx, cy + D]]) {
      const o = document.elementFromPoint(x, y);
      if (!o || !(o === b || b.contains(o))) {
        R.push({ art: "daneben", sel, was, gr: [Math.round(r.width), Math.round(r.height)], punkt: [Math.round(x - cx), Math.round(y - cy)],
          trifft: o ? (o.className && o.className.baseVal === undefined ? String(o.className).slice(0, 40) : o.tagName) : null });
        break;
      }
    }
  }
  return R;
};

const reiter = async (p, name) => {
  await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab], .maapp .mx-side button").filter({ hasText: name }).first().click();
  await p.waitForTimeout(1800);
};
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  // l'avis de notification (coque 1b) se pose par-dessus la page : on le ferme, comme le ferait l'utilisateur
  await p.addStyleTag({ content: "html{scroll-behavior:auto!important}*{scroll-behavior:auto!important}" });
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => {});
  if (MUTANT) await p.addStyleTag({ content: MUT });
  const R = [];
  await reiter(p, "Plan");
  R.push(...await p.evaluate(messen, ".maapp .mx-pl-foot button"));
  R.push(...await p.evaluate(messen, ".maapp .mx-wk .mx-ib"));
  // le panneau de la Schicht : ouvert d'office au bureau, au clic sur la carte au téléphone
  if (!(await p.locator(".mx-sd-links").first().isVisible().catch(() => false))) {
    await p.locator('[data-anker="ma-plan-karte"]').first().click(); await p.waitForTimeout(1200);
  }
  R.push(...await p.evaluate(messen, ".maapp .mx-sd-links button"));
  R.push(...await p.evaluate(messen, ".maapp .mx-cpy"));
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);
  await reiter(p, "Stunden");
  R.push(...await p.evaluate(messen, ".maapp .mx-seg.mx-q-rechts button"));
  out.tailles[`${w}x${h}`] = R; rot += R.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.length}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
