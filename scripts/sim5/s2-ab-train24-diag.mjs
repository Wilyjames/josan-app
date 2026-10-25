// ============================================================
//  SIM5 · S2 · A/B DU TRAIN 24 — DIAGNOSTIC DES DEUX PORTES.
//
//  La reconnaissance a rendu DEUX choses à éclaircir avant d'écrire quoi
//  que ce soit :
//
//  1. ZÉRO bouton Sonderfall pour les cinq salariés du jeu. Deux causes
//     possibles, et elles ne se concluent pas l'une pour l'autre : soit le
//     mois affiché ne porte aucune journée d'Einsatz au ou après le
//     22.10.2026 (`MINDEST_PFLICHT_AB`), soit `darfSchreiben("lohn", …)`
//     refuse l'écriture à ce profil. On lit donc les DATES du détail, mois
//     par mois, et on dit laquelle des deux causes tient.
//
//  2. Mon lecteur du Nachweis visait le mauvais panneau : `.ln-panel` dont
//     le titre contient « AZK » rend d'abord le TABLEAU DU SOLDE
//     (Sollstunden/Iststunden/AZK NEU), pas le panneau « AZK-Korrektur
//     (Hand) ». Le panneau de la correction se vise par le bouton qu'il
//     PORTE (`[data-anker='lohn-nachweis-azk-korrektur']`), jamais par un
//     mot de son titre.
//
//  Toujours AUCUN geste d'écriture : on ouvre, on lit, on change de mois.
//
//  Usage : node scripts/sim5/s2-ab-train24-diag.mjs [--url …]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { chaineLesen, garde, morceauImFenster } from "./s2-ab-train24-garde.mjs";
import { SPIEL_LEUTE, bisFakt, wahlOptionen, wahlWaehlen } from "./s2-ab-train24-erkunden.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-lohn@josan-test.invalid";
const KURZ = "p-rolle-lohn";
const MINDEST_PFLICHT_AB = "2026-10-22";
const CODES = ["azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben", "azk_korrektur"];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** Le panneau « AZK-Korrektur (Hand) » se vise par le bouton qu'il PORTE. */
export function azkPanelInDerSeite() {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  const knopf = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
  const panel = knopf ? knopf.closest(".ln-panel") : null;
  const zeilen = panel ? Array.from(panel.querySelectorAll("table.tbl tbody tr")).map((r) => ({
    datum: t(r.children[0]), stunden: t(r.children[1]), grund: t(r.children[2]).slice(0, 90),
    autor: t(r.children[3]), status: t(r.children[4]),
    ruecknahme: !!(r.children[5] && r.children[5].querySelector("button")),
  })) : [];
  const felder = panel ? {
    stunden: !!panel.querySelector("input[type='number']"),
    grund: !!panel.querySelector("input.inp:not([type='number'])"),
  } : null;
  return { fertig: !!knopf, titel: panel ? t(panel.querySelector(".ln-panel-t")) : null,
    knopf_gesperrt: knopf ? !!knopf.disabled : null, knopf_titel: knopf ? knopf.getAttribute("title") : null,
    felder, zeilen, zeilen_anzahl: zeilen.length };
}

/** Le détail du mois : le mois affiché, ses journées, et le bouton Sonderfall. */
export function detailInDerSeite(ab) {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  const monat = t(document.querySelector(".mp .mp-l"));
  const monatTitel = (document.querySelector(".mp .mp-l") || {}).title || null;
  // Le tableau du DÉTAIL est celui dont l'en-tête porte « Datum · Baustelle ».
  const tabellen = Array.from(document.querySelectorAll("table.tbl"));
  const detail = tabellen.find((x) => /Datum/i.test(t(x.querySelector("thead"))) && /Gesamt/i.test(t(x.querySelector("thead"))));
  const zeilen = detail ? Array.from(detail.querySelectorAll("tbody tr")).map((r) => {
    const erste = r.children[0];
    return { zelle: t(erste).slice(0, 110), knopf: !!r.querySelector("[data-anker='lohn-monat-sonderfall']"),
      chip: Array.from(r.querySelectorAll(".wchip")).map(t).slice(0, 4) };
  }) : null;
  // Le VIDE de l'ecran, dans les mots de l'app : « In diesem Monat keine
  // Einsaetze fuer <Nom>. » Une absence de table ne se raconte pas, elle se
  // CITE — sinon rien ne distingue « aucune donnee » d'un lecteur qui rate.
  const leer = Array.from(document.querySelectorAll(".empty, .leer, .hint, .hinweis"))
    .map(t).filter((x) => /keine Einsätze/i.test(x)).slice(0, 3);
  return {
    fertig: !!monat, monat, monat_schluessel: monatTitel, ab, leer_text: leer,
    detail_da: !!detail, zeilen: zeilen || [], zeilen_anzahl: zeilen ? zeilen.length : 0,
    sonderfall_knoepfe: document.querySelectorAll("[data-anker='lohn-monat-sonderfall']").length,
    // Le voisinage immédiat : si CE profil ne peut rien écrire ici, aucun
    // bouton d'écriture du mois n'existe non plus. Deux témoins valent mieux
    // qu'une supposition.
    freigabe_knoepfe: document.querySelectorAll("[data-anker='lohn-freigeben']").length,
    mp_zurueck_gesperrt: (() => { const b = document.querySelector(".mp button"); return b ? !!b.disabled : null; })(),
    mp_vor_gesperrt: (() => { const bs = document.querySelectorAll(".mp button"); const b = bs[bs.length - 1]; return b ? !!b.disabled : null; })(),
  };
}

/** Reculer ou avancer d'un mois par les chevrons de `.mp`. */
async function monatSchieben(page, richtung) {
  const ok = await page.evaluate((r) => {
    const bs = Array.from(document.querySelectorAll(".mp button"));
    const b = r === "vor" ? bs[bs.length - 1] : bs[0];
    if (!b || b.disabled) return false;
    b.click(); return true;
  }, richtung);
  if (ok) await warten(2500);
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr(); if (gefahr) { console.error(`S2-DIAG : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden(); if (!coffre.da) { console.error(`S2-DIAG : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S2-AB-TRAIN24"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "sim5-ab-train24-s2", bloc: "diagnostic des deux portes", erzeugtAm: new Date().toISOString(),
    basis, konto: KURZ, mindest_pflicht_ab: MINDEST_PFLICHT_AB,
    chaine_anfang: null, chaine_ende: null, morceau_fenster_anfang: null, morceau_fenster_ende: null,
    anmeldung: null, gesten: [], azk_porte: null, sonderfall_porte: null, fehler: [] };
  // 25.10 — UN RELEVÉ QUI NE DATE QUE SON DÉBUT NE SE RECOUPE AVEC RIEN.
  // Chaque fait portait sa DURÉE (« 21,7 s ») et le relevé un seul instant
  // absolu, `erzeugtAm`, qui est le départ du script. Deux lots ont essayé de
  // recouper leurs mesures sur ce seul point et se sont trompés trois fois, dans
  // les deux sens : une heure de départ de script lue comme une heure de lecture.
  // Le script de gestes datait déjà chaque geste (`um`) ; les trois scripts de
  // LECTURE ne le faisaient pas. Ils le font maintenant.
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund, um: new Date().toISOString() }); console.log(`  ${ok ? "✓" : "✗"} ${was}${grund ? ` : ${grund}` : ""}`); };

  console.log(`S2 · DIAGNOSTIC · ${basis} · ${KURZ}`);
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

    // ---------- PORTE 1 : le panneau AZK, visé par le bouton qu'il porte ----------
    await fensterSchliessen(page).catch(() => {});
    const nav1 = await navigieren(page, "/lohnauto", { haltenMs: 3000 });
    geste("ouvrir /lohnauto", nav1.ok, nav1.grund);
    await bisFakt(page, () => ({ fertig: !!document.querySelector("[data-anker='lohnauto']") }), { sekunden: 180 });
    await page.evaluate(() => { const bs = Array.from(document.querySelectorAll(".lohn-bar .seg2 button")); if (bs[2]) bs[2].click(); });
    await warten(3000);

    const porte1 = { wahlen: [], pro_mensch: [] };
    porte1.wahlen = await page.evaluate(() => Array.from(document.querySelectorAll(".kf-lt-akt button.jw-knopf"))
      .map((x, i) => ({ i, text: String(x.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) })));
    geste("listes du Nachweis", porte1.wahlen.length >= 2, JSON.stringify(porte1.wahlen));

    for (const name of SPIEL_LEUTE) {
      const w = await wahlWaehlen(page, ".kf-lt-akt button.jw-knopf:nth-of-type(1)", name);
      if (!w.ok) { porte1.pro_mensch.push({ name, gelesen: false, grund: w.grund }); geste(`choisir ${name}`, false, w.grund); continue; }
      const f = await bisFakt(page, azkPanelInDerSeite, { sekunden: 60, taktMs: 1500 });
      porte1.pro_mensch.push({ name, gelesen: f.ok, sekunden: f.s, ...(f.lage || {}) });
      geste(`panneau AZK de ${name}`, f.ok, `« ${(f.lage || {}).titel} » · ${(f.lage || {}).zeilen_anzahl} ligne(s) · bouton ${(f.lage || {}).knopf_gesperrt ? "désactivé (champs vides)" : "actif"}`);
    }
    // Les mois offerts : la SECONDE JosanWahl de la barre.
    const monate = await wahlOptionen(page, ".kf-lt-akt button.jw-knopf:nth-of-type(2)");
    porte1.monate = monate;
    geste("mois offerts au Nachweis", monate.ok, monate.ok ? `${monate.optionen.length} : ${monate.optionen.map((o) => o.wert || o.text).join(" · ").slice(0, 200)}` : monate.grund);
    b.azk_porte = porte1;

    // ---------- PORTE 2 : le Sonderfall, mois par mois ----------
    await fensterSchliessen(page).catch(() => {});
    const nav2 = await navigieren(page, "/lohnmonat", { haltenMs: 3000 });
    geste("ouvrir /lohnmonat", nav2.ok, nav2.grund);
    await bisFakt(page, () => ({ fertig: document.querySelectorAll(".plan-toolbar .seg2 button").length > 0 }), { sekunden: 180 });
    await page.evaluate(() => { const bs = Array.from(document.querySelectorAll(".plan-toolbar .seg2 button")); if (bs[1]) bs[1].click(); });
    await warten(3500);

    const porte2 = { pro_mensch: [] };
    for (const name of SPIEL_LEUTE) {
      const w = await wahlWaehlen(page, ".plan-toolbar button.jw-knopf", name);
      if (!w.ok) { porte2.pro_mensch.push({ name, gelesen: false, grund: w.grund }); geste(`choisir ${name} au Lohn-Monat`, false, w.grund); continue; }
      await warten(2500);
      const monate = [];
      // Le mois courant, puis deux reculs, puis retour et deux avances : on
      // ne cherche pas « le bon mois » à l'aveugle, on relève ce que chacun
      // porte, et le relevé dit où la journée ≥ 22.10 se trouve, ou qu'il
      // n'y en a pas dans la fenêtre parcourue.
      for (let pas = 0; pas < 3; pas++) {
        const f = await bisFakt(page, detailInDerSeite, { sekunden: 45, taktMs: 1500, arg: MINDEST_PFLICHT_AB });
        monate.push({ pas, gelesen: f.ok, ...(f.lage || {}) });
        if (pas < 2 && !await monatSchieben(page, "zurueck")) break;
      }
      for (let pas = 0; pas < 2; pas++) { if (!await monatSchieben(page, "vor")) break; }
      porte2.pro_mensch.push({ name, monate });
      const trouve = monate.filter((m) => m.sonderfall_knoepfe > 0);
      geste(`Lohn-Monat de ${name}`, true,
        monate.map((m) => `${m.monat || "?"}:${m.zeilen_anzahl}j/${m.sonderfall_knoepfe}⚐`).join(" · ")
        + (trouve.length ? "" : " — aucun bouton Sonderfall dans la fenêtre parcourue"));
    }
    b.sonderfall_porte = porte2;
    b.refus = await refusGelesen(page);
    b.morceau_fenster_ende = await page.evaluate(morceauImFenster);
  } catch (e) {
    b.fehler.push(String((e && e.message) || e).slice(0, 300));
    console.error(`S2-DIAG : ${(e && e.message) || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.chaine_ende = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  b.garde = garde(b.chaine_anfang, b.chaine_ende);
  b.garde.morceau_fenster = { anfang: b.morceau_fenster_anfang, ende: b.morceau_fenster_ende, gleich: b.morceau_fenster_anfang === b.morceau_fenster_ende };
  console.log(`  ${b.garde.verdict}`);
  const datei = join(sortie, "RELEVE-01-DIAGNOSTIC.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.garde.gemischt ? 1 : 0);
}
