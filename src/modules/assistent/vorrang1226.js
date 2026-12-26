// ============================================================
//  DER SEHR SICHERE LESER SPRICHT VOR DER REGEL (Z0, 26.12.2026 ; Auftrag von COORD ; Schlüssel `josan:wily_leser_vorn_1226`, aus = alles wie heute).
//   ① Liest der Leser ab `VORRANG.ab` etwas anderes als die Regeln, gilt seine Lesart, bei Fragen und bei Karten.
//   ② Eine gefährliche Karte öffnet nur, wenn beide sie lesen ; sonst fragt Wily « Meinst du … oder … ? » (kennt er den Satz der Regel nicht, nur « Meinst du … ? »).
//   ③ Fand die Regel gar nichts, bleibt alles, wie es ohne den Schlüssel ist.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const VORRANG_SCHALTER = "josan:wily_leser_vorn_1226";
export const vorrangAn = () => { try { return schalterAn(VORRANG_SCHALTER) === true; } catch { return false; } };
export const VORRANG = { ab: 0.9, frage: 0.7, abstand: 0.2, ehrlich: 0.95 };

/** Eine Frage ändert nichts : sie darf früher sprechen als eine Karte. Gemessen gegen 0,90 (26.12.) : 941 nie gelernte Sätze 486 → 552 richtig, 1 verloren ; 735 Fragen 341 → 387, 1 verloren ; bei 0,50 waren es 3 und 5 verlorene. In der gebauten App, blind von zweien benotet, 122 Antworten, die sich unterscheiden : 90 richtig bei 0,70, 27 bei 0,90 ; 8 verloren. */
export const istAuskunft = (id) => /-f\d+$/u.test(id || "");
export const spricht = (id, sicher, vorn) => sicher >= VORRANG.ab || (istAuskunft(id) && sicher >= VORRANG.frage && vorn >= VORRANG.abstand);

/** Was schwer zurückzuholen ist : löschen, herausnehmen, sperren, Geld, Gesundheit, Rechte, Post nach außen, ein « Ja » oder « Nein » für jemand anderen. */
const GEFAEHRLICH = [
  /weg$|loesch|storno|stornieren|leeren|abbrech|aufloes|entfernen|absag|_raus|po_(?:reicht|frei|kann_nicht|storno)|absage|sperr|_ende$|beenden|projektab/u,
  /krank|unfall|kuend|vertragsart|notfall/u,
  /passwort|konto_|recht-setzen|ki-schalten|zwilling-nacht/u,
  /bezahlt|vorschuss|abzug|einbehalt|pfaendung|auszahl|verrechn|stundensatz|bussgeld|kondition|lohn|azk|monat|datev|kf_|tank_entscheiden|kb_entscheiden|kg_/u,
  /senden|einladung|ln_(?:ja|nein|frei|woche)|ln-los|dk_/u,
  /entscheiden|ablehn|(?:-|_)nein$|(?:-|_)ja$|antrag_weg|verlust|kunde_sperre/u,
];
export const gefaehrlich = (id) => /^(?:g:|ma_)/u.test(id || "") && GEFAEHRLICH.some((re) => re.test(id));

/** Fragen der Mitarbeiter, deren Antwort nicht vom Tag abhängt : « wo schlof i denn heit Nacht » verliert nichts, wenn « heit Nacht » fehlt. */
export const taglos = (id) => /^ma-f(?:7|9|10|14|18|20|21|22|23|28|29)$/u.test(id || "");

/** Lesarten, die der Satz selbst widerlegt. « Enno Montag zum Gbf » sagt nur, wohin : das ist Einsetzen, Versetzen braucht ein Woher oder ein Wort dafür.
    « hotel sagt keine buchung » : es gibt noch gar kein Zimmer ; das ist eine Nachricht ans Büro, kein Schaden in einer Unterkunft. PUR. */
const WOANDERS = /(?:^|[^\p{L}])(?:vo[mn]|statt|anstatt|weg|raus|rüber|nüber|rum|um|anders\p{L}*|wechs\p{L}*|tausch\p{L}*|(?:ver|um|über)?(?:setz|schieb|schob|leg|plan)\p{L}*|versetz\p{L}*|hol\p{L}*|zieh\p{L}*|pack\p{L}*|steck\p{L}*|nicht|net|ned|nit|lieber|doch)(?!\p{L})/iu;
const KEIN_ZIMMER = /(?:kein\p{L}*|koa|koin\p{L}*|nix|nichts|nicht|net|ned|nit|nie)\s(?:\S+\s){0,3}(?:buchung|reservierung|gebucht|reserviert|zimmer|bett|von\s+(?:mir|uns))(?!\p{L})|(?:buchung|reservierung|zimmer)\s(?:\S+\s){0,2}(?:fehlt|weg|storniert)(?!\p{L})/iu;
/** « Wetter Dienstag Testdorf » fragt nach dem Wetter, trägt keines ein. « sag mir jeden Tag, wer Urlaub hat » ist eine Bitte auf Dauer, keine Frage für jetzt. « wie viele LN sind rausgegangen » : die verschickten, nicht alle. */
const SCHLECHT = /schlecht|sauwetter|mies|unwetter|kurzarbeit|sturm|regen|regn|frost|schnee|eis|hitze|gewitter|ausfall|ausgefallen|f[aä]llt|nicht\s+(?:arbeiten|gearbeitet)|heim|trag|eintrag|buch|verregnet/iu;
const JEDEN_TAG = /^(?:bitte\s+|wily,?\s+)*(?:sag|meld|schick|gib|zeig|schreib|erinner)\p{L}*\s+(?:mir|uns|mich|ma|mer)\s+(?:bitte\s+)?(?:jeden|jede|jedes|täglich|wöchentlich|immer\s+(?:am|um|wenn|montags|freitags))(?!\p{L})/iu;
const HINAUS = /wie\s?v[iu]\p{L}*\s.*(?:raus|naus|hinaus|weg|verschickt|versendet|versandt|geschickt)(?:\s?g\p{L}*)?(?!\p{L})/iu;
/** App der Mitarbeiter (gebaute App, 26.12.) : wann Überstunden verfallen, fragt nicht nach ihrer Zahl ; « meld mich zum Kurs an » fragt nicht nach dem nächsten Kurs ; Krankenkasse, Steuer und Bank stehen nicht unter « Meine Daten ». */
const MA_VERFEHLT = [
  [/^ma-f5$/u, /verfall|verlier|bevor\s+(?:die|sie|se|des|das)\s+weg|(?:abfeiern|abbauen|nehmen)\p{L}*\s.*\b(?:bevor|bis\s+wann)|bis\s+wann\s.*(?:abfeiern|abbauen|nehmen)/iu],
  [/^ma-f28$/u, /^(?:bitte\s+)?(?:meld\p{L}*|trag\p{L}*|schreib\p{L}*)\s+(?:mi|mich|ma|mir)(?!\p{L})/iu],
  [/^(?:g:)?ma_daten$/u, /krankenkass|steuer(?:klass|id|nummer|-)|(?:^|[^\p{L}])(?:bank|iban|konto)\p{L}*/iu],
];
export const verfehlt = (id, t, regelLas = false) => (/^(?:g:)?pl_versetze$/u.test(id) && regelLas && !WOANDERS.test(t)) || (id === "ma_unterkunft" && KEIN_ZIMMER.test(t))
  || (/(?:^|:)motiv_eintragen$/u.test(id) && !SCHLECHT.test(t)) || (/-f\d+$/u.test(id) && JEDEN_TAG.test(t)) || (id === "ln-f11" && HINAUS.test(t)) || MA_VERFEHLT.some(([k, re]) => re.test(t) && k.test(id));

/** Eine Antwort ohne Inhalt : « Manches führt die App nicht, zum Beispiel … » nennt die Sache nicht, « Nur für Elif … kann ich das nicht sagen » lässt die Person fallen. Sie nimmt der Regel nie das Wort (26.12., in der gebauten App gesehen). */
const LEER = /^(?:Manches führt die App nicht, zum Beispiel|Nur für .{2,60} kann ich das nicht sagen\.)/u;
export const mager = (y) => LEER.test(String((y && y.antwort && y.antwort.kopf) || ""));
/** `h` : was die Regel liest. Hat sie eine Antwort, fällt die magere Lesart weg ; sonst ist sie besser als nichts. */
export const magerWeg = (x, h) => (x.tuer !== "mager" ? x : { ...x, tuer: h && h !== "offen" && vorrangAn() ? null : "ja" });

/** a : die beste Lesart ; h : was die Regeln lesen ; regel : dieselbe Klasse unter den Lesarten. → { satz } | { auswahl } | null (die Regel behält das Wort). PUR. */
export function vorrang(a, h, { regel = null, karteDa = false, fragt = false, brief = null, ab = a && a.art === "frage" && istAuskunft(a.id) ? Math.min(VORRANG.ab, VORRANG.frage) : VORRANG.ab, sagt = (x) => x.ruf || x.satz } = {}) {
  if (!a || !h || h === "offen" || a.id === "wetter" || a.sicher < ab || (a.verliert && !taglos(a.id)) || a.passt !== "ja") return null;
  if (a.art === "auftrag" && (fragt || h === "auftrag")) return null;   // eine Frage öffnet keine Karte ; « auftrag » : die Regel hat schon eine eigene Karte
  if (karteDa && a.art === "auftrag") return regel ? { auswahl: [sagt(a), sagt(regel)] } : null;   // zwei verschiedene Karten : der Mensch wählt
  if (!gefaehrlich(a.id)) return { satz: sagt(a), ...(regel ? { oder: sagt(regel) } : {}) };
  if (brief === false && !/^ma_(?:krank|unfall)/u.test(a.id)) return null;   // App der Mitarbeiter, kein bloßer Brief ans Büro : wie ohne den Schlüssel
  return { auswahl: [sagt(a), ...(regel ? [sagt(regel)] : [])] };
}
