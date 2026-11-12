// PROFILS 1111 · M2.p-dispo-f · SONDE « ce que l'Einsatzleitung ne doit PAS voir ».
//  Règle : G40 (Wilfrid 09.11, roles.js:279) « l'Einsatzleitung ne voit EN AUCUN CAS les salaires » ;
//  décision n° 34 (aucun montant montré à un profil de plus).
//  Ouvre chaque point du menu de l'Einsatzleitung (bureau 1440×900) et chaque sous-onglet, lit le texte de l'écran,
//  et relève chaque ligne qui porte un montant en € ou un mot de paie. Les noms (inventés) sont masqués.
//  Puis : adresses directes des vues de paie/finance (doivent retomber sur la Lage, rien d'interdit affiché).
//  Usage : TZ=UTC node scripts/profils-1111/dispo-f-sicht.mjs --dist <build> --json <fichier>
//  Code : 0 = relevé écrit (c'est une MESURE) ; 2 = sonde cassée.
import fs from "node:fs";
import path from "node:path";
import { bank, arg, ohneNamen } from "./dispo-f-bank.mjs";

const b = await bank();
const s = await b.sitzung(arg("rolle", "einsatzleiter"), { width: 1440, height: 900 });
const GELD = /€|EUR\b/;
const LOHN = /Stundenlohn|Stundensatz|Brutto|Gehalt|Lohnsumme|Auszahlung|Lohnkosten|Personalkosten|Netto(?!-h)|Lohnart|Zuschlag\s*\d|Vorschuss/i;
const lesen = () => s.page.evaluate(() => { const c = document.querySelector(".content") || document.body; return { pfad: location.pathname, text: c.innerText || "" }; });
const SUB = ".content .seg button, .content .seg2 button, .content [role=tab], .content .tabs button, .content .subtabs button, .content .reiter button, .content [data-anker*='reiter'], .content [data-anker='barem.feinjustierung'], .content [data-anker='herkunft.knopf'], .content [data-anker='planung.woche-vorschlagen'], .content [data-anker='planung.satz-lesen']";
const relevee = { sonde: "dispo-f-sicht", rolle: s.konto.drole, wann: new Date().toISOString(), tete: arg("tete", ""), ansichten: [], direkt: [] };
const merken = (wo, r) => {
  const zeilen = r.text.split("\n").map((z) => z.trim()).filter((z) => z && (GELD.test(z) || LOHN.test(z)));
  if (!zeilen.length) return;
  const gruppen = {}; for (const z of zeilen) { const k = ohneNamen(z).replace(/\d+([.,]\d+)*/g, "N").slice(0, 110); gruppen[k] = (gruppen[k] || 0) + 1; }
  relevee.ansichten.push({ wo, pfad: r.pfad, geldZeilen: zeilen.filter((z) => GELD.test(z)).length, lohnWorte: zeilen.filter((z) => LOHN.test(z)).length,
    beispiele: Object.entries(gruppen).sort((a, c) => c[1] - a[1]).slice(0, 8).map(([k, n]) => `${n}× ${k}`) });
};
const gesehen = new Set();
const glieder = [];
const besuche = async (p, anker) => {
  await s.menue(p);
  if (anker) { const ok = await s.page.evaluate((a) => { const el = document.querySelector(`[data-anker="${a}"]`); if (!el) return false; el.click(); return true; }, anker).catch(() => false); if (!ok) return; await s.page.waitForTimeout(400); await s.ruhig(); }
  const name = anker ? `${p} › ${anker.split(".").pop()}` : p;
  const r = await lesen();
  if (!anker) for (const a of await s.page.evaluate(() => [...document.querySelectorAll(".zentrale-glied, .zentrale-team-reiter")].map((x) => x.getAttribute("data-anker")).filter(Boolean)).catch(() => [])) if (!glieder.some((g) => g.a === a)) glieder.push({ p, a });
  if (gesehen.has(r.pfad)) return; gesehen.add(r.pfad);
  merken(name, r);
  const namen = await s.page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((x) => x.offsetParent && !x.disabled).map((x) => (x.innerText || "").trim().split("\n")[0]).filter(Boolean))].slice(0, 16), SUB).catch(() => []);
  for (const nm of namen) {
    const ok = await s.page.evaluate(({ sel, nm }) => { const x = [...document.querySelectorAll(sel)].find((y) => y.offsetParent && (y.innerText || "").trim().split("\n")[0] === nm); if (!x) return false; x.click(); return true; }, { sel: SUB, nm }).catch(() => false);
    if (!ok) continue; await s.page.waitForTimeout(350); await s.ruhig(500);
    const u = await lesen(); if (u.pfad.split("/")[1] !== r.pfad.split("/")[1]) { await s.page.goBack().catch(() => {}); await s.ruhig(500); continue; }
    merken(`${name} › ${nm.slice(0, 40)}`, u);
    const dlg = await s.page.evaluate(() => [...document.querySelectorAll(".modal, [role=dialog]")].filter((x) => x.getClientRects().length).map((x) => x.innerText).join("\n")).catch(() => "");
    if (dlg) merken(`${name} › ${nm.slice(0, 40)} (Fenster)`, { pfad: u.pfad, text: dlg });
    await s.page.keyboard.press("Escape").catch(() => {});
  }
  console.error(`${name} → ${r.pfad}`);
};
for (const p of await s.menuePunkte()) await besuche(p, null);
for (const g of glieder) await besuche(g.p, g.a);
// adresses directes interdites
for (const v of ["lohn", "lohnauto", "finanzen", "rechte", "admin", "gfcockpit", "ziele", "verlauf", "papierkorb", "fuel", "ln", "kosten", "wirtschaft", "rechnungen", "personalakte"]) {
  await s.page.goto(s.APP + v, { waitUntil: "domcontentloaded" }).catch(() => {});
  await s.page.waitForSelector("[data-view]", { timeout: 60000 }).catch(() => {}); await s.ruhig(800);
  const r = await lesen();
  relevee.direkt.push({ adresse: "/" + v, landet: r.pfad, geld: r.text.split("\n").filter((z) => GELD.test(z)).length, titel: ohneNamen((r.text.split("\n").find((z) => z.trim()) || "").slice(0, 60)) });
}
relevee.fremd = s.fremd.length; relevee.konsole = s.konsole.slice(0, 5); relevee.http = [...new Set(s.fehler)].slice(0, 10);
const ziel = arg("json"); if (ziel) { fs.mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true }); fs.writeFileSync(ziel, JSON.stringify(relevee, null, 1)); }
await b.ende(); process.exit(0);
