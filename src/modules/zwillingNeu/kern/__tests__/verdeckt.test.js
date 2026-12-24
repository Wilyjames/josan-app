// Prod, 23.12.2026 : bei Material stand immer « Nicht gelesen : TÜV abgelaufen · Panne oder Schaden ». Material vertritt den Fuhrpark, sieht dessen Haus aber nicht. Erfundene Fälle.
import { describe, expect, it } from "vitest";
import { wasLiegtBei } from "../liste.js";
const zu = "Fuhrpark: für dein Profil nicht sichtbar", tot = "Fuhrpark: nicht gelesen";
const l = (profil, nichtGelesen, vertretung = { fuhrpark: "material" }) => wasLiegtBei({ profil, jetzt: new Date("2026-12-23T10:00:00Z"), teile: { FILES: { [profil]: { faelle: [] } }, FAELLE: { faelle: [], nichtGelesen }, DRAN: { vorgaenge: [], nichtGelesen: [], vertretung }, SPAETER: [] } });

describe("was ein Vertreter nicht sehen darf, ist nicht « nicht gelesen »", () => {
  it("einmal gesagt, mit dem Grund, und nicht als Lücke gezählt", () => { const r = l("material", [{ sorte: "TÜV abgelaufen", grund: zu }, { sorte: "Panne oder Schaden", grund: zu }]); expect(r.nichtGelesen).toEqual([]); expect(r.verdeckt).toBe("Du vertrittst heute Fuhrpark. Einiges davon ist für dein Profil nicht sichtbar."); });
  it("eine wirklich gefallene Lesung bleibt genannt", () => { const r = l("material", [{ sorte: "TÜV abgelaufen", grund: tot }]); expect(r.nichtGelesen).toEqual(["TÜV abgelaufen"]); expect(r.verdeckt).toBe(null); });
  it("beim Träger selbst wird nichts versteckt ; wen es nicht angeht, der liest nichts davon", () => { expect(l("fuhrpark", [{ sorte: "TÜV abgelaufen", grund: zu }], {}).nichtGelesen).toEqual(["TÜV abgelaufen"]); const r = l("unterkunft", [{ sorte: "TÜV abgelaufen", grund: zu }]); expect([r.nichtGelesen, r.verdeckt]).toEqual([[], null]); });
});
