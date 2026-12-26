// WILY · « WER IST DA? » — DIE SÄTZE (A1, 26.12.2026, Ordre du Chef 17:15). PUR, schreibt nichts. Clé der Sache : plan:verfuegbarkeit_woche_1226 (geprüft von dem, der ruft).
// « Bruno ist diese Woche nicht da » · « ab Montag wieder » · « Falk arbeitet nicht mehr hier » · « Woche geprüft » · « Wer ist nächste Woche verfügbar? » → { was, person, von, bis, tage, grund } oder null.
// Was es NICHT ist : krank und Urlaub (eigene Wege), und wer HEUTE nicht erschienen ist (das ist eine fehlende Person auf der Baustelle, keine Verfügbarkeit).
import { txt, tagLesen, datumZahlen, maVon, alsMuster } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, isoWeek, anzeigeTag } from "../../../lib/dates.js";

const W = (m) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${m})(?![\\p{L}\\d])`, "iu"), NICHT = "(?:nicht|nich|net|ned|nie|nix|nimmer|keine?)", TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], TAG1 = "(?:montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonnabends?|sonntags?)";
const KRANK = W("krank\\p{L}*|krankmeldung|arzt|urlaub\\p{L}*|elternzeit|unfall|au"), SACHE = W("bus|kombi|auto|wagen|fahrzeug|material|zug|kunde|bauleiter|bagger|kran|nachweis|rechnung|schlüssel|unterkunft|zimmer|geld|lohn|datei|foto|app"), FRAGE = /\?\s*$|^\s*(?:und\s+)?(?:wer|wen|wieviele?|wie\s+viele|welche\p{L}*|ist|is|sind|kann|hat|haben|wann|zeig\p{L}*|liste)(?!\p{L})/iu;
const WEG = W("(?:arbeitet|schafft|jobbt|ist|is)\\s+(?:(?:gar|überhaupt|schon|ja|jetzt|seit\\s+\\p{L}+|bei\\s+uns|hier|hier\\s+bei\\s+uns|in\\s+der\\s+firma)\\s+)*(?:nicht\\s+mehr|nich\\s+mehr|net\\s+mehr|nimmer)\\s+(?:(?:bei\\s+uns|hier|in\\s+der\\s+firma|im\\s+betrieb|dabei|für\\s+uns|mehr)\\s*)+|(?:arbeitet|schafft)\\s+(?:nicht\\s+mehr|nimmer)|(?:ist|is)\\s+(?:nicht\\s+mehr|nimmer)\\s+(?:bei\\s+uns|in\\s+der\\s+firma|im\\s+betrieb|dabei)|hat\\s+(?:die\\s+firma\\s+verlassen|aufgehört)|ist\\s+(?:raus\\s+aus\\s+der\\s+firma|ausgeschieden)|gibt\\s+es\\s+(?:hier\\s+)?nicht\\s+mehr");
const FEHLT = W(`(?:ist|is|steht|kann|kommt|arbeitet|hat|bleibt|wäre|sind|sei)?\\s*(?:[^.?!]{0,60}?\\s)?${NICHT}\\s+(?:\\p{L}+\\s+)?(?:da|do|hier|verfügbar|einsetzbar|einplanbar|einplanen|planen|zeit|arbeiten|kommen|können|zur\\s+verfügung)|${NICHT}\\s+(?:zeit|zur\\s+verfügung)|kann\\s+(?:[^.?!]{0,60}?\\s)?${NICHT}|(?:fällt|fällt\\s+[^.?!]{0,40})\\s+aus|fehlt|nicht\\s+verfügbar|unabkömmlich|verhindert`);
const DA = W("wieder(?:\\s+\\p{L}+)?\\s+(?:da|do|hier|verfügbar|einsetzbar|zurück|dabei|arbeiten|einplanen|frei)|wieder|doch\\s+(?:da|verfügbar|zeit)|(?:ist|is|hat|steht|kann)\\s+(?:[^.?!]{0,60}?\\s)?(?:verfügbar|einsetzbar|zeit|zur\\s+verfügung)|kann\\s+(?:[^.?!]{0,60}?\\s)?arbeiten");
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`).getUTCDay() || 7; return berlinTagPlus(iso, 1 - d); };
const kwMontag = (kw, heute) => { for (let i = -8, m = berlinTagPlus(montag(heute), -56); i < 60; i += 1, m = berlinTagPlus(m, 7)) if (isoWeek(new Date(`${m}T12:00:00Z`)) === kw) return m; return null; };

/** Der Zeitraum im Satz : { von, bis, tage } in ISO ; `tage` nur bei einzelnen Tagen ; `offen` : « ab Montag » ohne Ende ; null : keiner genannt. */
export function zeitIm(satz, jetzt = new Date()) {
  const s = ` ${datumZahlen(txt(satz)).toLowerCase()} `, heute = berlinTag(jetzt), D = "\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?", T = `(?:(?:nächste[nr]?\\s+|kommende[nr]?\\s+)?${TAG1}|${D}|heute|morgen|übermorgen)`, tag = (x) => tagLesen(x.replace(/sonnabend/u, "samstag").replace(/(tag|woch)s$/u, "$1"), jetzt), so = (m) => ({ von: m, bis: berlinTagPlus(m, 6) });
  { const m = new RegExp(`(?:vo[nm]\\s+)?(${T})\\s+(?:bis|-|–)\\s+(?:zum\\s+|einschließlich\\s+)?(${T})`, "u").exec(s); if (m) { const a = tag(m[1]); let b = tag(m[2]); while (a && b && b < a && !/\d/u.test(m[2])) b = berlinTagPlus(b, 7); return a && b && b >= a ? { von: a, bis: b } : { falsch: true }; } }
  const basis = /übernächste[nr]?\s+woche/u.test(s) ? 14 : /(?:nächste[nr]?|kommende[nr]?|nächsch\p{L}*)\s+woche?/u.test(s) ? 7 : /(?:diese[nr]?|dess|de[r]?|die\s+ganze|ganze|laufende[nr]?)\s+woche?(?!\p{L})/u.test(s) ? 0 : null, kw = /(?:^|\s)(?:kw|kalenderwoche)\s*(\d{1,2})(?!\d)/u.exec(s), start = kw ? kwMontag(Number(kw[1]), heute) : basis == null ? null : berlinTagPlus(montag(heute), basis); if (kw && !start) return { falsch: true };
  { const m = new RegExp(`\\s(?:ab|seit)\\s+(?:dem\\s+)?(${T})`, "u").exec(s); if (m) { const a = start && /tag|woch|abend/u.test(m[1]) && !/heute/u.test(m[1]) ? berlinTagPlus(start, Math.max(0, TAGE.findIndex((x) => m[1].includes(x)))) : tag(m[1]); return a ? { von: a, bis: null, offen: true } : { falsch: true }; } }
  { const m = new RegExp(`\\sbis\\s+(?:zum\\s+|einschließlich\\s+)?(${T})`, "u").exec(s); if (m) { const b = tag(m[1]); return b ? { von: start && start <= b && start > heute ? start : heute, bis: b } : { falsch: true }; } }
  const einzeln = [...s.matchAll(new RegExp(`(^|[\\s,])(${T})(?=[\\s,.!?]|$)`, "gu"))].map((m) => m[2].trim());
  if (einzeln.length) { const l = [...new Set(einzeln.map((x) => { const i = TAGE.findIndex((y) => x.includes(y) || (x.includes("sonnabend") && y === "samstag")); return start && i >= 0 ? berlinTagPlus(start, i) : tag(x); }).filter(Boolean))].sort(); return l.length ? { von: l[0], bis: l.at(-1), tage: l } : { falsch: true }; }
  if (/\snur\s+(?:am\s+)?wochenende\s|\sam\s+wochenende\s/u.test(s)) { const m = start || montag(heute); return { von: berlinTagPlus(m, 5), bis: berlinTagPlus(m, 6), tage: [berlinTagPlus(m, 5), berlinTagPlus(m, 6)] }; }
  return start ? so(start) : null;
}
const GRUND = [["Schule", "schule|berufsschule|prüfung|unterricht|kurs|lehrgang"], ["Privat", "privat\\p{L}*|familie|kind(?:er)?|umzug|hochzeit|beerdigung"], ["Anderer Job", "ander(?:er|en|em)\\s+(?:job|arbeit|firma|betrieb)|zweitjob|nebenjob"], ["Behörde", "amt|behörde|botschaft|gericht"], ["In der Heimat", "heimat|zuhause\\s+in\\s+\\p{L}+|ausland"]];
const grundIm = (s) => { const g = GRUND.find(([, m]) => W(m).test(s)); return g ? g[0] : ""; };
/** Die Personen im Satz ; ein Vorname, den zwei tragen, bleibt offen. */
export function personenIm(satz, welt) {
  const s = ` ${txt(satz).toLowerCase()} `, l = [...new Set(maVon(welt).filter((m) => m && m.aktiv !== false).map((m) => txt(m.name)).filter(Boolean))], wort = (w) => new RegExp(`[^\\p{L}]${alsMuster(w.toLowerCase())}s?(?![\\p{L}])`, "u").test(s), ganz = l.filter((n) => wort(n)); if (ganz.length) return { l: ganz, mehr: [] };
  const vor = l.filter((n) => n.split(/\s+/u).some((w) => w.length > 2 && wort(w))), zahl = new Map(); for (const n of vor) { const w = n.split(/\s+/u).find((x) => x.length > 2 && wort(x)).toLowerCase(); zahl.set(w, [...(zahl.get(w) || []), n]); } return { l: [...zahl.values()].filter((x) => x.length === 1).flat(), mehr: [...zahl.values()].filter((x) => x.length > 1).flat() };
}
/** Der Satz → was gemeint ist. */
export function werDaLesen(satz, { welt = null, jetzt = new Date() } = {}) {
  const s = txt(satz); if (s.length < 6 || s.length > 220 || s.startsWith("⇢") || KRANK.test(s) || SACHE.test(s) || /^\s*(?:schreib|sag|schick|frag|erinner|merk|notier)\p{L}*\s/iu.test(s)) return null;
  const zeit = zeitIm(s, jetzt), P = personenIm(s, welt), wer = P.l, frage = FRAGE.test(s); if (zeit && zeit.falsch) return null;
  if (!frage && !wer.length && !P.mehr.length && W("woche\\s+(?:ist\\s+)?(?:geprüft|durchgesehen|kontrolliert|gecheckt)|(?:verfügbarkeit|liste)\\s+(?:(?:für|von|der)\\s+.{3,30}\\s)?(?:ist\\s+)?(?:geprüft|durchgesehen)|kw\\s*\\d+\\s+(?:ist\\s+)?geprüft").test(s)) return { was: "geprueft", zeit: zeit || zeitIm("diese woche", jetzt) };
  if (frage && !wer.length && !P.mehr.length) {
    if (W("(?:nicht|noch\\s+nicht|nich|net)\\s+geprüft|ungeprüft|prüfen").test(s) && W("wer|wen|welche\\p{L}*|wie\\s*viele").test(s) && !W("abweichung\\p{L}*|maßnahme\\p{L}*|beleg\\p{L}*|antr\\p{L}*|audit\\p{L}*").test(s)) return { was: "frage_offen", zeit: zeit || zeitIm("diese woche", jetzt) };
    if (W("verfügbar|einsetzbar|einplanbar").test(s) && W("wer|wen|welche\\p{L}*|wie\\s*viele|sind|zeig\\p{L}*|liste").test(s)) return { was: new RegExp(`${NICHT}\\s+(?:\\p{L}+\\s+)?(?:verfügbar|einsetzbar)`, "iu").test(s) ? "frage_nein" : "frage_ja", zeit: zeit || zeitIm("diese woche", jetzt) }; return null;
  }
  if (!wer.length && !P.mehr.length) return null; const mit = { personen: wer, ...(P.mehr.length ? { mehrdeutig: P.mehr } : {}) };
  if (frage) return wer.length && W("verfügbar|einsetzbar|einplanbar").test(s) ? { was: "frage_person", ...mit, zeit: zeit || zeitIm("diese woche", jetzt) } : null;
  if (WEG.test(s)) return { was: "weg", ...mit };
  const nichtDa = FEHLT.test(s), verf = W("verfügbar|einsetzbar|zur\\s+verfügung|einplanbar").test(s), nurHeute = zeit && zeit.von === zeit.bis && zeit.von === berlinTag(jetzt);
  if (nichtDa && !W("wieder").test(s)) { if (!verf && (!zeit || nurHeute)) return null; return { was: "nein", ...mit, zeit, grund: grundIm(s) }; }   // « Bruno ist nicht da » ohne Woche : er fehlt heute auf der Baustelle
  if (DA.test(s) && (zeit || verf)) return { was: "ja", ...mit, zeit }; return null;
}
export const zeitWort = (z) => (!z ? "" : z.tage ? z.tage.map(anzeigeTag).join(", ") : !z.bis ? `ab ${anzeigeTag(z.von)}` : new Date(`${z.von}T12:00:00Z`).getUTCDay() === 1 && z.bis === berlinTagPlus(z.von, 6) ? `KW ${isoWeek(new Date(`${z.von}T12:00:00Z`))}, ${anzeigeTag(z.von)} bis ${anzeigeTag(z.bis)}` : z.von === z.bis ? anzeigeTag(z.von) : `${anzeigeTag(z.von)} bis ${anzeigeTag(z.bis)}`);
