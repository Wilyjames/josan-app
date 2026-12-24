// Fuhrpark, serveur coupé : « ✓ gespeichert » ne se dit pas tant que le geste est encore sur l'appareil (24.12.2026)
import { describe, it, expect, vi } from "vitest";
let offen = [];
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => offen }));
const { fz4Toast } = await import("../fzIkon.jsx");
const text = (x) => (typeof x === "string" ? x : JSON.stringify(x.props.children));

describe("fz4Toast", () => {
  it("nichts wartet: der Satz wie immer", () => { offen = []; expect(text(fz4Toast("✓", "Zuordnung gespeichert"))).toContain("Zuordnung gespeichert"); });
  it("der Fuhrpark wartet auf dem Gerät: « Noch nicht gesendet », kein « gespeichert », kein « benachrichtigt »", () => {
    offen = [{ key: "state:fuhrpark" }]; const t = text(fz4Toast("✓", "Fahrzeug zugeordnet — der Mitarbeiter wurde benachrichtigt"));
    expect(t).toContain("Noch nicht gesendet"); expect(t).not.toMatch(/zugeordnet|benachrichtigt|✓/);
  });
  it("etwas anderes wartet, ein PDF oder ein Fehler: unverändert", () => {
    offen = [{ key: "state:ln" }]; expect(text(fz4Toast("✓", "ADAC gespeichert"))).toContain("ADAC gespeichert");
    offen = [{ key: "state:fuhrpark" }]; expect(text(fz4Toast("✓", "x.pdf", { nurHier: true }))).toContain("x.pdf"); expect(text(fz4Toast("⚠", "Achtung"))).toContain("Achtung");
  });
});
