// ============================================================
//  DER SEHR SICHERE LESER SPRICHT VOR DER REGEL (Z0, 26.12.2026 ; Auftrag von COORD ; Schlüssel `josan:wily_leser_vorn_1226`, aus = alles wie heute).
//   ① Liest der Leser ab `VORRANG.ab` etwas anderes als die Regeln, gilt seine Lesart, bei Fragen und bei Karten.
//   ② Eine gefährliche Karte öffnet nur, wenn beide sie lesen ; sonst fragt Wily « Meinst du … oder … ? » (kennt er den Satz der Regel nicht, nur « Meinst du … ? »).
//   ③ Fand die Regel gar nichts, bleibt alles, wie es ohne den Schlüssel ist.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const VORRANG_SCHALTER = "josan:wily_leser_vorn_1226";
export const vorrangAn = () => { try { return schalterAn(VORRANG_SCHALTER) === true; } catch { return false; } };
export const VORRANG = { ab: 0.9, ehrlich: 0.95 };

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

/** a : die beste Lesart ; h : was die Regeln lesen ; regel : dieselbe Klasse unter den Lesarten. → { satz } | { auswahl } | null (die Regel behält das Wort). PUR. */
export function vorrang(a, h, { regel = null, karteDa = false, fragt = false, brief = null, ab = VORRANG.ab, sagt = (x) => x.ruf || x.satz } = {}) {
  if (!a || !h || h === "offen" || a.id === "wetter" || a.sicher < ab || (a.verliert && !taglos(a.id)) || a.passt !== "ja") return null;
  if (a.art === "auftrag" && (fragt || h === "auftrag")) return null;   // eine Frage öffnet keine Karte ; « auftrag » : die Regel hat schon eine eigene Karte
  if (karteDa && a.art === "auftrag") return regel ? { auswahl: [sagt(a), sagt(regel)] } : null;   // zwei verschiedene Karten : der Mensch wählt
  if (!gefaehrlich(a.id)) return { satz: sagt(a), ...(regel ? { oder: sagt(regel) } : {}) };
  if (brief === false && !/^ma_(?:krank|unfall)/u.test(a.id)) return null;   // App der Mitarbeiter, kein bloßer Brief ans Büro : wie ohne den Schlüssel
  return { auswahl: [sagt(a), ...(regel ? [sagt(regel)] : [])] };
}
