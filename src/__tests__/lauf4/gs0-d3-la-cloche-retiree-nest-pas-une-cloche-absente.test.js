// ============================================================
//  LAUF 4 · GS-0 · D3 ① — « AUCUN AVIS N'EST PARTI » SUR UNE PORTE QUI A
//  RAISON DE LAISSER LA BOÎTE VIDE.
//
//  CE QUE J'AI ANNONCÉ, ET QUI ÉTAIT FAUX. Dans mon rendu de mesure j'ai écrit
//  que `verwaltungRepository.mitarbeiterEntfernt` (NOTIFICATION, FAIL depuis le
//  rejeu) était « le seul des quatre reculs qui ressemble à un vrai défaut
//  d'app ». La coordination l'a repris comme premier défaut D3 à corriger.
//  **La mesure dit le contraire, et ce banc la pose.**
//
//  LE MOUVEMENT, mesuré cellule par cellule : colonne CODE identique avant et
//  après (`gruen`, ligne 1093), MÊME geste joué
//  (`2026-12-07|verwaltung|passage|…#kontrolle`), et le verdict passe de PASS à
//  FAIL. Ce n'est donc pas l'instrument qui a changé d'avis : c'est le
//  COMPORTEMENT de la porte qui a changé entre les deux preuves.
//
//  CE QUI A CHANGÉ : LA NEUVIÈME BRANCHE (T11, 24.10.2026, `repository.js:1231-1257`).
//  Avant elle, le retrait d'un salarié emportait son dossier et laissait DEBOUT
//  toutes ses cloches personnelles, adressées `an:"ma:<maId>"` — « elles ne
//  pouvaient plus partir par aucun chemin : le destinataire n'a plus d'écran »,
//  et deux des cinq cloches orphelines de production en venaient. T11 les
//  retire. Donc : à la fin du geste, la boîte ne porte plus la cloche du
//  partant — et le contrôle ⑩ lit « aucun avis n'est parti ».
//
//  LE PASS D'AVANT ÉTAIT LE PIRE DES DEUX ÉTATS. L'instrument récompensait la
//  cloche laissée debout chez quelqu'un qui n'a plus d'écran, et il pénalise le
//  correctif qui la retire. **Corriger le produit ici serait rouvrir le défaut
//  que T11 a fermé** : on n'éteint pas une clause pour verdir, et on ne
//  « répare » pas non plus du code juste pour satisfaire un contrôle mal posé.
//
//  CE QUE CE BANC PROUVE, EN JOUANT LES VRAIES PORTES (MEM, démo) :
//   ① le retrait est BORNÉ au partant : `n.an === "ma:" + id`, rien d'autre ;
//   ② joué de bout en bout sur `verwaltungRepository.mitarbeiterEntfernt`, la
//      cloche du partant disparaît, celle de la Geschäftsführung RESTE, et le
//      compte rendu la compte (`glocken: 1`) ;
//   ③ donc « boîte vide » ne veut pas dire « rien n'est parti » : il manque au
//      contrôle ⑩ la différence entre « jamais émise » et « émise puis retirée
//      par le même geste », et c'est la ligne du JUGE qu'il faut corriger.
//
//  UNE QUESTION QUE CE BANC NE TRANCHE PAS, ET QUI RESTE OUVERTE. Cette porte
//  ne sonne PERSONNE : ni la Geschäftsführung, ni la Disposition. Ce banc dit
//  seulement que le FAIL mesuré ne vient pas de là — il vient du retrait de la
//  cloche du partant, qui est juste. Savoir si un départ DOIT faire sonner
//  quelqu'un d'autre est une décision de produit que la maison n'a, à ma
//  lecture, jamais écrite ; si elle la prend, elle appartient à `verwaltung`
//  (D3) et ce banc ne la contredira pas : il ne mesure que le partant.
//
//  PROPRIÉTAIRE DU REMÈDE : le contrôle NOTIFICATION du joueur,
//  `scripts/v10/lauf4/banc/pruefer.mjs` (M4/K12) — pas `verwaltung`, pas D3, et
//  pas ce lot. Classe C du §2 (bruit d'instrument). Aucune ligne de produit à
//  changer : c'est le résultat.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");

const MA = "p-vt2609-gs0";

async function boite() {
  const l = (await notificationsRepository.meldungenVomTyp(null)) || [];
  return l.map((n) => n.an).sort();
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
});

describe("LAUF 4 · GS-0 · D3 ① la cloche retirée n'est pas une cloche absente", () => {
  it("① le retrait est borné au partant : sa cloche part, celle d'un autre reste", async () => {
    await notificationsRepository.sende({ an: `ma:${MA}`, typ: "schicht", titel: "au partant", text: "x" });
    await notificationsRepository.sende({ an: "gf", typ: "schicht", titel: "a la GF", text: "x" });
    expect(await boite()).toEqual(["gf", `ma:${MA}`]);

    const r = await notificationsRepository.mitarbeiterEntfernt(MA);
    expect(r.glocken).toBe(1);                 // UNE seule, la sienne
    expect(await boite()).toEqual(["gf"]);     // celle de la GF survit
  });

  it("② JOUÉ de bout en bout sur la vraie porte : la boîte du partant se vide, l'autre reste", async () => {
    await notificationsRepository.sende({ an: `ma:${MA}`, typ: "schicht", titel: "au partant", text: "x" });
    await notificationsRepository.sende({ an: "gf", typ: "schicht", titel: "a la GF", text: "x" });

    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "GS-0", "Mesure GS-0", "Austritt");
    // la neuvième branche a compté ce qu'elle a retiré
    expect(r.glocken).toBe(1);
    // et elle n'a pris que celle du partant
    expect(await boite()).toEqual(["gf"]);
  });

  it("③ la boîte vide du partant n'est donc pas « rien n'est parti » — une cloche a bien vécu", async () => {
    // Le geste du banc ne regarde QUE le solde final. Ici le solde est vide
    // pour le partant alors qu'une cloche a été émise PUIS retirée : les deux
    // états sont indiscernables au solde, et c'est le défaut du contrôle ⑩.
    await notificationsRepository.sende({ an: `ma:${MA}`, typ: "schicht", titel: "au partant", text: "x" });
    const avant = await boite();
    await verwaltungRepository.mitarbeiterEntfernt(MA, "GS-0", "Mesure GS-0", "Austritt");
    const apres = await boite();
    expect(avant).toEqual([`ma:${MA}`]);   // elle a existé
    expect(apres).toEqual([]);             // et le solde est vide : « aucun avis n'est parti »
  });
});
