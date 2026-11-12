// C.aud-notif · AUDIT-2 G1 — la pastille d'une Zentrale additionne TOUS ses écrans,
// mais le clic mène au seul écran de tête : « Kommunikation 7 » ouvre msgs, qui ne
// connaît pas les 7 Schichten non confirmées (unbest). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { menueZentrale, zentraleZiel } from "../../modules/gemeinsam/zentralen.js";
import { gruppenZaehler, menueZaehler } from "../../lib/menue.js";

const e = (id) => [id, id, ""];
// Ordre de le propriétaire 08.11 23:52Z : Mitteilungen (msgs) n'est plus un écran de la Zentrale ; Team (showroom) en est la tête. Même mécanisme.
const NAV = [["KOMMUNIKATION", ["showroom", "wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"].map(e)]];
const file = { unbest: 7 };

describe("G1 · le clic sur la pastille d'une Zentrale", () => {
  it("la tête est Team (showroom) et sa pastille dit 7", () => {
    const m = menueZentrale("showroom", NAV);
    expect(m.kopf).toBe(true);
    expect(gruppenZaehler(m.glieder, file, {}).zahl).toBe(7);
  });
  // B.notif 07.11 : correctif retenu = option 1 de l'audit (« le clic d'une tête
  // comptée ouvre le PREMIER écran qui porte un compte »). Le clic ne vise plus
  // `glieder[0]` mais `zentraleZiel(...)` ; l'assertion « ziel === msgs » décrivait
  // l'ancien chemin et tombe avec lui.
  it("ROUGE aujourd'hui : l'écran ouvert par le clic porte au moins un des faits comptés", () => {
    const m = menueZentrale("showroom", NAV);
    const ziel = zentraleZiel(m.glieder, (v) => menueZaehler(v, file, {}), "showroom");
    expect(ziel).toBe("unbest");
    expect(menueZaehler(ziel, file, {}).zahl || 0).toBeGreaterThan(0);
  });
  it("témoin : sans aucun compte, le clic ouvre la tête comme avant", () => {
    const m = menueZentrale("showroom", NAV);
    expect(zentraleZiel(m.glieder, (v) => menueZaehler(v, {}, {}), "showroom")).toBe("showroom");
  });
});
