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
import { planLesen } from "./planLesen.js";
import { personenLesen } from "./personenLesen.js";
import { plusTage } from "../../kern/index.js";

export const RUHE_MINUTEN = 660;

/**
 * L'entrée complète du moteur, depuis l'état DÉJÀ chargé de l'app. `null` pour une source = non lue.
 * @param {object} a  { weeks, sd, qualis, antraege, schulungen, maDokumente, dokumentTypen, verf, von, bis, richter, abdeckungAn }
 */
export function personalEingabeAusApp({
  weeks = null, sd = null, qualis = null, antraege = null, schulungen = null, maDokumente = null, dokumentTypen = null,
  verf = null, von = "", bis = "", richter = {}, abdeckungAn = false, nurAppSperre = false, serverSperreAn = false,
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
  return {
    bedarfe: plan.bedarfe.filter((b) => ids.has(b.engagementId)),
    zuteilungen: plan.zuteilungen,
    ressourcen: pers.ressourcen,
    quellen: { Wochenplan: Array.isArray(weeks) ? "gelesen" : "nicht gelesen", ...pers.quellen },
    regeln: { ruheMinuten: RUHE_MINUTEN },
    hinweise: plan.hinweise,
  };
}
