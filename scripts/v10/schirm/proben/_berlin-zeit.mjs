// ============================================================
//  L'HEURE DE BERLIN D'UN JOUR DU MONDE, ÉTÉ OU HIVER SELON LA DATE.
//
//  08.10.2026, audit du LAUF 3 (lot 2) : `berlin` (_vt2609-kampagne.mjs) et
//  l'horloge par défaut de `spielen.mjs` écrivaient « +02:00 » pour toutes les
//  dates. Le LAUF 3 joue du 26.11 au 09.12, en heure d'hiver (+01:00) :
//  l'horloge tombait une heure AVANT l'heure dite, et une Schicht ne finissait
//  jamais à l'heure où la recette la croyait finie.
//
//  Module PUR, sans navigateur : `spielen.mjs --trocken` le traverse.
// ============================================================

/** Le décalage de Berlin d'une heure LOCALE : « +02:00 » entre le dernier
 *  dimanche de mars et le dernier dimanche d'octobre (bascules à 01:00 UTC),
 *  « +01:00 » sinon. */
export function berlinVersatz(tag, hhmm = "12:00") {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag || ""));
  const h = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || "12:00"));
  if (!m || !h) return "+01:00";
  const y = +m[1];
  const letzterSonntag = (monat0) => { const e = new Date(Date.UTC(y, monat0 + 1, 0)); return e.getUTCDate() - e.getUTCDay(); };
  // L'heure locale lue comme si c'était l'hiver, comparée aux deux bascules.
  const t = Date.UTC(y, +m[2] - 1, +m[3], +h[1] - 1, +h[2]);
  const start = Date.UTC(y, 2, letzterSonntag(2), 1, 0);
  const ende = Date.UTC(y, 9, letzterSonntag(9), 1, 0);
  return t >= start && t < ende ? "+02:00" : "+01:00";
}

/** L'instant ISO d'un jour « AAAA-MM-JJ » à l'heure « hh:mm » de Berlin. */
export const berlin = (tag, hhmm) => `${tag}T${hhmm || "06:00"}:00${berlinVersatz(tag, hhmm || "06:00")}`;
