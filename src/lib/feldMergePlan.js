// ============================================================
//  LOT D · FELD-MERGE (11.11.2026) — DER WOCHENPLAN.
//
//  Der Plan führt schon Feld für Feld zusammen (lib/planMerge.js,
//  planZusammenfuehren : Basis gelesen, meins, Server) : verschiedene Felder
//  bleiben beide, und ein Feld, das BEIDE verschieden gesetzt haben, bleibt
//  als offener Konflikt stehen (der Server-Wert steht, die Person wählt).
//  Der Inhaber-Entscheid vom 11.11. ändert nur EINEN Fall : dasselbe
//  GEWÖHNLICHE Feld (Ort des Kastens, Tages-Titel, Ansprechpartner,
//  Treffpunkt — reiner Text) → die letzte Schreibung gilt, ohne Rückfrage.
//  Alles andere (Uhrzeit, Status, Besetzung der Zellen, Material/Mengen,
//  Rechnungsnummer, Reihenfolge, ganze Kästen, Zusätze) ist SENSIBEL und
//  bleibt, wie heute, ein offener Konflikt : nie still überschrieben.
//
//  Schalter : read_from["feld_merge.plan_week"] = "ein" (Standard AUS : diese
//  Funktion gibt ihr Argument unverändert zurück — dasselbe Objekt).
//  Rein, ohne Speicher. Runbook : docs/schalter/feld-merge.md.
// ============================================================
import { konfliktOrt, konfliktAnwenden } from "./planMerge.js";
import { feldMergeAn } from "./feldMerge.js";

export const PLAN_FELD_MERGE_DOMAENE = "plan_week";
/** Gewöhnliche Felder eines Tages (leererTag, lib/woche.js) : Ansprechpartner, Treffpunkt. */
export const PLAN_TAG_GEWOEHNLICH = Object.freeze(["ap", "tp"]);

const istText = (v) => v == null || typeof v === "string";

/** "gewoehnlich" (letzte Schreibung gilt) oder "sensibel" (bleibt offener Konflikt). */
export function planKonfliktKlasse(konflikt) {
  if (!konflikt || !istText(konflikt.meins) || !istText(konflikt.server)) return "sensibel";
  const ort = konfliktOrt(konflikt.pfad);
  if (ort.art === "kastenfeld" && ort.feld === "addr") return "gewoehnlich";
  if (ort.art === "titel") return "gewoehnlich";
  if (ort.art === "tag" && PLAN_TAG_GEWOEHNLICH.includes(ort.feld)) return "gewoehnlich";
  return "sensibel";
}

/** Das Ergebnis von planZusammenfuehren nach dem Entscheid : die gewöhnlichen Konflikte nehmen MEINEN Wert
 *  (`gewoehnlich` nennt sie, für den Hinweis), die sensiblen bleiben in `konflikte`. Schalter AUS : `f` selbst. */
export function planFeldMerge(f, an = feldMergeAn(PLAN_FELD_MERGE_DOMAENE)) {
  if (!an || !f || !Array.isArray(f.konflikte) || !f.konflikte.length) return f;
  let ergebnis = f.ergebnis;
  const offen = [], gewoehnlich = [];
  for (const k of f.konflikte) {
    if (planKonfliktKlasse(k) !== "gewoehnlich") { offen.push(k); continue; }
    const r = konfliktAnwenden(ergebnis, k.pfad, k.meins);
    if (!r.gesetzt) { offen.push(k); continue; }   // der Pfad zeigt auf nichts mehr : nichts erfinden, der Konflikt bleibt offen
    ergebnis = r.woche;
    gewoehnlich.push(k);
  }
  if (!gewoehnlich.length) return f;
  return { ...f, ergebnis, konflikte: offen, uebernommen: [...(f.uebernommen || []), ...gewoehnlich.map((k) => k.pfad)], gewoehnlich };
}
