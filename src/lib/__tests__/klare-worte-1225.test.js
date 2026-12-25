// CSS-BUERO 25.12.2026 — des mots clairs : la table dit l'objet, garde icône et compte, et ne touche rien d'autre.
import { describe, expect, it } from "vitest";
import { JE_SCHIRM, UEBERALL, kannKlar, klaresWort, klaresZitat } from "../klareWorte1225.js";

describe("Klare Worte", () => {
  it("Zeichen davor und Zahl dahinter bleiben", () => {
    expect(klaresWort("fahrgemeinschaft", "✏ ändern")).toBe("✏ Fahrgemeinschaft ändern");
    expect(klaresWort("datencenter", "Nur unerledigte (15)")).toBe("Nur unerledigte Dokumente (15)");
    expect(klaresWort("lohnmonat", "LO setzen ✓")).toBe("Lohn freigeben ✓");
    expect(klaresWort("heute", "Was hier ansteht (2)")).toBe("Offene Punkte dieser Seite (2)");
    expect(klaresWort("lohnauto", "📥 Postfach")).toBe("📥 Lohn-Postfach");
  });
  it("nur der eigene Schirm, nur das ganze Wort", () => {
    expect(klaresWort("heute", "Klärung")).toBe("Klärung");
    expect(klaresWort("lohnauto", "Klärung der Woche")).toBe("Klärung der Woche");
    expect(klaresWort(null, "KW 52")).toBe("KW 52");
    expect(klaresWort("plan", "constructor")).toBe("constructor");
  });
  it("« Start » bleibt überall", () => { for (const t of [UEBERALL, ...Object.values(JE_SCHIRM)]) expect(Object.keys(t)).not.toContain("Start"); });
  it("ein neues Wort wird nicht noch einmal ersetzt", () => {
    for (const [v, t] of Object.entries(JE_SCHIRM)) for (const n of [...Object.values(t), ...Object.values(UEBERALL)]) expect(klaresWort(v, n), `${v} · ${n}`).toBe(n);
  });
  it("jedes alte Wort wird schnell erkannt, ein fremder Text nicht", () => {
    for (const t of [UEBERALL, ...Object.values(JE_SCHIRM)]) for (const o of Object.keys(t)) expect(kannKlar(o), o).toBe(true);
    expect(kannKlar("Musterstadt Gbf")).toBe(false);
  });
  it("ein Satz nennt den Knopf mit seinem neuen Namen", () => {
    expect(klaresZitat("plan", "Der Wochenplan misst sie über „Matrix füllen“.")).toBe("Der Wochenplan misst sie über „Entfernungen berechnen“.");
    expect(klaresZitat("heute", "„Matrix füllen“")).toBe("„Matrix füllen“");
  });
});
