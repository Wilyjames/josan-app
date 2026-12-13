// N2 ÉCRANS (13.12.2026) — le bandeau « Quelle fehlt » ne montre plus de clé technique brute.
// Mesuré au banc navigateur (passe « panne ») : ~60 clés « state:notifstatus, state:tankbelegzuordnung, geo:9c95… »
// couvraient l'écran. Les sources nommées restent (4 au plus), les autres se comptent.
import { describe, it, expect } from "vitest";
import { quellenText } from "../../lib/quellenText.js";

describe("quellenText", () => {
  it("aucune clé brute ; les sans-nom se comptent", () => {
    const t = quellenText(["state:notifstatus", "geo:9c95441595", "state:tankbelegzuordnung", "app:stammdaten"]);
    expect(t).not.toMatch(/state:|geo:|_/);
    expect(t).toBe("Stammdaten, weitere Daten (3)");
  });
  it("quatre noms au plus, le reste compté ; les doublons regroupés (Chat (60))", () => {
    const t = quellenText(["app:stammdaten", "plan:index", "app:ui", "plan:week:07.12-13.12.26", "file:a", "foto:b", ...Array(60).fill(0).map((_, i) => "chat:" + i)]);
    expect(t.split(", ").length).toBe(5);
    expect(t).toMatch(/weitere Daten \(3\)$/);
    expect(quellenText(Array(60).fill(0).map((_, i) => "chat:" + i))).toBe("Chat (60)");
  });
  it("rien que des clés sans nom : un compte, jamais vide", () => {
    expect(quellenText(["state:x_y", "state:z"])).toBe("Daten (2)");
    expect(quellenText([])).toBe("");
  });
});
