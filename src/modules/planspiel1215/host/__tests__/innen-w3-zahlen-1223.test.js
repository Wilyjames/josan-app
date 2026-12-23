// C2-PS-INNEN-W3 · 23.12.2026 — les chiffres de mes maisons = ceux de l'écran de l'app. Données inventées.
import { describe, it, expect } from "vitest";
import { kostenOffenAuszug, unbestaetigtAuszug } from "../innenW3Auszug1222.js";
import { offeneVorschlaege, kostenZuordnungListe } from "../../../statistik/logic.js";

describe("Kosten-Zuordnung : le même nombre que la pastille de l'écran", () => {
  const pos = [
    { id: "a", kategorie: "kraftstoff", bezeichnung: "Kraftstoff Muster (Vorschuss)", betrag: 1, datum: "2026-12-17" },
    { id: "b", kategorie: "material", bezeichnung: "Gitter", betrag: 2, baustelle: "Musterhof", datum: "2026-12-18" },
    { id: "c", kategorie: "material", bezeichnung: "Lampe", betrag: 3, baustelle: "Musterhof", datum: "2026-12-19" }];
  const decisions = { c: { status: "bestaetigt" } };
  it("l'avance d'un Kraftstoff est un coût, pas la paie", () => {
    const l = kostenOffenAuszug(kostenZuordnungListe({ kostenPositionen: pos, decisions, baustellen: ["Musterhof"] }));
    expect(l).toHaveLength(offeneVorschlaege(pos, decisions)); expect(l.map((x) => x.id).sort()).toEqual(["a", "b"]);
    expect(l.find((x) => x.id === "b").ziel).toBe("baustelle"); expect(l.find((x) => x.id === "a").ziel).toBe("alle");
  });
  it("la paie reste dehors", () => expect(kostenOffenAuszug([{ id: "p", status: "vorschlag", kategorie: "vorschuss", bezeichnung: "Vorschuss" }, { id: "q", status: "vorschlag", kategorie: "frei", bezeichnung: "Lohn" }])).toEqual([]));
});

describe("Bestätigungen : un vieux refus ne disparaît pas", () => {
  const e = (maId, tag) => ({ maId, name: maId, tag });
  it("la personne est là, comme sur l'écran, avec « noch zu prüfen »", () => {
    const l = unbestaetigtAuszug([{ maId: "m1", name: "m1", wartend: 2, gesamt: 3, abgelehnt: [] }], [e("m1", 0), e("m2", 1)], [e("m1", 0), e("m1", 1), e("m1", 2), e("m2", 1), e("m2", 2)]);
    expect(l.map((z) => [z.maId, z.wartend, z.unklar, z.gesamt])).toEqual([["m1", 2, 1, 3], ["m2", 0, 1, 2]]);
  });
});
