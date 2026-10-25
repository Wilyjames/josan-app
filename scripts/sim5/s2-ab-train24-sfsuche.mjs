// ============================================================
//  SIM5 · S2 · OÙ LE SONDERFALL EST-IL JOUABLE ? — LA RECHERCHE DU MOIS.
//
//  Le diagnostic a rendu « détail absent » sur trois mois pour les cinq
//  salariés du jeu. DEUX lectures de ce « absent » sont possibles, et il
//  serait malhonnête de choisir : soit le mois n'a aucun Einsatz (l'écran
//  rend alors `Keine Einsätze.` et AUCUNE table), soit mon lecteur de table
//  rate la bonne. On lève le doute en relevant, pour chaque mois du
//  sélecteur : les en-têtes de TOUTES les tables de la page, le texte de
//  l'éventuel vide, les semaines du Wochen-Verlauf (qui, elles, couvrent
//  tous les mois) et le compte des boutons Sonderfall.
//
//  Aucun geste d'écriture : on choisit un homme, on change de mois, on lit.
//  Usage : node scripts/sim5/s2-ab-train24-sfsuche.mjs [--url …]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { navigieren, fensterSchliessen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { chaineLesen, garde, morceauImFenster } from "./s2-ab-train24-garde.mjs";
import { SPIEL_LEUTE, bisFakt, wahlWaehlen } from "./s2-ab-train24-erkunden.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-lohn@josan-test.invalid";
const KURZ = "p-rolle-lohn";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

function seiteLesen() {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  const tabellen = Array.from(document.querySelectorAll("table.tbl")).map((x) => ({
    kopf: t(x.querySelector("thead")).slice(0, 160), zeilen: x.querySelectorAll("tbody tr").length,
  }));
  const leer = Array.from(document.querySelectorAll(".empty, .leer, .hint"))
    .map(t).filter((x) => /Keine Einsätze|keine Einsätze/i.test(x)).slice(0, 3);
  const wochen = (() => {
    const tab = Array.from(document.querySelectorAll("table.tbl")).find((x) => /Woche/i.test(t(x.querySelector("thead"))));
    return tab ? Array.from(tab.querySelectorAll("tbody tr")).map((r) => t(r.children[0]).slice(0, 40)) : [];
  })();
  return {
    fertig: !!document.querySelector(".mp .mp-l"),
    monat: t(document.querySelector(".mp .mp-l")),
    tabellen, leer_text: leer, wochen,
    sonderfall_knoepfe: document.querySelectorAll("[data-anker='lohn-monat-sonderfall']").length,
    mp_zurueck_gesperrt: (() => { const b = document.querySelector(".mp button"); return b ? !!b.disabled : null; })(),
    mp_vor_gesperrt: (() => { const bs = document.querySelectorAll(".mp button"); const b = bs[bs.length - 1]; return b ? !!b.disabled : null; })(),
  };
}

async function schieben(page, richtung) {
  const ok = await page.evaluate((r) => {
    const bs = Array.from(document.querySelectorAll(".mp button"));
    const b = r === "vor" ? bs[bs.length - 1] : bs[0];
    if (!b || b.disabled) return false;
    b.click(); return true;
  }, richtung);
  if (ok) await warten(2200);
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const basis = basisPruefen(arg("--url", STAGING));
  const g = journalGefahr(); if (g) { console.error(g); process.exit(2); }
  const c = kampagneCoffreVorhanden(); if (!c.da) { console.error(c.grund); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S2-AB-TRAIN24"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "sim5-ab-train24-s2", bloc: "où le Sonderfall est-il jouable", erzeugtAm: new Date().toISOString(),
    basis, konto: KURZ, chaine_anfang: null, chaine_ende: null, pro_mensch: [], fehler: [] };
  b.chaine_anfang = await chaineLesen(basis, { praefixe: ["App"], codes: [] });
  console.log(`S2 · RECHERCHE DU MOIS · chaîne : ${b.chaine_anfang.kopf}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1600, height: 1000 } });
  try {
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    b.anmeldung = { lebt: true, sekunden: r.sekunden };
    b.morceau_fenster = await page.evaluate(morceauImFenster);
    console.log(`  connecté en ${r.sekunden} s · morceau ${b.morceau_fenster}`);

    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/lohnmonat", { haltenMs: 3000 });
    await bisFakt(page, () => ({ fertig: document.querySelectorAll(".plan-toolbar .seg2 button").length > 0 }), { sekunden: 180 });
    await page.evaluate(() => { const bs = Array.from(document.querySelectorAll(".plan-toolbar .seg2 button")); if (bs[1]) bs[1].click(); });
    await warten(3500);

    for (const name of SPIEL_LEUTE) {
      const w = await wahlWaehlen(page, ".plan-toolbar button.jw-knopf", name);
      if (!w.ok) { b.pro_mensch.push({ name, ok: false, grund: w.grund }); console.log(`  ✗ ${name} : ${w.grund}`); continue; }
      await warten(2500);
      // Tout au fond, puis on remonte mois par mois jusqu'au bout.
      let garde_ = 0;
      while (await schieben(page, "zurueck") && garde_++ < 36) { /* jusqu'au premier mois */ }
      const monate = [];
      garde_ = 0;
      for (;;) {
        const f = await bisFakt(page, seiteLesen, { sekunden: 40, taktMs: 1200 });
        monate.push({ ...(f.lage || {}), gelesen: f.ok });
        if (!(f.lage || {}).mp_vor_gesperrt === false) { /* lisible */ }
        if ((f.lage || {}).mp_vor_gesperrt || garde_++ >= 36) break;
        if (!await schieben(page, "vor")) break;
      }
      const mitKnopf = monate.filter((m) => m.sonderfall_knoepfe > 0).map((m) => `${m.monat}(${m.sonderfall_knoepfe})`);
      b.pro_mensch.push({ name, ok: true, monate_anzahl: monate.length, monate,
        wochen: (monate[0] || {}).wochen || [], mit_sonderfall_knopf: mitKnopf });
      console.log(`  · ${name} : ${monate.length} mois — ${monate.map((m) => `${m.monat}:${m.sonderfall_knoepfe}⚐`).join(" ")}`);
      console.log(`      semaines travaillées : ${JSON.stringify(((monate[0] || {}).wochen || []).slice(0, 12))}`);
      console.log(`      tables vues au dernier mois : ${JSON.stringify(((monate[monate.length - 1] || {}).tabellen || []).map((x) => x.kopf.slice(0, 60)))}`);
    }
  } catch (e) {
    b.fehler.push(String((e && e.message) || e).slice(0, 300));
    console.error(`S2-SFSUCHE : ${(e && e.message) || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  b.chaine_ende = await chaineLesen(basis, { praefixe: ["App"], codes: [] });
  b.garde = garde(b.chaine_anfang, b.chaine_ende);
  console.log(`  ${b.garde.verdict}`);
  const datei = join(sortie, "RELEVE-01b-SONDERFALL-SUCHE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.garde.gemischt ? 1 : 0);
}
