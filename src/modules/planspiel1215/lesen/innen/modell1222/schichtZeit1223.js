// C2-PS-INNEN-W1 · 23.12.2026 — UNE SCHICHT EST PASSÉE QUAND ELLE EST FINIE, comme à l'écran Durchführung (« Einsätze beendet »), pas quand sa
// date est d'hier. Écart trouvé sur le banc : la nuit commencée la veille à 22:00 était dite passée dès minuit. PUR : le jour et l'heure (Berlin) sont reçus ;
// sans heure (`uhr` null : une autre semaine, un banc), la règle du jour d'hier reste.
const min = (hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || "")); return m ? +m[1] * 60 + +m[2] : null; };
const tagDavor = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };

/** → { vorbei, imGang } ; imGang : commencée ou à faire aujourd'hui, pas encore finie. */
export function schichtZeit({ datum, von = null, bis = null, heute = null, uhr = null }) {
  if (!heute || !datum) return { vorbei: false, imGang: false };
  const u = min(uhr), a = min(von), b = min(bis);
  let vorbei = datum < heute;
  if (u != null && a != null && b != null) {
    if (datum === heute && b > a) vorbei = u >= b;
    if (b <= a && datum === tagDavor(heute)) vorbei = u >= b;   // elle finit aujourd'hui
  }
  return { vorbei, imGang: !vorbei && datum <= heute };
}
/** « HH:MM » à Berlin si `heute` est bien aujourd'hui, sinon null. */
export function uhrVon(heute, jetzt = Date.now()) {
  const t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(jetzt)).map((x) => [x.type, x.value]));
  return heute === `${t.year}-${t.month}-${t.day}` ? `${t.hour}:${t.minute}` : null;
}
