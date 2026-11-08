// R3.3 — Tausch im Plan: die Zelle zeigte den Kollegen, trug aber weiter die
// maId des Antragstellers (Glocken, Zertifikate, Unterkunft lesen die ID); und
// stand inzwischen ein Dritter auf der Zelle, wurde er überschrieben.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tauschImPlan, TAUSCH_REFUS, TAUSCH_REFUS_TEXT } from "../logic.js";

function woche(zeilen) {
  return { tag: "KW", blocks: [{ titles: ["", "", "B1"], days: [{}, {}, { uhrzeit: "07:00-15:00" }],
    pers: zeilen.map((z) => ({ perDay: [{}, {}, { funktion: "SI", ...z }] })) }] };
}
const ref = { block: 0, pi: 0, tag: 2 };

describe("R3.3 tauschImPlan", () => {
  it("Name und maId wechseln zusammen", () => {
    const w = woche([{ gemeldet: "Anna Muster", maId: "anna" }]);
    const r = tauschImPlan(w, ref, "Bodo Neu", { maId: "bodo", vonName: "Anna Muster", vonMaId: "anna" });
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Bodo Neu", maId: "bodo" });
  });

  it("steht ein Dritter auf der Zelle, wird nichts geschrieben", () => {
    const w = woche([{ gemeldet: "Carl Dritt", maId: "carl" }]);   // Annas Zeile wurde gelöscht
    const r = tauschImPlan(w, ref, "Bodo Neu", { maId: "bodo", vonName: "Anna Muster", vonMaId: "anna" });
    expect(r).toMatchObject({ ok: false, grund: TAUSCH_REFUS.anderer, wer: "Carl Dritt" });
    expect(TAUSCH_REFUS_TEXT[r.grund]).toBeTruthy();
    expect(w.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Carl Dritt", maId: "carl" });
  });

  it("alte Zelle ohne ID: der Name entscheidet (Groß-/Kleinschreibung egal)", () => {
    const w = woche([{ gemeldet: "ANNA MUSTER" }]);
    expect(tauschImPlan(w, ref, "Bodo Neu", { maId: "bodo", vonName: "Anna Muster" }).ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[2].maId).toBe("bodo");
  });

  it("das Hauptprogramm gibt Kollegen-ID und Antragsteller mit", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).toContain("tauschImPlan(JSON.parse(JSON.stringify(data.weeks[i])),r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId})");
  });

  it("ohne Kollegen-ID (Schreibzeile des Plans) bleibt keine fremde ID stehen", () => {
    const w = woche([{ gemeldet: "Anna Muster", maId: "anna" }]);
    expect(tauschImPlan(w, ref, "Bodo Neu").ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Bodo Neu", maId: "" });
  });
});
