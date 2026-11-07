// C.aud-notif · AUDIT-2 G1 — la pastille d'une Zentrale additionne TOUS ses écrans,
// mais le clic mène au seul écran de tête : « Kommunikation 7 » ouvre msgs, qui ne
// connaît pas les 7 Schichten non confirmées (unbest). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { menueZentrale } from "../../modules/gemeinsam/zentralen.js";
import { gruppenZaehler, menueZaehler } from "../../lib/menue.js";

const e = (id) => [id, id, ""];
const NAV = [["KOMMUNIKATION", ["msgs", "wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"].map(e)]];
const file = { unbest: 7 };

describe("G1 · le clic sur la pastille d'une Zentrale", () => {
  it("la tête est msgs et sa pastille dit 7", () => {
    const m = menueZentrale("msgs", NAV);
    expect(m.kopf).toBe(true);
    expect(gruppenZaehler(m.glieder, file, {}).zahl).toBe(7);
  });
  it("ROUGE aujourd'hui : l'écran ouvert par le clic porte au moins un des faits comptés", () => {
    const m = menueZentrale("msgs", NAV);
    const ziel = m.glieder[0];
    expect(ziel).toBe("msgs");
    expect(menueZaehler(ziel, file, {}).zahl || 0).toBeGreaterThan(0);
  });
});
