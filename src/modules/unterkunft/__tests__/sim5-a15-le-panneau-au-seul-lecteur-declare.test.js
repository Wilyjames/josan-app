// ============================================================
//  SIM5 — TRAIN 5 · A15, VOLET ③ : LE PANNEAU « UNTERKUNFT SUCHEN » N'EST
//  MONTRE QU'AU LECTEUR QUE LE MODULE DECLARE.
//
//  CE QUE LA RELECTURE DU LOT B A MESURE (9566e33a9, trouvaille 3) :
//  `UK_SUCHE_LESER = ["unterkunft"]` et `an: "dispo:unterkunft"` — mais ni
//  `SucheAufgabenTafel` ni le cablage de `UnterkunftBereich` ne portaient de
//  garde de profil (0 occurrence), et la vue « unterkunft » est tenue par
//  HUIT profils. « Une tache adressee a UN profil s'affiche a HUIT. »
//  La coordination a tranche (ordre du train 5) : le panneau n'est montre
//  qu'au LECTEUR DECLARE.
//
//  LA GARDE LIT LA DECLARATION, ELLE NE LA RECOPIE PAS : `sucheSichtbarFuer`
//  interroge `UK_SUCHE_LESER`, et le jour ou un second lecteur y entre, le
//  panneau s'ouvre chez lui sans qu'une ligne d'ecran change.
//
//  ET LE 1:1 : `UnterkunftBereich.jsx` est cite par ligne dans tout le
//  depot. La garde REMPLACE l'expression de la l.327 et l'import de la l.17 ;
//  le fichier garde ses 362 lignes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as PF from "../planFreigabe.js";
import { profileMitAnsicht } from "../../../lib/roles.js";

const RACINE = join(import.meta.dirname, "..", "..", "..", "..");
const COCKPIT = join(RACINE, "src", "modules", "unterkunft", "components", "UnterkunftBereich.jsx");

const sichtbar = (drole) => {
  expect(typeof PF.sucheSichtbarFuer, "planFreigabe.js ne rend pas encore `sucheSichtbarFuer`").toBe("function");
  return PF.sucheSichtbarFuer(drole);
};

describe("A15 ③ — la garde lit le lecteur declare", () => {
  it("① le temoin de la relecture : la vue « unterkunft » est tenue par HUIT profils", () => {
    const huit = profileMitAnsicht("unterkunft");
    expect(huit.slice().sort()).toEqual(["chefin", "einsatzleiter", "fahrgemeinschaft", "master",
      "qm", "teamleiter", "unterkunft", "verwaltung"]);
    expect(PF.UK_SUCHE_LESER).toEqual(["unterkunft"]);
  });

  it("② le panneau s'ouvre au lecteur declare, et se ferme aux sept autres", () => {
    for (const drole of profileMitAnsicht("unterkunft"))
      expect(sichtbar(drole), `profil ${drole}`).toBe(PF.UK_SUCHE_LESER.includes(drole));
    expect(sichtbar("unterkunft")).toBe(true);
  });

  it("③ un profil absent, vide ou inconnu ne voit rien — on ne devine pas", () => {
    expect(sichtbar(undefined)).toBe(false);
    expect(sichtbar("")).toBe(false);
    expect(sichtbar("gibtsnicht")).toBe(false);
    expect(sichtbar(" unterkunft "), "le profil se compare propre, comme partout").toBe(true);
  });
});

describe("A15 ③ — le cablage du cockpit passe par la garde, en 1:1", () => {
  const SRC = readFileSync(COCKPIT, "utf8");
  const lignes = SRC.split("\n");

  it("④ les taches ne sont composees QUE pour le lecteur declare", () => {
    const l = lignes.find((x) => x.includes("sucheAufgaben={"));
    expect(l, "le cockpit ne passe plus les taches a l'ecran").toBeTruthy();
    expect(l, "aucune garde de profil sur les taches de recherche").toMatch(/sucheSichtbarFuer\(drole\)/);
    // LA GARDE EN TETE DE L'EXPRESSION, et rien qui la contourne : une garde
    // appelee puis neutralisee (`|| true`, un ternaire inverse) passerait
    // l'assertion du dessus sans rien fermer.
    expect(l).toMatch(/sucheAufgaben=\{sucheSichtbarFuer\(drole\) && qEnt\.isSuccess && /);
    expect(l).not.toMatch(/sucheSichtbarFuer\(drole\)\s*\|\|/);
    expect(SRC).toMatch(/import \{ planFreigaben, sucheSichtbarFuer \} from "\.\.\/planFreigabe\.js"/);
  });

  it("⑤ 1:1 — le fichier cite garde ses 362 lignes, et les deux lignes touchees gardent leur place", () => {
    expect(lignes.length - (SRC.endsWith("\n") ? 1 : 0)).toBe(362);
    expect(lignes[16]).toContain("from \"../planFreigabe.js\"");
    expect(lignes[326]).toContain("sucheAufgaben={");
  });
});
