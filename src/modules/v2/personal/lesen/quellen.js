// ============================================================
//  V2 · R-B · le CÂBLAGE des lecteurs sur les juges de la maison (lecture seule, aucune écriture).
//  C'est le SEUL fichier de v2/personal qui importe des modules métier :
//   · `weekEinsaetze`, `geplanteSchicht`, `effektiveZelle` (lib/woche.js) — le lecteur canonique du Wochenplan,
//     annulations exclues comme partout ;
//   · `sollNormalisieren` (lib/sollBesetzung.js) — la Sollbesetzung du Kasten ;
//   · `qualifikationFuer` (lib/planungsAssistent.js), `abwesenheitAm`, `schulungAm` (einsatzsteuerung/logic.js) ;
//   · `ARBZG_MINUTEN.ruhe` (lib/arbzg.js) — les 11 Std. de la maison, jamais recopiées.
//  ATTENTION (noté au rapport) : woche.js charge lib/lohn.js de façon transitive (statut « zählt » d'une Schicht).
//  Ce fichier n'appelle AUCUNE fonction de paie et ne lit aucune donnée de paie. Le moteur (motor.js, fragen.js)
//  n'importe rien de tout cela.
// ============================================================
import { weekEinsaetze, geplanteSchicht, effektiveZelle } from "../../../../lib/woche.js";
import { sollNormalisieren } from "../../../../lib/sollBesetzung.js";
import { qualifikationFuer } from "../../../../lib/planungsAssistent.js";
import { ARBZG_MINUTEN } from "../../../../lib/arbzg.js";
import { abwesenheitAm, schulungAm } from "../../../einsatzsteuerung/logic.js";
import { planLesen } from "./planLesen.js";
import { personenLesen } from "./personenLesen.js";
import { berlinTagPlus } from "./zeit.js";

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const montagIso = (monday) => { const d = new Date(monday); return isNaN(d) ? "" : iso(d); };

/** Les Schichten des semaines lues, au format de `planLesen`. */
export function schichtenAusWochen(weeks) {
  const out = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday) continue;
    const mo = montagIso(w.monday);
    if (!mo) continue;
    for (const e of weekEinsaetze(w)) {
      const key = `${w.tag}|${e.block}|${e.tag}`;
      if (!out.has(key)) {
        const b = w.blocks && w.blocks[e.block];
        const offene = ((b && b.pers) || []).map((p) => p && p.perDay && p.perDay[e.tag]).filter((pd) => pd && pd.funktion && !effektiveZelle(pd).name).map((pd) => pd.funktion);
        out.set(key, { engagementId: key, baustelle: e.baustelle, datum: berlinTagPlus(mo, e.tag), von: e.von, bis: e.bis, soll: sollNormalisieren(b && b.soll), personen: [], offenePosten: offene });
      }
      if (geplanteSchicht(e)) out.get(key).personen.push({ maId: e.maId || "", name: e.name, funktion: e.funktion, zweitfunktion: e.zweitfunktion || "" });
    }
  }
  return [...out.values()];
}

/**
 * L'entrée complète du moteur, depuis l'état DÉJÀ chargé de l'app (aucune requête ici).
 * `null` pour une source = non lue (règle des trois états).
 */
export function personalEingabeAusApp({ weeks = null, sd = null, qualis = null, antraege = null, schulungen = null, verf = null, von = "", bis = "" } = {}) {
  const schichten = Array.isArray(weeks) ? schichtenAusWochen(weeks) : [];
  const imFenster = schichten.filter((s) => (!von || s.datum >= von) && (!bis || s.datum <= bis));
  const plan = planLesen(schichten);
  const ids = new Set(imFenster.map((s) => s.engagementId));
  const tage = [];
  if (von && bis) for (let d = berlinTagPlus(von, -2); d && d <= berlinTagPlus(bis, 2); d = berlinTagPlus(d, 1)) tage.push(d);
  const funktionen = [...new Set(plan.bedarfe.filter((b) => ids.has(b.engagementId)).flatMap((b) => b.posten.map((p) => p.funktion)))];
  const pers = personenLesen({ mitarbeiter: sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null, qualis, antraege, schulungen, verf, tage, funktionen, richter: { qualifikationFuer, abwesenheitAm, schulungAm } });
  return {
    bedarfe: plan.bedarfe.filter((b) => ids.has(b.engagementId)),
    zuteilungen: plan.zuteilungen,
    ressourcen: pers.ressourcen,
    // Le dossier personnel (`maPlanbar`, verwaltung/logic.js) et le correctif `hotfix:abdeckung_1214` (`scheinLage`) ne
    // sont PAS encore branchés : la source est dite « nicht gelesen », donc aucun verdict ne peut être « bereit ».
    quellen: { Wochenplan: Array.isArray(weeks) ? "gelesen" : "nicht gelesen", ...pers.quellen, "Mitarbeiter-Dokumente": "nicht gelesen" },
    regeln: { ruheMinuten: ARBZG_MINUTEN.ruhe },
    hinweise: plan.hinweise,
  };
}
