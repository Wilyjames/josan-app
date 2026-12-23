// M10 (04.12) lot T9 zwilling-was-waere-komplett : LES SORTIES « AUS » COMPARÉES À L'OCTET (empreintes md5 prises sur la base
// 05c911c11 = m3/train13-1204, fixtures/zwilling-was-waere-komplett-1204-aus.json). Ce fichier n'importe RIEN de neuf : il tourne
// tel quel sur la base et sur la branche. Vrai React, rendu serveur ; et les calculs purs d'hier (wasWaere.js, simuliereSignal) sur
// les 48 Abläufe de la prod (fixture 20261128, délais inventés) et le câblage réel. DONNÉES INVENTÉES, aucun nom de personne.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { createElement } from "react";
import { mitFesterZeit } from "./_feste-zeit.js";
import { renderToStaticMarkup as roh } from "react-dom/server"; import { vorJahr } from "./_datumMitJahr1223.js"; const renderToStaticMarkup = (e) => vorJahr(roh(e));
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ausfallSzenario, ereignisSzenario, mehrSzenario, ereignisListe, simNetz, offeneJeFunktion } from "../wasWaere.js";
import { simuliereSignal } from "../../../lib/zwilling/ablaufNetz.js";
import { DRAHT_VORSCHLAEGE } from "../../../lib/zwilling/drahtVorschlaege.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

export const KOMPLETT_SCHLUESSEL = "zwilling:was_waere_komplett_1204";
export const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");

// ---------- ① rendu serveur de l'onglet (Leitung), Cockpit et « Was wäre, wenn? » allumés ----------
const MESS = { tage: 30, von: "2026-11-04", bis: "2026-12-03", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 },
  schritte: [{ ablauf_id: "urlaubsantrag", nr: 1, n: 9, median_wt: 4, mit_frist: 9, im_soll: 5 }], funktionen: [], engpaesse: [], auto_geschlossen: 0, auto_gruende: {} };
const COCKPIT_AN = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an" };
const ZU = [{ funktion_id: "personal_buero", art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false }];
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, zuordnungen: ZU };
const STARTC = { ...START, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, messung: MESS } };
const ssr = (karte, el) => {
  schalterLeserSetzen(() => karte);
  try { return mitFesterZeit(() => renderToStaticMarkup(el)); } finally { schalterLeserSetzen(null); }
};
const leitung = (karte, start) => ssr(karte, createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {}, start, jetzt: JETZT }));

// ---------- ② les calculs purs d'hier, sur les 48 Abläufe de la prod ----------
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
/** Les 48 modèles de la prod, délais inventés (1 à 4 jours ouvrés, fixes) : 227 étapes. */
export const PROD_M = PROD.map((a, i) => ({ ...a, schritte: a.schritte.map((s, j) => ({ ...s, frist_werktage: ((i + j) % 4) + 1 })) }));
export const PROD_F = [...new Set(PROD.flatMap((a) => a.schritte.map((s) => s.funktion_id)))].sort().map((id) => ({ id, name: `Funktion ${id}` }));
/** Des dossiers en cours inventés : chaque modèle, étape 1 faite, étape 2 ouverte (délai au 07.12), le reste en attente. */
export const PROD_LAUFEND = PROD_M.map((m, i) => ({ kette: { id: `k${i}`, kontext: { folge: { modell: { id: m.id, name: m.name } } } },
  lage: m.schritte.map((s, j) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage,
    stand: j === 0 ? "erledigt" : j === 1 ? "offen" : "wartet", ...(j === 1 ? { aufgabe: { deadline: "2026-12-07" } } : {}) })) }));
const PROD_ZU = [{ funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false },
  { funktion_id: "einsatzleitung", art: "haupt", gueltig_ab: "2026-01-01" }];
const HEUTE = "2026-12-03";

/** Tout ce que les calculs d'hier rendent, en un texte (JSON). */
export function reinAusgabe() {
  const aus = [];
  const liste = ereignisListe(PROD_M);
  aus.push(["liste", liste]);
  for (const e of liste) aus.push(["ereignis", e.id, ereignisSzenario({ modelle: PROD_M, funktionen: PROD_F, ereignisId: e.id, abTag: 2, heute: HEUTE, ereignisse: liste })]);
  for (const m of PROD_M) aus.push(["mehr", m.id, mehrSzenario({ modelle: PROD_M, funktionen: PROD_F, laufend: PROD_LAUFEND, ablaufId: m.id, anzahl: 3 })]);
  for (const f of PROD_F) {
    aus.push(["ausfall", f.id, ausfallSzenario({ modelle: PROD_M, funktionen: PROD_F, laufend: PROD_LAUFEND, zuordnungen: PROD_ZU, funktionId: f.id, abTag: 1, tage: 12, heute: HEUTE })]);
    aus.push(["ausfall_ohne", f.id, ausfallSzenario({ modelle: PROD_M, funktionen: PROD_F, laufend: null, zuordnungen: null, funktionId: f.id, abTag: 0, tage: 3, heute: HEUTE })]);
  }
  const netz = simNetz(PROD_M, DRAHT_VORSCHLAEGE);
  aus.push(["netz", netz.verknuepfungen]);
  for (const d of DRAHT_VORSCHLAEGE) {
    aus.push(["signal", d.id, simuliereSignal(netz, { signal: `draht:${d.id}`, am: HEUTE })]);
    aus.push(["signal_aus", d.id, simuliereSignal(netz, { signal: `draht:${d.id}`, am: HEUTE, ausfall: ["verwaltung", "qm"], maxZeilen: 40 })]);
    aus.push(["signal_ende", d.id, simuliereSignal(netz, { signal: `ende:${d.nach}`, am: "2026-12-22", tiefe: 3 })]);
  }
  aus.push(["offen", offeneJeFunktion(PROD_LAUFEND)]);
  return JSON.stringify(aus);
}

/** name → (zusätzliche Karte) → Text. */
export const FAELLE = Object.freeze({
  leitung_cockpit: (k) => leitung({ ...COCKPIT_AN, ...k }, STARTC),
  leitung_tab: (k) => leitung({ ...KARTE_NETZ, ...k }, START),
  rein: () => reinAusgabe(),
});
