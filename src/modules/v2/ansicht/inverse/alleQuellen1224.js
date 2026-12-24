// ============================================================
//  JUMEAU-3 · 24.12.2026 — « ZIEL UMGEKEHRT » ET « STRATEGIE » LISENT LES MÊMES SOURCES QUE LE MOTEUR.
//  Clé `zwilling:ziel_alle_quellen_1224` (AUS par défaut ; fiche docs/schalter/zwilling-ziel-alle-quellen-1224.md). AUS : rien n'est
//  lu ni calculé ici, les deux cartes rendent ce qu'elles rendaient hier, à l'octet.
//
//  LE DÉFAUT : ces deux cartes partaient de `realZustand`, qui écrivait en dur « Fahrzeuge, Unterkunft, Material : nicht gelesen » et ne
//  recevait pas les Mitarbeiter-Dokumente. L'écran le disait à chaque fois, même quand l'app avait tout chargé ; aucune variante ne pouvait
//  devenir « bereit ».
//  LA RÈGLE : la lecture du moteur (anschlussLesen, les 15 sources) et son calcul (gesamtPruefen), sur l'horizon de la carte. De là :
//   · l'état VRAI de chaque source (lue ou non) ;
//   · pour chaque Schicht, ce que disent véhicule, lit et matériel : « bereit », « zu bestätigen », « nicht möglich » ;
//   · une variante dont une Schicht n'est pas « bereit » dans un de ces trois domaines n'est jamais « bereit » : elle est « zu bestätigen »,
//     et la ligne du domaine dit combien de Schichten et d'heures sont « nicht möglich » telles que planifiées. Les heures de la variante ne changent pas.
//  La recherche elle-même (qui replace des personnes) ne change pas : les véhicules, lits et articles restent ceux du plan.
//  Rien n'est écrit. Aucun nom, aucun montant de paie (juges RICHTER_OHNE_LOHN).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { anschlussLesen } from "../../anschluss/lesen.js";
import { gesamtRechnen, DOMAENE_NAME, SCHICHT_DOMAENEN } from "../../anschluss/gesamtEcht.js";
import { RICHTER_OHNE_LOHN, hfAbdeckungAn, serverSperreAn } from "../../anschluss/juges/richter.js";
import { v2Werkzeuge } from "../../anschluss/werkzeugTor.js";
import { fahrerEchtAn } from "../../anschluss/fahrerEchtSchalter1219.js";
import { schlechtester } from "../../kern/verdikt.js"; import { stundenText } from "../../kern/zeit.js";

export const ZIEL_ALLE_QUELLEN_SCHALTER = "zwilling:ziel_alle_quellen_1224";
export const zielAlleQuellenAn = (an = schalterAn) => { try { return an(ZIEL_ALLE_QUELLEN_SCHALTER) === true; } catch { return false; } };

/** Le nom que `realZustand` donne à la source ← les sources du registre qui la portent. */
export const MITTEL_QUELLEN = Object.freeze({ Fahrzeuge: ["Fahrzeuge", "Fahrzeug-Zuordnungen"], Unterkunft: ["Unterkünfte"], Material: ["Material", "Material-Bewegungen"] });
const WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const FELDER = ["weeks", "sd", "verf", "antraege", "qualis", "fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan", "fuehrerscheine", "bestaetigungen"];
const L = (v) => (Array.isArray(v) ? v : null);
let ZULETZT = null;   // une lecture par état de l'app et par horizon (les deux cartes et leurs lignes la partagent)

/**
 * La lecture du moteur sur l'horizon. → null (clé AUS, ou plan non chargé), sinon
 *   { quellen: { Fahrzeuge|Unterkunft|Material: "gelesen"|"nicht gelesen" }, je: Map(engagementId → { zustand, offen: [Name], blockiert: [Name] }),
 *     zeilen: [« Fahrzeug: 24 bereit, 2 zu bestätigen, 1 nicht möglich »], zustand }
 */
export function mittelImHorizont(stand, von, bis, { an = zielAlleQuellenAn, lesen = anschlussLesen, rechnen = gesamtRechnen } = {}) {
  if (!an() || !stand || !L(stand.weeks) || !stand.weeks.length || !von || !bis) return null;
  const k = [...FELDER.map((f) => stand[f] ?? null), von, bis];
  if (ZULETZT && ZULETZT.k.length === k.length && ZULETZT.k.every((x, i) => x === k[i])) return ZULETZT.wert;
  let wert;
  try {
    const W = v2Werkzeuge(), s = stand;
    const a = lesen({ weeks: s.weeks ?? null, sd: s.sd ?? null, verf: s.verf ?? null, antraege: s.antraege ?? null, qualis: s.qualis ?? null,
      fuhrpark: s.fuhrpark ?? null, material: s.material ?? null, unterkuenfte: s.unterkuenfte ?? null, katalog: s.katalog ?? null, schulungen: s.schulungen ?? null,
      maDokumente: s.maDokumente ?? null, dokumentTypen: s.dokumentTypen ?? null, vertretungsplan: s.vertretungsplan ?? null, fuehrerscheine: fahrerEchtAn() ? s.fuehrerscheine ?? null : null, bestaetigungen: s.bestaetigungen ?? null },
    { von, bis, richter: RICHTER_OHNE_LOHN, abdeckungAn: hfAbdeckungAn(), serverSperreAn: serverSperreAn(), werkzeuge: W });
    const { g } = rechnen(a, s, { werkzeuge: W, fahrerEcht: fahrerEchtAn() });
    const q = a.quellen || {};
    const quellen = Object.fromEntries(Object.entries(MITTEL_QUELLEN).map(([name, l]) => [name, l.every((x) => q[x] === "gelesen") ? "gelesen" : "nicht gelesen"]));
    const je = new Map(), zahl = Object.fromEntries(SCHICHT_DOMAENEN.map((d) => [d, { bereit: 0, zu_bestaetigen: 0, nicht_moeglich: 0, minuten: 0 }]));
    for (const e of g.jeEngagement || []) {
      const d = e.domaene || {}, da = SCHICHT_DOMAENEN.filter((x) => d[x]);
      for (const x of da) if (zahl[x][d[x].zustand] != null) { zahl[x][d[x].zustand] += 1; if (d[x].zustand === "nicht_moeglich") zahl[x].minuten += (e.minuten && e.minuten.gefordert) || 0; }
      je.set(e.engagementId, { zustand: da.length ? schlechtester(da.map((x) => d[x].zustand)) : "bereit",
        offen: da.filter((x) => d[x].zustand === "zu_bestaetigen").map((x) => DOMAENE_NAME[x]), blockiert: da.filter((x) => d[x].zustand === "nicht_moeglich").map((x) => DOMAENE_NAME[x]) });
    }
    const zeilen = SCHICHT_DOMAENEN.filter((d) => zahl[d].bereit + zahl[d].zu_bestaetigen + zahl[d].nicht_moeglich > 0)
      .map((d) => `${DOMAENE_NAME[d]}: ${["bereit", "zu_bestaetigen", "nicht_moeglich"].filter((z) => zahl[d][z] || z === "bereit").map((z) => `${zahl[d][z]} ${WORT[z]}${z === "nicht_moeglich" && zahl[d].minuten ? ` (${stundenText(zahl[d].minuten)})` : ""}`).join(", ")}`);
    wert = Object.freeze({ quellen, je, zeilen, zustand: je.size ? schlechtester([...je.values()].map((x) => x.zustand)) : "bereit" });
  } catch { wert = null; }   // un état illisible : comme la clé éteinte (« nicht gelesen »), jamais une page cassée
  ZULETZT = { k, wert };
  return wert;
}
export function _mittelLeeren() { ZULETZT = null; }

/** Ce que `realZustand` reçoit de plus : les documents (jugés par le Richter sans paie) et l'état vrai des trois sources. AUS : `echt` tel quel. */
export function echtMitAllem(stand, echt, m) {
  if (!m) return { echt, mittelQuellen: null };
  return { echt: { ...(echt || {}), richter: (echt && echt.richter) || RICHTER_OHNE_LOHN, antraege: (echt && echt.antraege) ?? L(stand.antraege), qualis: (echt && echt.qualis) ?? L(stand.qualis), schulungen: (echt && echt.schulungen) ?? L(stand.schulungen),
    maDokumente: L(stand.maDokumente), dokumentTypen: L(stand.dokumentTypen), serverSperreAn: serverSperreAn() }, mittelQuellen: m.quellen };
}

/** L'état d'une variante avec ses Schichten : jamais « bereit » si véhicule, lit ou matériel d'une de ses Schichten ne l'est pas. */
export function zustandMitMitteln(zustand, engagementIds, m) {
  if (!m) return zustand;
  const offen = (Array.isArray(engagementIds) ? engagementIds : []).some((id) => { const z = (m.je.get(id) || {}).zustand; return z && z !== "bereit"; });
  return offen ? schlechtester([zustand, "zu_bestaetigen"]) : zustand;
}
