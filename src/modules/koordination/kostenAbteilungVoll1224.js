// ============================================================
//  ÜBERWACHUNG · KOSTEN JE ABTEILUNG : ALLE Kosten von Fuhrpark und Material (A4, 24.12.2026). Clé `statistik:kosten_voll_1224`.
//  Mesuré au banc : la ligne Fuhrpark ne portait que les Kfz-Kosten (ni Pannen, ni Versicherungen), la ligne Material que le Mietmaterial.
//  Aucun calcul neuf : les positions de la Statistik (hooks.js, sammler.js), celles qui tombent dans la fenêtre.
//  Une prime étalée par mois compte au jour, comme dans la Rentabilität d'une semaine.
//  25.12.2026 (Z2, « die Euros, die sich widersprechen ») : Kraftstoff, Unterkunft und Schulung auch. Kraftstoff zählte den freigegebenen Betrag, ohne Beleg-Differenz und ohne
//  zurückgezahltes Geld ; Schulung nur, was von Hand unter « Ausbildung » steht, nicht die Kosten der Schulungen ; Unterkunft kannte weder ein bezahltes Haus ohne Vertrag noch die Kaution.
// ============================================================
import { kostenVollAn } from "../statistik/kostenVoll1224.js";
import { kostenAusFuhrpark } from "../statistik/hooks.js";
import { kostenAusEreignissen, kostenAusMaterial, kostenAusKraftstoff, kostenAusSchulungen, kostenAusUnterkunft, unterkunftHorizont } from "../statistik/sammler.js"; import { kostenAusKaution } from "../statistik/kostenQuellen1224.js"; import { expandRecurring, kostenHorizont, positionenDerPeriode } from "../statistik/logic.js";

export { kostenVollAn };
/** Dieselben Positionen, jede mit ihrem Teil in dieser Zeit (abteilungTeile1225.js). 25.12. : genau der Weg der Statistik, Wiederkehrendes eingeschlossen. */
export const imZeitraum = (l, p) => positionenDerPeriode(expandRecurring(l, { bis: kostenHorizont(p.art, p.anker), jeMonat: true }), p.art, p.anker).map((k) => ({ k, betrag: Math.round((+k.betrag || 0) * 100) / 100 })).filter((x) => x.betrag);
export const fuhrparkPositionen = (fp) => [...kostenAusFuhrpark(fp), ...kostenAusEreignissen(fp)], materialPositionen = (m) => kostenAusMaterial(m);
const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []);
export const kraftstoffPositionen = (q) => kostenAusKraftstoff({ anfragen: L(q && q.anfragen), transaktionen: L(q && q.transaktionen), belege: L(q && q.belege), rueckzahlungen: L(q && q.rueckzahlungen) });
export function unterkunftPositionen({ unterkuenfte = [], vertraege = [], zahlungen = [], zuordnungen = [] } = {}) {
  const unterkunft = { unterkuenfte: L(unterkuenfte) };
  return [...kostenAusUnterkunft(unterkunft, { bisMonat: unterkunftHorizont({ unterkunft, zuordnungen: L(zuordnungen), zahlungen: L(zahlungen) }), unterkunftVertraege: L(vertraege), unterkunftZahlungen: L(zahlungen), unterkunftZuordnungen: L(zuordnungen) }), ...kostenAusKaution(L(vertraege), unterkunft.unterkuenfte)];
}
export const schulungPositionen = (q) => [...kostenAusSchulungen({ schulungen: L(q && q.schulungen) }), ...L(q && q.kostenPositionen).filter((k) => k.kategorie === "ausbildung").map((k) => ({ ...k, quelle: null }))];
const summe = (l, p) => imZeitraum(l, p).reduce((s, x) => s + Math.round(x.betrag * 100), 0) / 100;
export const fuhrparkVoll = (fp, p) => summe(fuhrparkPositionen(fp), p);
export const kraftstoffVoll = (q, p) => summe(kraftstoffPositionen(q), p), unterkunftVoll = (q, p) => summe(unterkunftPositionen(q), p), schulungVoll = (q, p) => summe(schulungPositionen(q), p);
export const materialVerbrauchVoll = (material, p) => summe(materialPositionen(material), p);
