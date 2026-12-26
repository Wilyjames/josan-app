// A4, 26.12.2026 (POIDS-27d948a492a) — « der Joris hat ein neues Handy, schmeiß das alte Gerät raus » : ein altes Gerät aus einem Konto abmelden. PUR.
// Die App führt keine Geräteliste. Was es wirklich gibt : Wer sein Passwort neu festlegt, wird auf ALLEN Geräten abgemeldet (AuthGate, setNewPassword) ; ein gesperrter Zugang schließt die App auf jedem Gerät. Beides sind die Karten aus konto.js.
import { txt } from "../handelnBueroHilfe.js";
const W = (s) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, "iu");
const DING = W("(?:alt|ander|verloren|gestohlen|geklaut|dienst|privat)?\\p{L}*(?:gerät|geräte|geräten|gerat|geraet|geräts|handy|handys|smartphone|telefon|tablet|laptop|rechner|sitzung|sitzungen)|iphone|ipad");
const AB = W("abmeld\\p{L}*|abgemeldet|abzumelden|aus\\s?logg\\p{L}*|ausgeloggt|auszuloggen|logout|raus\\s?(?:schmei\\p{L}*|werf\\p{L}*|nehm\\p{L}*)|rauszuwerfen"), TRENN = W("(?:meld|melde|logg|logge|log|schmeiß|schmeiss|schmeis|wirf|werf|hau|nimm|kick)(?!\\p{L})(?:.*\\s)(?:ab|aus|raus|runter)"), KONTO = W("konto|account|app|zugang|anmeldung|angemeldet|eingeloggt|login|sitzung(?:en)?|abmeld\\p{L}*|abgemeldet|abzumelden|\\p{L}*logg\\p{L}*|alte[ns]?|allen?|überall|gestohlen\\p{L}*|geklaut\\p{L}*|verlor\\p{L}*");
const LAGER = W("ausgeb\\p{L}*|ausgegeben|zurückgeb\\p{L}*|zurückgegeben|bestand|lager|defekt|kaputt|rücknahme|reparatur|inventar|bestell\\p{L}*"), ICH = W("mich|mein\\p{L}*"), WEG = W("verlor\\p{L}*|gestohlen\\p{L}*|geklaut\\p{L}*|liegen\\s?gelassen|weg\\s?gekommen");
/** Antwort mit zwei echten Wegen ; `null` : davon ist nicht die Rede. */
export function geraetAb(q, w, { drole = null } = {}) {
  const s = txt(q), wer = (w.personen || [])[0] || ""; if (LAGER.test(s) || (w.personen || []).length > 1) return null;
  const alles = /(?:^|\s)(?:überall|allen\s+geräten)(?!\p{L})/iu.test(s); if (!(DING.test(s) || alles) || !(AB.test(s) || TRENN.test(s)) || !KONTO.test(s)) return null;
  if (!wer) return ICH.test(s) ? { kopf: "Auf allen Geräten zugleich meldest du dich ab, indem du dein Passwort neu festlegst.", mehr: ["Melde dich hier ab und tippe beim Anmelden auf „Passwort vergessen“. Du bekommst eine E-Mail mit einem Link.", "Sobald das neue Passwort gilt, sind alle Geräte abgemeldet, auch das alte."], frage: null, chips: [] }
    : { kopf: "Wessen Gerät soll abgemeldet werden?", mehr: ["Die App meldet nicht ein einzelnes Gerät ab, sondern alle Geräte einer Person."], frage: "Sag zum Beispiel: Melde das alte Handy von Max Muster ab", chips: [] };
  const weg = WEG.test(s), passwort = { text: "Neues Passwort schicken", frage: `Schick ${wer} ein neues Passwort` }, sperre = { text: "Zugang sperren", frage: `Sperr den Zugang von ${wer}${weg ? ", Gerät verloren oder gestohlen" : ""}` };
  const mehr = [`Legt ${wer} ein neues Passwort fest, sind alle Geräte abgemeldet, auch das alte. Auf dem neuen Gerät ist dann eine neue Anmeldung nötig.`, "Ist das Gerät verloren oder gestohlen, sperr zuerst den Zugang: Das wirkt auf jedem Gerät, bis du ihn wieder öffnest."];
  if (drole !== "master") return { kopf: "Geräte und Zugänge verwaltet der Administrator.", mehr: mehr.slice(0, 1), frage: "Soll ich es weitergeben?", chips: [{ text: "Administrator fragen", frage: `Frag den Administrator: ${s.replace(/[.!?\s]+$/u, "")}` }] };
  return { kopf: "Ein einzelnes Gerät lässt sich nicht abmelden, nur alle Geräte einer Person zusammen.", mehr, frage: "Was soll ich tun?", chips: weg ? [sperre, passwort] : [passwort, sperre] };
}
