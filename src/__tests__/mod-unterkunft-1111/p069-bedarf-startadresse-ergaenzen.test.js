// P069 (mineure du parcours 069) — Neue Anfragen : la pastille dit
// « Startadresse ergänzen » quand c'est la Startadresse du Mitarbeiter qui
// manque (la Baustelle a son adresse), comme le panneau Entscheidung.
import { describe, it, expect } from "vitest";
import { ukBedarf, bedarfStatusKurz } from "../../modules/unterkunft/ukBedarf.js";

const KURZ = { offen: "ohne Bett", pruefen: "Adresse fehlt", versorgt: "versorgt", ohne_bedarf: "kein Bedarf" };
const woche = (pers) => [{ monday: "2026-11-16", blocks: [{ titles: ["BÜ Erfunden", "", "", "", "", "", ""], addr: "Bahnhofstr. 1, 69168 Wiesloch",
  days: [{ status: "" }], pers: [{ perDay: [{ gemeldet: pers }] }] }] }];

describe("P069 · pastille d'une Anfrage", () => {
  it("Startadresse manquante, Baustelle connue → « Startadresse ergänzen » (chaîne réelle ukBedarf)", () => {
    const l = ukBedarf({ kw: "2026-W47", weeks: woche("Testa Muster"), mitarbeiter: [{ id: "m1", name: "Testa Muster", start: "" }] });
    const p = l.personen.find((x) => x.name === "Testa Muster");
    expect(p.status).toBe("pruefen");
    expect(p.fehlt).toEqual(["Startadresse"]);
    expect(bedarfStatusKurz(p, KURZ)).toBe("Startadresse ergänzen");
  });
  it("adresse de la Baustelle manquante → reste « Adresse fehlt »", () => {
    expect(bedarfStatusKurz({ status: "pruefen", fehlt: ["Baustellen-Adresse"] }, KURZ)).toBe("Adresse fehlt");
    expect(bedarfStatusKurz({ status: "pruefen", fehlt: ["Baustellen-Adresse", "Startadresse"] }, KURZ)).toBe("Adresse fehlt");
  });
  it("les autres statuts gardent leur mot", () => {
    expect(bedarfStatusKurz({ status: "offen", fehlt: ["Startadresse"] }, KURZ)).toBe("ohne Bett");
    expect(bedarfStatusKurz({ status: "versorgt", fehlt: [] }, KURZ)).toBe("versorgt");
  });
});
