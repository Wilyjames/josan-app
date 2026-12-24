// 24.12.2026 — L'avertissement « unter 4 Wochen » et l'aide « aus Stammdaten » parlent du chiffre et de l'unité de ce compte. Monde inventé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { urlaubUnterMinimum } from "../urlaubMinimum.js";
import { anspruchHinweis } from "../urlaubAnspruch.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";

const ANNA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168", eintritt: "2026-10-01", urlaubTage: 24 };
const DORA = { id: "m3", name: "Dora Probe", vertrag: "teilzeit_80", eintritt: "2020-01-01", urlaubTage: 12, arbeitstage: [1, 2, 3] };
const konto = (p) => ({ jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0, ...p });
const minimum = (ma, k) => { const h = urlaubUnterMinimum(ma, k, k.jahr); return h && h.minimum; };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-24T10:00:00Z"));
  _readFromFuerBank({ "verwaltung:urlaub_unter_minimum": "an", "verwaltung:urlaub_saisie_fest": "ein", "verwaltung:ad4_urlaub_anteilig": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an" }); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });

describe("entrée au 01.10.2026", () => {
  it("6 jours sur 3 mois : pas d'avertissement ; 4 jours : le minimum au prorata (5)", () => {
    expect(minimum(ANNA, konto({ anspruch: 6 }))).toBe(null);
    const h = urlaubUnterMinimum(ANNA, konto({ anspruch: 4 }), 2026);
    expect(h.minimum).toBe(5); expect(h.satz).toContain("anteilig 5 Tage");
  });
  it("l'année d'après, le minimum entier revient", () => { expect(minimum(ANNA, konto({ jahr: 2027, anspruch: 6 }))).toBe(20); });
  it("entrée au 01.03 : plus de six mois, minimum entier", () => { expect(minimum({ ...ANNA, eintritt: "2026-03-01" }, konto({ anspruch: 15 }))).toBe(20); });
  it("Rückkehr : l'ancienne sortie ne compte pas", () => { expect(minimum({ ...ANNA, eintritt: "2026-02-01", austritt: "2026-01-15" }, konto({ anspruch: 15 }))).toBe(20); });
  it("l'aide dit le chiffre du tableau", () => {
    expect(urlaubAnspruchStandardFest(ANNA, 2026)).toBe(6);
    expect(anspruchHinweis(ANNA, 2026)).toBe("Leer = aus Stammdaten „Urlaub/J.“, anteilig (6)");
    expect(anspruchHinweis(ANNA, 2027)).toBe("Leer = aus Stammdaten „Urlaub/J.“ (24)");
  });
});
describe("trois jours par semaine, 12 jours", () => {
  it("compte en jours de la personne : 4 semaines, rien à dire", () => { expect(minimum(DORA, konto({ genommen: 2, einheit: "personne" }))).toBe(null); });
  it("compte lundi-vendredi : 12 jours ne font que 2,4 semaines, il le dit", () => {
    const h = urlaubUnterMinimum(DORA, konto({ genommen: 2 }), 2026); expect(h.minimum).toBe(20); expect(h.satz).toContain("2.4 Wochen bei 5 Zähltagen");
  });
});
