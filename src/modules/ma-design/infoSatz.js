// ============================================================
//  23.12.2026 · MA-3 (INFO-STANDARD.md, Ordre des Chefs) — DER EINE SATZ UNTER DER ZEILE.
//  « eingereicht » sagte dem Mitarbeiter nicht, seit wann, bei wem, und was bis dahin gilt. Hier entsteht für jede
//  eigene Anfrage : seit wann · warum · was gilt, wenn niemand etwas tut. Nur aus Feldern, die da sind ; fehlt eines,
//  steht das dort oder der Teil fällt weg. Kein Betrag wird gerechnet, nichts wird geschrieben. Rein, ohne React.
// ============================================================
import { berlinTag, anzeigeTag } from "../../lib/dates.js";
import { abwesenheitUnentschieden } from "../abwesenheit/logic.js";
import { belegFehlt, belegFehltSeit, belegFehltSeitTagen, belegNochNichtFaellig } from "../kraftstoff/logic.js";

const tag = (x) => { const t = x ? berlinTag(x) : ""; return t ? anzeigeTag(t) : ""; };
const satz = (...t) => t.filter(Boolean).join(" ");
/** Ganze Tage (Berlin) von `ab` bis heute ; null, wenn `ab` fehlt. */
export function tageSeit(ab, jetzt = new Date()) {
  const a = ab ? berlinTag(ab) : "", h = berlinTag(jetzt);
  return a && h ? Math.round((Date.parse(h + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000) : null;
}
/** « heute », « gestern », « 3 Tagen » — für « seit … ». */
export const seitWort = (n) => (n == null || n < 0 ? "" : n === 0 ? "heute" : n === 1 ? "gestern" : `${n} Tagen`);

const wann = (n) => (n <= 1 ? seitWort(n) : `vor ${seitWort(n)}`);
/** Woher : App.jsx (Büro, « telefonisch gemeldet ») und ausDurchfuehrung.js schreiben `quelle` ; ohne Quelle kommt der Antrag aus dieser App. */
const WOHER = { "": "Von dir", selbst: "Von dir", buero: "Vom Büro für dich", durchfuehrung: "Von der Baustelle" };

/** Urlaub, Krank, Gespräch, Sonstiges. → { text, fragen } ; `fragen` : lohnt sich Nachfragen ? */
export function abwesenheitSatz(a, jetzt = new Date()) {
  if (!a) return null;
  const n = tageSeit(a.erstellt || a.ts, jetzt), woher = n != null && n >= 0 ? WOHER[a.quelle || ""] : "", am = tag(a.entschieden);
  if (a.status === "rueckfrage") return { text: "Es gibt eine Frage an dich. Erst nach deiner Antwort geht es weiter.", fragen: false };
  if (abwesenheitUnentschieden(a.status)) {
    const bis = a.von ? -tageSeit(a.von, jetzt) : null;   // Tage bis zum Beginn
    const seit = woher ? `${woher} ${wann(n)} eingetragen, liegt beim Büro.` : n != null ? `Seit ${seitWort(n)} beim Büro.` : "Liegt beim Büro.";
    if (a.typ === "urlaub") {
      const eilt = bis != null && bis >= 0 && bis <= 7;
      return { text: satz(seit, eilt ? `Beginn ${bis === 0 ? "heute" : bis === 1 ? "morgen" : `in ${bis} Tagen`}.` : "", "Ohne Zusage gilt dein Plan."), fragen: eilt || n >= 3 };
    }
    if (a.typ === "krank") return { text: satz(woher ? `${woher} ${wann(n)} gemeldet.` : "Gemeldet.", "Vom Büro noch nicht bestätigt."), fragen: n >= 1 };
    return { text: satz(seit, "Noch keine Antwort."), fragen: n >= 3 };
  }
  if (a.status === "genehmigt") return am ? { text: `Zugesagt am ${am}.`, fragen: false } : null;
  if (a.status === "abgelehnt") return { text: satz(am ? `Abgelehnt am ${am}.` : "", a.grund ? "" : "Ein Grund ist nicht eingetragen."), fragen: !a.grund };
  return null;
}

/** Vorschuss und Tausch (state:sonstige_antraege). */
export function sonstigeSatz(a, { kollege = "", jetzt = new Date() } = {}) {
  if (!a) return "";
  const n = tageSeit(a.createdAt, jetzt), seit = n != null ? `Seit ${seitWort(n)} ` : "", t = a.typ === "tausch";
  const notiz = String(a.bearbeitungNotiz || "").trim(), am = tag(a.entschiedenAm);
  switch (a.status) {
    case "kollege": return satz(`${seit ? seit + "wartet" : "Wartet"} die Anfrage auf ${kollege || "deinen Kollegen"}.`, "Bis dahin bleibt deine Schicht bei dir.");
    case "beantragt": case "pruefung": return satz(`${seit ? seit + "wartet" : "Wartet"} die Anfrage auf ${t ? "die Einsatzleitung" : "die Geschäftsführung oder die Lohnbuchhaltung"}.`, t ? "Bis dahin bleibt deine Schicht bei dir." : "");
    case "rueckfrage": return satz("Es gibt eine Frage an dich.", notiz ? `„${notiz}“` : "Die Frage ist nicht eingetragen.");
    case "genehmigt": return t ? satz(am ? `Zugesagt am ${am}.` : "Zugesagt.", "Steht noch nicht im Plan. Bis dahin bleibt deine Schicht bei dir.")
      : satz(am ? `Zugesagt am ${am}.` : "Zugesagt.", a.abzugFaellig ? `Wird am ${tag(a.abzugFaellig)} vom Lohn abgezogen.` : "");
    case "abgelehnt": case "entfallen": return satz(am ? `${a.status === "abgelehnt" ? "Abgelehnt" : "Entfallen"} am ${am}.` : "", notiz ? `Grund: ${notiz}` : "Ein Grund ist nicht eingetragen.");
    case "abgezogen": return "Vom Lohn abgezogen. Erledigt.";
    case "umgesetzt": return "Der Tausch steht im Plan. Erledigt.";
    default: return "";
  }
}

/** J8 · 24.12.2026 : solange die Zeile auf dem Telefon liegt (WartetAufNetz), hat sie niemand. « liegt beim Büro » wäre falsch. */
export const NOCH_AUF_TELEFON = "Noch auf deinem Telefon. Geht raus, sobald du Netz hast.";

/** Eine Tankanfrage. */
export function tankSatz(a, jetzt = new Date()) {
  if (!a || a.zurueckgezogen) return "";
  if (a.offlineWartend) return "Noch auf deinem Telefon. Sie geht raus, sobald du Netz hast.";
  if (a.belegAbgewiesen) return `Dein Beleg wurde nicht angenommen. ${String(a.belegAbgewiesen).replace(/[.\s]+$/, "")}. Er ist noch auf deinem Telefon. Frag im Chat Kraftstoff, bevor du ihn noch einmal sendest.`;
  if (a.belegWartet) return "Dein Beleg ist noch auf deinem Telefon. Er geht raus, sobald du Netz hast.";
  const n = tageSeit(a.createdAt, jetzt), geld = tag(a.transaktion && a.transaktion.gesendetAm);
  if (a.status === "eingereicht") return satz(n != null && n >= 0 ? `Von dir ${wann(n)} gestellt, wird geprüft.` : "Wird geprüft.", "Das Geld kommt erst, wenn sie angenommen ist.");
  if (a.status === "abgelehnt") return a.ablehnungsgrund ? "" : "Ein Grund ist nicht eingetragen. Frag im Chat Kraftstoff nach.";
  if (belegFehlt(a, jetzt)) {
    const t = belegFehltSeitTagen(a, jetzt), seit = belegFehltSeit(a, jetzt);
    return satz(seit ? `Geld gesendet am ${tag(seit)}${t > 0 ? `, vor ${t === 1 ? "1 Tag" : `${t} Tagen`}` : ""}.` : "Geld gesendet.", "Ohne Beleg kann die Tankfüllung nicht abgerechnet werden.");
  }
  if (a.transaktion && belegNochNichtFaellig(a, jetzt)) return satz(geld ? `Geld gesendet am ${geld}.` : "Geld gesendet.", "Nach dem Tanken bitte den Beleg senden.");
  if (a.status === "angenommen" && !a.transaktion) return Number(a.betragFreigegeben) > 0 ? "Angenommen, das Geld ist noch nicht gesendet." : "";
  if (a.status === "beleg_erhalten") return "Dein Beleg wird geprüft. Du musst nichts tun.";
  if (a.status === "abgeschlossen") return "Erledigt.";
  return "";
}

/** Kachel « Beleg offen » : seit wann der älteste fehlt. `fehlt` : [{ anfrage }] (tankUebersicht). */
export function belegOffenWort(fehlt, jetzt = new Date()) {
  const t = (fehlt || []).map((x) => belegFehltSeitTagen(x.anfrage, jetzt)).filter((x) => x != null), m = t.length ? Math.max(...t) : 0, wort = (fehlt || []).length === 1 ? "Beleg offen" : "Belege offen";
  return m > 0 ? `${wort}, ${(fehlt || []).length === 1 ? "seit" : "ältester seit"} ${m === 1 ? "1 Tag" : `${m} Tagen`}` : wort;
}

/** Warum der Betrag aus dem Plan noch nicht dasteht (Wörter : SCHAETZ_WORT, verbrauchSchaetzung.js), und was man trotzdem tun kann. */
const OHNE_BETRAG = { "nicht berechnet": "die Strecke ist noch nicht bekannt", "Adresse fehlt": "eine Adresse fehlt: deine im Profil oder die der Baustelle",
  "kein Verbrauch bekannt": "der Verbrauch des Autos ist nicht eingetragen", "Kraftstoffpreis fehlt": "der Kraftstoffpreis ist nicht eingetragen" };
export const ohneBetragSatz = (grund) => (grund ? `${OHNE_BETRAG[grund] || grund}. Du kannst trotzdem anfragen.` : "Du kannst trotzdem anfragen.");

/** Womit man in welche Abteilung schreibt (Chat) : statt neunmal « Direkt an die Abteilung ». Ids : CHAT_ABTEILUNGEN. */
const WOFUER = { einsatzleitung: "Fragen zur laufenden Schicht", lohn: "Abrechnung, Stunden, Vorschuss", kraftstoff: "Tanken, Geld, Tankbelege",
  material: "Material holen, bringen, Verlust", fuhrpark: "Fahrzeug, Schaden, Schlüssel", verwaltung: "Unterlagen, Nachweise, Schulungen",
  ln: "Leistungsnachweise, Unterschriften", unterkunft: "Zimmer, Schlüssel, Anreise", fahrgemeinschaft: "Mitfahren, Treffpunkt, Absage",
  chefin: "Persönliches Anliegen an die Leitung" };
export const abteilungWofuer = (id) => WOFUER[String(id || "")] || "Direkt an die Abteilung";
