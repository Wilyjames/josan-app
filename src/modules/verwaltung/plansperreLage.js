// HOTFIX PLANSPERRE (11.11.2026) — la Lage d'une Funktion pour l'écran
// « PLANSPERRE — JE FUNKTION » : la même question que la porte, rien d'autre.
import { funktionsCode } from "../../lib/funktionen.js";
import { maPlanbar, funktionenWirksam as funktionenVon } from "./logic.js";   // Sipo⇒425 (12.11) : qui TIENT la fonction (425 dérivé de Sipo, interrupteur funktion.sipo_425)

/** Qui, parmi les hommes qui exercent `code`, est fermé pour elle / porte un
 *  Hinweis — la même question que la porte (`maPlanbar` sur `[code]`). */
export function lageFuerFunktion({ code, mitarbeiter, maDokumente, dokumentTypen, maFunktionen, einstellungen, jetzt = new Date() }) {
  const gesperrt = [], hinweis = [];
  for (const m of mitarbeiter || []) {
    if (!m || !funktionenVon(m, maFunktionen).some((f) => funktionsCode(f) === code)) continue;
    const docs = (maDokumente || []).filter((d) => d && d.mitarbeiterId === m.id && !d.deletedAt);
    const p = maPlanbar(docs, dokumentTypen, [code], jetzt, einstellungen, { maId: m.id });
    if (!p.planbar) gesperrt.push(m.name);
    else if (p.hinweise && p.hinweise.length) hinweis.push(m.name);
  }
  return { gesperrt, hinweis };
}
