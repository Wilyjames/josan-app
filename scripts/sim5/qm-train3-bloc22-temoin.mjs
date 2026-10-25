// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 22 : LE TÉMOIN A ENFIN DE LA MATIÈRE.
//
//  CE QUI A CHANGÉ. Depuis les blocs 9 et 12, mon témoin attendait qu'un
//  geste de la ligne Lohn journalise une correction AZK — écriture que ce
//  lot n'a pas le droit de poser. S2 annonce l'avoir faite : deux entrées,
//  `azk_korrektur_gesetzt` et `azk_korrektur_zurueckgenommen`, à 12:52 et
//  12:53 Z. Mes deux relevés de témoin sont de 11:58 Z et 12:20 Z — donc
//  ANTÉRIEURS aux écritures, et leur « absent » ne vaut que pour leur
//  instant. La matière existe maintenant : on mesure.
//
//  CE QU'ON CHERCHE, ET LE PIÈGE QU'ON ÉVITE. Pas « un 💬 dans le domaine
//  lohn » : `azk_korrektur` (NachweisTab.jsx:168) en portait déjà un AVANT
//  la pose. On compte chaque code SÉPARÉMENT, par égalité exacte sur
//  `data-wert`, jamais par sous-chaîne — `azk_korrektur` est un préfixe de
//  deux des quatre cibles, et une comparaison par `includes` les
//  confondrait.
//
//  ET ON ÉPROUVE UNE OBJECTION QUI VISE MES PROPRES CHIFFRES. S2 porte un
//  écart, `VERLAUF-DOPPELZAEHLUNG-ARCHIV-01` : la même entrée se compterait
//  deux fois quand l'archive est dépliée. Toutes mes couvertures ont été
//  prises archive dépliée. Si l'écart est réel, mes comptes sont gonflés —
//  donc je l'éprouve au lieu de l'écarter, et sur des données FERMÉES
//  (septembre), où rien ne bouge sous la mesure : compte annoncé, lignes
//  rendues, et empreintes DISTINCTES du texte entier de chaque ligne. Si
//  les trois coïncident, il n'y a pas de doublon dans cette fenêtre.
//
//  Limite de l'épreuve, dite d'avance : deux entrées réellement distinctes
//  dont TOUT le texte rendu coïncide seraient comptées comme un doublon.
//  L'empreinte ne distingue pas ce que l'écran ne distingue pas.
//
//  LECTURES SEULES. Aucune capture, aucun nom recopié, aucun export.
//
//  Usage : node scripts/sim5/qm-train3-bloc22-temoin.mjs
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { morceauVomRand, morceauImFenster, garde } from "./qm-bloc-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";
const A_BEREICH = "verlauf.filter-bereich";
const A_ZEIT = "verlauf.filter-zeitraum";
const PLAFOND = 150;

/** Les cinq codes, comparés par ÉGALITÉ EXACTE. */
const ZIEL = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), schirm_anker_anzahl: schirm.length };
}

/** Compte annoncé, lignes rendues, empreintes distinctes, et chaque code
 *  cible par égalité exacte. Aucun texte de ligne ne sort : on hache. */
function standInDerSeite(sel) {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
  const el = document.querySelector(".vlf-zahl");
  const roh = el ? txt(el) : null;
  const m = roh ? /^(\d+)\s*\+?\s*Einträge/.exec(roh) : null;
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {}; const sig = [];
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
    sig.push(hash(a + "|" + txt(z)));
  }
  const feld = sel ? document.querySelector(sel) : null;
  return { annonce: m ? Number(m[1]) : null, roh, gerendert: zeilen.length,
    signaturen_einzig: new Set(sig).size, doppelte: zeilen.length - new Set(sig).size,
    pro_aktion: pro, feld_wert: feld ? String(feld.value || "") : null };
}

async function konvergieren(page, sel, warten, maxMs = 90000) {
  const t0 = Date.now(); let gleich = 0, letzte = null, stand = null; const kurve = [];
  while (Date.now() - t0 < maxMs) {
    stand = await page.evaluate(standInDerSeite, sel);
    kurve.push(stand.annonce);
    gleich = (letzte !== null && stand.annonce === letzte) ? gleich + 1 : 0;
    letzte = stand.annonce;
    if (gleich >= 4) return { ...stand, kurve, konvergiert: true, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(2000);
  }
  return { ...stand, kurve, konvergiert: false, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
}

async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente`);
  await opt.click(); await warten(1500);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC22 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC22 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 22, titel: "le témoin a de la matière — et l'objection du double comptage, éprouvée",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    anlass: "S2 annonce deux ecritures le 25.10 a 12:52 et 12:53 Z : azk_korrektur_gesetzt et azk_korrektur_zurueckgenommen (Alice Muster, mois 2026-11). Mes releves de temoin sont de 11:58 Z et 12:20 Z, donc anterieurs.",
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], ganz: null, oktober: null, september: null, temoin: null, doppelzaehlung: null,
    anmeldung: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC22 · le témoin, enfin avec de la matière`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc22" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée");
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
    const t0 = Date.now(); let pose = null;
    while (Date.now() - t0 < 150000) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = Math.round((Date.now() - t0) / 100) / 10; break; }
      await warten(5000);
    }
    if (pose == null) throw new Error("/verlauf jamais posé");
    console.log(`  /verlauf posé à ${pose} s`);

    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent");
    await arch.click(); geste("déplier l'archive", true);
    await konvergieren(page, null, warten);
    await wahlSetzen(page, A_BEREICH, "lohn", warten);
    geste("domaine « lohn »", true);
    b.ganz = await konvergieren(page, null, warten);
    console.log(`  lohn, « alles » : ${b.ganz.annonce} annoncées (courbe ${b.ganz.kurve.join("→")})`);

    // ---- LE TÉMOIN : octobre, où les écritures de S2 doivent tomber.
    await wahlSetzen(page, A_ZEIT, "monat", warten);
    const mf = await page.$(".vlf-wann input[type='month']");
    if (!mf) throw new Error("champ de mois absent");
    await mf.fill("2026-10");
    b.oktober = await konvergieren(page, ".vlf-wann input[type='month']", warten);
    geste("mois 2026-10", true);
    console.log(`  2026-10 : ${b.oktober.annonce} annoncées, ${b.oktober.gerendert} rendues (courbe ${b.oktober.kurve.join("→")})`);

    const pa = b.oktober.pro_aktion || {};
    b.temoin = Object.fromEntries(ZIEL.map((code) => [code, pa[code]
      ? { vorhanden: true, zeilen: pa[code].zeilen, mit_grund: pa[code].mit_grund }
      : { vorhanden: false }]));
    b.temoin_vollstaendig_lesbar = b.oktober.gerendert < PLAFOND && b.oktober.gerendert === b.oktober.annonce;
    for (const c of ZIEL) {
      const t = b.temoin[c];
      console.log(`    ${c.padEnd(32)} ${t.vorhanden ? `PRÉSENT — ${t.zeilen} ligne(s), ${t.mit_grund} avec 💬` : "absent"}`);
    }

    // ---- L'OBJECTION DE S2, ÉPROUVÉE SUR DONNÉES FERMÉES.
    await mf.fill("2026-09");
    b.september = await konvergieren(page, ".vlf-wann input[type='month']", warten);
    geste("mois 2026-09", true);
    const s = b.september;
    b.doppelzaehlung = {
      fenster: "2026-09 (mois CLOS, archive dépliée)",
      annonce: s.annonce, gerendert: s.gerendert, signaturen_einzig: s.signaturen_einzig, doppelte: s.doppelte,
      unter_plafond: s.gerendert < PLAFOND,
      urteil: !s.konvergiert ? "NON CONCLUANT — la fenêtre n'a pas convergé"
        : s.gerendert >= PLAFOND ? "NON CONCLUANT — fenêtre au plafond, les lignes rendues ne sont pas toutes les lignes"
        : (s.annonce === s.gerendert && s.doppelte === 0)
          ? `AUCUN DOUBLON dans cette fenêtre : ${s.annonce} annoncées = ${s.gerendert} rendues = ${s.signaturen_einzig} empreintes distinctes. Le double comptage ne se produit PAS ici.`
          : `À REGARDER : ${s.annonce} annoncées, ${s.gerendert} rendues, ${s.signaturen_einzig} empreintes distinctes (${s.doppelte} doublon(s) d'empreinte).`,
    };
    console.log(`  2026-09 (clos) : ${s.annonce} annoncées, ${s.gerendert} rendues, ${s.signaturen_einzig} empreintes distinctes`);
    console.log(`  → ${b.doppelzaehlung.urteil}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC22 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict}`);

  writeFileSync(join(sortie, "RELEVE-BLOC22-TEMOIN.json"), JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${join(sortie, "RELEVE-BLOC22-TEMOIN.json")}`);
  process.exit(b.fehler.length || b.morceau.gemischt ? 1 : 0);
}
