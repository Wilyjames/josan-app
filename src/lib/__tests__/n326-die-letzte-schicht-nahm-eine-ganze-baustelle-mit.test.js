// ============================================================
//  n°326 — LA DERNIÈRE SCHICHT EMPORTAIT UNE BAUSTELLE ENTIÈRE,
//  ET LE BOUTON N'EN DISAIT RIEN.
//
//  MESURÉ À L'ÉCRAN LE 22.08 en production (`index-tdP2rsjq.js`, profil
//  `🧭 Einsatzleitung`), sur un terrain ENTIÈREMENT FABRIQUÉ : trois Kästen
//  du même nom `P-RETEST-KORB`, chacun avec UN SEUL jour —
//      KW 35 · Do 27.08   ·   KW 35 · Fr 28.08   ·   KW 53 · Sa 02.01.27.
//  Un clic sur le « × » de la carte du Do — bouton qui porte
//  `title="Schicht löschen"` — a ouvert « Baustelle wirklich vollständig
//  löschen? · 3 Baustellenkasten · … betrifft die ganze Anwendung », et les
//  TROIS sont tombés. Celui de KW 53 vivait quatre mois plus loin : il
//  n'était pas à l'écran où le geste a eu lieu.
//
//  CE QUI N'EST PAS LE DÉFAUT, ET QUI EST DIT PLUTÔT QUE CORRIGÉ :
//  la cascade elle-même. Le Wortlaut 40 (réaffirmé le 04.08) veut qu'une
//  suppression manuelle exclue TOUT, dans toute l'application, et la boîte
//  nomme sa cible, compte ses Kästen, avertit de l'irréversibilité et exige
//  le mot `LÖSCHEN` (n°261 tenu). Rien de tout cela ne bouge ici.
//
//  LE DÉFAUT — famille (ii), une valeur que personne ne lit : le fait
//  « ce jour est la dernière Schicht du Kasten » EST calculé, au moment du
//  clic, par `delSchicht`. Le libellé du bouton, lui, ne le lisait jamais.
//  Il promettait donc toujours le geste étroit, y compris quand
//  l'application s'apprêtait à faire le large.
//
//  LE CORRECTIF : la question est posée UNE SEULE FOIS
//  (`lib/woche.js#istLetzteSchicht`) et les DEUX consommateurs la lisent —
//  la branche du geste et le libellé du bouton. Deux calculs séparés du
//  même fait, c'est exactement ce qui avait produit l'écart
//  (invariant SINGLE_SOURCE).
//
//  DEUX ÉTAGES :
//    UNIT  — `istLetzteSchicht` par sa surface exportée : le prédicat du
//            geste, jour par jour, et ses gardes.
//    KETTE — les VRAIS modules voisins, dans les DEUX sens :
//            AMONT  `planungRepository` (le plan réel, écrit puis relu au
//                   travers de packWeek/unpackWeek) → `istLetzteSchicht` ;
//            AVAL   `istLetzteSchicht` vrai → `lib/baustelleCascade.js#
//                   baustellenLoeschplan`, qui rend les 3 Kästen mesurés à
//                   l'écran, sur DEUX semaines, et laisse debout les deux
//                   Baustellen voisines.
//
//  Les valeurs attendues viennent de la mesure écran du 22.08 et du
//  Wortlaut 40 — jamais de l'implémentation testée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { emptyBlock, istLetzteSchicht, blockHatEinsatz } from "../woche.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { baustellenLoeschplan } from "../baustelleCascade.js";

const MO = 0, DI = 1, DO = 3, FR = 4, SA = 5;
const KW35 = "24.08-30.08.26";
const KW53 = "28.12-03.01.27";
const NAME = "P-RETEST-KORB";

/** Un Kasten d'UN SEUL jour — la forme exacte des trois fabriqués à l'écran. */
function kasten(tag, titel, uhrzeit = "07:00-15:00") {
  const b = emptyBlock();
  b.titles[tag] = titel;
  b.days[tag].uhrzeit = uhrzeit;
  return b;
}

/** Le Kasten voisin, RÉEL, qui doit survivre : deux jours, autre nom. */
function kastenZweiTage(t1, t2, titel) {
  const b = emptyBlock();
  for (const t of [t1, t2]) { b.titles[t] = titel; b.days[t].uhrzeit = "08:00-16:00"; }
  return b;
}

/** Les deux semaines telles qu'elles étaient à l'écran juste avant le clic. */
const weltVorDemKlick = () => [
  { tag: KW35, monday: "2026-08-24", blocks: [
    kastenZweiTage(MO, DI, "T19-BAU-URLAUB"),   // bloc 0 — réel, doit rester
    kasten(DO, NAME),                            // bloc 1 — la carte cliquée
    kasten(FR, NAME),                            // bloc 2 — jamais touchée
  ] },
  { tag: KW53, monday: "2026-12-28", blocks: [
    kastenZweiTage(MO, FR, "P-TEST22-JAHRESWECHSEL"), // bloc 0 — doit rester
    kasten(SA, NAME),                                  // bloc 1 — hors écran
  ] },
];

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

// ------------------------------------------------------------
//  UNIT — le fait que le geste lit, par la surface exportée
// ------------------------------------------------------------
describe("n°326 · UNIT — istLetzteSchicht répond pour le jour qu'on lui nomme", () => {
  it("① un Kasten d'un seul jour : ce jour EST la dernière Schicht", () => {
    expect(istLetzteSchicht(kasten(DO, NAME), DO)).toBe(true);
  });

  it("② un Kasten de deux jours : aucun des deux ne l'est", () => {
    const b = kastenZweiTage(MO, DI, "T19-BAU-URLAUB");
    expect(istLetzteSchicht(b, MO)).toBe(false);
    expect(istLetzteSchicht(b, DI)).toBe(false);
  });

  it("③ le Kasten de DEUX jours dont on a vidé le premier redevient une dernière Schicht", () => {
    // Le geste joué à l'écran avant la mesure : le lundi vidé par la boîte
    // « Diese Schicht wirklich löschen? », qui ne touche QUE ce jour.
    const b = kastenZweiTage(MO, DO, NAME);
    expect(istLetzteSchicht(b, DO)).toBe(false);
    Object.assign(b.days[MO], { uhrzeit: "", kunde: "", anr: "" });
    b.titles[MO] = "";
    expect(istLetzteSchicht(b, DO)).toBe(true);
  });

  it("④ les TROIS champs du prédicat comptent, pas seulement l'horaire", () => {
    for (const feld of ["uhrzeit", "kunde", "anr"]) {
      const b = kasten(DO, NAME);
      b.days[FR][feld] = feld === "uhrzeit" ? "07:00-15:00" : "X";
      expect(istLetzteSchicht(b, DO)).toBe(false);
    }
  });

  it("⑤ le TITRE seul ne retient pas la cascade — le geste ne le lit pas non plus", () => {
    // La mosaïque affiche une carte dès qu'il y a un titre ; le geste, lui,
    // ne regarde que uhrzeit/kunde/anr. Les deux lectures DIVERGENT, et
    // c'est écrit ici plutôt que supposé : le libellé suit LE GESTE.
    const b = kasten(DO, NAME);
    b.titles[FR] = NAME;
    expect(istLetzteSchicht(b, DO)).toBe(true);
  });

  it("⑥ gardes : bloc absent, jours absents, jour non entier", () => {
    expect(istLetzteSchicht(null, DO)).toBe(false);
    expect(istLetzteSchicht({}, DO)).toBe(false);
    expect(istLetzteSchicht({ days: [] }, DO)).toBe(false);
    expect(istLetzteSchicht(kasten(DO, NAME), "pas-un-jour")).toBe(false);
  });

  it("⑦ un jour troué (undefined dans days) ne fait pas tomber la lecture", () => {
    const b = kasten(DO, NAME);
    b.days[FR] = undefined;
    expect(() => istLetzteSchicht(b, DO)).not.toThrow();
    expect(istLetzteSchicht(b, DO)).toBe(true);
  });

  it("⑧ ce n'est PAS blockHatEinsatz : celui-là juge le Kasten, celui-ci le jour", () => {
    const b = kasten(DO, NAME);
    expect(blockHatEinsatz(b)).toBe(true);      // le Kasten a bien un Einsatz
    expect(istLetzteSchicht(b, DO)).toBe(true); // et ce jour est le dernier
    expect(istLetzteSchicht(b, FR)).toBe(false); // un jour vide en a un autre à côté
  });
});

// ------------------------------------------------------------
//  KETTE — AMONT : le plan RÉEL, écrit puis relu par le vrai repository
// ------------------------------------------------------------
describe("n°326 · KETTE amont — planungRepository → istLetzteSchicht", () => {
  it("⑨ le fait survit à l'aller-retour de stockage (packWeek/unpackWeek)", async () => {
    const [kw35] = weltVorDemKlick();
    await planungRepository.writeWeek(KW35, kw35);
    const relu = await planungRepository.readWeek(KW35);

    // Le bloc 1 est celui de la carte cliquée : un seul jour, le jeudi.
    expect(relu.blocks[1].titles[DO]).toBe(NAME);
    expect(istLetzteSchicht(relu.blocks[1], DO)).toBe(true);

    // Le bloc 0 est le Kasten réel de deux jours : il ne bascule pas.
    expect(istLetzteSchicht(relu.blocks[0], MO)).toBe(false);
    expect(istLetzteSchicht(relu.blocks[0], DI)).toBe(false);
  });
});

// ------------------------------------------------------------
//  KETTE — AVAL : le fait vrai → la cascade réelle, et son compte
// ------------------------------------------------------------
describe("n°326 · KETTE aval — istLetzteSchicht → baustellenLoeschplan", () => {
  it("⑩ le compte de la boîte est celui mesuré à l'écran : 3 Baustellenkasten", () => {
    const weeks = weltVorDemKlick();
    expect(istLetzteSchicht(weeks[0].blocks[1], DO)).toBe(true);

    const plan = baustellenLoeschplan(weeks, { weekTag: KW35, bi: 1, baustelle: NAME });
    expect(plan.refs.length).toBe(3);
  });

  it("⑪ la portée franchit la semaine : deux semaines, dont une jamais affichée", () => {
    const weeks = weltVorDemKlick();
    const plan = baustellenLoeschplan(weeks, { weekTag: KW35, bi: 1, baustelle: NAME });

    const tags = plan.refs.map((r) => r.weekTag).sort();
    expect(tags).toEqual([KW35, KW35, KW53]);
    // Celui de KW 53 n'était pas sur l'écran du geste — c'est le coeur du n°326.
    expect(plan.refs.some((r) => r.weekTag === KW53 && r.bi === 1)).toBe(true);
    expect(plan.refs.every((r) => r.titel === NAME)).toBe(true);
  });

  it("⑫ les Baustellen voisines restent debout, exactement comme à l'écran", () => {
    const weeks = weltVorDemKlick();
    const plan = baustellenLoeschplan(weeks, { weekTag: KW35, bi: 1, baustelle: NAME });

    const rest35 = plan.weeks.find((w) => w.tag === KW35).blocks;
    const rest53 = plan.weeks.find((w) => w.tag === KW53).blocks;
    expect(rest35.map((b) => b.titles.find(Boolean))).toEqual(["T19-BAU-URLAUB"]);
    expect(rest53.map((b) => b.titles.find(Boolean))).toEqual(["P-TEST22-JAHRESWECHSEL"]);
    // Le survivant garde ses DEUX jours : la cascade n'a pas mordu à côté.
    expect(rest35[0].days[MO].uhrzeit).toBe("08:00-16:00");
    expect(rest35[0].days[DI].uhrzeit).toBe("08:00-16:00");
  });

  it("⑬ la charnière : SEUL istLetzteSchicht décide si cette portée est déclenchée", () => {
    // La cascade a la même portée quel que soit le jour visé — trois refs.
    // Ce qui change tout, c'est la BRANCHE : tant qu'un autre jour porte un
    // Einsatz, le geste ne vide qu'un jour et la cascade n'est pas appelée.
    const weeks = weltVorDemKlick();
    const zweiTage = weeks[0].blocks[1];
    zweiTage.titles[FR] = NAME;
    zweiTage.days[FR].uhrzeit = "07:00-15:00";

    expect(istLetzteSchicht(zweiTage, DO)).toBe(false);   // → boîte « Schicht »
    // et la portée, elle, n'a pas changé : c'est bien la branche qui protège.
    const plan = baustellenLoeschplan(weeks, { weekTag: KW35, bi: 1, baustelle: NAME });
    expect(plan.refs.length).toBe(3);
  });
});
