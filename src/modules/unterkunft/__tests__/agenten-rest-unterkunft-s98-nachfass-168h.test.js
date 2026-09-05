// ============================================================
//  BANC — S98 « Dasselbe Bett, derselbe Antrag », LA RELANCE 168 h.
//  (05.09.2026, correcteur « tous les defauts », territoire
//   unterkunft & fahrgemeinschaft.)
//
//  LA CELLULE, MOT POUR MOT (SZENARIEN-100-TERRAIN.md, tableau d'impact
//  de S98) :
//      « Unterkunft (cloche) | relance 168 h armee pour B3/B4 seulement
//        | UnterkunftUebersicht | 2 armees, B1/B2 muets »
//  et le terrain du meme scenario, 14.09 a 10:00 : « la cloche 168 h de
//  l'Unterkunft (relance d'occupation) doit etre armee pour B3 et B4,
//  pas pour B1/B2 ».
//
//  CE QUE LE MESUREUR A RENDU (docs/AUTOPILOT/V10/FEHLER-GESEHEN-
//  2026-09-05.md, S98) : « lu : non lue — ecran Ubersicht non revisite
//  apres le geste, faute de temps ». En cherchant la cellule on a trouve
//  pourquoi elle etait illisible : LE MECANISME N'EXISTAIT NULLE PART.
//  Ni regle, ni porte, ni ecran — rien a lire.
//
//  SIGNATURE D'ECHEC NOMMEE PAR LE SCENARIO, celle que ce banc garde :
//  « la cloche 168 h armee pour un lit vide ».
//
//  CE QUI EST TENU ICI, PAR LES PORTES REELLES (magasin en memoire,
//  `unterkunftRepository`, le Verlauf, le magasin de notifications) :
//   ① ARMEE = le lit est OCCUPE ; un lit vide est NOMME et se tait ;
//   ② l'echeance se compte depuis le DERNIER REGARD, en JOURS ;
//   ③ la porte `nachfassBestaetigen` repond, trace (n°158) et repousse ;
//   ④ sa garde de role est A LA PORTE (SCHREIB_BEREICHE, jamais une
//      liste en dur) ;
//   ⑤ la cloche ne sonne que pour l'echu, jamais pour un lit vide, et sa
//      reponse la retire — l'avis meurt avec son fait (n°315/n°316) ;
//   ⑥ REGLE 15 : repondre n'est pas decider — le sejour ne bouge pas.
//
//  NE PAS AFFAIBLIR ⑤ : c'est la seule garde entre la maison et une
//  cloche qui redemande la meme chose tous les sept jours a l'identique.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository, nachfassGlocken, nachfassGlockenId,
  UNTERKUNFT_NACHFASS_EMPFAENGER, UK_NACHFASS_TYP } from "../repository.js";
import { nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN,
  belegungAm } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";

const AKTEUR = "P-KETTE-S98-BERND";
// Le terrain de S98 : `P-UK-HAUS-ROSSDORF`, 4 lits. Marlene en B3,
// Ibrahim en B4 (apres le conflit du 07:30:06), B1 et B2 vides.
const VON = "2026-09-14";
const BIS = "2026-09-18";
// 10:00 le jour meme du terrain — les 168 h COURENT, elles ne sont pas
// ecoulees : c'est exactement l'etat « armee » que la cellule attend.
const TAG_DES_TERRAINS = "2026-09-14";
// Sept jours pleins plus tard : l'echeance est atteinte.
const TAG_DER_FAELLIGKEIT = "2026-09-21";

const glockeUnterkunft = async () =>
  notificationsRepository.list({ art: "dispo", drole: "unterkunft" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

/** Le sol du scenario : la maison a quatre lits, deux sont pris. */
// 05.09.2026 (phase VERT) — LE SOL DE ⑤ ÉTAIT FAUX, ET LA CLAUSE SE
// RENFORCE. Avec le séjour FERMÉ du terrain (14→18.09), les 168 h échoient
// le 21.09 : TROIS JOURS APRÈS LE DÉPART. `nachfassLage` ne rend alors
// aucune ligne — personne ne dort là — et le banc mesurait « 0 cloche » en
// croyant mesurer « 2 ». Pire : ② faisait un `for` sur un tableau VIDE, qui
// passe sans rien prouver. La relance existe pour l'occupation dont la fin
// est OUVERTE (« ce lit est-il encore d'actualité ? » n'a de sens que là) :
// c'est ce sol-là que ⑤ et ② doivent tenir. Les deux cas restent mesurés —
// l'OUVERT qui sonne, et le FERMÉ qui ne sonne jamais après son dernier jour.
async function dasHausMitVierBetten(bis = BIS) {
  const h = await unterkunftRepository.anlegen({ name: "P-UK-HAUS-ROSSDORF-S98",
    typ: "Haus", plaetze: 4, adresse: "P-KETTE-S98-Roßdorfer Weg 3, 64380 Roßdorf",
    baustelle: "BS-KETTE-S98" }, AKTEUR);
  const b3 = await unterkunftRepository.belegen(h.id,
    { name: "P-KETTE-S98-MARLENE", von: VON, bis, bett: "B3" }, AKTEUR);
  const b4 = await unterkunftRepository.belegen(h.id,
    { name: "P-KETTE-S98-IBRAHIM", von: VON, bis, bett: "B4" }, AKTEUR);
  const haus = (await unterkunftRepository.liste()).find((x) => x.id === h.id);
  return { haus, b3, b4 };
}
/** Le même sol, la fin OUVERTE : le seul où une relance de 168 h peut échoir. */
const dasHausOhneEnde = () => dasHausMitVierBetten("");
/** Un jour civil ajouté à une date ISO — jamais des millisecondes (leçon S49). */
function tagPlus(iso, n) {
  const d = new Date(String(iso) + "T00:00:00");
  d.setDate(d.getDate() + n);
  // En HEURE LOCALE, comme `isoDay` : `toISOString()` reculerait d'un jour
  // a l'est de Greenwich — la meme faute que celle que S49 a payee.
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

describe("S98 — la relance 168 h : un lit occupe se redemande, un lit vide se tait", () => {
  it("① 2 armees, B1/B2 muets — la cellule du tableau d'impact, lue au jour du terrain", async () => {
    const { haus } = await dasHausMitVierBetten();
    const lage = nachfassLage(haus, TAG_DES_TERRAINS);
    // Deux armees, et ce sont bien B3 et B4 — pas « deux lignes » au hasard.
    expect(lage.scharf.map((z) => z.bett).sort()).toEqual(["B3", "B4"]);
    expect(lage.scharf).toHaveLength(2);
    // « B1/B2 muets » : ils sont NOMMES. Un panneau qui les tairait ne
    // prouverait rien — le silence ne se lit pas.
    expect(lage.stumm.sort()).toEqual(["B1", "B2"]);
    // ARMEE n'est pas FAELLIG : au jour du terrain, l'echeance court.
    for (const z of lage.scharf) {
      expect(z.faellig, "les 168 h ne sont pas ecoulees le 14.09").toBe(false);
      expect(z.tageBisFaellig).toBe(7);
    }
  });

  it("② l'echeance se compte en JOURS depuis le dernier regard, jamais en millisecondes", async () => {
    const { haus } = await dasHausMitVierBetten();
    // 168 h declarees, comptees en jours (dates.js l.235, lecon de S49 :
    // une semaine dure 169 h au changement d'heure d'octobre).
    expect(NACHFASS_STUNDEN).toBe(168);
    expect(nachfassFaelligAm({ von: VON })).toBe("2026-09-21");
    // La traversee du changement d'heure : le 25.10.2026 recule d'une heure.
    // En millisecondes (`+7*86400000`) un lundi proposerait un dimanche.
    expect(nachfassFaelligAm({ von: "2026-10-19" })).toBe("2026-10-26");
    // Le DERNIER REGARD prime le debut du sejour.
    expect(nachfassFaelligAm({ von: VON, nachgefasstAm: "2026-09-20" })).toBe("2026-09-27");
    // Sans debut, il n'y a rien a compter — on ne fabrique pas d'echeance.
    expect(nachfassFaelligAm({ von: "" })).toBe("");
    // Et le jour de l'echeance, l'etat bascule : arme -> fallig. Mesure sur le
    // sejour SANS FIN — un `for` sur un tableau vide ne prouverait rien.
    const offen = nachfassLage((await dasHausOhneEnde()).haus, TAG_DER_FAELLIGKEIT);
    expect(offen.scharf, "deux occupations vivantes le 21.09").toHaveLength(2);
    for (const z of offen.scharf) expect(z.faellig).toBe(true);
    // Le sejour FERME, lui, ne redemande rien apres son dernier jour : la
    // question « encore d'actualite ? » n'a plus d'objet le 21.09.
    expect(nachfassLage(haus, TAG_DER_FAELLIGKEIT).scharf,
      "personne ne dort plus la — aucune ligne, donc aucune cloche").toHaveLength(0);
  });

  it("③ la porte repond, la trace la relit (n°158) et le code est declare", async () => {
    const { haus, b3 } = await dasHausMitVierBetten();
    const vorher = verlaufListe ? (await verlaufListe()).length : 0;
    const nb = await unterkunftRepository.nachfassBestaetigen(haus.id, b3.id,
      { akteur: AKTEUR, rolle: "unterkunft" });
    expect(nb.nachgefasstAm, "le regard a une date").toBeTruthy();
    const zeilen = (await verlaufListe()).filter((z) => z.aktion === "nachfass_bestaetigt");
    expect(zeilen.length, "kein Akt ohne Spur").toBe(1);
    expect((await verlaufListe()).length).toBeGreaterThan(vorher);
    const z = zeilen[0];
    expect(z.akteur).toBe(AKTEUR);
    // Ce que le geste DEPLACE, c'est l'echeance : elle se relit avant/apres.
    expect(z.vorher).toBe("2026-09-21");
    expect(z.nachher).toBe(nachfassFaelligAm(nb));
    expect(z.nachher).not.toBe(z.vorher);
    // Le journal se lit en six langues : le code a son libelle (K-1676).
    expect(AKTION_LABEL.nachfass_bestaetigt).toBeTruthy();
  });

  it("④ la garde de role est A LA PORTE, et elle lit la matrice", async () => {
    const { haus, b3 } = await dasHausMitVierBetten();
    // La matrice, jamais une liste recopiee dans le banc.
    const darf = SCHREIB_BEREICHE.unterkunft.standard;
    expect(darf).toContain("unterkunft");
    expect(darf).not.toContain("lohn");
    await expect(unterkunftRepository.nachfassBestaetigen(haus.id, b3.id,
      { akteur: AKTEUR, rolle: "lohn" })).rejects.toThrow(/Unterkunft/);
    // …et le profil du metier passe.
    await expect(unterkunftRepository.nachfassBestaetigen(haus.id, b3.id,
      { akteur: AKTEUR, rolle: "unterkunft" })).resolves.toBeTruthy();
  });

  it("⑤ la cloche ne sonne que pour l'echu — jamais pour un lit vide — et sa reponse la retire", async () => {
    // Le sejour SANS FIN : le seul ou une relance de 168 h peut echoir (voir
    // l'en-tete de `dasHausMitVierBetten`). Le sejour FERME est mesure a ②.
    const { haus, b3 } = await dasHausOhneEnde();
    // Au jour du terrain : 2 armees, 0 cloche. « Armee » ne sonne pas.
    expect(nachfassGlocken([haus], TAG_DES_TERRAINS).lot).toHaveLength(0);

    const echu = nachfassGlocken([haus], TAG_DER_FAELLIGKEIT);
    // Deux occupations echues, un seul destinataire : celui qui peut
    // deplacer quelqu'un.
    expect(UNTERKUNFT_NACHFASS_EMPFAENGER).toEqual(["unterkunft"]);
    expect(echu.lot).toHaveLength(2);
    // AUCUN lit vide dans le lot : ni B1 ni B2 n'ont d'id, donc pas un mot.
    const texte = echu.lot.map((n) => `${n.titel} ${n.text}`).join(" | ");
    expect(texte).not.toMatch(/B1/);
    expect(texte).not.toMatch(/B2/);
    expect(texte).toMatch(/B3/);
    expect(texte).toMatch(/B4/);
    for (const n of echu.lot) expect(n.typ).toBe(UK_NACHFASS_TYP);

    await notificationsRepository.sendeAlle(echu.lot);
    let offen = (await glockeUnterkunft()).filter((n) => n.typ === UK_NACHFASS_TYP);
    expect(offen).toHaveLength(2);
    // Regle 19 : rejouer le balayage REMPLACE, il n'empile pas.
    await notificationsRepository.sendeAlle(nachfassGlocken([haus], TAG_DER_FAELLIGKEIT).lot);
    offen = (await glockeUnterkunft()).filter((n) => n.typ === UK_NACHFASS_TYP);
    expect(offen, "id deterministe par occupation").toHaveLength(2);

    // La question a sa reponse : l'avis meurt avec son fait (n°315).
    await unterkunftRepository.nachfassBestaetigen(haus.id, b3.id,
      { akteur: AKTEUR, rolle: "unterkunft" });
    offen = (await glockeUnterkunft()).filter((n) => n.typ === UK_NACHFASS_TYP);
    expect(offen).toHaveLength(1);
    expect(offen[0].id).toBe(nachfassGlockenId("unterkunft", haus.id,
      (await unterkunftRepository.liste()).find((x) => x.id === haus.id)
        .belegungen.find((b) => b.bett === "B4").id));
    // Et la relance repoussee ne re-echoit pas le lendemain. Le regard est
    // date PAR LA MAISON, a SA date (`nachgefasstAm`) : la mesure se prend
    // donc au lendemain de la reponse, jamais a une date de scenario.
    const nachher = (await unterkunftRepository.liste()).find((x) => x.id === haus.id);
    const b3neu = nachher.belegungen.find((b) => b.bett === "B3");
    expect(b3neu.nachgefasstAm, "le regard porte SA date").toBeTruthy();
    expect(nachfassFaelligAm(b3neu), "et il repousse l'echeance de sept jours pleins")
      .toBe(tagPlus(b3neu.nachgefasstAm, 7));
    expect(nachfassFaelligAm(b3neu), "ce n'est plus l'echeance du debut de sejour")
      .not.toBe(nachfassFaelligAm({ von: VON }));
    // B4, lui, n'a rien repondu : son echeance n'a pas bouge d'un jour.
    const b4neu = nachher.belegungen.find((b) => b.bett === "B4");
    expect(nachfassFaelligAm(b4neu)).toBe(TAG_DER_FAELLIGKEIT);
    // Et la relance repoussee ne re-echoit pas le lendemain du regard.
    const danach = nachfassGlocken([nachher], tagPlus(b3neu.nachgefasstAm, 1));
    expect(danach.lot.some((n) => n.id ===
      nachfassGlockenId("unterkunft", haus.id, b3neu.id)),
    "le lit qu'on vient de regarder ne redemande rien le lendemain").toBe(false);
  });

  it("⑥ regle 15 — repondre n'est pas decider : le sejour ne bouge pas d'une nuit", async () => {
    const { haus, b3 } = await dasHausMitVierBetten();
    const vorher = haus.belegungen.find((b) => b.id === b3.id);
    const koepfeVorher = belegungAm(haus, "2026-09-16").length;
    await unterkunftRepository.nachfassBestaetigen(haus.id, b3.id,
      { akteur: AKTEUR, rolle: "unterkunft" });
    const neu = (await unterkunftRepository.liste()).find((x) => x.id === haus.id);
    const nachher = neu.belegungen.find((b) => b.id === b3.id);
    expect(nachher.von).toBe(vorher.von);
    expect(nachher.bis).toBe(vorher.bis);
    expect(nachher.bett).toBe(vorher.bett);
    expect(nachher.name).toBe(vorher.name);
    expect(belegungAm(neu, "2026-09-16")).toHaveLength(koepfeVorher);
    // Le lit reste ARME : la question revient, elle n'a pas ete supprimee.
    expect(nachfassLage(neu, TAG_DES_TERRAINS).scharf.map((z) => z.bett).sort())
      .toEqual(["B3", "B4"]);
  });
});
