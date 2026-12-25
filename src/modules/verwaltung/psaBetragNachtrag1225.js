// 25.12.2026 (COORD, « In diesen Kosten fehlt ») — eine gelieferte PSA-Bestellung OHNE Betrag war eine Sackgasse : die Statistik nannte sie, und keine Tür nahm den Betrag an.
//  Nur der Betrag, nur von 0 auf einen Betrag und zurück auf 0 (« Rückgängig ») ; er steht danach in der Bestellung und in ihrer Kostenposition, an deren Tag.
//  Bestand und Lieferung bleiben. PUR : gelesen und geschrieben wird in repository.js#psaBestellungSpeichern, mit seiner Monatswache und seiner Spur.
import { uid } from "../../lib/format.js"; import { isoDay } from "../../lib/dates.js";

/** → { stand, neu, tag, spur } : das ganze Verwaltungsblatt danach, die Bestellung, der Tag ihrer Kosten (für die Monatswache), die Zeile im Verlauf. Wirft, wenn schon ein Betrag da ist. */
export function psaBetragNachtrag(S, alt, betrag) {
  const pos = (alt.kostenId && S.kostenPositionen.find((k) => k.id === alt.kostenId)) || null, vorher = +alt.betrag || 0;
  if (vorher > 0 && betrag > 0) throw new Error("Hier steht inzwischen schon ein Betrag. Er bleibt stehen.");
  if (pos && (+pos.betrag || 0) !== vorher) throw new Error("Die Kosten dieser Lieferung haben schon einen eigenen Betrag. Er bleibt stehen.");
  const kostenId = pos ? pos.id : uid(), neu = { ...alt, betrag, kostenId };
  const kosten = pos ? { ...pos, betrag } : { id: kostenId, kategorie: "psa_kleidung", kategorieFrei: null, bezeichnung: `PSA-Bestellung: ${alt.artikelName || "PSA"}${alt.menge ? " ×" + alt.menge : ""}`, betrag, datum: alt.datum || isoDay(new Date()),
    baustelle: null, mitarbeiterId: null, fahrzeugId: null, verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", quelle: "psa_bestellung", quelleId: alt.id, createdAt: new Date().toISOString() };
  return { neu, tag: pos ? pos.datum : null, spur: { aktion: "psa_bestellung_geaendert", ref: alt.id, vorher: String(vorher), nachher: String(betrag), details: { artikelName: alt.artikelName, betrag, kostenId, geliefert: true } },
    stand: { ...S, psaBestellungen: S.psaBestellungen.map((x) => (x.id === alt.id ? neu : x)), kostenPositionen: pos ? S.kostenPositionen.map((k) => (k.id === pos.id ? kosten : k)) : [...S.kostenPositionen, kosten] } };
}
