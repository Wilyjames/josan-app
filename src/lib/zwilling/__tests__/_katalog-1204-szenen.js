// M10 (04.12, T13) zwilling:katalog_1204 — LES SCÈNES du banc AUS à l'octet (et de la contre-épreuve AN). Utilisées par le banc
// ET par la prise d'empreinte sur la base 05c911c11 (fixtures/zwilling-katalog-1204-aus.json, prise AVANT tout changement de
// katalog.js). Sorties de katalog.js, du réseau (ausfuehrendeKette), du lot L (lernSicht, schrittSchutz), de l'Entlastung
// (entlastungSzenario) et des garde-fous client (niveaux), plus les rendus React des lots L et QV-2. DONNÉES INVENTÉES :
// la forme des modèles est celle de l'instantané 1204 (ids, fonctions, délais) ; noms, titres et mesures sont inventés.
import {
  KATALOG, KATALOG_GEMEINSAM, KATALOG_FUSION_IDS, katalogEintrag, katalogSchritte, katalogKette, katalogVerknuepfungen,
  katalogPruefen, niveauMax, niveauDefaut,
} from "../katalog.js";
import { ausfuehrendeKette } from "../ablaufNetz.js";
import { lernSicht, schrittSchutz } from "../../../modules/tagesbericht/zwillingLernen.js";
import { entlastungSzenario } from "../../../modules/tagesbericht/entlastung.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { SZENEN as LERN_SZENEN, KARTE_BASIS as LERN_KARTE } from "../../../modules/tagesbericht/__tests__/_lernen-aus-szenen.js";
import { FAELLE as QV2_FAELLE } from "../../../modules/tagesbericht/__tests__/_qv2-aus-faelle.js";
import G from "../katalogModelle-1204.gen.json";

export const KATALOG_1204_SCHALTER_NAME = "zwilling:katalog_1204";
export const QE_IDS = Object.freeze(["altfall_klaerung", "ausschreibung_angebot", "projekt_wochenstatus", "qm_jahresbewertung", "steuer_finanzamt"]);
export const X_IDS = Object.freeze(["jahresabschluss", "neue_baustelle", "nichtkonformitaet"]);

const VORNE = new Set([...QE_IDS, ...X_IDS]);
const FN = Object.freeze(G.funktionen.map((f, i) => Object.freeze({ id: f.id, name: `Funktion ${i + 1}`, position: i + 1 })));
const MODELLE = Object.freeze(G.modelle.map((m, i) => Object.freeze({ id: m.id, name: `Modell ${i + 1}`, version: m.version, archiviert: m.archiviert,
  schritte: Object.freeze(m.schritte.map((s) => Object.freeze({ nr: s.nr, titel: `Schritt ${s.nr}`, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage }))) })));
const REIHE = [...MODELLE.filter((m) => VORNE.has(m.id)), ...MODELLE.filter((m) => !VORNE.has(m.id))];   // Q-E d'abord : L lit 50 étapes au plus
const MESSUNG = Object.freeze({ tage: 30,
  schritte: REIHE.flatMap((m) => m.schritte.map((s) => ({ ablauf_id: m.id, nr: s.nr }))).map((x, i) => {
    const n = 3 + ((i * 7) % 9);
    return { ...x, n, median_wt: (i * 3) % 6, mit_frist: n, im_soll: (i * 5) % (n + 1) };
  }),
  funktionen: FN.map((f, i) => ({ funktion_id: f.id, offen: i % 4, ueberfaellig: i % 3, median_wt: i % 5 })) });
const LAUFEND = Object.freeze(REIHE.filter((_, i) => i % 3 === 0).map((m, i) => ({ kette: { id: `funktion_folge:${m.id}:${i}` },
  lage: m.schritte.map((s, j) => ({ nr: s.nr, funktion_id: s.funktion_id, stand: j === 0 ? "erledigt" : "offen" })) })));
const IDS = Object.freeze([...MODELLE.map((m) => m.id), "unbekannt_t13"]);

const J = (x) => JSON.stringify(x);
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };

/** Les scènes pures : nom → (carte) → texte. */
export const SZENEN = Object.freeze({
  katalog: (k) => mit(k, () => J({
    konst: { KATALOG, KATALOG_GEMEINSAM, KATALOG_FUSION_IDS },
    eintraege: IDS.map((id) => [id, katalogEintrag(id)]),
    schritte: IDS.map((id) => [id, katalogSchritte(id).map((s) => [s, niveauMax(s), niveauDefaut(s)])]),
    kette: IDS.map((id) => [id, katalogKette(id)]),
    verknuepfungen: katalogVerknuepfungen(),
    pruefen: katalogPruefen(),
  })),
  netz: (k) => mit(k, () => J(IDS.map((id) => ausfuehrendeKette(null, id)))),
  lernen: (k) => mit(k, () => J(lernSicht({ messung: MESSUNG, modelle: MODELLE, funktionen: FN }))),
  lernenNichtGelesen: (k) => mit(k, () => J(lernSicht({ messung: { fehler: "x" }, modelle: MODELLE, funktionen: FN }))),
  schutz: (k) => mit(k, () => J(MODELLE.flatMap((m) => m.schritte.map((s) => [`${m.id}#${s.nr}`,
    schrittSchutz({ ablaufId: m.id, nr: s.nr, modell: m, schritt: s, funktionen: FN }),
    katalogSchritte(m.id).filter((x) => x.seite === "modell" && x.nr === s.nr).map((x) => [x.schutz, niveauMax(x), niveauDefaut(x)])])))),
  entlastung: (k) => mit(k, () => J(entlastungSzenario({ modelle: MODELLE, funktionen: FN, laufend: LAUFEND, messung: MESSUNG }))),
  entlastungNichtGelesen: (k) => mit(k, () => J(entlastungSzenario({ modelle: MODELLE, funktionen: FN, laufend: null, messung: undefined }))),
});

/** Les rendus React des lots L (clé zwilling:lernen_1203 « an ») et QV-2 (clé zwilling:qv2_entlastung_1203 « an »). */
const LERN_AN = { ...LERN_KARTE, "zwilling:lernen_1203": "an" };
export const RENDER = Object.freeze({
  ...Object.fromEntries(Object.entries(LERN_SZENEN).map(([n, f]) => [`lernen_${n}`, (k) => f({ ...LERN_AN, ...k })])),
  ...Object.fromEntries(Object.entries(QV2_FAELLE).map(([n, f]) => [`qv2_${n}`, (k) => f({ "zwilling:qv2_entlastung_1203": "an", ...k })])),
});
