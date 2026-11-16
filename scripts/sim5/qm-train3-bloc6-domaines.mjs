// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 6 : LE FILTRE PAR DOMAINE, PAR SA VRAIE
//  PORTE — ET PLUS DE `catch` MUET SUR LE GESTE QUI PORTE LE BLOC.
//
//  POURQUOI CE BLOC EXISTE. Le bloc 5 a établi que le journal porte 21 739
//  entrées et que l'écran n'en rend que 150 : tout ce que j'ai dit du
//  contenu du journal est un échantillon de 0,69 %. Il a aussi raté son
//  geste central — il a cru que `verlauf.filter-bereich` était un `<select>`
//  natif et a confié l'échec à un `.catch(() => {})`. Le bloc s'est donc
//  terminé « sans erreur » en n'ayant rien filtré.
//
//  DEUX LEÇONS, ET ELLES SONT DANS CE FICHIER.
//  1. La vraie porte : `JosanWahl` (`src/modules/gemeinsam/JosanWahl.jsx`)
//     rend un `button.jw-knopf` qui PORTE le `data-anker`, et une feuille
//     `[data-anker$='.blatt'][role=listbox]` dont les options sont des
//     `button[role=option][data-wert]`. On ouvre, on lit, on clique.
//  2. AUCUN `catch` muet. Chaque geste de ce bloc inscrit son résultat dans
//     le relevé, et un geste raté rend le bloc INCOMPLET — jamais vide et
//     silencieux. Un bloc qui échoue doit se LIRE comme un bloc qui échoue.
//
//  CE QU'IL CHERCHE. Les cinq codes d'action que le train 24 touche
//  (`azk_korrektur*`, `lohn_sonderfall_*`). Le plafond d'affichage est de
//  150 par vue : en parcourant les domaines UN PAR UN, chaque domaine
//  rentre dans sa propre fenêtre de 150, et un domaine qui touche encore le
//  plafond est signalé comme tel — un échantillon reste un échantillon, et
//  ce bloc le DIT domaine par domaine au lieu de le dire une fois.
//
//  ET IL REPOSE UNE QUESTION LAISSÉE OUVERTE. Le bloc 5 a vu « im Archiv »
//  passer de 20 097 à 20 113 — mais entre deux états DIFFÉRENTS, donc non
//  comparables. Ici le compteur se lit deux fois dans le MÊME état (archive
//  dépliée), au début et à la fin du bloc : c'est la seule lecture qui
//  puisse dire si le journal grandit sous nous.
//
//  LECTURES SEULES. Ouvrir une liste, choisir une option, déplier l'archive
//  ne changent qu'un état d'affichage. Aucune capture de `/verlauf` (l'écran
//  nomme huit personnes réelles — CONSIGNES-SIM5 §7), aucun nom recopié,
//  aucun export CSV. La garde réseau reste en filet.
//
//  Usage : node scripts/sim5/qm-train3-bloc6-domaines.mjs [--url …] [--sekunden 150]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { morceauVomRand, morceauImFenster, garde } from "./qm-bloc-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";
const ANKER = "verlauf.filter-bereich";
const PLAFOND = 150; // VerlaufView.jsx:253

const ZIEL_AKTIONEN = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

function zaehlerInDerSeite() {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  return {
    kpis: Array.from(document.querySelectorAll(".kpi")).map((k) => ({
      wert: txt(k.querySelector(".kv")), schild: txt(k.querySelector(".kl")) })).filter((x) => x.wert || x.schild),
    listen_zeile: (Array.from(document.querySelectorAll("div")).map(txt)
      .find((t) => /\bEinträge\b/.test(t) && /angezeigt/.test(t) && t.length < 120)) || null,
  };
}

function journalInDerSeite() {
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
  }
  return { zeilen_gesamt: zeilen.length, pro_aktion: pro };
}

/** Les options de la feuille OUVERTE. */
function blattOptionenInDerSeite(anker) {
  const blatt = document.querySelector(`[data-anker='${anker}.blatt']`);
  if (!blatt) return null;
  return Array.from(blatt.querySelectorAll("button[role='option']")).map((o) => ({
    wert: o.getAttribute("data-wert"), text: String(o.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40),
    gesperrt: !!o.disabled }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "150")) * 1000;

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC6 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC6 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 6, titel: "le filtre par domaine, par sa vraie porte",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, plafond_anzeige: PLAFOND,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], archiv: null, optionen: null, nach_bereich: [], treffer: [],
    archiv_zaehler_anfang: null, archiv_zaehler_ende: null,
    anmeldung: null, abgewiesen: [], fehler: [] };
  // Chaque geste s'inscrit ici. Rien n'est avalé.
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC6 · ${basis} · ${KURZ}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc6" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");
    }
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    await warten(4000);
    b.morceau.fenster_anfang = await page.evaluate(morceauImFenster);
    console.log(`  morceau à l'écran, DÉBUT : ${b.morceau.fenster_anfang || "illisible"}`);

    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/verlauf", { haltenMs: 2500 });
    const depart = Date.now(); let pose = null;
    while (Date.now() - depart < geduldMs) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s: Math.round((Date.now() - depart) / 100) / 10, ...l }; break; }
      await warten(5000);
    }
    if (!pose) throw new Error(`/verlauf jamais posé en ${geduldMs / 1000} s — le bloc ne rend rien`);
    b.pose_apres_sekunden = pose.s;
    console.log(`  /verlauf posé à ${pose.s} s`);

    // ---- L'archive D'ABORD : 28 domaines au lieu de 12, et le compte entier.
    const archivKnopf = await page.$("button:has-text('Archiv')");
    if (!archivKnopf) { geste("déplier l'archive", false, "bouton d'archive absent"); }
    else { await archivKnopf.click(); await warten(10000); geste("déplier l'archive", true); }
    b.archiv = await page.evaluate(zaehlerInDerSeite);
    b.archiv_zaehler_anfang = (b.archiv.kpis.find((k) => /Archiv/i.test(k.schild)) || {}).wert || null;
    console.log(`  archive : ${b.archiv.listen_zeile} · im Archiv = ${b.archiv_zaehler_anfang}`);

    // ---- La vraie porte du filtre : on OUVRE, et on LIT.
    const knopf = await page.$(`button[data-anker='${ANKER}']`);
    if (!knopf) throw new Error(`le bouton du filtre (button[data-anker='${ANKER}']) est introuvable — la porte a changé`);
    await knopf.click(); await warten(1200);
    b.optionen = await page.evaluate(blattOptionenInDerSeite, ANKER);
    if (!b.optionen) throw new Error(`la feuille [data-anker='${ANKER}.blatt'] ne s'est pas ouverte`);
    geste("ouvrir la feuille du filtre", true);
    console.log(`  domaines offerts : ${b.optionen.length}`);

    // ---- Chaque domaine, un par un. Chaque échec est NOMMÉ.
    for (const o of b.optionen) {
      if (!o.wert) continue; // « alle Bereiche » : déjà mesuré sans filtre
      let ok = true, grund = null;
      try {
        const auf = await page.$(`button[data-anker='${ANKER}']`);
        if (auf) { await auf.click(); await warten(900); }
        const ziel = await page.$(`[data-anker='${ANKER}.blatt'] button[role='option'][data-wert='${o.wert}']`);
        if (!ziel) throw new Error("option absente de la feuille rouverte");
        await ziel.click();
        await warten(2600);
      } catch (e) { ok = false; grund = String(e.message || e).slice(0, 140); }
      geste(`choisir le domaine « ${o.wert} »`, ok, grund);
      if (!ok) { b.nach_bereich.push({ bereich: o.wert, text: o.text, gelesen: false, grund }); continue; }
      const j = await page.evaluate(journalInDerSeite);
      const ziele = ZIEL_AKTIONEN.filter((a) => j.pro_aktion[a]);
      const zeile = { bereich: o.wert, text: o.text, gelesen: true, zeilen: j.zeilen_gesamt,
        am_plafond: j.zeilen_gesamt >= PLAFOND, mit_grund: Object.values(j.pro_aktion).reduce((s, x) => s + x.mit_grund, 0),
        ziel_aktionen: ziele, pro_aktion: j.pro_aktion, zaehler: await page.evaluate(zaehlerInDerSeite) };
      b.nach_bereich.push(zeile);
      if (ziele.length) {
        b.treffer.push({ bereich: o.wert, ziel_aktionen: ziele,
          detail: Object.fromEntries(ziele.map((a) => [a, j.pro_aktion[a]])) });
        console.log(`  ⚑ ${o.wert} : ${j.zeilen_gesamt} lignes — CIBLES ${ziele.map((a) => `${a} (${j.pro_aktion[a].zeilen} lignes, ${j.pro_aktion[a].mit_grund} avec 💬)`).join(" · ")}`);
      } else {
        console.log(`  · ${o.wert} : ${j.zeilen_gesamt} lignes${zeile.am_plafond ? " ⚠ AU PLAFOND" : ""}`);
      }
    }

    // ---- Le compteur d'archive relu DANS LE MÊME ÉTAT qu'au début.
    const zurueck = await page.$(`button[data-anker='${ANKER}']`);
    if (zurueck) {
      await zurueck.click(); await warten(900);
      const alle = await page.$(`[data-anker='${ANKER}.blatt'] button[role='option'][data-wert='']`);
      if (alle) { await alle.click(); await warten(3000); geste("revenir à « alle Bereiche »", true); }
      else geste("revenir à « alle Bereiche »", false, "option vide absente");
    }
    const z = await page.evaluate(zaehlerInDerSeite);
    b.archiv_zaehler_ende = (z.kpis.find((k) => /Archiv/i.test(k.schild)) || {}).wert || null;
    b.zaehler_ende = z;
    b.archiv_gewachsen = b.archiv_zaehler_anfang !== b.archiv_zaehler_ende;
    console.log(`  im Archiv : ${b.archiv_zaehler_anfang} → ${b.archiv_zaehler_ende} (même état) · ${b.archiv_gewachsen ? "A BOUGÉ" : "stable"}`);

    b.refus = await refusGelesen(page);
    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC6 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC6-DOMAINES.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
