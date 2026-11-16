// ============================================================
//  BANK · MATERIAL — DIE AUSGABE-MARKE SAGT, WAS WIRKLICH ZURÜCKKAM
//  (Auflage K1-PRÜFER-R20, #43 6542775765, zu `4cd792378`).
//
//  Eine Ausgabe, die nicht mehr draußen ist, stand immer auf grünem
//  « zurück » — auch wenn nichts zurückgekommen ist :
//   ① nach einem `verlust` derselben Baustelle ;
//   ② nach einem `schaden` derselben Baustelle ;
//   ③ eine Ausgabe OHNE Baustelle, die noch draußen ist : `artikelStand`
//     schlüsselt sie als "—", der Adapter suchte "" — sie stand auf
//     « zurück » und fehlte im Chip.
//  Gelesen wird nur `materialAusgabeRueckgabe` und die gemeinsame Ordnung
//  (`gemeinsam/ordnung.js`, unverändert).
// ============================================================
import { describe, it, expect } from "vitest";
import { materialAusgabeRueckgabe } from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";

const JETZT = new Date("2026-10-31T10:00:00Z");
const KW44 = { jahr: 2026, kw: 44 };
const INV = [{ id: "g", name: "Gitter", einheit: "Stück", bestand: 10 }];
const AUSG = { id: "a1", typ: "ausgabe", artikelId: "g", menge: 1, baustelle: "Karlsruhe Gbf", ts: "2026-10-27T08:00:00Z" };
const lies = (bewegungen) => materialAusgabeRueckgabe({ inventar: INV, bewegungen, rueckgaben: [], weeks: [], now: JETZT });
const zeile = (bewegungen) => lies(bewegungen).ausgabe.find((e) => e.id === "a:a1");
const abgang = (typ, extra = {}) => ({ id: `x-${typ}`, typ, artikelId: "g", menge: 1, baustelle: "Karlsruhe Gbf",
  ts: "2026-10-29T08:00:00Z", ...extra });

describe("① ② Verlust und Schaden : eigene Marke, nie grünes « zurück »", () => {
  for (const [typ, text] of [["verlust", "Verlust"], ["schaden", "Schaden"]]) {
    it(`Ausgabe 1 St., danach \`${typ}\` : « ${text} », nicht grün, nicht draußen`, () => {
      const e = zeile([AUSG, abgang(typ, { grund: "x" })]);
      expect(e.marke.text).toBe(text);
      expect(e.marke.ton).not.toBe("green");
      expect(e.marke.text).not.toMatch(/zurück/);
      expect(e.offen).toBe(false);
      expect(e.status).toBe("erledigt");
    });
    it(`\`${typ}\` unter dem Stand-Filter : nur bei « erledigt », nie im Chip`, () => {
      const l = lies([AUSG, abgang(typ)]);
      expect(ausgabeRueckgabe(l, { kw: KW44, status: "offen" }).ausgabe.anzahl).toBe(0);
      const er = ausgabeRueckgabe(l, { kw: KW44, status: "erledigt" }).ausgabe;
      expect([er.anzahl, er.offen]).toEqual([1, 0]);
    });
  }
  it("die gebuchte Rückgabe bleibt grünes « zurück » (Gegenprobe)", () => {
    expect(zeile([AUSG, abgang("rueckgabe")]).marke).toEqual({ text: "zurück", ton: "green" });
  });
  it("die LETZTE Abgangsbuchung des Paares zählt : Rückgabe, dann neue Ausgabe, dann Verlust", () => {
    const a2 = { ...AUSG, id: "a2", ts: "2026-10-29T09:00:00Z" };
    const l = lies([AUSG, abgang("rueckgabe", { ts: "2026-10-28T08:00:00Z" }), a2, abgang("verlust", { ts: "2026-10-30T08:00:00Z" })]);
    expect(l.ausgabe.find((e) => e.id === "a:a2").marke.text).toBe("Verlust");
  });
  it("Verlust auf einer ANDEREN Baustelle ändert die Zeile nicht", () => {
    const e = zeile([AUSG, abgang("verlust", { baustelle: "Mannheim Hbf" })]);
    expect(e.marke.text).toBe("noch draußen");
  });
});

describe("③ Ausgabe ohne Baustelle", () => {
  for (const [name, ohne] of [["baustelle: \"\"", { baustelle: "" }], ["Baustelle fehlt", { baustelle: undefined }]]) {
    it(`${name}, noch draußen : « noch draußen », offen, im Chip gezählt`, () => {
      const l = lies([{ ...AUSG, ...ohne }]);
      const e = l.ausgabe[0];
      expect(e.marke).toEqual({ text: "noch draußen", ton: "amber" });
      expect([e.status, e.offen]).toEqual(["offen", true]);
      const r = ausgabeRueckgabe(l, { kw: KW44 });
      expect([r.ausgabe.anzahl, r.ausgabe.offen]).toEqual([1, 1]);
      expect(ausgabeRueckgabe(l, { kw: KW44, status: "offen" }).ausgabe.anzahl).toBe(1);
    });
  }
  it("ohne Baustelle, zurückgegeben : « zurück » ; verloren : « Verlust »", () => {
    expect(zeile([{ ...AUSG, baustelle: "" }, abgang("rueckgabe", { baustelle: "" })]).marke.text).toBe("zurück");
    expect(zeile([{ ...AUSG, baustelle: "" }, abgang("verlust", { baustelle: "" })]).marke.text).toBe("Verlust");
  });
});
