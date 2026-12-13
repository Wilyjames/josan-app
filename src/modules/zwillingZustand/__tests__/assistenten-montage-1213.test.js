// ============================================================
//  Z1-HF4 (13.12.2026) — audit A l. 190 : « aucun banc ne tient les 9 points de montage ». Ce banc les tient.
//  Lecture des sources seulement (aucun rendu, aucune clé allumée) :
//   ① chaque assistant publie depuis son écran, sous son nom, avec son constructeur (et la clé qui le garde)
//   ② les noms sont uniques et acceptés par le serveur (^[a-z0-9_]{2,60}$)
//   ③ Lohn-Prüfassistent : `lohnPruefKonstate` existe et reste SANS appelant hors bancs — l'écran qui tient ces points est
//      celui de la paie (src/modules/lohn/**, intouchable) ; le jour où il sera branché, ce cas rougira et devra être revu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const MONTAGE = [
  ["src/modules/ln/components/LnPruefPanel.jsx", /useAssistentMelden\("ln_pruefscore", lnPruefscoreKonstate,/],
  ["src/modules/ln/components/LnPostfach.jsx", /useAssistentMelden\("ln_postfach_radar", postfachRadarKonstate,/],
  ["src/modules/kraftstoff/components/LeitstandAnfragen.jsx", /useSinnMelden\("kraftstoff_plausibilitaet", plausibilitaetKonstate/],
  ["src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", /useSinnMelden\("fahrgemeinschaft_probleme", fahrgemeinschaftKonstate/],
  ["src/modules/unterkunft/components/UnterkunftWaechter.jsx", /sinnAbgleichen\("unterkunft_bedarf", unterkunftKonstate,/],
  ["src/modules/unterkunft/components/UnterkunftWaechter.jsx", /sinnAbgleichen\("unterkunft_leerstand", \(f\) => leerstandKonstate\(f, heute\),/],
  ["src/modules/material/components/MaterialWaechter.jsx", /useSinnMelden\("material_nachbestell_radar",/],
  ["src/modules/statistik/components/WirtschaftCockpit.jsx", /useSinnMelden\("statistik_entscheidungen",/],
  ["src/modules/notation/components/StellungnahmeBereich.jsx", /useSinnMelden\("notation", notationKonstate/],
  ["src/modules/projektierung/components/SchichtProjektierung.jsx", /useSinnMelden\("projektierung_besetzung",/],
];

describe("l. 190 · les points de montage des assistants", () => {
  it("① chaque écran publie sous son nom, importé de zwillingZustand/assistenten.js", () => {
    for (const [f, re] of MONTAGE) {
      const src = readFileSync(f, "utf8");
      expect(src, f).toMatch(re);
      expect(src, f).toMatch(/from "(\.\.\/)+zwillingZustand\/assistenten\.js"/);
    }
  });
  it("② noms uniques, au format du serveur", () => {
    const namen = MONTAGE.map(([, re]) => /"([a-z0-9_]+)"/.exec(re.source)[1]);
    expect(new Set(namen).size).toBe(namen.length);
    for (const n of namen) expect(n).toMatch(/^[a-z0-9_]{2,60}$/);
  });
  // Z1 13.12 : exception ÉTROITE pour la ligne 155 (ordre de la propriétaire, ca125fb7a6) — un seul appelant permis,
  // le pont lohnPruefung.js, qui ne lit que les points déjà affichés et n'importe AUCUN calcul de paie (témoins ci-dessous).
  it("③ Lohn-Prüfassistent : un seul appelant, le pont de la ligne 155, sans aucun calcul de paie — limite nommée", () => {
    expect(readFileSync("src/modules/zwillingZustand/assistenten.js", "utf8")).toMatch(/export function lohnPruefKonstate\(/);
    const treffer = execFileSync("git", ["grep", "-l", "lohnPruefKonstate", "--", "src"], { encoding: "utf8" }).split("\n").filter(Boolean)
      .filter((f) => !/__tests__\//.test(f) && f !== "src/modules/zwillingZustand/assistenten.js");
    expect(treffer).toEqual(["src/modules/zwillingZustand/lohnPruefung.js"]);
    const bruecke = readFileSync("src/modules/zwillingZustand/lohnPruefung.js", "utf8");
    const importe = [...bruecke.matchAll(/^import[^;]*from\s+["']([^"']+)["']/gm)].map((m) => m[1]).sort();
    expect(importe).toEqual(["../../data/backendFlag.js", "../lohn/pruefassistent.js", "./assistenten.js", "./kurzHash.js"].sort());
    expect(bruecke).toMatch(/import \{ PRUEF_URSACHE \} from "\.\.\/lohn\/pruefassistent\.js"/);
    expect(bruecke).not.toMatch(/lohnsaetze|berechne|lohn\.js|src\/lib\/lohn/i);
  });
});
