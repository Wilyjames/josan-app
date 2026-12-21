// ============================================================
//  05.09.2026 — SCENARIO S98 « DASSELBE BETT, DERSELBE ANTRAG »,
//  REMESURE A L'ECRAN (maison P-UK-HAUS-ROSSDORF, 4 lits, sejours
//  P-KETTE-S98-MARLENE et P-KETTE-S98-IBRAHIM sur le MEME lit).
//
//  LE ROUGE REPARE ICI, mot pour mot le rendu du mesureur : « attribution
//  du lit B1 a Marlene (14→18.09) acceptee (toast "Belegt ✓"), puis
//  attribution du MEME lit B1, MEMES dates, a Ibrahim — EXACTEMENT LE MEME
//  toast de succes generique, aucun mot de refus/conflit ».
//
//  CE QUI N'EST *PAS* LE DEFAUT — la doctrine, citee, tient. Le scenario
//  attend « le second geste doit etre REFUSE ». Il ne le sera pas :
//  DECISION C1 DE PROPRIETAIRE DU 04.09, gravee en tete de logic.js l.31-49 et
//  de repository.js §belegen — « LA REGLE 15 TIENT (alerte, jamais
//  blocage), et Proprietaire l'a confirmee : un lit deja pris n'est PAS un
//  refus. Le chantier tourne la nuit, un homme arrive a 23 h, et une porte
//  qui dit non a 23 h n'aide personne. Ce qui manquait n'etait pas un
//  verrou : c'etait la PHRASE. » Le banc grave la doctrine (① et ⑤) et
//  mesure LA PHRASE, qui elle manquait vraiment a l'ecran.
//
//  LE DEFAUT REEL : la phrase existait au Verlauf et dans la cloche du
//  profil Unterkunft, et NULLE PART pour celui qui appuie sur le bouton.
//  `belegen` rendait le sejour sans un mot du conflit, `unterkunftZuordnen`
//  n'annoncait que « kosten » et « kapazitaet », l'ecran affichait donc le
//  meme toast aux deux gestes. Trois portes reparees, mesurees ici :
//    ② le repository REND le conflit avec le sejour,
//    ③ la commande l'ANNONCE comme un effet du geste,
//    ④ l'ecran le RECOMPOSE dans sa langue (bettKonfliktSatz).
//
//  PORTES REELLES : magasin en memoire (lib/storage MEM/DEMO), le
//  repository Unterkunft, la commande `unterkunftZuordnen` du kernel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../repository.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
import { bettWarnungText, bettKonfliktSatz } from "../logic.js";

const AKTEUR = "P-KETTE-S98-BERND";
const VON = "2026-09-14";
const BIS = "2026-09-18";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const haus = () => unterkunftRepository.anlegen({ name: "P-UK-HAUS-ROSSDORF-S98",
  typ: "Pension", plaetze: 4, adresse: "P-KETTE-S98-Rossdorfer Weg 3, 64380 Rossdorf",
  baustelle: "BS-KETTE-S98" }, AKTEUR);

describe("S98 · le meme lit deux fois : la maison le DIT, elle ne le refuse pas", () => {
  it("① doctrine C1/regle 15 : le second sejour est ECRIT, jamais refuse", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-MARLENE", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    // Le geste ne jette pas : c'est la doctrine, pas une tolerance.
    const zweiter = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-IBRAHIM", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    expect(zweiter && zweiter.id, "regle 15 : alerte, jamais blocage").toBeTruthy();
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen, "les deux sejours coexistent — decision C1 du 04.09")
      .toHaveLength(2);
  });

  it("② LE ROUGE : le sejour rendu porte desormais le conflit", async () => {
    const u = await haus();
    const premier = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-MARLENE", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    // Le premier n'ecrase rien et ne heurte personne : pas de bruit.
    expect(premier.bettWarnung, "un lit libre ne dit rien").toBe("");
    expect(premier.bettKonflikte).toEqual([]);

    const zweiter = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-IBRAHIM", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    expect(zweiter.bettKonflikte, "le conflit remonte AVEC le sejour").toHaveLength(1);
    expect(zweiter.bettKonflikte[0].wer).toBe("P-KETTE-S98-MARLENE");
    expect(zweiter.bettKonflikte[0].von).toBe(VON);
    expect(zweiter.bettKonflikte[0].bis).toBe(BIS);
    // La phrase de la MAISON : celle du Verlauf et de la cloche, ecrite par
    // la SEULE autorite du module (logic.js), pas recopiee ici.
    expect(zweiter.bettWarnung).toBe(bettWarnungText("B1", zweiter.bettKonflikte));
    expect(zweiter.bettWarnung).toContain("B1 belegt");
    expect(zweiter.bettWarnung).toContain("P-KETTE-S98-MARLENE");

    // Le conflit est un fait de LECTURE, pas un champ du sejour : il ne
    // s'ecrit pas dans le magasin (sinon il se figerait a l'instant du geste
    // et mentirait des que l'autre sejour bouge).
    const stored = nachHaus(await unterkunftRepository.liste(), u.id)
      .belegungen.find((b) => b.id === zweiter.id);
    expect(Object.prototype.hasOwnProperty.call(stored, "bettWarnung")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(stored, "bettKonflikte")).toBe(false);
  });

  it("③ la commande ANNONCE le conflit comme un effet du geste", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-MARLENE", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    const { auswirkungen } = await unterkunftZuordnen({
      unterkunftId: u.id, akteur: AKTEUR, drole: "unterkunft",
      belegung: { name: "P-KETTE-S98-IBRAHIM", von: VON, bis: BIS, bett: "B1" } });
    const dbl = auswirkungen.find((a) => a.was === "bett_doppelt");
    expect(dbl, "l'ecran ne peut dire que ce que la commande annonce").toBeTruthy();
    expect(dbl.bett).toBe("B1");
    expect(dbl.konflikte).toHaveLength(1);
    expect(dbl.konflikte[0].wer).toBe("P-KETTE-S98-MARLENE");
    // Les deux autres effets restent : on ajoute, on ne remplace pas.
    expect(auswirkungen.map((a) => a.was)).toContain("kosten");
    expect(auswirkungen.map((a) => a.was)).toContain("kapazitaet");
  });

  it("③b sans conflit, la commande n'annonce rien de plus", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-MARLENE", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    const { auswirkungen } = await unterkunftZuordnen({
      unterkunftId: u.id, akteur: AKTEUR, drole: "unterkunft",
      belegung: { name: "P-KETTE-S98-IBRAHIM", von: VON, bis: BIS, bett: "B2" } });
    expect(auswirkungen.find((a) => a.was === "bett_doppelt"),
      "B2 est libre — pas de bruit").toBeFalsy();
  });

  it("④ la phrase de l'ECRAN nomme le lit, les nuits et qui dort deja la", () => {
    const satz = bettKonfliktSatz("B1",
      [{ wer: "P-KETTE-S98-MARLENE", von: VON, bis: BIS }]);
    expect(satz).toContain("B1");
    expect(satz).toContain("14.09.2026");   // n°157 : l'écran dit TT.MM.JJJJ
    expect(satz).toContain("18.09.2026");
    expect(satz).toContain("P-KETTE-S98-MARLENE");
    // Signature d'echec S98 : « le motif affiche en allemand sur un ecran
    // francais ». La phrase de l'ecran n'est donc PAS celle de la maison :
    // elle se recompose des donnees brutes, son unique mot passe par tt().
    expect(satz, "la phrase de l'ecran n'est pas celle du Verlauf")
      .not.toBe(bettWarnungText("B1", [{ wer: "P-KETTE-S98-MARLENE", von: VON, bis: BIS }]));
    expect(bettKonfliktSatz("B1", []), "rien a dire ⇒ rien").toBe("");
    expect(bettKonfliktSatz("B1", null)).toBe("");
  });

  it("⑤ un lit LIBRE aux memes nuits ne declenche rien (le bruit tuerait l'alerte)", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-MARLENE", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    const b2 = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-IBRAHIM", von: VON, bis: BIS, bett: "B2" }, AKTEUR);
    expect(b2.bettWarnung).toBe("");
    // Et des nuits DISJOINTES sur le meme lit non plus.
    const b3 = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-DENNIS", von: "2026-09-19", bis: "2026-09-22", bett: "B1" }, AKTEUR);
    expect(b3.bettWarnung, "19→22.09 ne touche pas 14→18.09").toBe("");
  });

  it("⑥ deplacer un sejour sur un lit pris le dit aussi (le ✎ ne contourne pas)", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-MARLENE", von: VON, bis: BIS, bett: "B1" }, AKTEUR);
    const b2 = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S98-IBRAHIM", von: VON, bis: BIS, bett: "B2" }, AKTEUR);
    const nb = await unterkunftRepository.belegungAendern(u.id, b2.id, { bett: "B1" }, AKTEUR);
    expect(nb.bettWarnung, "meme phrase, meme absence de refus").toContain("B1 belegt");
    expect(nb.bettKonflikte).toHaveLength(1);
    expect(nb.bettKonflikte[0].wer).toBe("P-KETTE-S98-MARLENE");
  });
});

function nachHaus(liste, id) { return liste.find((x) => x.id === id); }
