// C2-BAUSTELLE-GANZ, 23.12.2026 — IST DAS PERSONALDOSSIER ÜBERHAUPT GELESEN ?
// `useVerwaltung()` gibt leere Listen, solange gelesen wird UND wenn das Lesen gefallen ist. Wer damit rechnet, meldet
// « alle nicht planbar » und « Nachweis läuft ab » — und die Datei des Zwillings teilt es mit allen Profilen.
// Nicht gelesen ist nicht 0 und nicht « alle » : der Rufer lässt die Quelle weg (« nicht gemessen »).
// Ein gefallenes Nachladen mit noch vorhandenen Daten zählt als gelesen (der letzte Stand bleibt sichtbar).
const leer = (l) => !Array.isArray(l) || l.length === 0;

export function dossierGelesen(vw) {
  if (!vw || vw.laedt === true) return false;
  return !(vw.lesefehler === true && leer(vw.maDokumente) && leer(vw.dokumentTypen));
}
