// ============================================================
//  V2 · R-B · le CÂBLAGE des lecteurs (lecture seule, aucune écriture, aucune requête).
//  Décision REPRISE du 16.12 : AUCUN chemin d'import vers la paie (lib/lohn*, lohnsaetze, modules/lohn/**), même
//  transitif — vérifié par `__tests__/reinheit.test.js`. Ce fichier n'importe donc :
//   · que `wocheLesen.js` (lecture minimale du Wochenplan, modules sans paie) et les lecteurs purs du lot ;
//   · AUCUN juge métier : `qualifikationFuer`, `scheinLage`, `nurNichtGeprueft`, `maPlanbar`, `abwesenheitAm`,
//     `schulungAm` sont passés par l'appelant (`richter`), qui les tient déjà chargés. Un juge absent : sa source est
//     « nicht gelesen », donc aucun verdict « bereit ».
//  Les 11 Std. de repos : `RUHE_MINUTEN`, la valeur de `ARBZG_MINUTEN.ruhe` (lib/arbzg.js:51). On ne peut pas importer
//  arbzg.js (il tire woche.js → lohn.js) : un banc relit le TEXTE de arbzg.js et échoue si la valeur y change.
// ============================================================
import { schichtenAusWochen } from "./wocheLesen.js";
import { planLesen, personSchluessel } from "./planLesen.js";
import { personenLesen } from "./personenLesen.js";
import { plusTage } from "../../kern/index.js";

export const RUHE_MINUTEN = 660;

/** Le segment `b` retiré de la liste `segs` (le jour « nicht erklärt » moins la Schicht zugesagt). */
const ohneSegment = (segs, b) => segs.flatMap((s) => (b.bis <= s.von || s.bis <= b.von ? [s]
  : [{ von: s.von, bis: Math.max(s.von, b.von) }, { von: Math.min(s.bis, b.bis), bis: s.bis }].filter((x) => x.von < x.bis)));

/** Qui a zugesagt, je Schicht : seulement à l'heure confirmée. → Map engagementId → Set(Personenschlüssel) */
function zusagenJeSchicht(bestaetigungen, schichten) {
  const je = new Map();
  if (!bestaetigungen || typeof bestaetigungen !== "object") return je;
  for (const s of schichten) {
    const b = bestaetigungen[s.engagementId];
    if (b && Array.isArray(b.ja) && b.von === s.von && b.bis === s.bis) je.set(s.engagementId, new Set(b.ja.map((p) => personSchluessel(p.maId, p.name))));
  }
  return je;
}

/**
 * L'entrée complète du moteur, depuis l'état DÉJÀ chargé de l'app. `null` pour une source = non lue.
 * @param {object} a  { weeks, sd, qualis, antraege, schulungen, maDokumente, dokumentTypen, verf, von, bis, richter, abdeckungAn,
 *   bestaetigungen (v2Zufuhr v2BestaetigteLaden : une Zusage déclare la disponibilité pour CETTE Schicht ; un « nein » reste un « nein ») }
 */
export function personalEingabeAusApp({
  weeks = null, sd = null, qualis = null, antraege = null, schulungen = null, maDokumente = null, dokumentTypen = null,
  verf = null, von = "", bis = "", richter = {}, abdeckungAn = false, nurAppSperre = false, serverSperreAn = false, bestaetigungen = null,
} = {}) {
  const schichten = Array.isArray(weeks) ? schichtenAusWochen(weeks) : [];
  const plan = planLesen(schichten);
  const ids = new Set(schichten.filter((s) => (!von || s.datum >= von) && (!bis || s.datum <= bis)).map((s) => s.engagementId));
  const tage = [];
  if (von && bis) for (let d = plusTage(von, -2); d && d <= plusTage(bis, 2); d = plusTage(d, 1)) tage.push(d);
  const funktionen = [...new Set(plan.bedarfe.filter((b) => ids.has(b.engagementId)).flatMap((b) => b.posten.map((p) => p.funktion)))];
  const pers = personenLesen({
    mitarbeiter: sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null, sd,
    qualis, antraege, schulungen, maDokumente, dokumentTypen, verf, tage, funktionen, richter, abdeckungAn, nurAppSperre, serverSperreAn,
  });
  const zusagen = zusagenJeSchicht(bestaetigungen, schichten);
  const bestaetigt = {};
  for (const [id, ja] of zusagen) {
    const im = plan.zuteilungen.filter((z) => z.engagementId === id && !z.zweitfunktion);
    if (im.length && ids.has(id)) bestaetigt[id] = { ja: im.filter((z) => ja.has(z.ressourceId)).length, soll: im.length };
    for (const z of im) {
      const p = ja.has(z.ressourceId) && pers.ressourcen.find((x) => x.id === z.ressourceId);
      if (p) p.eigenschaften.unsicher = ohneSegment(p.eigenschaften.unsicher, z.segment);
    }
  }
  return {
    ...(zusagen.size ? { bestaetigt } : {}),
    bedarfe: plan.bedarfe.filter((b) => ids.has(b.engagementId)),
    zuteilungen: plan.zuteilungen,
    ressourcen: pers.ressourcen,
    quellen: { Wochenplan: Array.isArray(weeks) ? "gelesen" : "nicht gelesen", ...pers.quellen },
    regeln: { ruheMinuten: RUHE_MINUTEN },
    hinweise: plan.hinweise,
  };
}
