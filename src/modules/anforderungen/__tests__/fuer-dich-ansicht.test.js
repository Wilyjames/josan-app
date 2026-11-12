// ma-v22-k4 k4-1 : « Für dich » (Heute) — le modèle d'affichage ne devine rien.
import { describe, it, expect } from "vitest";
import { fuerDichAnsicht, fuerDichKarte, FLUSS_ZIEL } from "../fuerDichAnsicht.js";
import { ANFORDERUNG_TYPEN } from "../index.js";

const punkt = (id, typ, gruppe, extra = {}) => ({
  id, typ, titel: "x", frist: "2026-11-09T10:00:00Z", von_name: "Anna",
  faelligkeit: { gruppe, ueberfaellig: gruppe === "dringend", etikett: gruppe === "dringend" ? "Überfällig" : "morgen" },
  details: {}, antwort: null, erinnert_zahl: 0, ...extra,
});

describe("Für dich · Ansicht", () => {
  it("gruppiert in Dringend / Heute & morgen / Später, in der Reihenfolge des Servers", () => {
    const a = fuerDichAnsicht({ offen: [punkt("a", "ln_anfordern", "spaeter"), punkt("b", "tankbeleg_anfordern", "dringend"), punkt("c", "checkliste", "heute_morgen", { details: { punkte: ["A", "B"] } }), punkt("d", "verfuegbarkeit_abfragen", "dringend")], erledigt: [{}], ueberfaellig: 2 });
    expect(a.gruppen.map((g) => g.label)).toEqual(["Dringend", "Heute & morgen", "Später"]);
    expect(a.gruppen[0].karten.map((k) => k.id)).toEqual(["b", "d"]);
    expect(a.offen).toBe(4); expect(a.erledigt).toBe(1); expect(a.ueberfaellig).toBe(2);
  });
  it("nur Anforderungen MIT Frist (faelligkeit gesetzt) — Entscheid le propriétaire", () => {
    const a = fuerDichAnsicht({ offen: [punkt("a", "ln_anfordern", "spaeter"), { ...punkt("b", "ln_anfordern", "spaeter"), faelligkeit: null }] });
    expect(a.offen).toBe(1);
  });
  it("der Mitarbeiter liest nie « Aufgabe » : Titel = Mitarbeiter-Wort", () => {
    for (const t of ANFORDERUNG_TYPEN) {
      const k = fuerDichKarte(punkt("x", t.typ, "spaeter", { titel: "Aufgabe: " + t.dispo }));
      expect(k.titel).toBe(t.ma);
      expect(k.titel).not.toMatch(/aufgabe/i);
    }
  });
  it("die Etikette kommt vom Server, der Client rechnet keine Frist", () => {
    const k = fuerDichKarte(punkt("x", "ln_anfordern", "dringend"));
    expect(k.etikett).toBe("Überfällig"); expect(k.ueberfaellig).toBe(true); expect(k.dringend).toBe(true);
  });
  it("jeder Fluss hat sein Ziel ; Checkliste antwortet vor Ort", () => {
    expect(FLUSS_ZIEL).toEqual({ bestaetigung: "plan", ln: "plan", kraftstoff: "tank", verfuegbarkeit: "profil", anschlaege: "heute", checkliste: null });
    const k = fuerDichKarte(punkt("x", "checkliste", "spaeter", { fluss: "checkliste", details: { punkte: [" A ", "", "B"] }, antwort: { punkte: [0] } }));
    expect(k.punkte).toEqual(["A", "B"]); expect(k.erledigtePunkte).toEqual([0]); expect(k.ziel).toBeNull();
  });
  it("Lesung null / kaputt : nichts, kein Fehler", () => {
    expect(fuerDichAnsicht(null).offen).toBe(0);
    expect(fuerDichAnsicht({ offen: "x" }).offen).toBe(0);
  });
});
