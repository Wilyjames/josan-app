// M3.gf38 L1-L2 (13.11.2026) — Kontrolle je Abteilung : Ampel, décisions ouvertes, tuiles neuves.
import { describe, it, expect } from "vitest";
import { gfAbteilungsKontrolle, abteilungsAmpel, entscheidungenJeAbteilung, zusatzKacheln, NICHT_GEMESSEN, GF_PROFIL_SCHALTER } from "../gfKontrolle.js";
import { abteilungsKacheln } from "../logic.js";

describe("gf38 · Kontrolle je Abteilung", () => {
  it("garde les 8 tuiles existantes et ajoute QM, Unterkunft & Fahrten, Koordination", () => {
    const { kacheln } = gfAbteilungsKontrolle({});
    const rollen = kacheln.map((k) => k.rolle);
    for (const r of abteilungsKacheln({}).map((k) => k.rolle)) expect(rollen).toContain(r);
    for (const r of ["qm", "unterkunft", "teamleiter"]) expect(rollen).toContain(r);
    expect(kacheln.every((k) => typeof k.view === "string" && k.view)).toBe(true);
  });

  it("une tuile neuve sans données dit « nicht gemessen » et ne prend pas de couleur", () => {
    const qm = zusatzKacheln({}).find((k) => k.rolle === "qm");
    expect(qm.haupt).toBe(NICHT_GEMESSEN);
    expect(qm.farbe).toBe("");
    expect(abteilungsAmpel(qm, null)).toBe("");
  });

  it("compte les décisions par Abteilung propriétaire ; rot si une décision rouge attend", () => {
    const file = [
      { id: "a", besitzer: "verwaltung", schwere: "rot" },
      { id: "b", besitzer: "verwaltung", schwere: "orange" },
      { id: "c", besitzer: "fuhrpark", schwere: "orange" },
      { id: "d", schwere: "rot" },
    ];
    const je = entscheidungenJeAbteilung(file);
    expect(je.get("verwaltung")).toEqual({ offen: 2, rot: 1, orange: 1 });
    const { kacheln, gesamt } = gfAbteilungsKontrolle({}, file);
    const vw = kacheln.find((k) => k.rolle === "verwaltung");
    expect(vw.entscheidungenOffen).toBe(2);
    expect(vw.ampel).toBe("rot");
    expect(kacheln[0].ampel).toBe("rot");
    expect(gesamt).toBe("rot");
    expect(kacheln.find((k) => k.rolle === "fuhrpark").ampel).toBe("gelb");
  });

  it("une alarme de tuile donne gelb ; mesuré et calme donne gruen", () => {
    const { kacheln } = gfAbteilungsKontrolle({ qm: { abweichungenOffen: 2, massnahmenUeberfaellig: 0 }, koordination: { aufgabenUeberfaellig: 0, eskalationen: 0 } }, []);
    expect(kacheln.find((k) => k.rolle === "qm").ampel).toBe("gelb");
    expect(kacheln.find((k) => k.rolle === "teamleiter").ampel).toBe("gruen");
  });

  it("file non lue : entscheidungenGelesen=false, pas de faux zéro rassurant", () => {
    const { kacheln } = gfAbteilungsKontrolle({}, null);
    expect(kacheln.every((k) => k.entscheidungenGelesen === false)).toBe(true);
  });

  it("nom de l'interrupteur", () => expect(GF_PROFIL_SCHALTER).toBe("gf:profil_v2"));
});
