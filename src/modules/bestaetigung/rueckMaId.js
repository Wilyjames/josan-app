// ============================================================
//  NUIT 21.11 · n°149 — « Wer hat nicht bestätigt » : la ligne est l'HOMME.
//  rueck.js groupait les Schichten non confirmées par le nom
//  (namensSchluessel) et le Board cherchait numéro et maId par le nom
//  (maByName) : deux homonymes = une ligne, une relance, le numéro et la
//  cloche « Bitte bestätigen » du premier homonyme des Stammdaten.
//
//  Sous l'interrupteur A22 `ma:homonym_kein_namensrueckfall` (AUS ; clé
//  existante, lue par homonymKeinNamensrueckfallAn — ce lot ne l'allume pas) :
//  la clé de groupe est le maId de la cellule, la fiche est celle de ce maId.
//  Sans maId (semaine ancienne, cellule libre) : le nom, comme hier.
//  AUS : l'app d'hier, mot pour mot.
// ============================================================
import { homonymKeinNamensrueckfallAn } from "./homonymSchluessel.js";
import { gleicherName, namensSchluessel } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";

const idText = (maId) => (maId === 0 || maId ? String(maId).trim() : "");

/** La clé de groupe d'une Schicht du board : "id:<maId>" sous AN, sinon la clé du nom (n°345). */
export function gruppenSchluessel(e) {
  const id = idText(e && e.maId);
  return homonymKeinNamensrueckfallAn() && id ? `id:${id}` : namensSchluessel(e && e.name);
}

/** La fiche d'une ligne : celle de son maId sous AN (si elle existe), sinon par le nom. */
export function maVon(sd, name, maId) {
  const id = idText(maId);
  if (homonymKeinNamensrueckfallAn() && id) {
    const m = ((sd && sd.mitarbeiter) || []).find((x) => x && idText(x.id) === id);
    if (m) return m;
  }
  return maByName(sd, name);
}

/** MA-2 · 24.12.2026 — gehört `x` (Schicht oder Rückmeldung) zu dieser Person ? Unter AN entscheiden zwei Nummern ; fehlt eine
 *  (alte Rückmeldung, freie Zelle) oder AUS : der Name, wie bisher. Vorher bestätigte « Ganze Woche » der einen auch die
 *  Schichten der anderen mit gleichem Namen. */
export function gehoertPerson(x, { name, maId } = {}) {
  const a = idText(x && x.maId), b = idText(maId);
  return homonymKeinNamensrueckfallAn() && a && b ? a === b : gleicherName(x && x.name, name);
}

/** MA-2 · 24.12.2026 — wer eine Zeile des Boards ist, für die Leser von logic.js : { name, maId }, wenn die Zeile eine Nummer trägt (nur AN), sonst der Name. */
export const werZeile = (z) => (idText(z && z.maId) ? { name: z.name, maId: z.maId } : z.name);
