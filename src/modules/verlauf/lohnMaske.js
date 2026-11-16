// ============================================================
//  27.10.2026 — INHABER-QCM « Verdienst € je Person nur master / chefin /
//  lohn ». Le journal (Verlauf) montrait, à qui ouvre la vue (Teamleiter,
//  QM…), le FIXGEHALT d'un Mitarbeiter nommé, avant → après
//  (`buero_kondition`, lohn/buero.js). L'entrée reste — qui, quand, sur qui,
//  le modus — ; seul le montant se tait, à l'écran comme dans l'export CSV.
//  Les taux horaires (grundlohn_geaendert…) ne sont PAS concernés : décision
//  séparée, inchangée.
// ============================================================
import { siehtLohnJePerson } from "../../lib/roles.js"; import { schalterAn } from "../../data/backendFlag.js";

export const GEHALT_AKTIONEN = Object.freeze(["buero_kondition", "buero_kondition_entfernt"]);

// r3638 (01.11.2026, R61 A1 ; ENTSCHIEDEN Koordinator après ROT R63) : la surface comme avant, puis une simple recherche
// du nom dans le RESTE normalisé (`JSON.stringify` : ni échappement \u ASCII, chaque " d'une chaîne écrit \") — un
// « fixgehalt » plus profond (ou comme valeur) : tout le texte « — ». Rien n'est reconstruit ; trop profond pour
// JSON.stringify → l'erreur tombe dans le `catch` → « — ». Même règle côté serveur (verlauf_ohne_fixgehalt, 20261101563800).
const ohneBetrag = (v) => {
  if (v == null) return v;
  try {
    const o = JSON.parse(v);
    if (o && typeof o === "object") {
      const rest = Array.isArray(o) ? o : { ...o, fixgehalt: undefined };
      if (JSON.stringify(rest).includes("fixgehalt")) return "—";
    }
    if (o && typeof o === "object" && "fixgehalt" in o) return JSON.stringify({ ...o, fixgehalt: o.fixgehalt == null ? null : "—" });
    if (o !== null && typeof o !== "object") return "—";   // mod-verlauf 11.11 : un scalaire JSON (« 3500 », « "3500 €" », true) est un montant NU — « — », comme le serveur (verlauf_ohne_fixgehalt, r3637 skalar)
  } catch { /* pas du JSON : on ne montre rien de ce qu'on ne sait pas lire */ return "—"; }
  return v;
};
export const betragVerdeckt = ohneBetrag;   // mod-verlauf 11.11 : la porte de la Richtigstellung (repository.js) tait le montant À L'ÉCRITURE avec la même règle

/** L'entrée telle que CE profil peut la lire. `drole` vide (banc, hors
 *  session) : montant masqué — liste blanche (K4-QCM-LUECKEN, Lücke 3). */
export function gehaltMaskieren(e, drole, lohnsatz = lohnsatzMaskeAn()) {   // n° 26 : `lohnsatz` = l'interrupteur, lu par l'écran (dépendance du useMemo) ou ici
  if (!e || siehtLohnJePerson(drole)) return e;   // W4 → hatRecht('sonder.verdienst_je_person')
  if (GEHALT_AKTIONEN.includes(e.aktion)) return { ...e, vorher: ohneBetrag(e.vorher), nachher: ohneBetrag(e.nachher), ...(Array.isArray(e.korrigiertDurch) ? { korrigiertDurch: e.korrigiertDurch.map((k) => (k && typeof k === "object" ? korrekturOhneBetrag(k) : k)) } : {}) };   // mod-verlauf 11.11 : le renvoi « später korrigiert » (mitKorrekturen) porte la correction ENTIÈRE — elle se tait avec sa ligne
  if (korrigiertGehalt(e)) return korrekturOhneBetrag(e);
  if (lohnsatz) {   // n° 26 (11.11.2026) : les taux horaires PAR PERSONNE — derrière l'interrupteur, AUS par défaut
    if (STUNDENSATZ_AKTIONEN.includes(e.aktion)) return { ...satzOhneBetrag(e), ...(Array.isArray(e.korrigiertDurch) ? { korrigiertDurch: e.korrigiertDurch.map((k) => (k && typeof k === "object" ? satzOhneBetrag(k) : k)) } : {}) };
    if (korrigiertStundensatz(e)) return satzOhneBetrag(e);
    if (e.aktion === "mitarbeiter_entfernt" && istObjekt(e.details) && e.details.stundenlohn != null) return { ...e, details: { ...e.details, stundenlohn: "—" } };   // audit 12.11 FAUTE-lohn-03 : le retrait d'un MA (StammdatenSchirm.jsx) recopie son Stundenlohn — le reste de l'entrée reste lisible
  }
  return e;
}

// ============================================================
//  11.11.2026 · mod-verlauf — LA RICHTIGSTELLUNG D'UNE LIGNE DE FIXGEHALT
//  RECOPIAIT LE MONTANT HORS DU MASQUE.
//
//  `verlauf/repository.js` écrit, pour chaque correction, une entrée
//  `eintrag_richtiggestellt` dont `vorher` est CE QUE LA LIGNE AFFIRMAIT —
//  pour une `buero_kondition`, le texte `{"modus":"fix","fixgehalt":2600}`.
//  Le masque ne regardait que l'ACTION de l'entrée : la correction, qui porte
//  une autre action, montrait donc au Teamleiter le montant que la ligne
//  d'origine lui taisait, juste au-dessus, et l'exportait dans le CSV.
//
//  Une correction dit ce qu'elle dément dans `details.vorher.aktion`
//  (konsequenzen.js#korrekturEintrag, depuis toujours — les corrections déjà
//  écrites sont donc couvertes). Elle HÉRITE le silence de sa ligne : le
//  « avant » passe par la même règle, et le « après » — le texte libre de
//  « Was ist richtig? », où l'on écrit justement le bon montant — se tait
//  entièrement. Le motif reste, comme sur la ligne d'origine.
// ============================================================
export const KORREKTUR_AKTION = "eintrag_richtiggestellt";
const istObjekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
/** Cette entrée corrige-t-elle une ligne de Fixgehalt ? */
export function korrigiertGehalt(e) {
  if (!e || e.aktion !== KORREKTUR_AKTION || !istObjekt(e.details)) return false;
  const v = istObjekt(e.details.vorher) ? e.details.vorher.aktion : null;
  return GEHALT_AKTIONEN.includes(v) || GEHALT_AKTIONEN.includes(e.details.korrigierteAktion);
}
function korrekturOhneBetrag(e) {
  const details = istObjekt(e.details) ? { ...e.details } : e.details;
  if (!istObjekt(details)) return { ...e, vorher: ohneBetrag(e.vorher), nachher: e.nachher == null ? e.nachher : "—" };
  if (details.richtig != null) details.richtig = "—";
  return { ...e, vorher: ohneBetrag(e.vorher), nachher: e.nachher == null ? e.nachher : "—", details };
}

// ============================================================
//  11.11.2026 · n° 26 (décision du coordinateur sur ordre de Proprietaire) — LES
//  TAUX HORAIRES PAR PERSONNE SE TAISENT AUSSI, DERRIÈRE UN INTERRUPTEUR.
//
//  Le journal global (Teamleiter, QM…) montrait le Grundlohn, le fester
//  Stundensatz, le Funktions-Zusatz d'un Mitarbeiter nommé, ses Konditionen
//  (lohn/repository.js) et le Stundenlohn d'une fiche orpheline (App.jsx), en
//  clair, avant → après. La décision du 27.10 les avait laissés à part ; ils
//  ferment maintenant comme le Fixgehalt : l'entrée reste (qui, quand, sur
//  qui, l'acte), le montant devient « — » à l'écran, dans la recherche et
//  dans le CSV ; Master, Geschäftsführung et Lohn lisent tout comme avant.
//
//  INTERRUPTEUR `read_from["verlauf:lohnsatz_maske"] = "an"`, ABSENT = AUS :
//  rien ne change en production tant qu'il n'est pas posé (runbook :
//  docs/schalter/verlauf-lohnsatz-maske.md). Le même interrupteur arme la
//  part serveur (brouillon SQL « NUMÉRO À VENIR »), qui doit être posée AVANT.
//  Les taux d'une FONCTION ou d'une règle (Funktions-Zusatz Ausgangswert,
//  Zuschläge, Vertragsvolumen) ne nomment personne : ils restent lisibles.
// ============================================================
export const LOHNSATZ_SCHALTER = "verlauf:lohnsatz_maske";
export const STUNDENSATZ_AKTIONEN = Object.freeze([
  "grundlohn_geaendert", "grundlohn geaendert",
  "fester_stundensatz_geaendert", "fester stundensatz geaendert",
  "funktions_zusatz_geaendert", "funktions-zusatz geaendert",
  "verwaister_stundenlohn_entfernt", "verwaister stundenlohn entfernt",
  "lohn_kondition_gesetzt", "lohn_kondition_zurueckgenommen",
]);
/** Les clés de `details` qui portent un taux (lohn/repository.js, App.jsx) ou la valeur juste d'une correction. */
const SATZ_DETAILS = ["wert", "std", "feste", "zusaetze", "richtig"];

/** L'interrupteur, tel que ce poste le lit (`app_config.read_from`, relu toutes les 5 min). */
export function lohnsatzMaskeAn() {
  try { return schalterAn(LOHNSATZ_SCHALTER); } catch { return false; }
}
/** Cette entrée corrige-t-elle une ligne de taux horaire par personne ? */
export function korrigiertStundensatz(e) {
  if (!e || e.aktion !== KORREKTUR_AKTION || !istObjekt(e.details)) return false;
  const v = istObjekt(e.details.vorher) ? e.details.vorher.aktion : null;
  return STUNDENSATZ_AKTIONEN.includes(v) || STUNDENSATZ_AKTIONEN.includes(e.details.korrigierteAktion);
}
function satzOhneBetrag(e) {
  const verdeckt = (v) => (v == null ? v : "—");
  const out = { ...e, vorher: verdeckt(e.vorher), nachher: verdeckt(e.nachher) };
  if (istObjekt(e.details)) {
    const d = { ...e.details };
    for (const k of SATZ_DETAILS) if (d[k] != null) d[k] = "—";
    out.details = d;
  }
  return out;
}
