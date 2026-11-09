// ============================================================
//  09.11.2026 · B.finitions-ma (ordre de Wilfrid via A, q95c) — Material, « Noch bei mir » :
//   monde vide (?dev=ma&mid=milan-alder) : l'état vide .mx-mt-leer (icône, phrase, scan) au lieu d'une carte creuse ;
//     le scan ≥ 44 px ; contraste ≥ 4,5:1 du titre, de la phrase et du scan ; la carte ne déborde pas.
//   monde réel (?dev=ma&mid=dorian-hellmann) : les positions, et AUCUN état vide.
//  412 et 1440, clair et sombre. App réelle du serveur de dev LOCAL ; réseau coupé hors localhost.
//  Usage : node scripts/css-mobil/ma-material-leer.mjs [url] [sortie.json] [--mutant]
//   --mutant : l'état vide remplacé par la carte creuse d'avant → ROUGE attendu. Code de sortie : 0 vert, 1 rouge.
// ============================================================
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-material-leer.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const [welt, mid] of [["reel", "dorian-hellmann"], ["vide", "milan-alder"]]) for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.route("**/*", (r) => (["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname) ? r.continue() : r.abort()));
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  const fehler = [];
  await p.goto(BASIS + "/?dev=ma&mid=" + mid); await p.waitForSelector(".maapp", { timeout: 120000 }); await p.waitForTimeout(2000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab]").filter({ hasText: "Material" }).first().click();
  await p.waitForSelector(".maapp #mt-bei", { timeout: 20000 }).catch(() => fehler.push("carte Noch bei mir absente")); await p.waitForTimeout(1500);
  if (MUTANT) await p.evaluate(() => { const l = document.querySelector("#mt-bei .mx-mt-leer"); if (l) l.outerHTML = '<p class="mx-lead">Diese Positionen wurden dir zugeordnet.</p><div class="mx-mtl"></div>'; });
  const m = await p.evaluate(() => {
    const lum = (c) => { const n = (c.match(/[\d.]+/g) || []).map(Number); let [r, g, bb] = n; if (/^color\(/.test(c)) { r *= 255; g *= 255; bb *= 255; }
      const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb); };
    const alpha = (c) => { if (c === "transparent") return 0; const n = c.match(/[\d.]+/g) || []; return /^rgba/.test(c) || (/^color\(/.test(c) && c.includes("/")) ? +n[n.length - 1] : 1; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (alpha(c) > 0.9) return c; } return "rgb(255,255,255)"; };
    const k = (el) => { if (!el) return null; const a = lum(getComputedStyle(el).color), z = lum(bgOf(el)); return +(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2)); };
    const sec = document.querySelector("#mt-bei"); const l = sec && sec.querySelector(".mx-mt-leer"); const s = l && l.querySelector(".mx-mt-leer-scan");
    const rs = sec && sec.getBoundingClientRect(); const rl = l && l.getBoundingClientRect();
    return { leer: !!l, ic: !!(l && l.querySelector(".mx-mt-leer-ic svg")), karten: sec ? sec.querySelectorAll(".mx-mtc").length : 0,
      scanH: s ? Math.round(s.getBoundingClientRect().height) : null, kB: k(l && l.querySelector("b")), kS: k(l && l.querySelector("small")), kScan: k(s),
      deborde: !!(l && (rl.left < rs.left - 0.5 || rl.right > rs.right + 0.5 || rl.bottom > rs.bottom + 0.5)) };
  });
  if (welt === "vide") {
    if (!m.leer) fehler.push("état vide absent (carte creuse)"); else {
      if (!m.ic) fehler.push("icône absente");
      if (m.scanH === null) fehler.push("scan absent"); else if (m.scanH < 44) fehler.push(`scan ${m.scanH} < 44`);
      for (const [n, v] of [["titre", m.kB], ["phrase", m.kS], ["scan", m.kScan]]) if (v !== null && v < 4.5) fehler.push(`contraste ${n} ${v}`);
      if (m.deborde) fehler.push("état vide déborde de la carte");
    }
  } else {
    if (m.leer) fehler.push("état vide affiché avec des positions");
    if (!m.karten) fehler.push("aucune position dans le monde réel");
  }
  out.faelle[`${welt}-${w}-${thema}`] = { m, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ mutant: MUTANT, rot, fehler: Object.fromEntries(Object.entries(out.faelle).map(([k, v]) => [k, v.fehler])), vide: out.faelle["vide-412-dunkel"]?.m }));
process.exit(rot ? 1 : 0);
