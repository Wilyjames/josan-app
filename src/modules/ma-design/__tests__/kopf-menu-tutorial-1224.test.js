// 24.12.2026 — ordre du Chef : les écrans reviennent comme le 22.12. Le menu du portrait montre de nouveau « Tutorial », à côté de « Diese Seite erklären ».
import { describe, it, expect } from "vitest";
import { TUTORIAL_SEITE_CSS } from "../../../styles/tutorialSeite.js";

describe("Menu du portrait : « Tutorial » est là", () => {
  it("aucune règle de la feuille ne cache la ligne du menu", () => {
    const regeln = TUTORIAL_SEITE_CSS.split("}").filter((r) => r.includes("ma-tutorial") && /display\s*:\s*none/.test(r));
    expect(regeln.length).toBe(1);
    expect(regeln[0]).toContain(".mahead-r:has(.tut-anstoss) .iconbtn");
    expect(regeln.join()).not.toContain(".mx-row");
  });
});
