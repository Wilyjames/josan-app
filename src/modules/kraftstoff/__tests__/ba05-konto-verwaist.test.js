// BA-05 · INVARIANTS l.173 (TEST 52, IDENTITY) : un compte carburant dont l'id
// n'est plus dans sd.mitarbeiter s'affichait SANS NOM (l'id brut) et sans
// alerte dans MITARBEITER-KONTEN. Données inventées.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { saldenListe } from "../logic.js";

const bewegungen = [{ id: "b1", maId: "22zxqsj", betrag: -6.98, createdAt: "2026-08-18T10:00:00Z" },
  { id: "b2", maId: "ma-erika", betrag: -1, createdAt: "2026-08-18T10:00:00Z" }];
const mitarbeiter = [{ id: "ma-erika", name: "Erika Beispiel" }];

describe("saldenListe · compte orphelin", () => {
  it("le nom vient des Stammdaten même sans Anfrage", () => {
    const l = saldenListe({ anfragen: [], bewegungen, konten: {}, mitarbeiter });
    expect(l.find((s) => s.maId === "ma-erika").name).toBe("Erika Beispiel");
  });
  it("l'id absent des Stammdaten est marqué verwaist", () => {
    const l = saldenListe({ anfragen: [], bewegungen, konten: {}, mitarbeiter });
    expect(l.find((s) => s.maId === "22zxqsj").verwaist).toBe(true);
    expect(l.find((s) => s.maId === "ma-erika").verwaist).toBe(false);
  });
  it("sans liste de Stammdaten, on ne crie pas (le doute ne marque pas)", () => {
    const l = saldenListe({ anfragen: [], bewegungen, konten: {} });
    expect(l.every((s) => !s.verwaist)).toBe(true);
  });
  it("l'écran passe mitarbeiter et montre la puce", () => {
    const v = fs.readFileSync(new URL("../components/LeitstandBelege.jsx", import.meta.url), "utf8");
    const k = fs.readFileSync(new URL("../components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");
    expect(v).toMatch(/\{ \.\.\.lt, mitarbeiter \}/);   // reprise 19.11 : derrière la clé AUS…
    expect(v).toContain("kraftstoff:konto_verwaist_1119");   // …kraftstoff:konto_verwaist_1119 (AUS = saldenListe(lt), comme avant)
    expect(v).toMatch(/s\.verwaist && /);
    expect(k).toMatch(/<LeitstandBelege lt=\{lt\}[^>]*mitarbeiter=\{mitarbeiter\}/);
  });
});
