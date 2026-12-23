// K2 · 23.12.2026 — LE ZAHLUNGSEINGANG DANS LA MAISON « FINANZEN ». Clé `fix:haus_finanzen_zahlung_1223` (AUS ; fiche docs/schalter/).
// LE DÉFAUT : un paiement saisi à l'écran LN (« Zahlungseingang ») vit dans la Zuordnung, pas dans l'Excel importé. La Statistik le compte
// déjà (rechnungKreis1213.js), la maison Finanzen lisait l'Excel seul : une facture payée y restait « überfällig ».
// LA RÈGLE : celle de la Statistik, `rechnregMitZahlung`, avec ses deux clés. La maison juge sur le reste dû : une facture payée n'en a plus.
// La Zuordnung non lue : null, « nicht gelesen », jamais une facture dite impayée au hasard. Lecture seule.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const HAUS_ZAHLUNG_SCHALTER = "fix:haus_finanzen_zahlung_1223";
export function hausZahlungAn() { try { return schalterAn(HAUS_ZAHLUNG_SCHALTER) === true; } catch { return false; } }

/** PUR : les lignes payées par la Zuordnung (`zahlungQuelle`) n'ont plus de reste dû ; les autres sont rendues telles quelles. */
export function ohneRest(reg) {
  if (!reg || !Array.isArray(reg.rows)) return reg;
  return { ...reg, rows: reg.rows.map((r) => (r && r.zahlungQuelle === "zuordnung" ? { ...r, offen: 0, ...(r.brutto != null ? { eingB: r.brutto } : {}) } : r)) };
}

/** Le registre avec les paiements de la Zuordnung. Clé AUS, registre absent ou règle de la Statistik éteinte : l'objet reçu. */
export async function mitZahlungseingang(roh) {
  if (!hausZahlungAn() || !roh) return roh;
  const [{ eineQuelleAn }, { rechnregMitZahlung }, { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY }, { leseFehlerFuer }] = await Promise.all([
    import("../../ln/useRechnregEineQuelle1213.js"), import("../../ln/rechnungKreis1213.js"), import("../../ln/rechnungRepository.js"), import("../../../lib/leseFehler.js")]);
  if (!eineQuelleAn()) return roh;
  const zuordnung = await rechnungRepository.list();
  return leseFehlerFuer([RECHNUNG_ZUORDNUNG_KEY]) ? null : ohneRest(rechnregMitZahlung(roh, zuordnung));
}
