// ============================================================
//  27.10.2026 — INHABER-QCM « Verdienst € je Person nur master / chefin /
//  lohn ». Le journal (Verlauf) montrait, à qui ouvre la vue (Teamleiter,
//  QM…), le FIXGEHALT d'un Mitarbeiter nommé, avant → après
//  (`buero_kondition`, lohn/buero.js). L'entrée reste — qui, quand, sur qui,
//  le modus — ; seul le montant se tait, à l'écran comme dans l'export CSV.
//  Les taux horaires (grundlohn_geaendert…) ne sont PAS concernés : décision
//  séparée, inchangée.
// ============================================================
import { siehtLohnJePerson } from "../../lib/roles.js";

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
export function gehaltMaskieren(e, drole) {
  if (!e || siehtLohnJePerson(drole)) return e;   // W4 → hatRecht('sonder.verdienst_je_person')
  if (GEHALT_AKTIONEN.includes(e.aktion)) return { ...e, vorher: ohneBetrag(e.vorher), nachher: ohneBetrag(e.nachher), ...(Array.isArray(e.korrigiertDurch) ? { korrigiertDurch: e.korrigiertDurch.map((k) => (k && typeof k === "object" ? korrekturOhneBetrag(k) : k)) } : {}) };   // mod-verlauf 11.11 : le renvoi « später korrigiert » (mitKorrekturen) porte la correction ENTIÈRE — elle se tait avec sa ligne
  if (korrigiertGehalt(e)) return korrekturOhneBetrag(e);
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
