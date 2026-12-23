// MA-2 · 23.12.2026 — INFO-STANDARD (Chef) : eine Zeile sagt was fehlt, seit wann, wer dran ist und was sonst passiert. Reine Sätze aus Werten,
// die der Schirm schon hat ; fehlt ein Wert, fällt sein Teil weg. Keine Zahl wird hier neu gerechnet außer Tagen und der Differenz zum Plan.
const Z2 = (n) => String(n).padStart(2, "0");
const TAGE = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
const iso10 = (s) => (/^\d{4}-\d{2}-\d{2}/.exec(String(s || "")) || [""])[0];
const berlin = (t) => { const d = new Date(t); if (!t || isNaN(d)) return null;
  const o = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value]));
  return { tag: `${o.year}-${o.month}-${o.day}`, uhr: `${o.hour}:${o.minute}` }; };
const heuteIso = (jetzt) => berlin(jetzt).tag;
export const tagLang = (iso) => { const i = iso10(iso); return i ? `${TAGE[new Date(i + "T12:00:00Z").getUTCDay()]}, ${i.slice(8)}.${i.slice(5, 7)}.` : ""; };
/** Kalendertage von `iso` bis heute ; null ohne lesbares Datum. */
export const tageSeit = (iso, jetzt = new Date()) => { const i = iso10(iso); return i ? Math.round((Date.parse(heuteIso(jetzt)) - Date.parse(i)) / 86400000) : null; };
export const seitWort = (iso, jetzt) => { const n = tageSeit(iso, jetzt); return n == null || n < 0 ? "" : n === 0 ? "seit heute" : n === 1 ? "seit gestern" : `seit ${n} Tagen`; };
const amUm = (ts) => { const b = berlin(ts); return b ? `am ${b.tag.slice(8)}.${b.tag.slice(5, 7)}. um ${b.uhr} Uhr` : ""; };
const hm = (min) => `${Math.floor(Math.abs(min) / 60)}:${Z2(Math.abs(min) % 60)} Std.`;
const satz = (...t) => t.filter(Boolean).join(" ");

/** Ende der Schicht als Tag und Uhrzeit (eine Nachtschicht endet am Tag danach). */
export function schichtEnde(iso, von, bis) {
  const i = iso10(iso); if (!i || !/^\d{1,2}:\d{2}/.test(String(bis || ""))) return "";
  const nacht = String(bis).padStart(5, "0") <= String(von || "").padStart(5, "0") && !!von; const d = nacht ? new Date(Date.parse(i) + 86400000).toISOString().slice(0, 10) : i;
  return `${tagLang(d)}, ${bis} Uhr`;
}
export const istFehltSatz = ({ datum, von, bis }) => { const e = schichtEnde(datum, von, bis);
  return satz(`Deine Ist-Zeit fehlt${e ? ` seit ${e}` : ""}.`, "Bis du sie einträgst, zählt der Plan.", "Ist der Monat abgeschlossen, kannst du sie nicht mehr eintragen."); };
export const istPruefSatz = ({ seit, istMin, planMin }) => { const w = amUm(seit), d = Number.isFinite(istMin) && Number.isFinite(planMin) ? istMin - planMin : 0;
  return satz(w || d ? `Gemeldet${w ? " " + w : ""}${d ? `, ${hm(d)} ${d > 0 ? "mehr" : "weniger"} als geplant` : ""}.` : "", "Das Büro ist dran.", "Bis zur Prüfung zählt der Plan."); };
export const lnFehltSatz = ({ datum, von, bis }) => { const e = schichtEnde(datum, von, bis); return satz(e ? `Offen seit ${e}.` : "", "Du bist dran: ein Foto vom Blatt genügt."); };
export const psaSatz = (ausgegeben, jetzt) => { const s = seitWort(ausgegeben, jetzt); return satz(s ? `Wartet ${s} auf dich.` : "Wartet auf dich.", "Ohne deine Unterschrift ist nicht belegt, dass du sie bekommen hast."); };
export const nachweisSatz = (ablauf, jetzt) => { const n = tageSeit(ablauf, jetzt); return n == null || n < -30 ? "" : n > 0 ? `${n === 1 ? "Seit gestern" : `Seit ${n} Tagen`} abgelaufen. Lade den neuen unten hoch.`
  : n === 0 ? "Gilt nur noch heute. Lade den neuen unten hoch." : `Kümmere dich bis ${tagLang(ablauf)} um den neuen.`; };
export const unterweisungSatz = (ablauf, jetzt) => { const n = tageSeit(ablauf, jetzt); return n > 0 ? `${n === 1 ? "Seit gestern" : `Seit ${n} Tagen`} abgelaufen. Frag die Verwaltung im Team nach dem neuen Termin.` : ""; };
export const meldungSatz = (a) => { const w = amUm(a && a.erstellt), rekl = !!a && a.typ !== "nachmeldung";
  return satz(w ? `Gesendet ${w}.` : "", rekl ? "Die Lohnbuchhaltung ist dran. Bis dahin bleiben die Stunden, wie sie sind." : "Die Disposition ist dran. Der Tag zählt erst nach ihrer Freigabe."); };
/** Kachel « Ist-Zeit fehlt » : dieselben Schichten, die gezählt sind, beim Namen (höchstens zwei). */
export const fehltTage = (isos) => { const l = (isos || []).map(iso10).filter(Boolean); return l.length <= 2 ? l.map(tagLang).join(" und ") : `${tagLang(l[0])} und ${l.length - 1} weitere`; };
/** Bautagebuch : was für diesen Tag schon im Server steht (`eintrag` = Antwort des Servers, null = noch nichts). */
export const bautagebuchSatz = (eintrag, { datum, von, bis } = {}) => { if (eintrag) { const w = amUm(eintrag.geaendert_am || eintrag.erstellt_am);
    return satz(`Für diesen Tag gibt es schon einen Eintrag${w ? `, zuletzt geändert ${w}` : ""}.`, "Was du hier änderst, ersetzt ihn."); }
  const e = schichtEnde(datum, von, bis); return satz(`Für diesen Tag steht noch nichts${e ? `, Schichtende ${e}` : ""}.`, "Du bist dran: Wetter und Leistung reichen. Ohne Eintrag fehlt der Tag in der Dokumentation."); };
/** Leistungsnachweis des Sakra : `uhrzeit` = "22:00-05:00". Eine Frist kennt die App nicht, also steht keine da. */
export const lnListeSatz = ({ status, datum, uhrzeit, motiv, foto }) => {
  if (status === "abgelehnt") return satz(motiv ? "" : "Das LN-Management hat keinen Grund eingetragen. Frag es im Team.", "Der Tag ist erst nachgewiesen, wenn das neue Blatt angenommen ist.");
  if (status !== "angefordert") return ""; const [von, bis] = String(uhrzeit || "").split(/\s*[-–]\s*/), e = schichtEnde(datum, von, bis);
  return satz(`Das LN-Management wartet${e ? ` seit ${e}` : ""} darauf.`, `Du bist dran: ${foto ? "ein Foto vom Blatt" : "das Blatt als PDF"} genügt.`); };
/** « Nicht möglich » : jede Ursache einmal, mit ihrer Zahl. */
export const gruendeZeile = (liste) => { const m = new Map(); for (const x of liste || []) { const t = String((x && x.text) || "").trim() || "Grund nicht eingetragen"; m.set(t, (m.get(t) || 0) + 1); }
  return [...m].map(([t, n]) => (m.size > 1 ? `${n}× ${t}` : t)).join(" · "); };
