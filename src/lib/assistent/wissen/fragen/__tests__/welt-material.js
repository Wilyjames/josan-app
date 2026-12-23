// S1-FRAGEN · monde inventé du MATERIAL (forme de materialRepository.uebersicht). Le matériel du plan est posé par `mitMaterial`, dans le banc.
const T = "2026-12-";
const raus = (id, artikelId, menge, baustelle, empfaenger, empfaengerId, ts, mehr = {}) => ({ id, artikelId, typ: "ausgabe", menge, baustelle, empfaenger, empfaengerId, wer: "Muster Lager", uebergabeArt: "person", zustand: "einsatzbereit", empfangBestaetigt: true, einheitNr: null, ts, ...mehr });
export const quellen = () => ({
  material: {
    inventar: [
      { id: "i1", name: "Warnbake", bestand: 20, mindest: 5, einheit: "Stück" }, { id: "i2", name: "GSM-R 7", bestand: 1, mindest: 2, einheit: "Stück" }, { id: "i3", name: "Absperrband", bestand: 3, einheit: "Rollen" },
      { id: "i4", name: "Altes Schild", bestand: 1, einheit: "Stück", deletedAt: `${T}01T08:00:00Z` },
    ],
    bewegungen: [
      raus("b1", "i1", 4, "Bahnhof Muster", "Max Muster", "m1", `${T}14T06:00:00Z`), raus("b2", "i2", 1, "Gleis Beispiel", "Beispiel Ben", "m2", `${T}16T06:00:00Z`),
      raus("b3", "i1", 2, "Altbau Fertig", "Anna Musterfrau", "m3", "2026-11-02T06:00:00Z"),
    ],
    rueckgaben: [],
    nichtErhalten: [{ id: "n1", weekTag: "KW51", block: 1, tag: 1, datum: `${T}15`, baustelle: "Gleis Beispiel", artikel: "Absperrband", artikelId: "i3", menge: 2, person: "Beispiel Ben", gemeldetAm: `${T}15T22:30:00Z`, gemeldetVon: "Beispiel Ben" }],
  },
});
/** Le plan inventé avec du matériel : KW 50 (passé), aujourd'hui, et un manque au Gleis Beispiel jeudi. */
export function mitMaterial(w) {
  const mat = (name, menge, einheit, tag, artikelId) => ({ name, menge, einheit, tag, artikelId });
  w.data.weeks[0].blocks[0].mat = [mat("Warnbake", 4, "Stück", 0, "i1"), mat("Absperrband", 2, "Rollen", 1, "i3")];
  w.data.weeks[1].blocks[0].mat = [mat("Warnbake", 4, "Stück", 2, "i1")];
  w.data.weeks[1].blocks[1].mat = [mat("Absperrband", 8, "Rollen", 3, "i3")];
  return w;
}
