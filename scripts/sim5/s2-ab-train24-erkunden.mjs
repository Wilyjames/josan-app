// ============================================================
//  SIM5 · S2 · A/B DU TRAIN 24 — RECONNAISSANCE, AVANT TOUT GESTE.
//
//  La moitié « après » de l'A/B exige QUATRE gestes réels : poser et
//  reprendre une correction AZK (`azk_korrektur_gesetzt`,
//  `azk_korrektur_zurueckgenommen`), poser et lever un Sonderfall
//  (`lohn_sonderfall_gesetzt`, `lohn_sonderfall_aufgehoben`). Les deux
//  portes sont des écrans de données : la première veut un Mitarbeiter et
//  un mois ouvert, la seconde veut une JOURNÉE D'EINSATZ au ou après le
//  22.10.2026 (`MINDEST_PFLICHT_AB`, lohn.js:1281) — sinon le bouton
//  n'existe tout simplement pas.
//
//  On ne découvre pas ça en écrivant. Cette passe-ci NE CLIQUE AUCUN GESTE
//  D'ÉCRITURE : elle ouvre les deux écrans sous `p-rolle-lohn`, relève les
//  Mitarbeiter offerts, les mois offerts, la présence du panneau AZK et les
//  journées qui portent le bouton Sonderfall — et s'arrête là. Le relevé
//  dit où les quatre gestes sont jouables, et sous quel paquet.
//
//  Les cinq salariés du jeu sont les seuls visés (CONSIGNES-SIM5 §7 : le
//  staging porte des fiches réelles importées). Aucune capture d'écran.
//
//  Usage : node scripts/sim5/s2-ab-train24-erkunden.mjs [--url …]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { chaineLesen, garde, morceauImFenster } from "./s2-ab-train24-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-lohn@josan-test.invalid";
const KURZ = "p-rolle-lohn";
/** Les cinq salariés du jeu, et personne d'autre (CONSIGNES-SIM5 §7). */
export const SPIEL_LEUTE = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const MINDEST_PFLICHT_AB = "2026-10-22"; // src/lib/lohn.js:1281
const CODES = ["azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben", "azk_korrektur"];

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** L'écran est-il posé ? « Wird geladen » n'est pas un écran vide. */
export function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  return {
    laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length,
    anker: [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
      .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a)).length,
    pfad: location.pathname,
  };
}

/** Attendre un FAIT, jamais une durée devinée (CONSIGNES-SIM5 : « l'échéance
 *  fabrique le verdict »). Rend le dernier état lu, même en cas d'échec. */
export async function bisFakt(page, leser, { sekunden = 150, taktMs = 2000, arg = undefined } = {}) {
  const t0 = Date.now(); let letzte = null;
  while (Date.now() - t0 < sekunden * 1000) {
    try { letzte = arg === undefined ? await page.evaluate(leser) : await page.evaluate(leser, arg); } catch (e) { letzte = { fehler: String((e && e.message) || e).slice(0, 120) }; }
    if (letzte && letzte.fertig) return { ok: true, s: Math.round((Date.now() - t0) / 100) / 10, lage: letzte };
    await warten(taktMs);
  }
  return { ok: false, s: Math.round((Date.now() - t0) / 100) / 10, lage: letzte };
}

/** Une JosanWahl : ouvrir le bouton, lire la feuille, rendre ses options. */
export async function wahlOptionen(page, sel) {
  const knopf = await page.$(sel);
  if (!knopf) return { ok: false, grund: `bouton de liste introuvable (${sel})`, optionen: [] };
  await knopf.click(); await warten(900);
  const optionen = await page.evaluate(() => {
    const blatt = document.querySelector("[role='listbox']");
    if (!blatt) return null;
    return Array.from(blatt.querySelectorAll("button[role='option']")).map((o) => ({
      wert: o.getAttribute("data-wert"),
      text: String(o.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60),
      gesperrt: !!o.disabled,
    }));
  });
  await knopf.click().catch(() => {}); await warten(400); // la feuille se referme par un SECOND clic, jamais par Échap
  return optionen ? { ok: true, optionen } : { ok: false, grund: "la feuille [role=listbox] ne s'est pas ouverte", optionen: [] };
}

/** Choisir une option par son `data-wert` dans la JosanWahl `sel`. */
export async function wahlWaehlen(page, sel, wert) {
  const knopf = await page.$(sel);
  if (!knopf) return { ok: false, grund: `bouton de liste introuvable (${sel})` };
  await knopf.click(); await warten(900);
  const ziel = await page.$(`[role='listbox'] button[role='option'][data-wert="${String(wert).replace(/"/g, '\\"')}"]`);
  if (!ziel) { await knopf.click().catch(() => {}); return { ok: false, grund: `option « ${wert} » absente de la feuille` }; }
  await ziel.click(); await warten(1800);
  return { ok: true };
}

/** Ce que l'onglet Nachweis offre, une fois un homme et un mois choisis. */
export function nachweisLageInDerSeite() {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  const panel = Array.from(document.querySelectorAll(".ln-panel"))
    .find((p) => /AZK/i.test(t(p.querySelector(".ln-panel-t"))));
  const knopf = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
  const zeilen = panel ? Array.from(panel.querySelectorAll("table.tbl tbody tr")).map((r) => ({
    datum: t(r.children[0]), stunden: t(r.children[1]), grund: t(r.children[2]).slice(0, 80),
    autor: t(r.children[3]), status: t(r.children[4]), ruecknahme_knopf: !!r.querySelector("td.no-print button"),
  })) : [];
  return {
    fertig: !!knopf,
    azk_panel_da: !!panel, buchen_knopf_da: !!knopf,
    buchen_knopf_gesperrt: knopf ? !!knopf.disabled : null,
    felder: { stunden: !!document.querySelector(".ln-panel input[type='number'].w-menge"), grund: !!document.querySelector(".ln-panel input.inp:not([type='number'])") },
    korrektur_zeilen: zeilen,
  };
}

/** Les journées du détail du mois qui portent le bouton Sonderfall. */
export function sonderfallLageInDerSeite(ab) {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  const knoepfe = Array.from(document.querySelectorAll("[data-anker='lohn-monat-sonderfall']"));
  const zeilen = knoepfe.map((b, i) => {
    const td = b.closest("td"); const tr = b.closest("tr");
    return { i, zelle: t(td).slice(0, 90), gesetzt: t(b) === "⚑", titel: b.getAttribute("title") || null,
      chip_sonderfall: !!(tr && Array.from(tr.querySelectorAll(".wchip")).some((c) => /Sonderfall/i.test(t(c)))) };
  });
  const tabelle = Array.from(document.querySelectorAll("table.tbl tbody tr")).length;
  return { fertig: knoepfe.length > 0 || tabelle > 0, ab, knoepfe: knoepfe.length, zeilen_im_detail: tabelle, zeilen };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`S2-ERKUNDEN : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`S2-ERKUNDEN : ${coffre.grund}`); process.exit(2); }

  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S2-AB-TRAIN24"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "sim5-ab-train24-s2", bloc: "reconnaissance", erzeugtAm: new Date().toISOString(),
    basis, konto: KURZ, coffre: coffre.art, mindest_pflicht_ab: MINDEST_PFLICHT_AB,
    chaine_anfang: null, chaine_ende: null, morceau_fenster_anfang: null, morceau_fenster_ende: null,
    anmeldung: null, gesten: [], nachweis: null, lohnmonat: null, fehler: [] };
  // 25.10 — UN RELEVÉ QUI NE DATE QUE SON DÉBUT NE SE RECOUPE AVEC RIEN.
  // Chaque fait portait sa DURÉE (« 21,7 s ») et le relevé un seul instant
  // absolu, `erzeugtAm`, qui est le départ du script. Deux lots ont essayé de
  // recouper leurs mesures sur ce seul point et se sont trompés trois fois, dans
  // les deux sens : une heure de départ de script lue comme une heure de lecture.
  // Le script de gestes datait déjà chaque geste (`um`) ; les trois scripts de
  // LECTURE ne le faisaient pas. Ils le font maintenant.
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund, um: new Date().toISOString() }); console.log(`  ${ok ? "✓" : "✗"} ${was}${grund ? ` : ${grund}` : ""}`); };

  console.log(`S2 · RECONNAISSANCE · ${basis} · ${KURZ}`);
  b.chaine_anfang = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  console.log(`  chaîne au bord, DÉBUT : ${b.chaine_anfang.kopf}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1600, height: 1000 } });
  try {
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, zustand: r.zustand, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    geste("connexion p-rolle-lohn", true, `${r.sekunden} s`);
    b.morceau_fenster_anfang = await page.evaluate(morceauImFenster);
    console.log(`  morceau à l'écran : ${b.morceau_fenster_anfang}`);

    // ---------- 1. /lohnauto → onglet « Nachweis » ----------
    await fensterSchliessen(page).catch(() => {});
    const nav1 = await navigieren(page, "/lohnauto", { haltenMs: 3000 });
    geste("ouvrir /lohnauto", nav1.ok, nav1.grund);
    const pose1 = await bisFakt(page, () => { const l = (() => { const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length)); const txt = String(document.body.innerText || ""); return { laedt: /wird geladen|lädt\b|loading/i.test(txt), anker: [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu).map((e) => e.getAttribute("data-anker")))].length }; })(); return { ...l, fertig: !l.laedt && !!document.querySelector("[data-anker='lohnauto']") }; }, { sekunden: 180 });
    geste("/lohnauto posé", pose1.ok, `${pose1.s} s · ${JSON.stringify(pose1.lage)}`);

    const segKlick = await page.evaluate(() => {
      const bs = Array.from(document.querySelectorAll(".lohn-bar .seg2 button"));
      const nb = bs.map((x) => String(x.textContent || "").trim());
      const ziel = bs[2] || null; // 3e segment : « Nachweis » (LohnBereich.jsx:2655)
      if (ziel) ziel.click();
      return { knoepfe: nb, geklickt: ziel ? String(ziel.textContent || "").trim() : null };
    });
    geste("onglet Nachweis", !!segKlick.geklickt, `segments : ${JSON.stringify(segKlick.knoepfe)} → « ${segKlick.geklickt} »`);
    await warten(3000);

    const leute = await wahlOptionen(page, ".kf-lt-akt button[class*='jw-knopf'], .kf-lt-akt button.jw-knopf");
    const nw = { seg_knoepfe: segKlick.knoepfe, leute_wahl: leute, pro_mensch: [] };
    const angebot = (leute.optionen || []).map((o) => o.wert).filter(Boolean);
    nw.spiel_leute_angeboten = SPIEL_LEUTE.filter((n) => angebot.includes(n));
    console.log(`  Mitarbeiter offerts : ${angebot.length} · du jeu : ${nw.spiel_leute_angeboten.join(", ") || "aucun"}`);

    for (const name of nw.spiel_leute_angeboten) {
      const w = await wahlWaehlen(page, ".kf-lt-akt button.jw-knopf", name);
      if (!w.ok) { nw.pro_mensch.push({ name, gelesen: false, grund: w.grund }); geste(`choisir ${name} au Nachweis`, false, w.grund); continue; }
      const f = await bisFakt(page, nachweisLageInDerSeite, { sekunden: 90, taktMs: 1500 });
      nw.pro_mensch.push({ name, gelesen: f.ok, sekunden: f.s, ...(f.lage || {}) });
      geste(`Nachweis de ${name}`, f.ok, `panneau AZK ${f.lage && f.lage.azk_panel_da ? "présent" : "ABSENT"} · ${(f.lage && f.lage.korrektur_zeilen || []).length} ligne(s) de correction`);
    }
    // Les mois offerts, pour le dernier homme choisi.
    const monate = await wahlOptionen(page, ".kf-lt-akt button.jw-knopf:nth-of-type(1)");
    nw.monate_wahl_roh = monate;
    b.nachweis = nw;

    // ---------- 2. /lohnmonat → onglet « Mitarbeiter-Verlauf » ----------
    await fensterSchliessen(page).catch(() => {});
    const nav2 = await navigieren(page, "/lohnmonat", { haltenMs: 3000 });
    geste("ouvrir /lohnmonat", nav2.ok, nav2.grund);
    const pose2 = await bisFakt(page, () => ({ fertig: !/wird geladen/i.test(String(document.body.innerText || "")) && document.querySelectorAll(".plan-toolbar .seg2 button").length > 0 }), { sekunden: 180 });
    geste("/lohnmonat posé", pose2.ok, `${pose2.s} s`);

    const seg2 = await page.evaluate(() => {
      const bs = Array.from(document.querySelectorAll(".plan-toolbar .seg2 button"));
      const nb = bs.map((x) => String(x.textContent || "").trim());
      const ziel = bs[1] || null; // 2e segment : « Mitarbeiter-Verlauf » (App.jsx:16707)
      if (ziel) ziel.click();
      return { knoepfe: nb, geklickt: ziel ? String(ziel.textContent || "").trim() : null };
    });
    geste("onglet Mitarbeiter-Verlauf", !!seg2.geklickt, `segments : ${JSON.stringify(seg2.knoepfe)} → « ${seg2.geklickt} »`);
    await warten(3500);

    const lm = { seg_knoepfe: seg2.knoepfe, pro_mensch: [] };
    const leute2 = await wahlOptionen(page, ".plan-toolbar button.jw-knopf");
    lm.leute_wahl = leute2;
    const angebot2 = (leute2.optionen || []).map((o) => o.wert).filter(Boolean);
    lm.spiel_leute_angeboten = SPIEL_LEUTE.filter((n) => angebot2.includes(n));
    console.log(`  Mitarbeiter offerts au Lohn-Monat : ${angebot2.length} · du jeu : ${lm.spiel_leute_angeboten.join(", ") || "aucun"}`);

    for (const name of lm.spiel_leute_angeboten) {
      const w = await wahlWaehlen(page, ".plan-toolbar button.jw-knopf", name);
      if (!w.ok) { lm.pro_mensch.push({ name, gelesen: false, grund: w.grund }); geste(`choisir ${name} au Lohn-Monat`, false, w.grund); continue; }
      await warten(2500);
      const f = await bisFakt(page, sonderfallLageInDerSeite, { sekunden: 60, taktMs: 1500, arg: MINDEST_PFLICHT_AB });
      lm.pro_mensch.push({ name, gelesen: f.ok, sekunden: f.s, ...(f.lage || {}) });
      geste(`Lohn-Monat de ${name}`, f.ok, `${(f.lage && f.lage.knoepfe) || 0} bouton(s) Sonderfall · ${(f.lage && f.lage.zeilen_im_detail) || 0} ligne(s) au détail`);
    }
    b.lohnmonat = lm;
    b.refus = await refusGelesen(page);
    b.morceau_fenster_ende = await page.evaluate(morceauImFenster);
  } catch (e) {
    b.fehler.push(String((e && e.message) || e).slice(0, 300));
    console.error(`S2-ERKUNDEN : ${(e && e.message) || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.chaine_ende = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  b.garde = garde(b.chaine_anfang, b.chaine_ende);
  b.garde.morceau_fenster = { anfang: b.morceau_fenster_anfang, ende: b.morceau_fenster_ende,
    gleich: b.morceau_fenster_anfang === b.morceau_fenster_ende };
  console.log(`  ${b.garde.verdict}`);
  console.log(`  morceau à l'écran : ${b.morceau_fenster_anfang} → ${b.morceau_fenster_ende}`);

  const datei = join(sortie, "RELEVE-00-RECONNAISSANCE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.garde.gemischt ? 1 : 0);
}
