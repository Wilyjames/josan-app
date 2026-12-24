// ============================================================
//  24.12.2026 — EINE KRANKE PERSON HAT NICHT « BESTÄTIGT ».
//  La chaîne de l'heure comptait au maillon 3 la Schicht d'une personne absente (krank, congé accordé et libéré) : elle avait confirmé
//  avant de tomber malade, et son nom reste dans la case du plan. La Bilanz, elle, la retire (abwesenheit/deckung.js).
//  La lecture (abwesenheit/ketteAbwesend1224.js) pose sur une COPIE de la semaine les places couvertes ; ici, elles arrivent sur l'Einsatz.
//  Seul « couvert, oui » voyage : ni le motif, ni les dates, ni l'Antrag. PUR. Une semaine sans marque : la liste telle quelle.
// ============================================================
export const platzVon = (e) => `${e.block}|${e.tag}|${e.pi}`;

export function mitAbwesendGedeckt(liste, week) {
  const g = week && week.abwesendGedeckt;
  if (!g || typeof g !== "object" || !Array.isArray(liste)) return liste;
  for (const e of liste) if (e && g[platzVon(e)] === true) e.abwesendGedeckt = true;
  return liste;
}

/** « Bestätigt » : prévu, confirmé, et la personne n'est pas absente. `da` : elle a travaillé malgré tout (preuve à SON nom) — la preuve l'emporte. */
export const schichtBestaetigt = (e, geplant, da = !!e && e.durchgefuehrt === true) => !!geplant && !e.unbestaetigt && !(e.abwesendGedeckt === true && !da);

/** La réponse d'une personne (`stand` : lib/woche.js#bestaetigungsStand), vue par la chaîne : absente et sans preuve de travail = pas de oui. */
export const standOhneAbwesende = (e, stand) => (e && e.abwesendGedeckt === true && e.durchgefuehrt !== true ? false : stand(e));
