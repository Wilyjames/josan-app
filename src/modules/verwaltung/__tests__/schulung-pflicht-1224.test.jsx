// N6 · 24.12.2026 (Z3) — « Pflicht für » an der Schulung ; der Zwilling und die Personal-Lage sagen, wem das Thema vor der Schicht fehlt.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SchulungOrtFeld, { SchulungGueltig } from "../components/SchulungOrtFeld.jsx";
import { pflichtThemen } from "../schulungPflicht1224.js";
import { schulungLage } from "../personalLage.js";
import { unterweisungBefund } from "../../zwillingRegler/verhalten/personalZwilling.js";
const HEUTE = "2026-12-24", MA = ["Person Eins", "Person Zwei", "Person Drei"].map((name, i) => ({ id: `m${i + 1}`, name }));
const SCH = MA.map((m, i) => ({ id: `s${i}`, maId: m.id, name: m.name, datum: "2026-12-28", funktion: i === 2 ? "200 ARB" : "100 SI", baustelle: "Probe", beginn: "07:00", stunden: 8 }));
const S = (x) => ({ id: x.id || "u", thema: "Gleisbereich", von: "2026-01-10", bis: "2026-01-10", ...x });
const befund = (schulungen) => unterweisungBefund({ mitarbeiter: MA, schulungen, schichten: SCH, heute: HEUTE });
describe("Pflicht für", () => {
  it("fehlt nur bei der Funktion, die es braucht ; Schreibweise des Themas egal ; Gruppenschulung gilt für alle", () => {
    const b = befund([S({ mitarbeiterId: "m1", pflichtFuer: "100 SI" }), S({ id: "v", mitarbeiterId: "m3", thema: "Anderes" })]);
    expect(b.zeilen.map((z) => [z.maId, z.art, z.was])).toEqual([["m2", "fehlt", "Gleisbereich"]]); expect(b.titel).toBe("1 Pflicht-Unterweisung fehlt vor der Schicht"); expect(b.zahlen[0]).toMatchObject({ n: 1, text: "Pflicht fehlt" });
    expect(befund([S({ mitarbeiterId: "m1", pflichtFuer: "alle" }), S({ id: "v", mitarbeiterId: "m2", thema: " gleisbereich " })]).zeilen.map((z) => z.maId)).toEqual(["m3"]);
    expect(befund([S({ mitarbeiterId: null, pflichtFuer: "alle" })]).ruhig).toBe(true);
  });
  it("ohne Pflicht-Thema : wie bisher, und wo man es einträgt ; gelöscht zählt nicht", () => {
    const b = befund([S({ mitarbeiterId: "m1" })]); expect(b.zeilen.map((z) => z.art)).toEqual(["ohne", "ohne"]); expect(b.sub).toContain("Feld „Pflicht für“"); expect(b.zahlen).toHaveLength(3);
    expect(pflichtThemen([S({ pflichtFuer: "alle", deletedAt: "x" }), S({ pflichtFuer: "alle", thema: "" })])).toEqual([]); expect(pflichtThemen(null)).toEqual([]);
  });
  it("die Personal-Lage nennt das Thema einmal, mit den Kollegen", () => {
    const l = schulungLage({ schulungen: [], unterweisung: befund([S({ mitarbeiterId: "m1", pflichtFuer: "alle" })]).zeilen, mitarbeiter: MA, schichten: SCH, heute: HEUTE, uhrzeit: "10:00" });
    const f = JSON.stringify(l); expect(f).toContain("Pflicht-Unterweisung „Gleisbereich“ fehlt vor der Schicht"); expect(f).toContain("Person Zwei"); expect(f).not.toContain("keine einzige Schulung");
  });
  it("das Feld und das Wort in der Liste", () => {
    const h = renderToStaticMarkup(<SchulungOrtFeld form={{ pflichtFuer: "alle" }} setForm={() => {}} />); expect(h).toContain("Pflicht für (optional)"); expect(h).toContain("alle im Plan");
    expect(renderToStaticMarkup(<SchulungGueltig s={{ pflichtFuer: "100 SI" }} tag={(x) => x} />)).toContain("Pflicht für 100 SI"); expect(renderToStaticMarkup(<SchulungGueltig s={{}} tag={(x) => x} />)).toBe("");
  });
});
