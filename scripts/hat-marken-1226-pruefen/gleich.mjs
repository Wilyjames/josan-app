// K7 · 26.12.2026 — les attributs `data-hat-…` (perf:hat_marken_1226) donnent-ils EXACTEMENT les mêmes styles que les `:has()` ?
//  La même page affichée, une seule fois : tous les styles calculés avec les règles du build (sans la clé), puis avec les règles traduites, puis de nouveau les premières. Méthode : css-messung-1223/entfalten-gleich.mjs (K11).
//  node scripts/hat-marken-1226-pruefen/gleich.mjs --karte <cles.tsv> --dist <build SANS la clé> [--profile chefin,lohn] [--breiten 360,1440] [--seiten lage,plan]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { teilen, gewicht } from "../lib/css-entfalten.mjs"; import { hatMarken, tafelSetzen } from "../lib/css-hat-marken-1226.mjs"; import { HAT_MARKEN } from "../../src/lib/hatMarken1226.gen.js";
tafelSetzen(HAT_MARKEN.map(([name]) => ({ name })));
const LAUF = `(() => { const HAT_MARKEN = ${JSON.stringify(HAT_MARKEN)}; ${fs.readFileSync(new URL("../../src/lib/hatMarken1226.js", import.meta.url), "utf8").replace(/^import .*$/m, "").replace(/^if \(typeof document.*$/m, "").replace(/^export /gm, "")}; window.__hatHalt = window.__hatHalt || hatMarkenStarten(document, HAT_MARKEN); })()`;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, liste = (s) => s.split(",").filter(Boolean);
const PROFILE = liste(arg("profile", "chefin,mitarbeiter")), BREITEN = liste(arg("breiten", "360,1440")).map(Number), NUR = arg("seiten") ? liste(arg("seiten")) : null;
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false }); let schlecht = 0, seiten = 0, elemente = 0; const benutzt = new Set(), alle = new Set();
const neuVon = (s) => hatMarken(s, gewicht);
for (const drole of PROFILE) for (const breite of BREITEN) {
  const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page; await s.ruhig(60000, 1500);
  const ziele = NUR || await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-anker").slice(14)))]);
  for (const seite of ["", ...ziele]) {
    await s.geh("/" + seite).catch(() => {}); await s.ruhig(20000, 800).catch(() => {});
    await p.evaluate(LAUF); const sel = await p.evaluate(() => { const R = (window.__R = []); const g = (q) => { for (const r of q.cssRules) { if (r.selectorText) R.push([r, r.selectorText]); if (r.cssRules && r.cssRules.length) g(r); } }; for (const x of document.styleSheets) { try { g(x); } catch { /* fremd */ } } return R.map((x) => x[1]); });
    const paare = sel.map((x, i) => [i, neuVon(x)]).filter(([i, n]) => n !== sel[i]);
    for (const [i, n] of paare) { alle.add(sel[i]); const g = teilen(n, ",").map((x) => String(gewicht(x))), a = teilen(sel[i], ",").map((x) => String(gewicht(x))); if (new Set(g).size > new Set(a).size) { schlecht++; console.log("PRIORITÄT", sel[i].slice(0, 120)); } }
    for (const thema of ["light", "dark"]) {
      const r = await p.evaluate(({ paare, thema }) => {
        const R = window.__R, w = document.documentElement, war = w.getAttribute("data-theme"); w.setAttribute("data-theme", thema);
        const ruhe = document.createElement("style"); ruhe.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}"; document.head.appendChild(ruhe);
        const E = [...document.querySelectorAll("*")].filter((e) => !e.closest("head")), N = [...getComputedStyle(document.body)];
        const lesen = () => E.flatMap((e) => [null, "::before", "::after"].map((ps) => { const c = getComputedStyle(e, ps); if (ps && c.content === "none") return ""; let t = ""; for (const n of N) t += c.getPropertyValue(n) + ";"; return t; }));
        const fehlt = []; const a = lesen(), traf = paare.filter(([i]) => { try { return document.querySelector(R[i][1]); } catch { return false; } }).map(([i]) => R[i][1]);
        for (const [i, n] of paare) { R[i][0].selectorText = n; if (R[i][0].selectorText === R[i][1]) fehlt.push(n.slice(0, 160)); }
        const b = lesen(); for (const [i] of paare) R[i][0].selectorText = R[i][1]; const c = lesen(); ruhe.remove(); if (war == null) w.removeAttribute("data-theme"); else w.setAttribute("data-theme", war);
        const anders = []; let unruhe = 0; a.forEach((x, i) => { if (x !== c[i]) unruhe++; else if (x !== b[i]) { const e = E[(i / 3) | 0], xs = x.split(";"), bs = b[i].split(";"); anders.push(`${e.tagName}.${String(e.className).slice(0, 60)}${["", "::before", "::after"][i % 3]} ` + N.filter((_, k) => xs[k] !== bs[k]).slice(0, 5).join(" ")); } });
        return { el: E.length, traf, anders, unruhe, fehlt };
      }, { paare, thema });
      r.traf.forEach((x) => benutzt.add(x)); elemente += r.el; seiten++; schlecht += r.anders.length + r.fehlt.length;
      if (r.anders.length || r.unruhe || r.fehlt.length) console.log(`${drole} ${breite} /${seite} ${thema}: ANDERS ${r.anders.length}, unruhig ${r.unruhe}, nicht angenommen ${r.fehlt.length}`, r.anders.slice(0, 5), r.fehlt.slice(0, 3));
    }
    if (!paare.length) console.log(`${drole} ${breite} /${seite}: kein geänderter Selektor (Build zu neu?)`);
  }
  await s.ctx.close(); console.log(`— ${drole} ${breite} fertig : ${seiten} Zustände, ${elemente} Elemente, ${schlecht} Unterschiede, ${benutzt.size} der ${alle.size} geänderten Regeln trafen`);
}
console.log(schlecht ? "UNTERSCHIEDE " + schlecht : "GLEICH", seiten, "Zustände"); await bank.zu(); process.exit(schlecht ? 1 : 0);
