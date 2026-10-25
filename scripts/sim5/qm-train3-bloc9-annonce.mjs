// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 9 : L'ANNONCÉ CONTRE L'ANNONCÉ.
//
//  CE QUE LE BLOC 8 A LAISSÉ. Domaine `lohn` : la fenêtre « année 2026 »
//  annonce 169 entrées, et les douze fenêtres de mois de 2026 n'en donnent
//  que 140. 29 manquent. Mais je comparais un compte ANNONCÉ par l'écran à
//  une somme de lignes que j'avais COMPTÉES — deux grandeurs de nature
//  différente, et mon extraction du compte échouait sous le plafond parce
//  que je la cherchais dans n'importe quel `div` court. Ce bloc compare de
//  l'annoncé à de l'annoncé, par le bon ancrage : `.vlf-zahl` (`:492`).
//
//  ET IL CHERCHE OÙ SONT LES 29. `verlaufSpanne` (`zeitraum.js:77-89`)
//  donne « année » = 2026-01-01…2026-12-31 et les mois en découpent
//  exactement les douze morceaux : sur le papier les fenêtres PARTITIONNENT
//  l'année. Si les comptes annoncés ne se recollent pas, ce n'est pas la
//  définition des bornes qui est en cause, et il faut dire où ça fuit. On
//  descend donc d'un cran, aux SEMAINES de la zone dense (septembre-
//  octobre) : si la somme des semaines retombe sur celle des mois, la fuite
//  est au-dessus ; si les semaines en retrouvent, elle est dans le découpage
//  mensuel.
//
//  CE BLOC NE POSE TOUJOURS PAS D'ÉCART. Il produit les deux colonnes
//  comparables. L'écart, s'il tient, demandera une reproduction par un
//  agent distinct (CONSIGNES-SIM5 §8).
//
//  LECTURES SEULES. Aucune capture de `/verlauf`, aucun nom, aucun export.
//
//  Usage : node scripts/sim5/qm-train3-bloc9-annonce.mjs [--bereich lohn] [--jahr 2026]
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
const A_BEREICH = "verlauf.filter-bereich";
const A_ZEIT = "verlauf.filter-zeitraum";
const PLAFOND = 150;
const ZIEL_AKTIONEN = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

/** LE COMPTE ANNONCÉ, par son ancrage propre — `.vlf-zahl` porte
 *  « <b>N</b> Einträge » et, seulement au-dessus du plafond,
 *  « · angezeigt: <b>150</b> ». On rend le texte brut ET le nombre, pour
 *  qu'on puisse relire l'un si l'autre déçoit. */
function annonceInDerSeite() {
  const el = document.querySelector(".vlf-zahl");
  const roh = el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : null;
  const m = roh ? /^(\d+)\s*\+?\s*Einträge/.exec(roh) : null;
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
  }
  return { roh, annonce: m ? Number(m[1]) : null, mit_plus: !!(roh && /\+\s*Einträge/.test(roh)),
    gerendert: zeilen.length, pro_aktion: pro };
}

async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente de [data-anker='${anker}.blatt']`);
  await opt.click(); await warten(2000);
}

/** Deux lectures, seule la seconde compte (leçon du bloc 7). */
async function zweimal(page, warten) {
  await warten(3000); const a = await page.evaluate(annonceInDerSeite);
  await warten(6000); const z = await page.evaluate(annonceInDerSeite);
  return { ...z, frueh_annonce: a.annonce, frueh_gerendert: a.gerendert,
    stabil: a.annonce === z.annonce && a.gerendert === z.gerendert };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "150")) * 1000;
  const BEREICH = arg("--bereich", "lohn");
  const JAHR = arg("--jahr", "2026");

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC9 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC9 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  // `--bloc` / `--datei` : le MÊME instrument rejoué sur un autre morceau.
  // Les valeurs par défaut sont celles du bloc 9, donc la commande du bloc 9
  // reste la commande du bloc 9 — un relevé poussé doit rester rejouable.
  const BLOC = Number(arg("--bloc", "9"));
  const DATEI = arg("--datei", "RELEVE-BLOC9-ANNONCE.json");
  const b = { lot: "lot-mesures-qm-train3", bloc: BLOC, titel: "l'annoncé contre l'annoncé",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, bereich: BEREICH, jahr: JAHR,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], alle: null, jahr_fenster: null, monate: [], wochen: [], bilanz: null,
    anmeldung: null, abgewiesen: [], fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC9 · ${basis} · ${KURZ} · « ${BEREICH} » ${JAHR}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc9" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");
    }
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    await warten(4000);
    b.morceau.fenster_anfang = await page.evaluate(morceauImFenster);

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

    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent — sans l'archive le compte n'est pas entier");
    await arch.click(); await warten(10000); geste("déplier l'archive", true);

    await wahlSetzen(page, A_BEREICH, BEREICH, warten);
    geste(`choisir le domaine « ${BEREICH} »`, true);
    b.alle = await zweimal(page, warten);
    console.log(`  période « alles » : annoncé ${b.alle.annonce}${b.alle.mit_plus ? " (avec +)" : ""} · rendu ${b.alle.gerendert} · « ${b.alle.roh} »`);

    await wahlSetzen(page, A_ZEIT, "jahr", warten);
    geste("période « jahr »", true);
    const jf = await page.$(".vlf-wann input[type='number']");
    if (!jf) throw new Error("champ d'année absent");
    await jf.fill(JAHR);
    b.jahr_fenster = await zweimal(page, warten);
    console.log(`  année ${JAHR} : annoncé ${b.jahr_fenster.annonce} · rendu ${b.jahr_fenster.gerendert}`);

    await wahlSetzen(page, A_ZEIT, "monat", warten);
    geste("période « monat »", true);
    for (let m = 1; m <= 12; m++) {
      const monat = `${JAHR}-${String(m).padStart(2, "0")}`;
      const feld = await page.$(".vlf-wann input[type='month']");
      if (!feld) { geste(`mois ${monat}`, false, "champ de mois absent"); continue; }
      await feld.fill(monat);
      const s = await zweimal(page, warten);
      b.monate.push({ monat, annonce: s.annonce, gerendert: s.gerendert, stabil: s.stabil, roh: s.roh,
        ziel_aktionen: ZIEL_AKTIONEN.filter((a) => s.pro_aktion[a]), pro_aktion: s.pro_aktion });
      geste(`mois ${monat}`, true);
      if (s.annonce) console.log(`  ${monat} : annoncé ${s.annonce} · rendu ${s.gerendert}${s.stabil ? "" : " ⚠ INSTABLE"}`);
    }

    // ---- Les semaines de la zone dense : où ça fuit, si ça fuit.
    await wahlSetzen(page, A_ZEIT, "woche", warten);
    geste("période « woche »", true);
    for (let kw = 35; kw <= 45; kw++) {
      const woche = `${JAHR}-W${String(kw).padStart(2, "0")}`;
      const feld = await page.$(".vlf-wann input[type='week']");
      if (!feld) { geste(`semaine ${woche}`, false, "champ de semaine absent"); continue; }
      await feld.fill(woche);
      const s = await zweimal(page, warten);
      b.wochen.push({ woche, annonce: s.annonce, gerendert: s.gerendert, stabil: s.stabil,
        ziel_aktionen: ZIEL_AKTIONEN.filter((a) => s.pro_aktion[a]) });
      geste(`semaine ${woche}`, true);
      if (s.annonce) console.log(`  ${woche} : annoncé ${s.annonce} · rendu ${s.gerendert}`);
    }

    const sMon = b.monate.reduce((s, x) => s + (x.annonce || 0), 0);
    const sWo = b.wochen.reduce((s, x) => s + (x.annonce || 0), 0);
    b.bilanz = {
      alles: b.alle.annonce, jahr: b.jahr_fenster.annonce,
      summe_monate: sMon, summe_wochen_kw35_45: sWo,
      luecke_jahr_minus_monate: (b.jahr_fenster.annonce || 0) - sMon,
      monate_instabil: b.monate.filter((x) => !x.stabil).map((x) => x.monat),
      urteil: null,
    };
    b.bilanz.urteil = b.bilanz.luecke_jahr_minus_monate === 0
      ? "LES FENÊTRES SE RECOLLENT : la somme des mois annoncés égale l'année annoncée. Pas d'écart ; l'écart apparent du bloc 8 venait de ma façon de compter."
      : `LES FENÊTRES NE SE RECOLLENT PAS : année ${b.bilanz.jahr}, somme des mois ${sMon}, écart ${b.bilanz.luecke_jahr_minus_monate} — et les deux chiffres sont ANNONCÉS par l'écran.`;
    console.log(`  → ${b.bilanz.urteil}`);
    console.log(`  (semaines KW35-45 : ${sWo})`);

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
    console.error(`QM-BLOC9 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, DATEI);
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
