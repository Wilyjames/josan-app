// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ITEM ECARTE, mot pour mot : « lohn — 1 ecriture muette (konfigSetzen) /
//  Reparation due a l'agent du module (cluster lohn, 3 items). Reglage de
//  paie change sans temoin. » Verdict rendu en lisant la source. le propriétaire :
//  « tout ce qui a ete mis en faux positif doit etre REJOUE ».
//
//  L'ETAT DENONCE est le plus cher de la liste : une case de l'ecran
//  Konditionen change la REGLE DE CALCUL DE LA PAIE de toute la maison
//  (n°233, « Ausfall (bezahlt) : Zuschlaege einrechnen ») et personne ne
//  peut dire, un mois plus tard, qui l'a cochee.
//
//  PORTE REELLE : lohnRepository.konfigSetzen(patch, akteur) — celle de
//  l'ecran Konditionen. Magasin en memoire, journal universel non moque.
//
//  VERDICT MESURE, EN DEUX MOITIES :
//   · l'ECRITURE MUETTE denoncee n'existe plus — SAIN. Le reglage nomme la
//     regle changee, sa valeur d'avant, sa valeur d'apres, et le no-op
//     (recocher ce qui est deja coche) n'ecrit rien.
//   · mais le rejeu PAR LE GESTE de l'ecran (qui ne passe aucun acteur) a
//     trouve un DEFAUT VOISIN, repare le meme jour : la colonne « qui »
//     signait « Lohnbüro », un SERVICE, pendant que la colonne « rolle »
//     portait le role de la personne connectee. Voir ② ci-dessous.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { lohnRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("REJEU · lohn — le reglage qui deplace la paie de toute la maison", () => {
  it("① konfigSetzen : la case cochee nomme son auteur, sa regle, l'avant et l'apres", async () => {
    const alt = await lohnRepository.konfig();
    const avant = (await verlaufListe("lohn")).length;

    const neu = await lohnRepository.konfigSetzen(
      { ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege }, "Anna Weber");

    // le magasin a REELLEMENT bouge
    expect(neu.ausfallBezahltZuschlaege).toBe(!alt.ausfallBezahltZuschlaege);
    expect((await lohnRepository.konfig()).ausfallBezahltZuschlaege)
      .toBe(!alt.ausfallBezahltZuschlaege);

    const log = await verlaufListe("lohn");
    expect(log.length, "un reglage de paie a change : une ligne").toBe(avant + 1);
    const ev = log.find((e) => e.aktion === "lohn_konfig_geaendert");
    expect(ev, "changer la regle de calcul de la paie est une decision").toBeTruthy();
    expect(ev.akteur).toBe("Anna Weber");
    expect(ev.details.regeln, "la REGLE changee doit etre nommee")
      .toContain("ausfallBezahltZuschlaege");
    expect(ev.vorher).toContain(String(!!alt.ausfallBezahltZuschlaege));
    expect(ev.nachher).toContain(String(!alt.ausfallBezahltZuschlaege));
    expect(ev.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  // ------------------------------------------------------------
  //  CE QUE LE REJEU A TROUVE EN CHEMIN — ET QUI ETAIT UN DEFAUT.
  //  L'ecran Konditionen ne passe AUCUN acteur : LohnBereich.setKonfig appelle
  //  `kf.konfigSetzen(patch)` (LohnBereich.jsx:983) → hooks.js:27 →
  //  `lohnRepository.konfigSetzen(patch)`. Le repli ecrivait alors « Lohnbüro »
  //  DANS LA COLONNE « QUI » — un SERVICE a la place de la personne, alors
  //  qu'une session a son nom etait ouverte. MESURE DU REJEU :
  //  « akteur: Lohnbüro, rolle: Administrator » — la ligne se contredisait
  //  elle-meme. C'est le n°159, deja ecrit dans `logEreignis` (« la personne
  //  d'abord ») : le repli le court-circuitait, un texte non vide gagnant
  //  avant que le journal n'ait pu regarder la session.
  //  REPARATION (repository.js, konfigSetzen) : l'ORDRE seul change — la
  //  personne de la session passe devant le nom de la porte, qui reste le
  //  dernier recours. Rien n'est tranche a la place de le propriétaire : le banc
  //  voisin agenten-lohnkern-konfig-spur.test.js (« sans acteur nomme, le
  //  temoin nomme quand meme la PORTE ») joue SANS session, lit toujours
  //  « Lohnbüro », reste vert et n'a pas ete touche — c'est ②bis ici.
  // ------------------------------------------------------------
  it("② sans acteur passe, la ligne signe de la PERSONNE de la session, pas du service (defaut repare)", async () => {
    const alt = await lohnRepository.konfig();
    // exactement ce que fait l'ecran : aucun acteur en argument
    await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege });
    const ev = (await verlaufListe("lohn")).find((e) => e.aktion === "lohn_konfig_geaendert");
    expect(ev, "l'absence d'acteur ne doit jamais faire disparaitre l'acte").toBeTruthy();
    expect(ev.akteur, "n°159 : un service n'est pas un auteur").toBe("le propriétaire");
    expect(ev.akteur).not.toBe("Lohnbüro");
    expect(ev.rolle).toBe("Administrator");
    expect(ev.domaene).toBe("lohn");
  });

  it("②bis hors session ET sans acteur, l'acte ne disparait pas non plus", async () => {
    setVerlaufAkteur(null);
    const alt = await lohnRepository.konfig();
    await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege });
    const ev = (await verlaufListe("lohn")).find((e) => e.aktion === "lohn_konfig_geaendert");
    expect(ev, "un reglage de paie hors session reste un reglage de paie").toBeTruthy();
    expect(ev.akteur).toBe("Lohnbüro");
    expect(ev.details.regeln).toContain("ausfallBezahltZuschlaege");
  });

  it("③ recocher ce qui est deja coche n'ecrit rien (Q20 : un no-op n'est pas une decision)", async () => {
    const alt = await lohnRepository.konfig();
    await lohnRepository.konfigSetzen(
      { ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege }, "Anna Weber");
    const apres1 = (await verlaufListe("lohn")).length;
    await lohnRepository.konfigSetzen(
      { ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege }, "Anna Weber");
    expect((await verlaufListe("lohn")).length,
      "la meme valeur reposee ne decide rien").toBe(apres1);
  });

  it("④ un patch VIDE ne fait ni acte ni ligne", async () => {
    const avant = (await verlaufListe("lohn")).length;
    await lohnRepository.konfigSetzen({}, "Anna Weber");
    expect((await verlaufListe("lohn")).length).toBe(avant);
  });
});
