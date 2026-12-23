import { describe, it, expect } from "vitest";
import { heldSatz } from "../heldSatz.js";
describe("Mein Material: der Satz im Kopf (A4, 23.12.2026)", () => {
  it("« Alles sauber zurück. » nur, wenn gelesen und nichts offen", () => {
    expect(heldSatz({ gelesen: true })).toBe("Alles sauber zurück.");
    for (const k of ["bei", "unterwegs", "pruefung"]) expect(heldSatz({ gelesen: true, [k]: 1 })).toBe("Noch nicht alles zurück.");
    expect(heldSatz({ gelesen: false })).toBe("");
  });
});
