// ============================================================
//  I163k (compte 2, 19.12.2026) — CONCORDANCE de la table relevée de _rechte.js avec le standard du code.
//  _rechte.js n'importe plus rechteKatalog.js (paie dans le graphe). Ce banc, lui, recalcule l'ancien standardZeilen()
//  (VERLAUF_RECHT de sicht.js × standardRollen de rechteKatalog.js × DROLE_ZU_ROLLE) avec les modules de paie remplacés par
//  vi.mock (noms relevés chez les importeurs : rechte.js:15, roles.js:1, backendFlag.js:413), et exige l'égalité EXACTE, ordre compris.
//  Il rougit dès qu'un droit du Verlauf ou un rôle standard change : relever alors la table (voir l'en-tête de _rechte.js).
//  Preuve sans paie : node --import paie-garde.wache.mjs → « [wache] … 0 paie ».
// ============================================================
import { describe, it, expect, vi } from "vitest";
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413
vi.mock("../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { DROLE_ZU_ROLLE } from "../../../../lib/rechteSpeicher.js";
import { standardRollen } from "../../../../lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "../sicht.js";
import { standardZeilen, STANDARD_TABELLE } from "./_rechte.js";

const berechnet = () => {
  const z = [];
  for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht });
  return z;
};
describe("_rechte.js — table relevée = standard du code", () => {
  it("mêmes lignes, même ordre (140)", () => {
    expect(standardZeilen()).toEqual(berechnet());
    expect(standardZeilen()).toHaveLength(140);
  });
  it("aucune ligne de paie ; tous les droits du Verlauf sont couverts", () => {
    expect(standardZeilen().filter((x) => /lohn/i.test(x.permission))).toEqual([]);
    expect(STANDARD_TABELLE.map(([p]) => p)).toEqual([...new Set(Object.values(VERLAUF_RECHT).flat())].filter((p) => berechnet().some((x) => x.permission === p)));
  });
  it("_rechte.js n'importe ni rechteKatalog, ni roles, ni sicht, ni aucun module de paie (lecture du texte)", async () => {
    const fs = await import("node:fs");
    const t = fs.readFileSync(new URL("./_rechte.js", import.meta.url), "utf8");
    const importe = [...t.matchAll(/^import[^;]*from\s+"([^"]+)"/gm)].map((m) => m[1]);
    expect(importe).toEqual(["../../../../lib/akteurKarte.js", "../../../../lib/rechteSpeicher.js"]);
  });
});
