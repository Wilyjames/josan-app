// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG — DIE ZEILEN EINER PERSON, OHNE DIE MELDUNG ZU VERLIEREN.
//  `lohnZeilenAus` hängt die Meldung « abgelehnt / geändert, aber Istzeit freigegeben » als nicht aufzählbares Feld
//  `abgelehntMitIst` an die Liste. Ein `.filter()` auf einen Namen (Ansicht je Person, lib/smart/verbunden.js) gibt
//  eine NEUE Liste — das Feld war weg, die Meldung erschien dort nie.
//  Hier : die Zeilen der Person, und ihre Meldungen mit — die der anderen nicht. Ohne Meldung : genau der Filter von vorher.
// ============================================================

/** `istPerson(name)` → true für die gesuchte Person. */
export function lohnZeilenDerPerson(zeilen, istPerson) {
  const meine = (zeilen || []).filter((z) => z && istPerson(z.name));
  const meldungen = ((zeilen && zeilen.abgelehntMitIst) || []).filter((x) => x && istPerson(x.name));
  if (meldungen.length) Object.defineProperty(meine, "abgelehntMitIst", { value: meldungen, enumerable: false });
  return meine;
}
