// T43 (12.11, A.chef-uniques) — la loupe passe le profil actif (`drole`) et la
// fiche du compte (`mitarbeiterId`) à sucheAlles, de la coque jusqu'à la lib.
// Sans eux, avec suche:antraege_recht AN, la loupe ne trouverait AUCUN Antrag
// (④ du banc lib). AUS : la lib ignore ces deux champs, rien ne change.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";

const lire = (p) => fs.readFileSync(path.resolve(__dirname, "../..", p), "utf8");
const LUPE = lire("components/GlobalSearch.jsx");
const APP = lire("legacy/App.jsx");

describe("T43 · la loupe transmet drole et mitarbeiterId", () => {
  it("① GlobalSearch reçoit drole et mitarbeiterId en props (défaut null)", () => {
    const kopf = LUPE.slice(LUPE.indexOf("export default function GlobalSearch("), LUPE.indexOf(") {", LUPE.indexOf("export default function GlobalSearch(")));
    expect(kopf).toMatch(/\bdrole = null\b/);
    expect(kopf).toMatch(/\bmitarbeiterId = null\b/);
  });
  it("② l'objet passé à sucheAlles et les dépendances du useMemo les contiennent", () => {
    const i = LUPE.indexOf("sucheAlles(q, {");
    expect(i).toBeGreaterThan(0);
    const obj = LUPE.slice(i, LUPE.indexOf("})", i));
    expect(obj).toMatch(/\bdrole\b/);
    expect(obj).toMatch(/\bmitarbeiterId\b/);
    const deps = LUPE.slice(LUPE.indexOf("[q,", i), LUPE.indexOf("],", i));
    expect(deps).toMatch(/\bdrole\b/);
    expect(deps).toMatch(/\bmitarbeiterId\b/);
  });
  it("③ la coque passe le profil actif et la fiche du compte, une seule loupe", () => {
    expect((APP.match(/<GlobalSearch /g) || []).length).toBe(1);
    const tag = APP.slice(APP.indexOf("{sucheOpen&&<GlobalSearch"), APP.indexOf("\n", APP.indexOf("{sucheOpen&&<GlobalSearch")));
    expect(tag).toMatch(/ drole=\{drole\}/);
    expect(tag).toMatch(/ mitarbeiterId=\{props\.account\?\.mitarbeiter_id\|\|null\}/);
  });
  it("④ bout à bout (AN forcé) : un MA ne trouve que son Antrag ; AUS forcé : les deux", () => {
    const antraege = [
      { id: "a1", mitarbeiterId: "m-demo-1", name: "VT2609 Mitarbeiter (Demo)", typ: "sonstiges", detail: "Ersatzteil Kiste" },
      { id: "a2", mitarbeiterId: "m-demo-2", name: "VT2609 Kollege (Demo)", typ: "sonstiges", detail: "Ersatzteil Werkzeug" },
    ];
    const ids = (r) => r.filter((x) => x && x.id && String(x.id).includes("a")).length;
    const an = sucheAlles("Ersatzteil", { antraege, antraegeRecht: true, drole: "mitarbeiter", mitarbeiterId: "m-demo-1" });
    const aus = sucheAlles("Ersatzteil", { antraege, antraegeRecht: false, drole: "mitarbeiter", mitarbeiterId: "m-demo-1" });
    expect(JSON.stringify(an)).toContain("Kiste");
    expect(JSON.stringify(an)).not.toContain("Werkzeug");
    expect(JSON.stringify(aus)).toContain("Werkzeug");
    expect(ids(aus)).toBeGreaterThanOrEqual(ids(an));
  });
});
