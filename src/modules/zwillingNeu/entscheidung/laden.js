// ZWILLING NACH PLANSPIEL 1223 · Z3 — ce que l'écran lit après la liste : les mêmes Teile dans le Worker (rechner.js) et, en repli, dans la page (quelle.js).
export const lade = (l) => Promise.all(l).then((m) => m.map((x) => x.teil));
/** Le rythme de chaque petit moteur, le même des deux côtés. */
export const NACH = Object.freeze({ entschieden: { gleichzeitig: 1, ruheMs: 2000, ruheMaxMs: 10000 }, ausgang: { gleichzeitig: 1, ruheMs: 2000, ruheMaxMs: 10000 }, kosten: { gleichzeitig: 1, ruheMs: 5000, ruheMaxMs: 20000 } });
/** Ce que les Mehrkosten liraient clé par clé et que la liste n'a pas lu : les mêmes clés, les mêmes droits, en une demande. */
export const KOSTEN_VORHER = Object.freeze(["state:unterkunft_entscheidung_regeln", "state:distanzmatrix", "state:kundenkataloge", "state:statistik_entscheidungen", "state:statistik_wirtschaftregeln", "state:finanzen", "state:erloeszuordnung", "state:statistik", "state:tankbelegzuordnung", "state:unterkunft_zahlungen", "state:lohnkosten"]);
/** « Entschieden » avec l'issue mesurée (STUNDE vient de `graph`, qui demande `quellen` et `appstand`). */
export const ausgangLaden = () => lade([import("../../planspielFassung/direkt/teile/quellen.js"), import("../../planspielFassung/direkt/teile/appstand.js"), import("../../planspielFassung/direkt/teile/graph.js"), import("../../planspielFassung/direkt/teile/entschieden.js")]);
/** Les entrées des Mehrkosten : le Teil « kosten » du Planspiel et le seuil où une nuit est à prévoir (Unterkunft, Regeln). */
export async function kostenLaden() {
  const [{ teil }, { magasin }, UR, FZ] = await Promise.all([import("../../planspielFassung/direkt/teile/kosten.js"), import("../../planspielFassung/direkt/schluessel.js"), import("../../unterkunft/repository.js"), import("../../fahrgemeinschaft/fahrzeit.js")]);
  return [teil, { name: "bettregel", braucht: [], liefert: ["BETTREGEL"], tabellen: magasin(["state:unterkunft_entscheidung_regeln"]), rechne: async () => { const r = await UR.unterkunftEntscheidungRegelnRepository.lesen(); return { BETTREGEL: { km: Number(r.kandidatAbKm), min: Number(r.kandidatAbMinuten), fahrMinuten: FZ.fahrMinuten } }; } }];
}
