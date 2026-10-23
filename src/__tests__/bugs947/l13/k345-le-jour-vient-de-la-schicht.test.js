// ============================================================
//  BUGS-947 · L13 — LE JOUR D UNE DEMANDE VIENT DE SA SCHICHT,
//  ET LA DATE QU UN APPELANT CHOISIT NE DECIDE DE RIEN.
//
//  ─────────────────────────────────────────────────────────────
//  CE BANC EST D ABORD UNE RETRACTATION, ET IL FAUT QU ELLE SOIT ECRITE.
//
//  A la fusion de la campagne, le banc du semis de demonstration
//  (k345-der-demo-samen-doppelt-nichts) comptait « 0 depassement au lieu
//  de 1 ». J ai instruit le rouge, nomme le maillon chez kraftstoff — le
//  jour d une demande — et j ai transmis DEUX correctifs probables :
//    (a) remettre l etalement `...anfrage` EN DERNIER dans `einreichen`, ou
//    (b) `createdAt: clean(anfrage.createdAt) || new Date().toISOString()`.
//
//  LES DEUX SONT FAUX, et il vaut mieux le dire que de laisser courir.
//  J ai pu lire depuis le vrai arbre de fusion : le changement est le
//  correctif DELIBERE S152-8, « LA MAISON POSE L IDENTITE, PAS LE CLIENT ».
//  `id`, `status` et `createdAt` passent APRES l etalement precisement pour
//  qu un appelant ne puisse plus les choisir. Et son motif est un verrou :
//  `createdAt` designe le mois d une demande SANS Schicht
//  (`monatDerAnfrage`), c est-a-dire le mois dont la cloture la protege.
//  Mes deux correctifs rendaient donc a l appelant le pouvoir de reculer
//  `createdAt` — c est-a-dire de deposer dans un mois clos, ou d en sortir.
//  Un rouge de banc ne se paie pas avec la reouverture d un verrou.
//
//  LE CODE A RAISON ; C EST LE DECOR QUI A TORT. Le semis
//  (src/lib/demo/unterkunftPruefung.demodata.js — HORS de mon perimetre)
//  depose sa demande avec `schichtId: null` et une `createdAt` RECULEE sur
//  le jour voulu. Il vivait donc exactement de ce que S152-8 vient de
//  fermer. Ce qu il doit faire a la place : porter une VRAIE `schichtId`,
//  celle de la Schicht du plan qu il vient d utiliser — le jour et le mois
//  se lisent alors de la Schicht, et `createdAt` reste celle de la maison.
//
//  ─────────────────────────────────────────────────────────────
//  CE QUE CE BANC MESURE, et pourquoi il est ici et pas chez le semis.
//  La regle est dans MON module (`tankTagIso`, `missionTank`) : elle se
//  mesure sans toucher au semis, et elle dit trois choses —
//   ① la Schicht gagne sur `createdAt`, toujours ;
//   ② sans Schicht, `createdAt` est la SEULE bequille : une demande dont la
//     date de depot n est plus choisie tombe hors de la periode controlee,
//     et c est litteralement le rouge de k345 ;
//   ③ avec la vraie `schichtId`, elle y retombe — le correctif a router
//     est donc celui-la, et il ne demande rien a kraftstoff.
//
//  Aucune donnee reelle. Semaine de 2099 : aucun mois clos ne mord.
// ============================================================
import { describe, it, expect } from "vitest";
import { tankTagIso, missionTank } from "../../../modules/unterkunft/tankgeld.js";

const MA = { id: "k345-ma", name: "K345-MITARBEITER" };
const BS = "K345-BAUSTELLE";
const TAG = "k345kw41";
const MONTAG = "2099-10-05T12:00:00";
const ISO = ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"];

/** La semaine du plan, forme du producteur (un bloc, une personne). */
const woche = () => {
  const titles = Array(7).fill("");
  const perDay = Array(7).fill(null);
  for (let d = 0; d < 5; d += 1) { titles[d] = BS; perDay[d] = { gemeldet: MA.name }; }
  return { tag: TAG, monday: MONTAG,
    blocks: [{ titles, days: Array(7).fill({ status: "", uhrzeit: "07:00 - 16:00" }),
      pers: [{ perDay }] }] };
};
const WEEKS = [woche()];

/** La demande, telle que la porte la rend : `createdAt` est celle de la
 *  MAISON (le jour du depot), jamais celle que l appelant voulait. */
const demande = (o = {}) => ({
  id: "k345-a", maId: MA.id, name: MA.name, status: "angenommen",
  baustellen: [{ baustelle: BS, primaer: true }],
  betragVorschlag: 180, betragFreigegeben: 180,
  ...o,
});

// ------------------------------------------------------------
//  ① LA SCHICHT GAGNE SUR LA DATE DE DEPOT
// ------------------------------------------------------------
describe("Le jour d une demande : la Schicht d abord, le depot ensuite", () => {
  it("une vraie schichtId donne le jour du PLAN, meme deposee bien plus tard", () => {
    const a = demande({ schichtId: `${TAG}_0_3_0`, createdAt: "2099-12-24T08:00:00.000Z" });
    expect(tankTagIso(a, WEEKS), "jeudi de la semaine du plan").toBe(ISO[3]);
  });

  it("et la forme de la schichtId est bien celle que la maison lit", () => {
    // `tag_bi_d_pi` : ce qui ne se lit pas retombe sur le depot, en silence.
    expect(tankTagIso(demande({ schichtId: `${TAG}_0_1_0` }), WEEKS)).toBe(ISO[1]);
    expect(tankTagIso(demande({ schichtId: "n importe quoi",
      createdAt: "2099-10-07T08:00:00.000Z" }), WEEKS)).toBe(ISO[2]);
  });

  it("sans schichtId, le depot est la SEULE bequille", () => {
    expect(tankTagIso(demande({ schichtId: null,
      createdAt: "2099-10-08T08:00:00.000Z" }), WEEKS)).toBe(ISO[3]);
    expect(tankTagIso(demande({ schichtId: null, createdAt: "" }), WEEKS)).toBe("");
  });
});

// ------------------------------------------------------------
//  ② LE ROUGE DE k345, REJOUE SANS LE SEMIS
// ------------------------------------------------------------
describe("Le rouge du semis, rejoue sur la regle", () => {
  const entscheidung = {
    mitarbeiterId: MA.id, mitarbeiterName: MA.name, baustelle: BS,
    von: ISO[0], bis: ISO[4], wahl: "unterkunft",
    tankBudget: { anreiseEuro: 30, lokaleFahrtenEuro: 20, abreiseEuro: 10 },
  };
  const compte = (a) => missionTank({ anfragen: [a], weeks: WEEKS,
    maId: MA.id, maName: MA.name, baustelle: BS, entscheidung });

  it("DECOR D AVANT — la date reculee par l appelant la faisait tomber dedans", () => {
    // Ce que le semis obtenait tant que `createdAt` lui appartenait.
    const m = compte(demande({ schichtId: null, createdAt: `${ISO[1]}T08:00:00.000Z` }));
    expect(m.gezaehlt, "vue, et comptee").toBe(1);
    expect(m.freigegebenEuro).toBe(180);
    expect(m.ueberBudget, "180 € pour 60 € budgetes : le depassement se voit").toBe(true);
  });

  it("LE ROUGE — la maison pose le jour du depot, et la demande sort de la periode", () => {
    // S152-8 : `createdAt` est celle de la maison. Un semis joue en 2099 ;
    // le jour du depot est AUJOURD HUI, donc tres loin de la periode.
    const m = compte(demande({ schichtId: null, createdAt: new Date().toISOString() }));
    expect(m.gezaehlt, "aucune demande dans la periode controlee").toBe(0);
    expect(m.freigegebenEuro, "et la somme vaut zero").toBe(0);
    expect(m.ueberBudget, "DONC « dans le budget » — c est le 0 au lieu de 1").toBe(false);
    // Et le silence que j avais ferme en aval le DIT quand meme : la somme
    // ne vaut pas « rien depense », elle vaut « je regarde ailleurs ».
    expect(m.ausserhalb).toBe(1);
    expect(m.fensterLeer).toBe(true);
  });

  it("LE CORRECTIF A ROUTER — la vraie schichtId remet le jour a sa place", () => {
    const m = compte(demande({ schichtId: `${TAG}_0_1_0`,
      schichtInfo: { datum: ISO[1], baustelle: BS },
      createdAt: new Date().toISOString() }));
    expect(m.gezaehlt, "comptee de nouveau, et par le PLAN").toBe(1);
    expect(m.freigegebenEuro).toBe(180);
    expect(m.ueberBudget, "le depassement se voit sans rien rendre a l appelant").toBe(true);
    expect(m.fensterLeer, "plus aucun doute a lever").toBe(false);
  });

  it("et le correctif ne rend AUCUN pouvoir sur la date du depot", () => {
    // La difference entre les deux derniers cas est la seule `schichtId`.
    // `createdAt` y est identique — celle de la maison, non negociable.
    const maison = new Date().toISOString();
    const sans = compte(demande({ schichtId: null, createdAt: maison }));
    const avec = compte(demande({ schichtId: `${TAG}_0_1_0`, createdAt: maison }));
    expect(sans.gezaehlt).toBe(0);
    expect(avec.gezaehlt).toBe(1);
  });
});
