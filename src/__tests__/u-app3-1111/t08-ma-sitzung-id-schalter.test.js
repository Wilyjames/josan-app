// T-08 (audit transverse, MAJEURE) — la session Mitarbeiter porte l'id de la fiche ;
// la vue MA lit par id derrière read_from["auth:ma_sitzung_id"] (AUS = par nom, comme avant).
// Le repli par nom ne vaut qu'en l'absence d'id. Fiche : docs/schalter/auth-ma-sitzung-id.md.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { maByName } from "../../lib/lohn.js";

const app = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8");
const FICHES = { mitarbeiter: [{ id: "a", name: "Testa Muster" }, { id: "b", name: "Testa Muster" }] };

function meVon(schalter, maId, name) {
  const m = app.slice(app.indexOf("function MA({data:weltRoh")).match(/\n {2}const me=(.*?);[^\n]*\n/);
  expect(m, "ligne `const me=` de MA").toBeTruthy();
  // eslint-disable-next-line no-new-func
  return new Function("authSchalterAn", "maByName", "data", "maId", "name", `return (${m[1]});`)(
    (k) => k === "auth:ma_sitzung_id" && schalter, maByName, { stammdaten: FICHES }, maId, name);
}

describe("T-08 · la session Mitarbeiter désigne une fiche, pas un nom", () => {
  it("témoin : maByName rend le premier homonyme", () => {
    expect(maByName(FICHES, "Testa Muster").id).toBe("a");
  });
  it("chaque setSession({role:\"ma\"…}) porte l'id de la fiche", () => {
    const sites = [...app.matchAll(/setSession\(\{role:"ma",([^}]*)\}/g)].map((m) => m[1]);
    expect(sites.length).toBeGreaterThanOrEqual(6);
    expect(sites.filter((s) => !/\b(maId|mitarbeiterId|id)\s*:/.test(s)), "points d'entrée sans id").toEqual([]);
  });
  it("la vue MA reçoit l'id de la session", () => {
    expect(app).toMatch(/<MA \{\.\.\.shared\} name=\{session\.name\} kontoId=\{\(account&&account\.id\)\|\|null\} konto=\{account\|\|null\} maId=\{session\.maId\|\|null\}/);
    expect(app).toMatch(/function MA\(\{data:weltRoh,name,maId,/);
  });
  it("AN : l'homonyme b lit SA fiche", () => {
    expect(meVon(true, "b", "Testa Muster").id).toBe("b");
  });
  it("AN sans id : repli par nom", () => {
    expect(meVon(true, null, "Testa Muster").id).toBe("a");
  });
  it("AUS : par nom, comme avant", () => {
    expect(meVon(false, "b", "Testa Muster").id).toBe("a");
  });
});
