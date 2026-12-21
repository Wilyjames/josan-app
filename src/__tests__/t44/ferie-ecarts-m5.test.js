// ============================================================
//  T44 · 50er (16.11.2026, DIAG) — les 2 écarts « fériés » trouvés par M5
//  (travail/M5/T44/FERIE-LIEU-TRAVAIL.md). MESURÉS au code 8b2c35a640 :
//  aucun des deux ne change un chiffre de la production. Pas de correctif (rien
//  ne change de comportement) ; ce banc ÉPINGLE pourquoi, et rougit le jour où
//  l'hypothèse tombe.
//  ① antraege/logic.js:992 `antragFeiertage` — secours `deutscheFeiertage(j)`
//     SANS sd quand la liste n'est pas passée. Les deux appelants (AntragModal,
//     App.jsx) passent `sd ? feiertageZeitraum(sd, von, bis) : null` : le secours
//     ne sert que SANS Stammdaten, et il rend alors EXACTEMENT ce que
//     feiertageZeitraum(null, …) rendrait (pas de liste maison sans sd).
//  ② lohn/stundenzettelRegel.js:57 — fériés 2026 écrits en dur. C'est l'ORACLE
//     des Stundenzettel papier (Hessen 2026 AVEC Fronleichnam), lu seulement par
//     2 bancs ; aucun fichier de l'app ne l'importe.
// ============================================================
import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import fs from "node:fs";
import { antragSpanne } from "../../modules/antraege/logic.js";
import { feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { deutscheFeiertage, ZUSCHLAG_DEF } from "../../lib/lohn.js";
import { STUNDENZETTEL_REGELN } from "../../modules/lohn/stundenzettelRegel.js";

const SPANNEN = [["2026-05-01", "2026-06-10"], ["2026-01-01", "2026-12-31"], ["2027-05-20", "2027-06-05"],
  ["2028-12-20", "2029-01-10"], ["2030-05-01", "2030-06-30"], ["2026-10-03", "2026-10-03"]];

describe("① antragFeiertage : le secours sans sd = le chemin de la maison sans sd", () => {
  it.each(SPANNEN)("%s → %s : antragSpanne(…, null) = antragSpanne(…, feiertageZeitraum(null, …))", (v, b) => {
    expect(antragSpanne(v, b, null)).toEqual(antragSpanne(v, b, feiertageZeitraum(null, v, b)));
  });
  it("avec des Stammdaten, la liste MAISON est celle qui compte (un jour ajouté retire un Arbeitstag)", () => {
    const sd = { zuschlaege: { feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-06-04"] } };
    const ohne = antragSpanne("2026-06-01", "2026-06-05", feiertageZeitraum({ zuschlaege: { feiertage: ZUSCHLAG_DEF.feiertage } }, "2026-06-01", "2026-06-05"));
    const mit = antragSpanne("2026-06-01", "2026-06-05", feiertageZeitraum(sd, "2026-06-01", "2026-06-05"));
    expect(ohne.arbeitstage - mit.arbeitstage).toBe(1);
  });
  it("les appelants passent la liste de la maison dès qu'il y a des Stammdaten (sinon ① deviendrait un vrai écart)", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const aufrufe = [...app.matchAll(/antragSpanne\(([^)]*\))/g)].map((m) => m[1]);
    expect(aufrufe.length).toBe(2);
    for (const a of aufrufe) expect(a).toMatch(/^von,bis,sd\?feiertageZeitraum\(sd,von,bis\)/);
    const andere = execSync("git grep -l 'antragSpanne(' -- src ':!src/__tests__' ':!**/__tests__/**'", { encoding: "utf8" }).trim().split("\n").sort();
    expect(andere).toEqual(["src/legacy/App.jsx", "src/modules/antraege/logic.js"]);
  });
});

describe("② stundenzettelRegel : l'oracle papier, pas l'app", () => {
  it("aucun fichier de l'app n'importe stundenzettelRegel (seulement des bancs)", () => {
    const l = execSync("git grep -l 'stundenzettelRegel' -- src scripts", { encoding: "utf8" }).trim().split("\n");
    // 21.12 (C2-ROUGES-SUITE) : seul un fichier de CODE importe ; v2/recette/cssverdict/paieNamen.json (6a6fd767b4b) n'est qu'une liste de noms.
    expect(l.filter((f) => !/__tests__/.test(f) && f !== "src/modules/lohn/stundenzettelRegel.js" && /\.(m?[jt]sx?|cjs)$/.test(f))).toEqual([]);
  });
  it("sa liste 2026 = le calendrier de l'app 2026 + Fronleichnam (04.06), rien d'autre", () => {
    expect([...STUNDENZETTEL_REGELN.feiertage].sort()).toEqual([...deutscheFeiertage(2026), "2026-06-04"].sort());
  });
  it("elle ne couvre QUE 2026 : un banc qui la poserait sur 2027 n'aurait aucun férié (à savoir avant de l'étendre)", () => {
    expect(STUNDENZETTEL_REGELN.feiertage.every((d) => d.startsWith("2026-"))).toBe(true);
  });
});
