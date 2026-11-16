// 12.11.2026 · M1.ba-01 — FAUTE TERRAIN (trouvée par M1.ba-03b, bus …z2sz ; routée par M1 02:08Z) :
// « MEINE VORSCHÜSSE » (MaSonstigeAntraege.jsx) disait seulement « 300,00 € genehmigt » après une coupe partielle,
// alors que la cloche du même geste dit « 226,81 € wurde mit dem Gehalt am 15. verrechnet. Offen bleiben 73,19 € ».
// Le Mitarbeiter doit lire sur sa liste CE QUI EST RETENU et QUAND le reste est dû. Le texte se bâtit sur `abzugStand`
// (la même règle que la Verwaltung et le Lohn) — aucun chiffre ne change. Cas inventé.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as logic from "../logic.js";

const TEILWEISE = { id: "v1", typ: "vorschuss", betrag: 300, status: "genehmigt",
  abzuege: [{ monat: "2026-11", betrag: 226.81 }], abzugFaellig: "2026-12-15" };

describe("ba-01 · Meine Vorschüsse : la coupe et le reste se lisent", () => {
  it("coupe partielle : « 226,81 € abgezogen (11.2026) · 73,19 € offen — fällig 15.12.2026 »", () => {
    expect(typeof logic.vorschussAbzugText).toBe("function");
    expect(logic.vorschussAbzugText(TEILWEISE, "2026-11-20")).toBe("226,81 € abgezogen (11.2026) · 73,19 € offen — fällig 15.12.2026");
  });
  it("deux coupes, tout repris : les deux mois, aucun « offen »", () => {
    const a = { ...TEILWEISE, status: "abgezogen", abzuege: [{ monat: "2026-11", betrag: 226.81 }, { monat: "2026-12", betrag: 73.19 }] };
    expect(logic.vorschussAbzugText(a, "2026-12-20")).toBe("226,81 € abgezogen (11.2026) · 73,19 € abgezogen (12.2026)");
  });
  it("rien de coupé, ou pas un Vorschuss : pas de ligne", () => {
    expect(logic.vorschussAbzugText({ ...TEILWEISE, abzuege: [] }, "2026-11-20")).toBeNull();
    expect(logic.vorschussAbzugText({ id: "u", typ: "urlaub", status: "genehmigt" }, "2026-11-20")).toBeNull();
  });
  it("l'écran du Mitarbeiter la montre sous le motif (data-testid ma-vorschuss-abzug)", () => {
    const src = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../components/MaSonstigeAntraege.jsx"), "utf8");
    expect(src).toMatch(/data-testid="ma-vorschuss-abzug"[^]*vorschussAbzugText\(a\)|vorschussAbzugText\(a\)[^]*data-testid="ma-vorschuss-abzug"/);
  });
});
