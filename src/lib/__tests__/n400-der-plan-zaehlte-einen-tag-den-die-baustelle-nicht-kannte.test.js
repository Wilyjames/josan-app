// ============================================================
//  n°400 — LE PLAN COMPTAIT UN JOUR QUE LE CHANTIER NE CONNAISSAIT PAS.
//
//  MESURÉ À L'ÉCRAN LE 28.08 en production (josan-cockpit.de, rôle
//  `p-rolle-einsatzleiter`, HORS de toute concurrence : un seul geste,
//  relu dans la foulée). Trois clics, dans l'ordre où un homme les fait :
//    ① « + Baustelle » (App.jsx l.3926 → `addB`) — un Kasten SANS jour ;
//    ② on le NOMME (`P-R08-DOPPEL`) ;
//    ③ on choisit le jour, par le chip — Donnerstag.
//  Le détail du Kasten dit alors la vérité : `chips_actifs: ["Do"]`,
//  UN seul panneau de jour. Le mosaïque, lui, rendait DEUX cartes pour
//  ce MÊME Kasten (`kasten-3-16` des deux côtés, l'`id` du détail lu à
//  l'ouverture de chacune) :
//      Mo · « ⇥ MO–DO · 2 TAGE  P-R08-DOPPEL »        (aucune heure)
//      Do · « ⇥ MO–DO · 2 TAGE  P-R08-DOPPEL  07:00-15:00 »
//  — une Schicht fantôme le lundi, et sur les DEUX cartes le bandeau
//  d'une plage de deux jours qui n'a jamais été planifiée.
//  Rapport : docs/AUTOPILOT/V10/R08-PHANTOMKARTE-2.json.
//
//  LA CAUSE, en deux morceaux qui ne se parlaient pas :
//  ① `setTitle` (App.jsx l.2797) doit bien loger le nom quelque part
//     quand AUCUN jour n'est actif : il le pose dans `titles[0]`. C'est
//     légitime — c'est le seul repli, et sans lui un Kasten qu'on vient
//     de nommer n'aurait plus aucune prise à l'écran.
//  ② mais `toggleDay` (l.2833) n'a JAMAIS relâché ce repli quand un vrai
//     jour arrive enfin. Le nom reste planté sur le lundi, sans heure,
//     sans client, sans A-Nummer.
//  Et là, deux définitions divergentes de « ce jour est actif » se
//  rencontrent : le mosaïque comptait `titles[d]` (l.1966) ; le détail
//  du Kasten (l.3163), `toggleDay` et `istLetzteSchicht`
//  (lib/woche.js) ne l'ont jamais compté. Même famille que le n°326 —
//  deux calculs séparés du même fait, et c'est l'écart qui se voit.
//
//  LE CORRECTIF, sans rien décider de neuf :
//  ① la question « ce jour porte-t-il une Schicht ? » est posée UNE
//     SEULE FOIS — `lib/woche.js#tagHatDaten` — et `istLetzteSchicht`
//     la lit désormais elle aussi (invariant SINGLE_SOURCE, n°326) ;
//  ② `lib/woche.js#tagAmBoard` dit ce que le mosaïque montre : un jour
//     qui porte des données, TOUJOURS ; le repli de nom SEULEMENT tant
//     que le Kasten n'a aucun jour — car il est alors sa seule prise ;
//  ③ `toggleDay` relâche le repli dès qu'un vrai jour existe, pour que
//     la donnée guérisse et pas seulement l'affichage.
//
//  DEUX ÉTAGES :
//    UNIT  — `tagHatDaten` / `tagAmBoard` par leur surface exportée,
//            sur la forme EXACTE mesurée à l'écran.
//    KETTE — les vrais modules voisins : `planungRepository` (aller-
//            retour packWeek/unpackWeek du plan réel) en amont, et
//            `istLetzteSchicht` + `baustelleCascade#baustellenLoeschplan`
//            en aval — le board, le libellé du « × » et la cascade
//            doivent dire LE MÊME nombre.
//
//  Les valeurs attendues viennent de la mesure écran du 28.08, jamais
//  de l'implémentation testée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { emptyBlock, istLetzteSchicht, tagHatDaten, tagAmBoard } from "../woche.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { baustellenLoeschplan } from "../baustelleCascade.js";

const MO = 0, DI = 1, MI = 2, DO = 3, FR = 4, SA = 5, SO = 6;
const KW35 = "24.08-30.08.26";
const NAME = "P-R08-DOPPEL";

/** LA FORME EXACTE MESURÉE : le repli de nom sur le lundi (aucune donnée
 *  de jour), et la vraie Schicht le jeudi. C'est ce qu'ont produit les
 *  trois clics « + Baustelle » → nommer → chip Do. */
function kastenMitRestNamen(titel = NAME, tag = DO) {
  const b = emptyBlock();
  b.titles[MO] = titel;              // ① le repli posé par setTitle
  b.titles[tag] = titel;             // ③ ce que toggleDay écrit ensuite
  b.days[tag].uhrzeit = "07:00-15:00";
  return b;
}

/** Le Kasten qu'on vient de nommer et dont AUCUN jour n'est encore choisi.
 *  Mesuré à l'écran le même jour (`P-R08-PHANTOM`, rapport
 *  R08-PHANTOMKARTE.json) : 0 chip actif, 0 panneau de jour, une carte
 *  sous Montag — et c'est sa SEULE prise pour le rouvrir. */
function kastenOhneTag(titel = "P-R08-PHANTOM") {
  const b = emptyBlock();
  b.titles[MO] = titel;
  return b;
}

/** Un Kasten ordinaire, sain, qui ne doit rien changer à son affichage. */
function kastenZweiTage(titel = "P-R08-NACHBAR") {
  const b = emptyBlock();
  for (const t of [DI, MI]) { b.titles[t] = titel; b.days[t].uhrzeit = "08:00-16:00"; }
  return b;
}

const tageAmBoard = (b) => [MO, DI, MI, DO, FR, SA, SO].filter((d) => tagAmBoard(b, d));

// ------------------------------------------------------------
//  UNIT — les deux questions, posées une seule fois chacune
// ------------------------------------------------------------
describe("n°400 · UNIT — « ce jour porte-t-il une Schicht ? »", () => {
  it("① un jour ne porte une Schicht que par ses DONNÉES, jamais par le nom", () => {
    const b = kastenMitRestNamen();
    expect(tagHatDaten(b, DO)).toBe(true);      // 07:00-15:00
    expect(tagHatDaten(b, MO)).toBe(false);     // le nom seul ne fait pas une Schicht
  });

  it("② un Kunde ou une A-Nummer suffisent, comme partout ailleurs dans la maison", () => {
    const b = emptyBlock();
    b.days[FR].kunde = "DB Netz";
    expect(tagHatDaten(b, FR)).toBe(true);
    const c = emptyBlock();
    c.days[SA].anr = "A-4711";
    expect(tagHatDaten(c, SA)).toBe(true);
  });

  it("③ les gardes : un bloc absent, un jour hors des sept, ne font pas tomber", () => {
    expect(tagHatDaten(null, MO)).toBe(false);
    expect(tagHatDaten(emptyBlock(), 9)).toBe(false);
    expect(tagAmBoard(null, MO)).toBe(false);
    expect(tagAmBoard(undefined, 3)).toBe(false);
  });
});

describe("n°400 · UNIT — ce que le mosaïque a le droit de montrer", () => {
  it("④ LE DÉFAUT MESURÉ : un seul Kasten ne rend plus qu'UNE carte, le jeudi", () => {
    const b = kastenMitRestNamen();
    // À l'écran le 28.08 : deux cartes, Mo (fantôme) et Do (la vraie).
    expect(tageAmBoard(b)).toEqual([DO]);
  });

  it("⑤ et le détail du Kasten dit exactement la même chose que le board", () => {
    const b = kastenMitRestNamen();
    const tageLautDetail = [MO, DI, MI, DO, FR, SA, SO].filter((d) => tagHatDaten(b, d));
    expect(tageAmBoard(b)).toEqual(tageLautDetail);
  });

  it("⑥ le Kasten qu'on vient de nommer GARDE sa prise — sinon il devient injoignable", () => {
    // `renderKasten` n'est rendu que pour `openBi` (App.jsx l.4645) : la
    // carte du mosaïque est le SEUL chemin pour rouvrir un Kasten.
    const b = kastenOhneTag();
    expect(tageAmBoard(b)).toEqual([MO]);
  });

  it("⑦ un Kasten sain n'est pas touché : ses deux jours, ni plus ni moins", () => {
    expect(tageAmBoard(kastenZweiTage())).toEqual([DI, MI]);
  });

  it("⑧ le repli est relâché où qu'il soit, pas seulement sur le lundi", () => {
    const b = emptyBlock();
    b.titles[MI] = NAME;                       // un repli hérité sur mercredi
    b.titles[SA] = NAME;
    b.days[SA].uhrzeit = "06:00-14:00";
    expect(tageAmBoard(b)).toEqual([SA]);
  });

  it("⑨ un Kasten entièrement vide ne montre aucune carte", () => {
    expect(tageAmBoard(emptyBlock())).toEqual([]);
  });
});

// ------------------------------------------------------------
//  KETTE — AMONT : le plan réel, écrit puis relu
// ------------------------------------------------------------
describe("n°400 · KETTE amont — planungRepository → tagAmBoard", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("⑩ le fait survit à l'aller-retour de stockage (packWeek/unpackWeek)", async () => {
    const woche = { tag: KW35, monday: "2026-08-24", blocks: [kastenZweiTage(), kastenMitRestNamen()] };
    await planungRepository.writeWeek(KW35, woche);
    const relu = await planungRepository.readWeek(KW35);

    expect(relu.blocks[1].titles[MO]).toBe(NAME);        // la donnée abîmée est bien là
    expect(tageAmBoard(relu.blocks[1])).toEqual([DO]);   // et le board n'en montre qu'une
    expect(tageAmBoard(relu.blocks[0])).toEqual([DI, MI]);
  });
});

// ------------------------------------------------------------
//  KETTE — AVAL : le board, le libellé du « × » et la cascade
//  doivent dire LE MÊME nombre (la leçon du n°326)
// ------------------------------------------------------------
describe("n°400 · KETTE aval — tagAmBoard → istLetzteSchicht → baustellenLoeschplan", () => {
  it("⑪ la carte du jeudi est bien la DERNIÈRE Schicht : le « × » ne ment pas", () => {
    const b = kastenMitRestNamen();
    expect(tagAmBoard(b, DO)).toBe(true);
    expect(istLetzteSchicht(b, DO)).toBe(true);
  });

  it("⑫ il n'y a plus de carte du lundi à qui promettre une suppression de jour", () => {
    // C'était le pire du n°400 : le « × » de la carte fantôme ouvrait
    // « Diese Schicht wirklich löschen? · Montag » (mesuré à l'écran)
    // pour un jour qui ne portait rien.
    expect(tagAmBoard(kastenMitRestNamen(), MO)).toBe(false);
  });

  it("⑬ la cascade compte UN Kasten — le même nombre que le board montre de Baustelle", () => {
    const weeks = [{ tag: KW35, monday: "2026-08-24", blocks: [kastenZweiTage(), kastenMitRestNamen()] }];
    const plan = baustellenLoeschplan(weeks, { weekTag: KW35, bi: 1, baustelle: NAME });
    expect(plan.refs.length).toBe(1);
    expect(plan.refs[0].titel).toBe(NAME);
    // la voisine reste debout
    expect(plan.weeks[0].blocks.length).toBe(1);
    expect(plan.weeks[0].blocks[0].titles[DI]).toBe("P-R08-NACHBAR");
  });

  it("⑭ le Kasten sans aucun jour reste supprimable — sa carte est sa seule prise", () => {
    const weeks = [{ tag: KW35, monday: "2026-08-24", blocks: [kastenOhneTag()] }];
    expect(tagAmBoard(weeks[0].blocks[0], MO)).toBe(true);
    expect(istLetzteSchicht(weeks[0].blocks[0], MO)).toBe(true);
    const plan = baustellenLoeschplan(weeks, { weekTag: KW35, bi: 0, baustelle: "P-R08-PHANTOM" });
    expect(plan.refs.length).toBe(1);
    expect(plan.weeks[0].blocks.length).toBe(0);
  });
});
