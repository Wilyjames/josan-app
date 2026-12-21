// ============================================================
//  09.11.2026 · B.finitions-ma (ordre de Proprietaire via A, q95c ; ajout de A 2bnq/6i9o) — Profil MA :
//   ① au téléphone (412), la page se resserre : monde vide < 4450 px de document (avant : 4618), monde réel < 4850 (avant : 4991),
//      sans débordement horizontal à 360 et 412 ;
//   ② « Schriftart » est une pilule de la palette (coin ≥ moitié de la hauteur, ▾ texte effacé, ≥ 44 px, contraste ≥ 4,5:1), à 412 ET 1440 ;
//   ③ les Lesebestätigungen du Team-Chat reviennent dans « MEINE UNTERWEISUNGEN & SCHULUNGEN » ([data-anker=profil.gruppen-nachweise]),
//      au dessin palette (lignes .mx-mat), contraste ≥ 4,5:1.
//  Monde réel (?dev=ma&mid=enno-sandmark) et vide (?dev=ma&mid=sverre-morgental), 412 et 1440, clair et sombre.
//  App réelle du serveur de dev LOCAL ; réseau coupé hors localhost. Jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-profil-finitions.mjs [url] [sortie.json] [--mutant]
//   --mutant : les règles « B.finitions-ma » de profilStil.js retirées de la feuille posée, et le bloc ③ retiré → ROUGE attendu.
//  Code de sortie : 0 = vert, 1 = rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-profil-finitions.json";
const BORNE = { vide: 4450, reel: 4850 };
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
const faelle = [];
for (const [welt, mid] of [["reel", "enno-sandmark"], ["vide", "sverre-morgental"]]) {
  for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) faelle.push([welt, mid, w, thema]);
  faelle.push([welt, mid, 360, "hell"]);
}
for (const [welt, mid, w, thema] of faelle) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.route("**/*", (r) => (["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname) ? r.continue() : r.abort()));
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  const fehler = [];
  await p.goto(BASIS + "/?dev=ma&mid=" + mid); await p.waitForSelector(".maapp", { timeout: 120000 }); await p.waitForTimeout(2000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator(w >= 1024 ? ".maapp .mx-me" : ".maapp .mx-avb").first().click(); await p.waitForTimeout(800);
  await p.locator('button:has-text("Profil"):not(.mx-avb):not(.mx-me)').first().click();
  await p.waitForSelector(".mx-prof-page #pf-anz", { timeout: 20000 }).catch(() => fehler.push("Profil absent")); await p.waitForTimeout(3500);
  if (MUTANT) await p.evaluate(() => {
    for (const s of document.querySelectorAll("style")) { const i = s.textContent.indexOf("/* B.finitions-ma 09.11.2026"); if (i > 0) s.textContent = s.textContent.slice(0, i); }
    document.querySelectorAll('[data-anker="profil.gruppen-nachweise"]').forEach((n) => n.remove());
  });
  await p.waitForTimeout(300);
  const m = await p.evaluate(() => {
    const lum = (c) => { const n = (c.match(/[\d.]+/g) || []).map(Number); let [r, g, bb] = n; if (/^color\(/.test(c)) { r *= 255; g *= 255; bb *= 255; }
      const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb); };
    const alpha = (c) => { if (c === "transparent") return 0; const n = c.match(/[\d.]+/g) || []; return /^rgba/.test(c) || (/^color\(/.test(c) && c.includes("/")) ? +n[n.length - 1] : 1; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (alpha(c) > 0.9) return c; } return "rgb(255,255,255)"; };
    const k = (el) => { if (!el) return null; const a = lum(getComputedStyle(el).color), z = lum(bgOf(el)); return +(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2)); };
    const wrap = document.querySelector("#pf-anz .mx-prof-font"); const kn = wrap && wrap.querySelector(".jw-knopf"); const pf = wrap && wrap.querySelector(".jw-pfeil");
    const tn = document.querySelector('#pf-schul [data-anker="profil.gruppen-nachweise"]');
    const zeile = tn && tn.querySelector(".mx-mat");
    return {
      doc: Math.max(document.documentElement.scrollHeight, document.querySelector(".maapp").scrollHeight),
      quer: document.documentElement.scrollWidth - window.innerWidth,
      font: wrap && { radius: parseFloat(getComputedStyle(wrap).borderTopLeftRadius), h: Math.round(wrap.getBoundingClientRect().height),
        knopfH: Math.round(kn.getBoundingClientRect().height), pfeilFs: parseFloat(getComputedStyle(pf).fontSize), k: k(kn.querySelector(".jw-wert")) },
      tn: tn && { zeilen: tn.querySelectorAll(".mx-mat").length, leer: !!tn.querySelector('[data-tn-stand="keine"]'),
        kTitel: k(tn.querySelector(".mx-prof-tn-h b")), kB: k(zeile && zeile.querySelector(".mx-tx b")), kS: k(zeile && zeile.querySelector(".mx-tx small")), kPille: k(zeile && zeile.querySelector(".mx-mst")) },
    };
  });
  if (w === 412 && m.doc >= BORNE[welt]) fehler.push(`① page ${m.doc} px ≥ ${BORNE[welt]}`);
  if (w < 1024 && m.quer > 0) fehler.push(`① débordement horizontal ${m.quer} px`);
  if (!m.font) fehler.push("② Schriftart absente"); else {
    if (m.font.radius < m.font.h / 2 - 1) fehler.push(`② Schriftart pas en pilule (coin ${m.font.radius} pour ${m.font.h})`);
    if (m.font.pfeilFs !== 0) fehler.push("② ▾ texte encore visible");
    if (m.font.knopfH < 44) fehler.push(`② Schriftart ${m.font.knopfH} < 44`);
    if (m.font.k < 4.5) fehler.push(`② contraste Schriftart ${m.font.k}`);
  }
  if (w !== 360) {
    if (!m.tn) fehler.push("③ Lesebestätigungen absentes du Profil"); else {
      if (!m.tn.zeilen && !m.tn.leer) fehler.push("③ ni ligne ni phrase vide");
      for (const [n, v] of [["titre", m.tn.kTitel], ["texte", m.tn.kB], ["groupe", m.tn.kS], ["pastille", m.tn.kPille]]) if (v !== null && v < 4.5) fehler.push(`③ contraste ${n} ${v}`);
    }
  }
  out.faelle[`${welt}-${w}-${thema}`] = { m, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ mutant: MUTANT, rot, fehler: Object.fromEntries(Object.entries(out.faelle).map(([k, v]) => [k, v.fehler])), hoehen: Object.fromEntries(Object.entries(out.faelle).map(([k, v]) => [k, v.m.doc])) }));
process.exit(rot ? 1 : 0);
