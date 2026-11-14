// ============================================================
//  VW-04 · volet 1 (TRAIN-41 l.194) — K09.19 « Contact d'urgence : qui le
//  voit ? » → a) Corriger le TEXTE selon la règle du serveur, SANS TOUCHER
//  AUX DROITS.  Source : feat/qcm-pa1 @9642d99804, banc
//  `qcm-los-pa1-personalakte.test.js`, premier describe.
//
//  CE QUI ÉTAIT MESURÉ : l'indice sous le champ disait « Den Notfallkontakt
//  sehen nur Geschäftsführung, Einsatzleitung und Administrator ». Le serveur
//  dit autre chose, et il le dit au même endroit deux fois :
//   · `app_state_eigen_spec` retire `mitarbeiter.*fremd.notfallName|notfallTel`
//     au compte qui ne porte pas `personal.select|mitarbeiter.write`
//     (20261027040750, en vigueur depuis 20261027040760) ;
//   · `stammdaten_fichen_lesen` ne rend la fiche entière qu'avec
//     `mitarbeiter.write` (20261010140000).
//  Leur union fait QUATRE profils : Administrator, Geschäftsführung,
//  Verwaltung, Teamleiter. L'ancienne phrase nommait l'EINSATZLEITUNG, qui
//  n'a jamais eu le droit côté serveur, et taisait Verwaltung et Teamleiter.
//
//  AUCUN DROIT N'EST TOUCHÉ (K09.19 mot pour mot : « sans toucher aux
//  droits »). Le fichier LIT la source vivante (`role_permissions` par
//  `rechtOderStandard`) et ne porte que le repli que le serveur a semé.
//
//  CE QUI N'EST PAS DANS CE BANC, ET POURQUOI. Deux des trois endroits de
//  l'écran vivent dans un fichier que cette fenêtre NE POSE PAS :
//   · `src/legacy/App.jsx` (2 endroits) — fichier à lignes, déposé dans
//     `travail/M4/lignes/T42/VW-04.txt`.
//  Les cas qui les affirment y sont recopiés MOT POUR MOT, à ajouter EN MÊME
//  TEMPS que les lignes ; aucun n'est supprimé en silence. Le troisième
//  (`ProfilMaquette.jsx`, un seul écrivain a2-ma) est posé avec sa ligne :
//  cas ⑦ (T42, a2-ma, depuis VW-04-ProfilMaquette.txt). Ce banc tient donc la RÈGLE (le fichier `notfallkontakt.js`), qui
//  est la part posée ici, et il est vert sur ce qu'il affirme.
//  DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { standardRollen } from "../../../lib/rechteKatalog.js";
import {
  NOTFALL_RECHTE, NOTFALL_ALLE_PROFILE, notfallProfilNamen,
  darfNotfallkontaktLesen, NOTFALL_SICHT_TEXT, NOTFALL_SICHT_TEXT_KURZ,
} from "../notfallkontakt.js";
const MAQUETTE = readFileSync(new URL("../../ma-profil/ProfilMaquette.jsx", import.meta.url), "utf8");


describe("VW-04 · K09.19 — l'indice nomme la liste de la règle serveur, et rien que le texte", () => {
  it("① la règle lit les deux droits que le serveur contrôle", () => {
    expect(NOTFALL_RECHTE).toEqual(["personal.select", "mitarbeiter.write"]);
  });

  it("② exactement quatre des quinze profils le lisent", () => {
    expect(NOTFALL_ALLE_PROFILE, "les quinze profils de la maison").toHaveLength(15);
    expect(notfallProfilNamen().slice().sort())
      .toEqual(["Administrator", "Geschäftsführung", "Teamleiter", "Verwaltung"]);
  });

  it("③ l'EINSATZLEITUNG n'en est pas — elle n'a jamais eu le droit côté serveur", () => {
    expect(darfNotfallkontaktLesen("einsatzleiter")).toBe(false);
    expect(NOTFALL_SICHT_TEXT, "et la phrase ne la nomme plus").not.toMatch(/Einsatzleitung/);
  });

  it("④ la phrase nomme EXACTEMENT les profils que la règle autorise", () => {
    for (const satz of [NOTFALL_SICHT_TEXT, NOTFALL_SICHT_TEXT_KURZ]) {
      for (const name of notfallProfilNamen())
        expect(satz, `« ${name} » doit être dans la phrase`).toContain(name);
      for (const d of NOTFALL_ALLE_PROFILE)
        if (!darfNotfallkontaktLesen(d))
          expect(satz, `« ${DROLE_LABEL[d]} » ne doit pas y être`).not.toContain(DROLE_LABEL[d]);
    }
  });

  it("⑤ un profil inconnu ou vide ne lit rien", () => {
    for (const d of ["", null, undefined, "   ", "unbekannt"])
      expect(darfNotfallkontaktLesen(d), `« ${d} » ne lit rien`).toBe(false);
  });

  it("⑥ AUCUN DROIT N'A ÉTÉ TOUCHÉ : le semis des deux droits est inchangé", () => {
    expect(standardRollen("mitarbeiter.write"))
      .toEqual(["master", "chefin", "verwaltung", "teamleiter"]);
    expect(standardRollen("personal.select"), "aucune entrée de catalogue créée").toBe(null);
    const regel = readFileSync(new URL("../notfallkontakt.js", import.meta.url), "utf8");
    expect(regel).toContain('rechtOderStandard("personal.select", d, ["master", "chefin", "verwaltung"])');
    expect(regel, "aucun registre de droits propre à ce fichier").not.toMatch(/^export const \w*REPLI/m);
  });

  it("⑦ l'écran du profil LIT la règle au lieu de la recopier", () => {
    expect(MAQUETTE, "l'ancienne phrase, fausse, est partie")
      .not.toMatch(/sehen nur Geschäftsführung, Einsatzleitung und Administrator/i);
    expect(MAQUETTE).toContain("{tt(NOTFALL_SICHT_TEXT)}");
    expect(MAQUETTE).toContain('from "../verwaltung/notfallkontakt.js"');
  });
});
