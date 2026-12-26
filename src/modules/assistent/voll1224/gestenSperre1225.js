// S2, 25.12.2026 (Prüfung von Z0 : 22 Aufträge bekamen eine Karte von einer anderen Art, einmal das Gegenteil) — WAS EIN GESTE NICHT NEHMEN DARF.
// Ein Geste greift nach EINEM Wort (« Urlaub », « Adresse », « Reservierung ») ; nennt der Satz daneben eine Sache, die ihm nicht gehört, lässt er ihn liegen. Lieber « nicht gemacht » als eine falsche Karte. PUR.
const SPERRE = {
  lnbereit: /\bbemerkung\b/iu,
  einsatz_freigeben: /\b(?:sicherungsplan|leistungsnachweis|ln|rechnung|bestellung|dokument)\p{L}*/iu,
  verwaltung_zurueckholen: /\bfreigabe\b/iu,
  urlaub_eintragen: /\b(?:maßnahme|aufgabe|beleg|projekt|audit)\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:weiter|an|übergib|übernimmt)\b/iu,
  person_name: /vom\s+namen(?!\p{L})/iu,
  person_feld: /\b(?:mahnung|kunden?|rechnung|artikel|fahrzeug|baustelle|unterkunft|vermieter)\b|\bbei\s+(?:fwd|infrago|fsg|db)\b/iu,
  termin: /(?:\b|\B(?=[äöüÄÖÜ]))(?:liste|übersicht|pdf|excel|ausdrucken|sag\S*\s.*\bab|absagen|storn\S*|streich\S*|lösch\S*)\b|\btüv\b.*\b(?:gültig|bis)\b/iu,
  fg_autos: /\b(?:liste|kennzeichen|tüv)\b/iu,
  fm_termin: /\btüv\b(?!-?\s?termin)|\b(?:liste|pdf|absagen)\b/iu,
  wochenstunden: /\b(?:bericht|auswertung|liste)\b/iu,
  fg_aufloesen: /\bschaden\S*|\bpanne\S*|\bunfall\S*|\bmeldung\b/iu,
  fg_neu: /\b(?:km|kilometer)\b/iu,
  pl_raus: /\b(?:ausgabe|vorschuss|beleg|abzug|antrag|buchung|zulage)\b/iu, po_frei: /\b(?:vorschuss|beleg|abzug|antrag|buchung|zulage)\b/iu,
  uk_storno: /\b(?:absperr\S*|\S*bake\S*|\S*gitter\S*|\S*leuchte\S*|\S*lampe\S*|material|bagger|\S*wagen|bus|kombi|helme?)\b/iu,
  uk_buchen: /\b(?:\S*wagen|bus|kombi|fahrzeug|auto|bagger|material|absperr\S*)\b/iu,
  uk_vertrag_bis: /\b(?:\S*bagger|gerät|kran|fahrzeug|\S*wagen|bus|kombi|maschine|leasing)\b/iu, uk_vertrag_ende: /\b(?:\S*bagger|gerät|kran|fahrzeug|\S*wagen|bus|kombi|maschine|leasing)\b/iu,
  fz_kosten: /^(?!.*(?:€|\beuro\b)).*\btüv\b/iu,
  fahrzeug: /\b(?:kaputt|spiegel|kratzer|beule|delle|schaden|unfall|versicherung)\b/iu,
  "lohnabrechnung-da": /\b(?:erstattung\S*|tank\S*|beleg\S*)\b/iu,
  pj_feld: /\b(?:neue[nrs]?|einen)\s+(?:auftrag|projekt)\b/iu,
  kundentermin: /\berinner\S*\b/iu,
  "nk-schliessen": /\bdoppelt\S*\b|^(?:bitte\s+)?mach\S*\s.*\bbericht\b/iu,
  fz_ganz: /^(?:du,?\s+)?(?:bitte\s+)?frag\p{L}*\s|\bob\s+(?:de[rm]|die|das)\s|\b(?:schaden|spiegel|kratzer)\b.*\b(?:kann|noch|offen)\b/iu,
};
/** ZWILLING-SMART-1 25.12 : Wilys eigene Sätze mit festem Kopf. Was hinter dem Doppelpunkt steht, ist Text : « Setz das Wochenziel: alle Tankkarten da » ist keine Tankkarte. */
const KOPF = [[/^Setz\sdas\sWochenziel(?:\sfür\s[^:]{3,40})?:\s/u, /^(?:ziel|zp_)/u], [/^Schreib\szur\sAufgabe(?![\p{L}])[^:]{0,60}:\s/u, /^aufgabe_wort$/u], [/^Weise\s[^:]{3,40}\seine\sAufgabe\szu:\s/u, /^aufgabe$/u], [/^Leg\smir\seine\sAufgabe\san:\s/u, /^aufgabe-mir$/u], [/^Lehn\sdie\sAufgabe\s[^:]{2,60}\sab(?:$|:\s|[.!]$)/u, /^ablehnen$/u], [/^Schreib\sin\sdie\sGruppe(?![\p{L}])[^:]{0,90}:\s/u, /^chatgruppe_schreiben$/u], [/^Ändere\smeine\sletzte\sNachricht(?![\p{L}])/u, /^nachricht_aendern$/u], [/^(?:Hefte|Löse)\s(?:die|meine)\s(?:meine\s)?(?:letzte|angeheftete)\sNachricht(?![\p{L}])/u, /^nachricht_heften$/u], [/^(?:Hefte|Löse|Nimm)\s(?:den\sChat|die\sGruppe)(?![\p{L}])/u, /^chat_merken$/u], [/^Schick\sein(?:e\sDatei|\sFoto)\sin\sd(?:ie\sGruppe|as\sTeam)(?![\p{L}])/u, /^chat_datei$/u], [/^Schreib\sin\sdas\sGanze\sTeam(?![\p{L}])/u, /^team_schreiben$/u]];
/** Darf dieser Geste den Satz nehmen ? */
export const gehoertIhm = (id, satz) => !(SPERRE[id] && SPERRE[id].test(satz)) && KOPF.every(([kopf, wer]) => !kopf.test(satz) || wer.test(id));
