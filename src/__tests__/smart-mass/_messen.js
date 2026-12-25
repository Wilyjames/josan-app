// ============================================================
//  SMART · CH14 (PLAN-SMART-1112) — « ON RESSENT LE SMART » DEVIENT UN CHIFFRE.
//  (Concept V5 §12 ; Wortlaut 268.)
//
//  CE FICHIER MESURE, IL NE JUGE PAS. Il compte, sur le monde de banc
//  (`_welt.js`, tout inventé), pour CHACUN des seize profils :
//   · les coques avec bande ET bouton Josan (bureau, Mitarbeiter) ;
//   · les profils dont la Lage est complète (Lage ouverte, file lue, sept
//     dimensions comptées, ligne « Heute zuerst ») — le MA par sa Lage MA ;
//   · les objets dont le volet Verbunden est monté (cible 8) ;
//   · les dimensions reliées à au moins deux autres (graphe des imports) ;
//   · les dimensions qui parlent dans la bande (cible 7) ;
//   · le taux de silence de la bande (vues sans phrase / vues mesurées) ;
//   · le Radar chiffré dans la Lage (GF, TL, QM, LN-Management, PM) ;
//   · la pastille du bouton Josan du Mitarbeiter.
//
//  DEUX ÉTATS. `messen({})` = tous les interrupteurs SMART AUS (l'app
//  d'aujourd'hui) ; `messen(ALLE_EIN)` = tous EIN. Chaque chantier fait monter
//  au moins un chiffre EIN, et ne change aucun chiffre AUS.
//
//  LECTURE SEULE : aucun réseau, aucune écriture, aucun navigateur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DROLE_LABEL, ansichtenVon } from "../../lib/roles.js";
import { BEIFAHRER_GRUND } from "../../lib/smart/beifahrer.js";
import { beifahrerFuer } from "../../lib/smart/beifahrer.js";
import { bandSiebenSaetze, bandSiebenMischen, SMART_BAND_SIEBEN } from "../../modules/smart/bandSieben.js";   // CH1 de smart-f4 (union 12.11)
import { lageFuer } from "../../lib/smart/lage.js";
import { DIMENSIONEN } from "../../lib/smart/dimensionen.js";
import LageSchirm from "../../modules/smart/components/Lage.jsx";
import { setSmartSchalterLeser } from "../../modules/smart/schalter.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { WELT, JETZT, QUELLEN } from "./_welt.js";

const RACINE = path.resolve(__dirname, "../../..");
const SRC = path.join(RACINE, "src");
const lies = (rel) => fs.readFileSync(path.join(RACINE, rel), "utf8");

export const BUERO_PROFILE = Object.freeze(Object.keys(DROLE_LABEL));
/** TOUS les interrupteurs SMART qui AJOUTENT (fiches docs/schalter/smart-*.md),
 *  lus dans les fiches pour que chaque chantier livré entre dans la mesure
 *  sans retoucher ce fichier. `smart.kein_modell` est un RETRAIT (CH13) : il
 *  n'entre pas dans « tout EIN ». */
const SCHALTER_DIR = path.join(RACINE, "docs", "schalter");
export const SMART_SCHALTER_ALLE = Object.freeze(fs.readdirSync(SCHALTER_DIR)
  .filter((f) => /^smart-.*\.md$/.test(f))
  .map((f) => {
    // La clé de la fiche = la clé `smart.*` qu'elle cite le plus (les fiches n'ont pas toutes le même titre).
    const n = {};
    for (const m of fs.readFileSync(path.join(SCHALTER_DIR, f), "utf8").matchAll(/smart\.[a-z_]+/g)) n[m[0]] = (n[m[0]] || 0) + 1;
    return Object.entries(n).sort((x, y) => y[1] - x[1])[0]?.[0];
  })
  .filter((k) => k && k !== "smart.kein_modell").sort());
export const ALLE_EIN = Object.freeze(Object.fromEntries(SMART_SCHALTER_ALLE.map((k) => [k, "ein"])));

/** Les cinq profils dont la Lage doit porter le score du Radar (V5 §3 l. 7). */
export const RADAR_PROFILE = Object.freeze(["chefin", "teamleiter", "qm", "lnb", "projektmanager"]);

/** Les objets de Verbunden : les huit de `lib/smart/verbunden.js`, et les quatre du 24.12. (`verbundenEins.js`). */
export const VERBUNDEN_OBJEKTE = Object.freeze(["person", "baustelle", "schicht", "ln", "fahrzeug", "monat", "dossier", "dokument", "haus", "fahrt", "projekt", "artikel"]);

/** Les racines de code de chaque dimension, pour le graphe des liens. */
export const DIMENSION_WURZELN = Object.freeze({
  zwilling: ["src/lib/zwilling/"],
  vorschau: ["src/lib/vorschauAblauf.js", "src/lib/vorschau/", "src/lib/smart/vorschauMitarbeiter.js"],
  assistent: ["src/lib/assistent/", "src/modules/assistent/"],
  erfahrung: ["src/modules/erfahrung/", "src/lib/smart/erfahrungSaetze.js"],
  kompass: ["src/lib/kompass.js", "src/lib/entscheidungen.js"],
  kette: ["src/lib/ketten/", "src/modules/ketten/"],
  radar: ["src/lib/audit/"],
});

// ------------------------------------------------------------
//  ① LES COQUES : bande et bouton.
// ------------------------------------------------------------
export function messeSchalen() {
  const app = lies("src/legacy/App.jsx");
  // Le bureau : la bande au pied de page (r363.8) et le bouton du tiroir.
  const buero = app.includes('data-anker="josan-band-ende"') && /<JosanKnopf zahl=\{(?:hier\}|knopfGanz\(drole,hier,)/.test(app);
  // Le Mitarbeiter : sa bande (maBand) au pied de chaque onglet, et son bouton.
  const ma = /data-anker="josan-band-ende">(?:<NachErstemBild>)?\{(?:\(\)=>)?maBand\(/.test(app) && /<JosanKnopf rolltWeg/.test(app);
  return { buero, ma, zahl: (buero ? 1 : 0) + (ma ? 1 : 0), ziel: 2 };
}

/** La pastille du bouton du MA (CH2). DEUX chiffres : `zahl` = ce que le
 *  calcul de la pastille rend sous l'état des interrupteurs (un compte, ou
 *  « nicht gelesen » : pas `null`) ; `montiert` = la coque passe ce calcul au
 *  bouton au lieu de `zahl={null}` (App.jsx, PATCH pour A.chef-uniques). */
const MA_PASTILLE = import.meta.glob("../../modules/smart/maPastille.js", { eager: true });
export function messeMaPastille() {
  const app = lies("src/legacy/App.jsx");
  const m = app.match(/<JosanKnopf rolltWeg zahl=\{([^}]*)\}/);
  const montiert = !!m && m[1].trim() !== "null";
  const mod = Object.values(MA_PASTILLE)[0];
  let zahl = 0;
  if (mod && typeof mod.maPastille === "function") {
    const z = mod.maPastille({ data: { antraege: [] }, person: { name: "M. Muster 3 (erfunden)" }, welt: WELT, vorschau: null });
    zahl = z && typeof z === "object" ? 1 : 0;
  }
  return { zahl, montiert: montiert ? 1 : 0, ziel: 1 };
}

// ------------------------------------------------------------
//  ② LA LAGE COMPLÈTE, profil par profil.
// ------------------------------------------------------------
function lageBuero(profil) {
  const erlaubt = ansichtenVon(profil);
  const lage = lageFuer(profil, WELT, { jetzt: JETZT, erlaubt, quellen: QUELLEN });
  const offen = erlaubt.includes("lage");
  const siebenGezaehlt = lage.dimensionen.length === 7 && lage.dimensionen.every((d) => d.zahl !== null && d.zahl !== undefined);
  // Les lecteurs serveur de la Lage (Radar CH6, relais CH4) sont injectés : aucun réseau.
  const html = renderToStaticMarkup(createElement(LageSchirm, { lage, drole: profil, name: "", jetzt: JETZT,
    radarLaden: () => null, relaisLaden: () => null }));
  const heuteZuerst = html.includes('data-anker="lage.heute-zuerst"');
  return {
    offen, gelesen: !!lage.gelesen, siebenGezaehlt, heuteZuerst,
    // CH6 : la carte du Radar dans la Lage (« <score> %, <n> Lücken », ou « nicht gemessen »).
    radarProzent: html.includes('data-anker="lage.radar"'),
    voll: offen && !!lage.gelesen && siebenGezaehlt && heuteZuerst,
  };
}

export function messeLage() {
  const je = Object.fromEntries(BUERO_PROFILE.map((p) => [p, lageBuero(p)]));
  const app = lies("src/legacy/App.jsx");
  // Le MA : sa Lage vit dans Heute (LageMitarbeiter), avec son « par quoi commencer ».
  const ma = /<LageMitarbeiter\b/.test(app);
  je.mitarbeiter = { offen: ma, gelesen: ma, siebenGezaehlt: ma, heuteZuerst: ma, radarProzent: false, voll: ma };
  const voll = Object.values(je).filter((x) => x.voll).length;
  const radar = RADAR_PROFILE.filter((p) => je[p] && je[p].radarProzent).length;
  return { je, voll, ziel: 16, radar, radarZiel: RADAR_PROFILE.length };
}

// ------------------------------------------------------------
//  ③ LA BANDE : dimensions qui parlent, taux de silence.
// ------------------------------------------------------------
export function messeBand() {
  const dims = new Set();
  const je = {};
  let gemessen = 0;
  let still = 0;
  for (const p of BUERO_PROFILE) {
    const erlaubt = ansichtenVon(p);
    let n = 0;
    let s = 0;
    const d = new Set();
    for (const v of erlaubt) {
      // CH1 (smart-f4) : la bande de la coque = bandSiebenMischen(beifahrerFuer, bandSiebenSaetze) ;
      // AUS = beifahrerFuer tel quel. L'interrupteur vient de l'état mesuré (`schalterJetzt`).
      const o = { jetzt: JETZT, erlaubt, lektionen: QUELLEN.lektionen, quellen: QUELLEN };
      const b = bandSiebenMischen(beifahrerFuer(p, v, WELT, o), bandSiebenSaetze(p, v, WELT, o), { an: schalterJetzt[SMART_BAND_SIEBEN] === "ein" });
      if (b.grund === BEIFAHRER_GRUND.KOMPASS_HIER) continue;
      n += 1;
      if (!b.saetze.length) s += 1;
      for (const x of b.saetze) { d.add(x.dimension); dims.add(x.dimension); }
    }
    gemessen += n;
    still += s;
    je[p] = { ansichten: n, still: s, dimensionen: [...d].sort() };
  }
  return {
    je, dimensionen: [...dims].sort(), zahl: dims.size, ziel: DIMENSIONEN.length,
    stilleQuote: gemessen ? Math.round((still / gemessen) * 1000) / 1000 : null,
    ansichten: gemessen, still,
  };
}

// ------------------------------------------------------------
//  ④ VERBUNDEN : les objets dont le volet est monté quelque part.
// ------------------------------------------------------------
function alleQuellen(dir, aus = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "__tests__" || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) alleQuellen(p, aus);
    else if (/\.(js|jsx|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) aus.push(p);
  }
  return aus;
}

export function messeVerbunden() {
  const montiert = new Set();
  for (const f of alleQuellen(SRC)) {
    if (f.endsWith(path.join("lib", "smart", "verbunden.js"))) continue;
    const t = fs.readFileSync(f, "utf8");
    for (const m of t.matchAll(/verbundenFuer\(\s*\{\s*art\s*:\s*["']([a-z]+)["']/g)) montiert.add(m[1]);
    // CH5 (smart-f4) : le bouton commun du volet, monté par l'écran hôte de l'objet.
    for (const m of t.matchAll(/Objekt = \(f\) => \(\{ art: "([a-z]+)"/g)) if (t.includes("<VerbundenKnopf ")) montiert.add(m[1]);   // la Fahrt : deux cartes, un seul objet
    for (const m of t.matchAll(/<VerbundenKnopf\s+objekt=\{\{\s*art\s*:\s*["']([a-z]+)["']/g)) montiert.add(m[1]);
  }
  const objekte = VERBUNDEN_OBJEKTE.filter((o) => montiert.has(o));
  return { objekte, zahl: objekte.length, ziel: VERBUNDEN_OBJEKTE.length };
}

// ------------------------------------------------------------
//  ⑤ LES LIENS ENTRE DIMENSIONS : un fichier d'une dimension importe un
//  fichier d'une autre (dans un sens ou dans l'autre).
// ------------------------------------------------------------
function dimensionVonDatei(rel) {
  const r = rel.split(path.sep).join("/");
  for (const [dim, wurzeln] of Object.entries(DIMENSION_WURZELN)) {
    if (wurzeln.some((w) => (w.endsWith("/") ? r.startsWith(w) : r === w))) return dim;
  }
  return null;
}

export function messeLinks() {
  const kanten = Object.fromEntries(Object.keys(DIMENSION_WURZELN).map((d) => [d, new Set()]));
  for (const f of alleQuellen(SRC)) {
    const von = dimensionVonDatei(path.relative(RACINE, f));
    if (!von) continue;
    const t = fs.readFileSync(f, "utf8");
    for (const m of t.matchAll(/(?:from|import\()\s*["'](\.{1,2}\/[^"']+)["']/g)) {
      const ziel = dimensionVonDatei(path.relative(RACINE, path.resolve(path.dirname(f), m[1])));
      if (ziel && ziel !== von) { kanten[von].add(ziel); kanten[ziel].add(von); }
    }
  }
  const je = Object.fromEntries(Object.entries(kanten).map(([d, s]) => [d, [...s].sort()]));
  const zahl = Object.values(je).filter((l) => l.length >= 2).length;
  return { je, zahl, ziel: 7 };
}

// ------------------------------------------------------------
//  LA MESURE ENTIÈRE, sous un état des interrupteurs.
// ------------------------------------------------------------
let schalterJetzt = {};
export function messen(schalter = {}) {
  schalterJetzt = { ...schalter };
  setSmartSchalterLeser(() => ({ ...schalter }));
  _readFromFuerBank({ ...schalter });   // les interrupteurs des autres fenêtres lisent readFromKarte
  try {
    const lage = messeLage();
    const band = messeBand();
    return {
      schalen: messeSchalen(),
      lage,
      verbunden: messeVerbunden(),
      links: messeLinks(),
      band,
      maPastille: messeMaPastille(),
    };
  } finally {
    setSmartSchalterLeser(null);
    _readFromFuerBank(null);
  }
}

/** Les chiffres, à plat, pour le tableau publié et les planchers. */
export function zahlen(m) {
  return {
    schalen: m.schalen.zahl,
    lageVoll: m.lage.voll,
    radarInLage: m.lage.radar,
    verbunden: m.verbunden.zahl,
    dimensionenVerknuepft: m.links.zahl,
    bandDimensionen: m.band.zahl,
    maPastille: m.maPastille.zahl,
    maPastilleMontiert: m.maPastille.montiert,
  };
}

export const ZIELE = Object.freeze({
  schalen: 2, lageVoll: 16, radarInLage: 5, verbunden: 12,
  dimensionenVerknuepft: 7, bandDimensionen: 7, maPastille: 1, maPastilleMontiert: 1,
});

/** Les chiffres qui sont du CODE MONTÉ (lus dans les sources) : ils montent
 *  quand une ligne est posée, quel que soit l'interrupteur. Les autres sont
 *  CALCULÉS sous l'état des interrupteurs : AUS, ils ne bougent pas. */
export const MONTAGE = Object.freeze(["schalen", "verbunden", "dimensionenVerknuepft", "maPastilleMontiert"]);
