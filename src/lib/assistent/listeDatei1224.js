// WILY · « … ALS PDF » (A5, 24.12.2026 ; Clé josan:zwilling_eins_1223 : der Aufrufer liest sie). PUR.
// « mach mir ne belegungsliste januar als pdf für den vermieter » fragt zuerst nach den Zahlen, dann nach dem Blatt. Hier wird das Wort der Datei entfernt und die Liste beim Namen genannt ;
// die Antwort darauf hat dieselben Rechte wie die Frage selbst. Das Blatt macht modules/assistent/antwortDatei1224.js, nach einem Tipp.
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
export const DATEI = /(?:^|[^\p{L}])(?:excel|pdf|csv|xlsx|ausdrucken|drucke?|exportier\p{L}*)(?!\p{L})/iu;
/** Der Name der Liste → die Frage, die ihre Zeilen kennt. */
const LISTE = [
  [/\bbelegungs?(?:liste|plan|übersicht)\b/iu, (z) => `Wer wohnt in welcher Unterkunft${z}`],
  [/\b(?:fahr(?:t|ten|er)?-?(?:liste|plan|übersicht)|mitfahrerliste)\b/iu, (z) => `Welche Fahrten gibt es${z || " heute"}`],
  [/\b(?:telefon|nummern|handy)-?liste\b/iu, () => "Alle Mitarbeiter mit Telefonnummer"], [/\bmitarbeiter-?liste\b/iu, () => "Alle Mitarbeiter"],
  [/\burlaubs-?(?:liste|plan|übersicht)\b/iu, (z) => `Wer hat Urlaub${z}`], [/\bkranken-?(?:liste|stand)\b/iu, (z) => `Wer ist krank${z}`],
  [/\b(?:fahrzeug|auto)-?(?:liste|übersicht)\b/iu, () => "Welche Fahrzeuge haben wir"], [/\bstunden-?(?:liste|übersicht)\b/iu, (z) => `Wie viele Stunden wurden gearbeitet${z}`],
];
const ZEIT = /\b(?:(?:für|am|im|vom|von|ab|in)\s+)?((?:diese|nächste|letzte|kommende)[nrs]?\s+(?:woche|monat)|heute|morgen|übermorgen|gestern|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?|kw\s*\d{1,2}|\d{1,2}\.\d{1,2}\.(?:\d{4})?)(?=[\s,.!]|$)/iu;
/** Der Satz ohne « als PDF », « druck mir … aus » ; `null` : keine Datei verlangt. */
export function ohneDatei(satz) {
  const s = txt(satz); if (!s || s.length > 200 || !DATEI.test(s) || /\?\s*$/u.test(s) || /^(?:wie|wo|kann|können|was|warum|wer|welche\S*)\b/iu.test(s)) return null;
  const z = ZEIT.exec(s), w = z ? z[1] : "", zeit = !w ? "" : /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\d)/iu.test(w) ? ` am ${w}` : /^(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)/iu.test(w) ? ` im ${w}` : ` ${w}`;
  const l = LISTE.find(([re]) => re.test(s)); if (l) return `${l[1](zeit)}?`;
  const rest = txt(s.replace(/\s*,?\s*(?:oder|und)\s+(?:als\s+)?(?:pdf|excel|csv)\b.*$/iu, "").replace(/\b(?:als|in|im)\s+(?:eine?r?\s+)?(?:pdf|excel|csv|xlsx)(?:-?(?:datei|format))?\b/giu, " ").replace(/^(?:bitte\s+)?(?:druck|exportier|mach|erstell|speicher|gib|zeig)\S*\s+(?:(?:mir|uns|bitte|mal|eine?n?|ne|nen)\s+)*/iu, "").replace(/\b(?:ausdrucken|drucken|exportieren|fertig)\b|\baus\s*[.!]*$|\bund\s+schick\S*\s+.*$/giu, " ").replace(/\b(?:pdf|excel|csv|xlsx)(?:-datei)?\b/giu, " ").replace(/\s*[.!,]+\s*$/u, ""));
  return rest.length > 3 ? rest : null;
}
