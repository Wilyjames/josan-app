// PLANSPIEL-3 · COUVERTURE (18.12, signalé par PLANSPIEL) : Baustelle, aperçu des Baustellen, Mitarbeiter et Profil portent le
// tampon des sources stand.quellen (« gelesen » | « nicht gelesen » | « fehler »), comme les autres intérieurs (_innen.js#standBauen).
import { describe, it, expect } from "vitest";
import { lesenInnenBaustelle, QUELLEN as BAU_Q } from "../baustelle.js";
import { lesenInnenMitarbeiter, QUELLEN as MA_Q } from "../mitarbeiter.js";
import { lesenProfilInnen, PROFIL_QUELLEN } from "../profil/kern.js";

const O = { profil: "chefin", heute: "2026-12-18", rechte: ["plan", "stamm", "dokumente"], namen: true };
const SCH = [{ datum: "2026-12-15", baustelle: "b1", ma: "m1", kasten: 0 }];
const Q = { baustellen: [{ id: "b1", name: "Nordring 12" }], mitarbeiter: [{ id: "m1", name: "Anna Muster" }], schichten: SCH, tagesberichte: { fehler: "rls" } };

const gueltig = (st, keys) => {
  expect(Object.keys(st.quellen).sort()).toEqual([...keys].sort());
  for (const v of Object.values(st.quellen)) expect(["gelesen", "nicht gelesen", "fehler"]).toContain(v);
};

describe("stand.quellen — le tampon des sources", () => {
  it("Baustelle : une entrée par source, lue / non lue / en erreur", () => {
    const r = lesenInnenBaustelle(Q, { ...O, ziel: "b1" });
    gueltig(r.stand, BAU_Q);
    expect(r.stand.quellen.schichten).toBe("gelesen");
    expect(r.stand.quellen.material).toBe("nicht gelesen");
    expect(r.stand.quellen.tagesberichte).toBe("fehler");
  });
  it("aperçu des Baustellen (sans ziel) : baustellen et schichten", () => {
    const r = lesenInnenBaustelle(Q, O);
    expect(r.uebersicht).toBe(true);
    expect(r.stand.quellen).toEqual({ baustellen: "gelesen", schichten: "gelesen" });
  });
  it("Mitarbeiter", () => {
    const r = lesenInnenMitarbeiter(Q, { ...O, ma: "m1" });
    gueltig(r.stand, MA_Q);
    expect(r.stand.quellen.schichten).toBe("gelesen");
    expect(r.stand.quellen.antraege).toBe("nicht gelesen");
  });
  it("Profil : dossiers, schalter", () => {
    const r = lesenProfilInnen({ schalter: {} }, { profil: "chefin", heute: "2026-12-18", ziel: "chefin" });
    expect(r.verweigert).toBeUndefined();
    expect(r.stand.quellen).toEqual({ dossiers: "nicht gelesen", schalter: "gelesen" });
    expect(Object.keys(r.stand.quellen)).toEqual([...PROFIL_QUELLEN]);
  });
});
