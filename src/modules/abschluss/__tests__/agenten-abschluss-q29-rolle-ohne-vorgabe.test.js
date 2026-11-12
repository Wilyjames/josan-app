// ============================================================
//  03.09.2026 · Q29 — LA SIGNATURE DISAIT « FACULTATIF », LE CORPS DISAIT
//  « OBLIGATOIRE ».
//
//  CE QUI L'A FAIT NAITRE. le propriétaire a tranche (Q26/Q29) : la garde du mois de
//  paie est OBLIGATOIRE. `rolleFehler` refuse depuis lors tout appelant qui ne
//  se nomme pas — « Rolle fehlt — der Monatsabschluss wird immer unter einem
//  Profil gefuehrt ». Mais les deux signatures gardaient `rolle = null` :
//  une valeur PAR DEFAUT annonce a qui lit la signature — un ecran, un
//  script, l'agent suivant — que l'argument peut etre omis. Elle promet
//  exactement ce que le corps interdit trois lignes plus bas.
//
//  CE QUE MESURE CE BANC. Le comportement d'abord (le refus tient, avec ou
//  sans argument), puis le TEXTE de la source — parce que le defaut de
//  parametre est precisement ce qui ne se voit pas a l'execution : le
//  retirer ne change RIEN au resultat, c'est pourquoi il pouvait survivre a
//  Q29 sans faire rougir un seul banc. Un test qui n'exercerait que le
//  comportement le laisserait revenir demain.
//
//  Ce fichier ne repete pas agenten-r05-verrous.test.js (le contenu de la
//  regle, la liste effective des profils, le mois futur) : il ne garde que
//  l'accord entre ce que la porte ANNONCE et ce qu'elle FAIT.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";

const SRC = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const MONAT = "2026-07";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Q29 · abschluss — la signature ne promet plus ce que la garde refuse", () => {
  it("SOURCE — ni schliessen ni oeffnen ne portent encore `rolle = null`", () => {
    for (const m of ["schliessen", "oeffnen"]) {
      const zeile = SRC.split("\n").find((l) => l.includes(`async ${m}({`));
      expect(zeile, `la porte ${m} a disparu`).toBeTruthy();
      expect(zeile, `${m} annonce encore une rolle facultative`).not.toContain("rolle = null");
      // le parametre RESTE — il est lu par `rolleFehler` : le retirer
      // rendrait la garde inatteignable, ce qui serait bien pire.
      expect(zeile, `${m} a perdu son parametre rolle`).toContain("rolle");
    }
  });

  it("COMPORTEMENT — un appelant nu se fait refuser, a la fermeture comme a la reouverture", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    expect(MEM[ABSCHLUSS_KEY], "un refus n'a rien ecrit").toBeFalsy();
  });

  it("RIEN N'A CHANGE POUR QUI SE NOMME — un profil autorise ferme et rouvre comme avant", async () => {
    const zu = await abschlussRepository.schliessen({ monat: MONAT, akteur: "le propriétaire",
      rolle: "master", schnappschuss: { brutto: 709.29 } });
    expect(zu.status).toBe("geschlossen");
    const auf = await abschlussRepository.oeffnen({ monat: MONAT, grund: "Abzug korrigieren",
      akteur: "le propriétaire", rolle: "master" });
    expect(auf.status).toBe("offen");
    // la photo survit a la reouverture — la promesse de l'en-tete du module
    expect(auf.schnappschuss).toMatchObject({ brutto: 709.29 });
  });
});
