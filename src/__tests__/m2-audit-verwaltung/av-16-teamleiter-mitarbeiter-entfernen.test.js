// M2.audit-verwaltung · AV-16 (banc .rouge de m2/audit-verwaltung-1111 @142acb93bf, transposé par A.u-app1 dans lotc-fusion).
// Faute : l'écran Stammdaten ouvrait « × » (Mitarbeiter entfernen) à stammGruppeDarf("mitarbeiter") — Teamleiter compris —
// puis la cascade `{nurPruefen:true}` (App.jsx:18646) se faisait refuser par la porte (domaine « verwaltung ») : toast d'erreur.
// Correction (lot C P019, gardée par u-app1) : le bouton s'ouvre à `!maDarf||!personalaktenDarf`, personalaktenDarf =
// darfSchreiben("verwaltung") — la MÊME porte que mitarbeiterEntfernt. TRANSPOSITION : `knopf` est lu sur la VRAIE garde du
// bouton (App.jsx, ancre verwaltung-stamm-mitarbeiter-entfernen) au lieu de la seule règle lib ; l'assertion est INCHANGÉE,
// et le banc joue toujours (plus de skipIf VERW_ROUGE), sur cinq profils au lieu d'un. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { stammGruppeDarf, darfSchreiben } from "../../lib/roles.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const zDel = APP.find((l) => l.includes('data-anker="verwaltung-stamm-mitarbeiter-entfernen"'));
const garde = /onClick=\{\(\)=>del\(i\)\} disabled=\{([^}]*)\}/.exec(zDel || "");
const zDarf = APP.find((l) => l.includes("const schreibRechte=(sd&&sd.schreibrechte)||null; const stammDarf="));
const personal = /personalaktenDarf=(darfSchreiben\([^)]*\))/.exec(zDarf || "");
function knopfOffen(drole) {
  const schreibRechte = null;
  const maDarf = stammGruppeDarf("mitarbeiter", drole, schreibRechte);
  const personalaktenDarf = new Function("darfSchreiben", "drole", "schreibRechte", `return ${personal[1]};`)(darfSchreiben, drole, schreibRechte);
  return !new Function("maDarf", "personalaktenDarf", `return ${garde[1]};`)(maDarf, personalaktenDarf);
}

describe("AV-16 — bouton « Mitarbeiter entfernen » et porte de la cascade disent la même chose", () => {
  afterEach(() => setVerlaufAkteur(null));
  it("la garde du bouton et la règle personalaktenDarf sont lues dans App.jsx", () => {
    expect(garde && garde[1]).toContain("personalaktenDarf");
    expect(personal && personal[1]).toContain("darfSchreiben(");
  });
  for (const drole of ["teamleiter", "einsatzleiter", "verwaltung", "chefin", "master"]) {
    it(`${drole} : le bouton et la porte de la cascade disent la même chose`, async () => {
      setDemo(true);
      const knopf = knopfOffen(drole);
      setVerlaufAkteur({ name: "Erfunden " + drole, drole });
      let tuer = true;
      try { await verwaltungRepository.mitarbeiterEntfernt("m-erf", "Erfunden " + drole, "Erfunden Max", "Austritt", { nurPruefen: true }); }
      catch { tuer = false; }
      expect({ knopf, tuer }).toEqual({ knopf, tuer: knopf });
    });
  }
});
