// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  CE BANC NE REJOUE PAS UN ITEM DE LA LISTE : il porte CE QUE LE REJEU DE
//  L'ITEM « lohn — 1 ecriture muette (konfigSetzen) » A TROUVE EN CHEMIN.
//
//  L'item disait : le reglage de paie change sans temoin. Faux — la ligne
//  existe (voir agenten-nachspiel-lohn-konfig-spur.test.js ①). Mais joue PAR
//  LE GESTE, et non par la porte avec un acteur poli en argument, le temoin
//  s'est mis a mentir sur QUI :
//
//    LohnBereich.setKonfig (LohnBereich.jsx:983)  → `kf.konfigSetzen(patch)`
//      → hooks.js:27  → `lohnRepository.konfigSetzen(patch)`   ← AUCUN acteur
//
//  MESURE DU 03.09, session ouverte au nom d'une personne :
//      akteur = "Lohnbüro"   ·   rolle = "Administrator"
//  La ligne se contredisait elle-meme : un SERVICE dans la colonne « qui »,
//  le role de la personne connectee dans l'autre. C'est le n°159 mot pour
//  mot (« un role n'est jamais un auteur »), et la garde `akteurPerson` ne
//  l'attrape pas : elle connait le libelle du profil (« Lohnbuchhaltung »),
//  pas ce synonyme-la.
//
//  Le n°159 est POURTANT DEJA ECRIT dans le journal universel
//  (lib/verlauf.js : « akteurPerson(akteur) || (AKTEUR && AKTEUR.name) ») :
//  le repli du repository le COURT-CIRCUITAIT, un texte non vide gagnant
//  avant que `logEreignis` n'ait pu regarder la session.
//
//  REPARATION (src/modules/lohn/repository.js, konfigSetzen) : l'ORDRE seul
//  change — la personne de la session passe devant le nom de la porte, qui
//  reste le dernier recours. Rien n'est tranche a la place de le propriétaire : le
//  banc voisin agenten-lohnkern-konfig-spur.test.js scelle « sans acteur
//  nomme, le temoin nomme quand meme la PORTE » ; il joue SANS session, lit
//  toujours « Lohnbüro », reste vert et n'a pas ete touche (③ ci-dessous le
//  rejoue ici meme pour que la promesse ne se perde pas).
//
//  PORTE REELLE : lohnRepository.konfigSetzen, magasin en memoire (MEM/DEMO),
//  journal universel non moque, lu par le lecteur de l'ecran (verlaufListe).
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

/** Ce que fait l'ecran Konditionen, a la lettre : un patch, aucun acteur. */
const geste = (patch) => lohnRepository.konfigSetzen(patch);

describe("REJEU · le reglage de paie ne signe plus du nom d'un service", () => {
  it("① le geste de l'ecran (sans acteur) nomme la PERSONNE de la session", async () => {
    const alt = await lohnRepository.konfig();
    await geste({ ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege });

    const ev = (await verlaufListe("lohn")).find((e) => e.aktion === "lohn_konfig_geaendert");
    expect(ev, "changer la regle de calcul de la paie est une decision").toBeTruthy();
    expect(ev.akteur, "n°159 : un service n'est pas un auteur").toBe("le propriétaire");
    expect(ev.akteur).not.toBe("Lohnbüro");
    // la ligne ne se contredit plus : la personne ET son role
    expect(ev.rolle).toBe("Administrator");
    // et elle dit toujours ce qui a bouge
    expect(ev.details.regeln).toContain("ausfallBezahltZuschlaege");
    expect(ev.vorher).toContain(String(!!alt.ausfallBezahltZuschlaege));
    expect(ev.nachher).toContain(String(!alt.ausfallBezahltZuschlaege));
  });

  it("② un acteur passe explicitement gagne toujours — c'est lui qui a clique", async () => {
    await geste({ rundung: "euro" });
    await lohnRepository.konfigSetzen({ rundung: "cent" }, "Anna Weber");
    const v = await verlaufListe("lohn");
    expect(v.map((e) => e.akteur)).toEqual(["Anna Weber", "le propriétaire"]); // plus recent d'abord
  });

  it("③ hors session ET sans acteur, la PORTE signe encore — la promesse du banc voisin tient", async () => {
    setVerlaufAkteur(null);
    await geste({ zielStundenWoche: 38 });
    const ev = (await verlaufListe("lohn")).find((e) => e.aktion === "lohn_konfig_geaendert");
    expect(ev, "un reglage de paie hors session reste un reglage de paie").toBeTruthy();
    expect(ev.akteur).toBe("Lohnbüro");
  });

  it("④ la reparation n'a rien ajoute : un no-op reste muet, un patch vide aussi", async () => {
    const alt = await lohnRepository.konfig();
    await geste({ ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege });
    const nach = (await verlaufListe("lohn")).length;
    await geste({ ausfallBezahltZuschlaege: !alt.ausfallBezahltZuschlaege }); // recoche le meme
    await geste({});
    expect((await verlaufListe("lohn")).length,
      "un no-op n'est pas une decision (Q20)").toBe(nach);
  });
});
