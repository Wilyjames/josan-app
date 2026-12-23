// HOTFIX PLANSPERRE (11.11.2026) — la Lage d'une Funktion pour l'écran
// « PLANSPERRE — JE FUNKTION » : la même question que la porte, rien d'autre.
import { funktionsCode, mitStandardFunktion } from "../../lib/funktionen.js";   // F-PLAN-02 : l'homme sans fonction est lu comme Helfer, comme la porte
import { maPlanbar, funktionenWirksam as funktionenVon } from "./logic.js";   // Sipo⇒425 (12.11) : qui TIENT la fonction (425 dérivé de Sipo, interrupteur funktion.sipo_425)

/** Qui, parmi les hommes qui exercent `code`, est fermé pour elle / porte un
 *  Hinweis — la même question que la porte (`maPlanbar` sur `[code]`). */
export function lageFuerFunktion({ code, mitarbeiter, maDokumente, dokumentTypen, maFunktionen, einstellungen, jetzt = new Date() }) {
  const gesperrt = [], hinweis = [];
  for (const m of mitarbeiter || []) {
    // F-PLAN-02 (audit plan 11.11) : la porte (einsatzsteuerung/logic.js
    // `darfEingeplantWerden`) lit l'homme SANS fonction comme Helfer
    // (`mitStandardFunktion`, Meldung 10) — la Lage le lit pareil, sinon il est
    // fermé par la porte et absent du compte et du dialogue « verschärfen? ».
    if (!m || !mitStandardFunktion(funktionenVon(m, maFunktionen)).some((f) => funktionsCode(f) === code)) continue;
    const docs = (maDokumente || []).filter((d) => d && d.mitarbeiterId === m.id && !d.deletedAt);
    const p = maPlanbar(docs, dokumentTypen, [code], jetzt, einstellungen, { maId: m.id });
    if (!p.planbar) gesperrt.push(m.name);
    else if (p.hinweise && p.hinweise.length) hinweis.push(m.name);
  }
  return { gesperrt, hinweis };
}

/** 23.12.2026 (ordre du Chef) — combien de personnes la Sperre des cases ferme pour au moins une de leurs fonctions, au jour
 *  `jetzt` + `inTagen`. Même question que « WER IST NICHT PLANBAR », mais l'interrupteur général n'y compte pas
 *  (`trotzHaupt`) : éteint, l'écran dit qui serait bloqué. `offen` : le serveur médical n'a pas encore répondu. */
export function sperrVorschau({ mitarbeiter, maDokumente, dokumentTypen, maFunktionen, einstellungen, jetzt = new Date(), inTagen = 0 }) {
  const tag = new Date(jetzt); tag.setDate(tag.getDate() + inTagen);
  const jePerson = new Map();
  for (const d of maDokumente || []) if (d && !d.deletedAt) { const l = jePerson.get(d.mitarbeiterId); if (l) l.push(d); else jePerson.set(d.mitarbeiterId, [d]); }
  const gesperrt = []; let offen = 0;
  for (const m of mitarbeiter || []) {
    if (!m) continue;
    const p = maPlanbar(jePerson.get(m.id) || [], dokumentTypen || [], funktionenVon(m, maFunktionen), tag, einstellungen, { maId: m.id, trotzHaupt: true });
    if (p.planbar) continue;
    if (p.gruende.every((g) => g.nichtMoeglich)) offen += 1; else gesperrt.push(m.name);
  }
  return { gesperrt, offen, tag };
}
