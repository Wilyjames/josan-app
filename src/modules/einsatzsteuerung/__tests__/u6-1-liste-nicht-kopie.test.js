// ============================================================
//  E6 · U6.1 — LA SIMULATION EST UNE LISTE D'ACTIONS, JAMAIS UNE COPIE.
//
//  Contrat, verbatim :
//
//      « Créer la Simulation sous forme d'une liste d'actions précises,
//        jamais en copiant toute la semaine. Cela évite d'écraser le travail
//        simultané d'un autre utilisateur. »
//
//  POURQUOI LA COPIE EST LE PIÈGE — ET POURQUOI ELLE EST PIRE QU'ELLE N'EN
//  A L'AIR. Copier la semaine, simuler dessus, réécrire la semaine : c'est
//  la solution qui vient en premier, et elle marche parfaitement… tant
//  qu'une seule personne planifie. Dès qu'un collègue touche une AUTRE
//  Baustelle pendant la simulation, la réécriture efface son travail — et
//  PERSONNE NE LE VOIT, parce que rien n'a échoué. Le plan est simplement
//  revenu en arrière pour lui.
//
//  LA SECONDE MOITIÉ, MOINS ÉVIDENTE. Nommer la cellule ne suffit pas : si
//  quelqu'un a modifié CETTE cellule-là entre la simulation et son
//  application, rejouer l'action écrase quand même. Chaque action porte donc
//  la valeur qu'elle a VUE ; si elle ne s'y retrouve plus, elle est PÉRIMÉE.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  une simulation NE PEUT PAS contenir la semaine : on lui en tend une
//       entière, elle n'a aucun champ pour la retenir. Preuve STRUCTURELLE,
//       pas comportementale — la première version de ce banc comparait deux
//       simulations construites des mêmes actions, ce qui ne prouvait rien.
//   F2  elle ne contient AUCUNE donnée de la semaine.
//   F3  chaque action nomme exactement sa cellule.
//   F4  une action porte ce qu'elle a VU (`vorher`).
//   F5  la cellule a changé depuis → l'action est PÉRIMÉE, pas appliquée.
//   F6  la cellule est intacte → l'action reste applicable.
//   F7  deux actions sur la même cellule : la dernière gagne, mais le
//       `vorher` reste celui du MONDE INITIAL.
//   F8  les cellules touchées sont énumérables — donc celles qu'on ne
//       touche pas le sont aussi.
//   F9  une action malformée est refusée, pas devinée.
//   F10 une simulation périmée se sait périmée ; sans date, on ne juge pas.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  AKTION_ART, aktion, simulationAnlegen, aktionNochGueltig,
  betroffeneZellen, simulationAbgelaufen, zellSchluessel,
} from "../logic.js";

const A = (o) => ({ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 1, tag: 2, ...o });

describe("U6.1 — une liste d'actions, jamais une copie", () => {
  it("F1 · une simulation NE PEUT PAS contenir la semaine — structurellement", () => {
    // PREMIERE VERSION DE CE BANC, TAUTOLOGIQUE : je construisais DEUX
    // simulations a partir des MEMES actions et je comparais leurs tailles.
    // Bien sur qu'elles etaient egales. Et le commentaire parlait d'une
    // « semaine enorme » qui n'existait nulle part dans le test — un
    // commentaire qui ment sur ce que son code fait.
    //
    // La vraie preuve est STRUCTURELLE : on tend une semaine entiere a la
    // fonction, et elle n'a AUCUN moyen de la retenir.
    const semaineEnorme = {
      monday: "10.08.26",
      blocks: Array.from({ length: 20 }, (_, bi) => ({
        titles: Array(7).fill(`Baustelle-${bi}`),
        days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", kunde: "K", anr: "A" })),
        pers: Array.from({ length: 12 }, () => ({
          perDay: Array.from({ length: 7 }, () => ({ gemeldet: "Jemand", funktion: "100 SI" })),
        })),
      })),
    };
    const sim = simulationAnlegen({
      aktionen: [A({ wert: "Anna", vorher: "" })],
      week: semaineEnorme, snapshot: semaineEnorme, data: semaineEnorme,   // tentatives
    });
    // les seuls champs qui existent
    expect(Object.keys(sim).sort())
      .toEqual(["aktionen", "angelegtAm", "gueltigBis", "wer"]);
    const dump = JSON.stringify(sim);
    expect(dump, "rien de la semaine n'a survecu").not.toContain("Baustelle-");
    expect(dump).not.toContain("07:00-15:00");
    expect(dump.length, "une action, quelques dizaines d'octets").toBeLessThan(300);
    // …et la semaine tendue pesait, elle, des dizaines de milliers
    expect(JSON.stringify(semaineEnorme).length).toBeGreaterThan(20000);
  });

  it("F2 · elle ne contient aucune donnée de la semaine", () => {
    const sim = simulationAnlegen({ aktionen: [A({ wert: "Anna" })] });
    const dump = JSON.stringify(sim);
    for (const champ of ["blocks", "days", "perDay", "monday", "titles", "pers"]) {
      expect(dump, `« ${champ} » n'a rien a faire dans une simulation`)
        .not.toContain(champ);
    }
  });

  it("F3 · chaque action nomme exactement sa cellule", () => {
    const a = aktion(A({ wert: "Anna" }));
    expect(a).toMatchObject({ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 1, tag: 2 });
    expect(zellSchluessel(a)).toBe("0:1:2");
  });

  it("F4 · une action porte ce qu'elle a VU", () => {
    const a = aktion(A({ wert: "Anna", vorher: "Bernd" }));
    expect(a.vorher, "sans lui, on ne sait pas si le monde a bouge").toBe("Bernd");
    // et une cellule vide est un `vorher` legitime, pas une absence
    expect(aktion(A({ wert: "Anna", vorher: "" })).vorher).toBe("");
  });

  it("F5 · la cellule a changé depuis → PÉRIMÉE, pas appliquée", () => {
    // C'est le cas qui protege le travail du collegue : il a mis quelqu'un
    // d'autre sur CETTE cellule pendant que je simulais.
    const a = aktion(A({ wert: "Anna", vorher: "" }));
    const v = aktionNochGueltig(a, "Carla");
    expect(v.gueltig, "on n'ecrase pas ce qu'on n'a pas vu").toBe(false);
    expect(v.grund).toBe("zelle_geaendert");
    expect(v.gesehen).toBe("");
    expect(v.jetzt).toBe("Carla");
  });

  it("F6 · la cellule est intacte → l'action reste applicable", () => {
    const a = aktion(A({ wert: "Anna", vorher: "Bernd" }));
    expect(aktionNochGueltig(a, "Bernd").gueltig).toBe(true);
    // …et le vide se compare au vide
    expect(aktionNochGueltig(aktion(A({ wert: "Anna", vorher: "" })), "").gueltig).toBe(true);
    expect(aktionNochGueltig(aktion(A({ wert: "Anna", vorher: "" })), null).gueltig).toBe(true);
  });

  it("F7 · deux actions sur la même cellule : le `vorher` reste celui du monde initial", () => {
    // Sinon la seconde action « verrait » le resultat de la premiere — et la
    // simulation se croirait a jour d'un monde qu'elle a elle-meme invente.
    const sim = simulationAnlegen({ aktionen: [
      A({ wert: "Anna", vorher: "Bernd" }),
      A({ wert: "Carla", vorher: "Anna" }),      // vu APRES la premiere
    ] });
    expect(sim.aktionen).toHaveLength(1);
    expect(sim.aktionen[0].wert, "la derniere gagne").toBe("Carla");
    expect(sim.aktionen[0].vorher, "mais le monde vu est celui du DEBUT").toBe("Bernd");
  });

  it("F8 · les cellules touchées sont énumérables", () => {
    // C'est cette liste qui remplace la copie de la semaine : tout ce qui
    // n'y est pas est garanti intact pour les autres.
    const sim = simulationAnlegen({ aktionen: [
      A({ wert: "Anna" }), A({ pi: 2, wert: "Bernd" }), A({ bi: 3, tag: 5, wert: "Carla" }),
    ] });
    expect(betroffeneZellen(sim).sort()).toEqual(["0:1:2", "0:2:2", "3:1:5"]);
    expect(betroffeneZellen(null)).toEqual([]);
  });

  it("F9 · une action malformée est refusée, pas devinée", () => {
    expect(aktion({ art: "inventee", bi: 0, pi: 0, tag: 0 })).toBe(null);
    expect(aktion(A({ bi: -1 })), "index negatif").toBe(null);
    expect(aktion(A({ tag: "lundi" })), "un jour n'est pas un mot").toBe(null);
    expect(aktion(A({ pi: undefined })), "sans ligne, on ne devine pas").toBe(null);
    expect(aktion({}), "rien du tout").toBe(null);
    // …et une action refusee ne rentre pas dans la simulation
    expect(simulationAnlegen({ aktionen: [A({ wert: "Anna" }), { art: "x" }] }).aktionen)
      .toHaveLength(1);
  });

  it("F10 · une simulation périmée se sait périmée", () => {
    const sim = simulationAnlegen({ aktionen: [A({})], gueltigBis: "2026-08-14" });
    expect(simulationAbgelaufen(sim, "2026-08-15"), "hier").toBe(true);
    expect(simulationAbgelaufen(sim, "2026-08-14"), "le jour meme").toBe(false);
    // sans date, ON NE JUGE PAS — on ne perime pas une simulation par defaut
    expect(simulationAbgelaufen(simulationAnlegen({ aktionen: [A({})] }), "2026-08-15"))
      .toBe(false);
    expect(simulationAbgelaufen(sim, "")).toBe(false);
  });
});
