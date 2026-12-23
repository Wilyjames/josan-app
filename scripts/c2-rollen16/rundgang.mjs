// ============================================================
//  C2-ROLLEN16 · 23.12.2026 — chaque profil ouvre chaque écran de son menu, puis chaque onglet, dans l'app montée.
//  Base PGlite INVENTÉE avec toutes les migrations et la RLS (scripts/planspiel-abnahme-1222/bank.mjs), clés de la prod.
//  Aucune requête hors 127.0.0.1. Relève par lieu : refus du serveur (4xx/5xx), erreurs de page, « nicht gelesen / keine
//  Berechtigung / nur … darf », écran vide, boutons visibles.
//    KARTE=<CLES-PROD….tsv> BANK_TMP=<dossier> node scripts/c2-rollen16/rundgang.mjs <sortie> <1440|390> <profil,profil…> [--seiten a,b] [--ohne-reiter] [--standard-rechte]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { prodRechtePosen } from "./prod-rechte.mjs";

const [aus, breite, profile] = process.argv.slice(2);
const opt = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const NUR = (opt("seiten") || "").split(",").filter(Boolean), REITER = !process.argv.includes("--ohne-reiter");
fs.mkdirSync(aus, { recursive: true });
const STANDARD = process.argv.includes("--standard-rechte");   // sans : les droits de la production
const bank = await bankStarten({ karte: process.env.KARTE, ...(process.env.DIST ? { dist: process.env.DIST } : {}), welt: STANDARD ? null : prodRechtePosen });

const LESEN = () => {
  const RX = /nicht gelesen|nicht lesbar|konnte[n]? nicht|keine[nr]? (Berechtigung|Recht|Zugriff)|kein (Recht|Zugriff)|nicht (berechtigt|freigegeben|erlaubt|sichtbar)|Nur[- ].{0,60}(darf|dürfen|kann|können)|dein(em)? Profil|permission|denied|42501/i;
  const sicht = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const haupt = document.querySelector("main") || document.body, saetze = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!e || e.closest("script,style,noscript,template,nav") || !RX.test(n.nodeValue) || !sicht(e)) continue; saetze.add((e.closest("p,li,td,section>div,div") || e).innerText.replace(/\s+/g, " ").trim().slice(0, 220)); }
  const knoepfe = [...haupt.querySelectorAll("button,a[href],[role=button]")].filter((b) => sicht(b) && !b.closest("nav")).map((b) => ((b.innerText || b.getAttribute("aria-label") || b.title || "").replace(/\s+/g, " ").trim().slice(0, 60)) + (b.disabled || b.getAttribute("aria-disabled") === "true" ? " [aus]" : ""));
  return { ort: location.pathname, zeichen: haupt.innerText.replace(/\s+/g, " ").length, anfang: haupt.innerText.replace(/\s+/g, " ").slice(0, 160), saetze: [...saetze], knoepfe: [...new Set(knoepfe)] };
};
const REITERLISTE = () => [...document.querySelectorAll('main [role=tab], [role=tablist] button')].filter((e) => e.getClientRects().length && !e.closest("nav")).map((e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter(Boolean);

for (const drole of profile.split(",")) {
  const z = { drole, breite: +breite, menue: [], lieux: [] }, t0 = Date.now();
  const s = await bank.sitzung({ drole, breite: +breite, planspiel: false });
  const messen = async (name) => {
    const r = await s.page.evaluate(LESEN).catch((e) => ({ fehler: String(e).slice(0, 200) }));
    z.lieux.push({ name, ...r, http4: [...new Set(s.http4.splice(0))], konsole: [...new Set(s.konsole.splice(0))].filter((k) => !/Failed to load resource/.test(k)), schreiben: s.schreiben.splice(0).map((x) => x.methode + " " + x.pfad) });
    return r;
  };
  await messen("(start)");
  // le menu tel que le profil le voit : au téléphone il faut l'ouvrir
  const lesenMenue = () => s.page.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-view") || e.dataset.anker.slice(14)));
  z.menue = [...new Set(await lesenMenue())];
  if (!z.menue.length) { for (const q of ['[aria-label*="Menü"]', '[data-anker="menue-auf"]', 'button:has-text("Menü")', 'button:has-text("Mehr")']) { const b = s.page.locator(q).first(); if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await s.page.waitForTimeout(500); z.menue = [...new Set(await lesenMenue())]; if (z.menue.length) break; } } await s.page.keyboard.press("Escape"); }
  for (const v of NUR.length ? NUR : z.menue) {
    await s.geh("/" + v); await s.ruhig(12000, 900);
    await messen(v);
    await s.bild(path.join(aus, `${drole}-${breite}`, `${v}.jpg`)).catch(() => {});
    if (!REITER || v === "mein_zwilling") continue;
    const reiter = [...new Set(await s.page.evaluate(REITERLISTE))].slice(0, 14);
    for (const n of reiter) {
      const ok = await s.page.evaluate((n) => { const e = [...document.querySelectorAll('main [role=tab], [role=tablist] button')].find((x) => x.getClientRects().length && !x.closest("nav") && (x.innerText || x.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim() === n); if (!e || e.disabled) return false; e.click(); return true; }, n).catch(() => false);
      if (!ok) continue;
      await s.page.waitForTimeout(200); await s.ruhig(8000, 500); await messen(`${v} › ${n}`);
    }
  }
  z.sekunden = Math.round((Date.now() - t0) / 1000);
  fs.writeFileSync(path.join(aus, `${drole}-${breite}.json`), JSON.stringify(z, null, 1));
  console.log(`${drole} ${breite}: ${z.menue.length} écrans, ${z.lieux.length} lieux, ${z.sekunden} s, refus ${z.lieux.reduce((n, l) => n + (l.http4 || []).length, 0)}`);
  await s.zu();
}
await bank.zu();
