// m1/ba-04-chantier-1111 (11.11.2026) — ERREUR VUE au navigateur (local, 390 et 1440 px, profil GF) :
//  Dokumentation › Abteilung « Projektmanagement » › « Inhalt anzeigen » → « Budget undefined » (deux fois).
//  Cause : dokumentation/buecher/projekte.js lit `p.name` / `p.nummer` ; un projet de la porte
//  (projekte/repository.js `liste`, via LESER.projekte) porte `titel` / `pnr`. Le livre titrait donc chaque
//  projet par son id, écrivait « Budget undefined », triait sur undefined, et un Fokus « Kaiserslautern »
//  ne trouvait jamais le projet. Un projet ARCHIVÉ (sans `status`) passait pour « laufend ».
//  Attendu : le livre lit la forme réelle (titel/pnr ; archiviert) ; l'ancienne forme (name/nummer/status) reste lue.
//  Données inventées.
import { describe, it, expect } from "vitest";
import { projektbuch } from "../buecher/projekte.js";

const spanne = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const echt = { id: "pj_x1", titel: "BA04 Hbf (erfunden)", pnr: "P-404", kunde: "BA04 Kunde", budget: { gesamt: 1000 }, angelegt: "2026-11-03T08:00:00Z", ts: "2026-11-03T08:00:00Z", baustellen: [], anrs: [] };
const bau = (projekte, o = {}) => projektbuch({ projekte, nachtraege: [], kataloge: {}, weeks: [] }, { spanne, jetzt: new Date("2026-11-11T12:00:00Z"), ...o }).buch;
const texte = (b) => JSON.stringify(b);

describe("D1 · le livre Projektmanagement lit les projets tels que la porte les rend", () => {
  it("titel/pnr → « Budget BA04 Hbf (erfunden) », jamais « undefined » ni l'id", () => {
    const b = bau([echt]);
    expect(texte(b)).not.toContain("undefined");
    expect(b.objekte[0].titel).toBe("BA04 Hbf (erfunden)");
    expect(b.objekte[0].bloecke.some((x) => x.titel === "Budget BA04 Hbf (erfunden)")).toBe(true);
    expect(texte(b)).toContain("P-404");
  });
  it("Fokus sur le titre ou sur la Projekt-Nr. trouve le projet", () => {
    expect(bau([echt], { fokus: "BA04 Hbf" }).objekte).toHaveLength(1);
    expect(bau([echt], { fokus: "P-404" }).objekte).toHaveLength(1);
  });
  it("témoin : l'ancienne forme (name/nummer) reste lue", () => {
    const b = bau([{ id: "p1", name: "Alt (erfunden)", nummer: "N-1", status: "laufend", budget: { gesamt: 0 }, createdAt: "2026-11-02T08:00:00" }]);
    expect(b.objekte[0].titel).toBe("Alt (erfunden)");
  });
});
