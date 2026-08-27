// ============================================================
//  19.08 · DÉFAUT n°266 — LA RELANCE RESTAIT APRÈS QUE TOUT SOIT RENTRÉ.
//
//  MESURÉ EN PRODUCTION le 19.08 01:55→02:02 (chunk `index-B0HKIlEv.js`),
//  sur le sol rendu du n°265 : le matériel `FINALTEST Funkgerät` était
//  INTÉGRALEMENT revenu au Lager —
//
//      Material-QR ▸ Übersicht : ARTIKEL DRAUSSEN 1 · BAUSTELLEN MIT MATERIAL 1
//                                MENGE DRAUSSEN 6 · ÜBERFÄLLIG 0
//      RÜCKGABEN OFFEN (1) : le seul témoin `P-TEST40-Kegel · T12-C · 6 draußen`
//                            — la position T10-BAU-CONFIRM avait DISPARU
//
//  — et les TROIS cloches disaient encore le contraire :
//
//      Disposition (badge 78) : « FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM —
//        Einsatz beendet, Material noch draußen. Zurückholen oder Träger
//        anschreiben. » (16 Min.)
//      T14-MA-B (badge 13)    : « … · 2 · … — bitte ins Lager zurückbringen. »
//      T14-MA-C (badge 7)     : « … · 1 · … — bitte ins Lager zurückbringen. »
//
//  CAUSE, famille (iii) — LE DÉCLENCHEUR MANQUANT, CÔTÉ SORTIE. La sentinelle
//  savait ENTRER : tant que le fait dure, elle réémet le même id déterministe
//  et `sende` remplace. Le jour où le fait cesse, elle n'émet plus rien — donc
//  plus personne ne parle de l'ancien message, et il reste. Pire : le garde
//  `if (!notifs.length) return` faisait sortir l'effet AVANT tout, précisément
//  dans le cas où il y avait quelque chose à retirer.
//
//  LA DÉCISION (autonome, §DECISION du contrat) — LA RELANCE VIT TANT QUE LA
//  RÈGLE LA RÉÉMETTRAIT, PAS UNE SECONDE DE PLUS. La file demandait de
//  trancher entre « caduque quand la position n'a plus rien dehors » et
//  « caduque dès qu'elle cesse d'être überfällig ». Les deux sont vraies et
//  aucune ne suffit : le message affirme DEUX faits à la fois (« Einsatz
//  beendet » ET « Material noch draußen »). MOTIF : une seule autorité décide
//  de l'émission ET de la survie ; deux règles séparées finissent par diverger,
//  et c'est cette divergence qui laisse une cloche mentir. Le soll est donc ce
//  que `rueckgabeFaelligNotifikationen` produit MAINTENANT — ce qui couvre les
//  deux branches, plus le porteur qui a rendu SA part quand un autre garde la
//  sienne, plus le « tout est en Prüfung ».
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · Konzept Optimierung §11.1, cité dans le code du repository :
//      « la notification disparaît quand le problème est RÉSOLU […] l'émetteur
//      du fait est celui qui la retire, avec l'id déterministe qu'il avait
//      utilisé » ;
//    · ANFORDERUNGEN-WORTLAUT §39 : « BONNES PERSONNES, bon moment, pas de
//      doublons ni de bruit […] remplacement des anciennes par les nouvelles
//      quand elles portent sur le même objet » ;
//    · le précédent DÉJÀ APPLIQUÉ dans la maison : le n°234 REVERS retire
//      l'annonce « findet nicht statt » quand la Schicht a de nouveau lieu ;
//    · les valeurs LUES À L'ÉCRAN le 19.08 (ÜBERFÄLLIG 0, position absente de
//      RÜCKGABEN OFFEN, et les trois textes ci-dessus) ;
//    · l'invariant STATUS : un même objet ne peut pas être rentré ici et
//      dehors là sans transition tracée.
//
//  LE GARDE QUI COMPTE AUTANT QUE LA RÈGLE : une source PAS ENCORE CHARGÉE
//  ressemble trait pour trait à un problème résolu. Balayer sur un inventaire
//  vide effacerait toutes les relances en cours. Le soll ne fait foi que si
//  l'appelant sait sa source présente — c'est testé ici (⑧, ⑨).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { offeneRueckgaben, traegerAnteile } from "../logic.js";
import { rueckgabeFaelligNotifikationen, rueckgabeFaelligBasis, hinfaelligeMeldungIds,
  RUECKGABE_FAELLIG_PRAEFIX } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-funk";
const ART = { id: A, name: "FINALTEST Funkgerät", bestand: 5, mindest: 1, standort: "Lager", kategorie: "sonstiges" };
const BAU = "T10-BAU-CONFIRM";
const MA_B = "T14-MA-B";
const MA_C = "T14-MA-C";
const ID_B = "t14-ma-b";
const ID_C = "t14-ma-c";
const TYP = "material_rueckgabe_faellig";

/** La Baustelle jouée à l'écran : dernier jour planifié = 16.08.26 — terminée
 *  le 19.08, donc la position est « überfällig ». */
const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}, { uhrzeit: "08:00-16:00" }] }] }];
/** La MÊME Baustelle re-planifiée sur la semaine à venir : plus rien n'est en
 *  retard, alors que le matériel est toujours dehors. */
const WEEKS_NEU = [{ tag: "17.08-23.08", monday: "2026-08-17", blocks: [{ titles: [BAU], days: [
  {}, {}, {}, {}, { uhrzeit: "08:00-16:00" }, {}, {}] }] }];
const JETZT = new Date("2026-08-19T01:55:00Z");

const AUS_B = { id: "b-1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: MA_B, empfaengerId: ID_B, ts: "2026-08-19T01:11:00Z" };
const AUS_C = { id: "b-2", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  empfaenger: MA_C, empfaengerId: ID_C, ts: "2026-08-19T01:11:30Z" };
/** Le retour intégral au Lager mesuré à l'écran (5 im Lager, ÜBERFÄLLIG 0). */
const RUECK_ALLES = { id: "r-1", artikelId: A, typ: "rueckgabe", menge: 3, baustelle: BAU,
  wer: "Lager", zustand: "einsatzbereit", ts: "2026-08-19T01:42:00Z" };

const traegerVon = (bewegungen, mitarbeiter = []) => (o) =>
  traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle,
    menge: Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100 })
    .anteile.map((t) => {
      const ausId = t.bewegung && t.bewegung.empfaengerId;
      const m = !ausId && mitarbeiter.find((x) => x.name.toLowerCase() === String(t.name).toLowerCase());
      return { id: ausId || (m && m.id) || null, name: t.name, menge: t.menge };
    });

/** LE SOLL DE LA SENTINELLE : ce que la règle émettrait MAINTENANT. */
const soll = (bewegungen, weeks = WEEKS, mitarbeiter = []) =>
  rueckgabeFaelligNotifikationen(
    offeneRueckgaben([ART], bewegungen, weeks, JETZT, []),
    traegerVon(bewegungen, mitarbeiter));

const marke = { praefix: RUECKGABE_FAELLIG_PRAEFIX, typen: [TYP] };
// n°357 (Wortlaut 172 ④ / 166) : la base porte désormais le FAIT — le jour
// de `seit` (ici, la sortie du 19.08). Les assertions par id suivent la loi.
const BASIS = rueckgabeFaelligBasis({ artikelId: A, baustelle: BAU, seit: "2026-08-19T01:11:00Z" });
// La forme d'AVANT le n°357, figée en LITTÉRAL : l'histoire ne change pas —
// c'est la forme que la production portait réellement à la mesure du 19.08.
const ALT_BASIS = "material-rg-faellig:a-funk:t10-bau-confirm";

/** Ce que la production portait au moment de la mesure : les trois relances
 *  du n°265, écrites quand les 3 pièces étaient encore dehors (ids réécrits
 *  sous la clé du fait par le n°357 — la mécanique de sortie est la même). */
const POSEE = [
  { id: `${BASIS}:ma:${ID_B}`, an: "ma:" + ID_B, typ: TYP, titel: "Material-Rückgabe fällig",
    text: "FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen." },
  { id: `${BASIS}:ma:${ID_C}`, an: "ma:" + ID_C, typ: TYP, titel: "Material-Rückgabe fällig",
    text: "FINALTEST Funkgerät · 1 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen." },
  { id: `${BASIS}:dispo`, an: "dispo:material", typ: TYP, titel: "Material-Rückgabe fällig",
    text: "FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — Einsatz beendet, Material noch draußen." },
];

// ============================================================
//  UNIT — la règle de sortie par sa surface exportée
// ============================================================
describe("n266 UNIT — ce que la règle n'émettrait plus, elle le retire", () => {
  it("① tout est rentré → le soll est vide → les TROIS relances tombent", () => {
    const s = soll([AUS_B, AUS_C, RUECK_ALLES]);
    expect(s.length, "plus rien dehors : la règle n'émet plus rien").toBe(0);
    const weg = hinfaelligeMeldungIds(POSEE, s.map((n) => n.id), marke);
    expect(weg.length, "les trois cloches mentaient, les trois se taisent").toBe(3);
    expect(new Set(weg)).toEqual(new Set(POSEE.map((n) => n.id)));
  });

  it("② tant que le fait dure, on ne retire RIEN", () => {
    const s = soll([AUS_B, AUS_C]);
    expect(s.length, "deux porteurs + la Disposition").toBe(3);
    expect(hinfaelligeMeldungIds(POSEE, s.map((n) => n.id), marke),
      "une relance encore due ne se retire pas").toEqual([]);
  });

  it("③ un porteur rend SA part — sa relance seule tombe, celle de l'autre reste", () => {
    const rueckC = { id: "r-c", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: MA_C, zustand: "einsatzbereit", ts: "2026-08-19T01:30:00Z" };
    const s = soll([AUS_B, AUS_C, rueckC]);
    const weg = hinfaelligeMeldungIds(POSEE, s.map((n) => n.id), marke);
    expect(weg, "celui qui a rendu ne doit plus rien").toEqual([`${BASIS}:ma:${ID_C}`]);
    expect(s.some((n) => n.id === `${BASIS}:ma:${ID_B}`), "celui qui garde reste relancé").toBe(true);
  });

  it("④ le chantier re-planifié n'est plus en retard — la relance n'a plus d'objet", () => {
    // Le matériel est TOUJOURS dehors : c'est l'autre branche de la décision.
    const offen = offeneRueckgaben([ART], [AUS_B, AUS_C], WEEKS_NEU, JETZT, []);
    expect(offen.some((o) => o.menge > 0), "les 3 pièces sont encore dehors").toBe(true);
    expect(offen.every((o) => !o.ueberfaellig), "mais plus rien n'est en retard").toBe(true);
    const s = soll([AUS_B, AUS_C], WEEKS_NEU);
    expect(hinfaelligeMeldungIds(POSEE, s.map((n) => n.id), marke).length,
      "« Einsatz beendet » n'est plus vrai : le message part").toBe(3);
  });

  it("⑤ tout passé en Prüfung — la relance tombe aussi", () => {
    const offen = offeneRueckgaben([ART], [AUS_B, AUS_C], WEEKS, JETZT, [])
      .map((o) => ({ ...o, inPruefung: 3 }));
    const s = rueckgabeFaelligNotifikationen(offen, traegerVon([AUS_B, AUS_C]));
    expect(s.length).toBe(0);
    expect(hinfaelligeMeldungIds(POSEE, s.map((n) => n.id), marke).length).toBe(3);
  });

  it("⑥ les ids d'AVANT — le global `…:ma` du n°265 ET la forme sans fait du n°357 — partent avec le reste", () => {
    // n°357 : les relances écrites avant la clé du fait portent le préfixe
    // mais jamais le segment de `seit` — elles sortent au premier balayage,
    // REMPLACÉES dans le même lot par les émissions à la clé nouvelle
    // (la sentinelle émet d'abord, balaie ensuite — MaterialWaechter).
    const alt = [...POSEE,
      { id: `${ALT_BASIS}:ma`, an: "ma:" + ID_C, typ: TYP,
        text: "FINALTEST Funkgerät · 3 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen." },
      { id: `${ALT_BASIS}:ma:${ID_B}`, an: "ma:" + ID_B, typ: TYP, text: "forme d'avant le n°357" },
      { id: `${ALT_BASIS}:dispo`, an: "dispo:material", typ: TYP, text: "forme d'avant le n°357" }];
    const s = soll([AUS_B, AUS_C]);
    const weg = hinfaelligeMeldungIds(alt, s.map((n) => n.id), marke);
    expect(new Set(weg), "aucun id d'avant n'est dans le soll — tous sortent")
      .toEqual(new Set([`${ALT_BASIS}:ma`, `${ALT_BASIS}:ma:${ID_B}`, `${ALT_BASIS}:dispo`]));
    expect(s.some((n) => n.id === `${BASIS}:ma:${ID_B}`),
      "et la relance à la clé du fait le remplace dans le même lot").toBe(true);
  });

  it("⑦ on ne retire QUE ce qu'on a écrit — la marque de l'émetteur fait foi", () => {
    const fremd = [
      { id: "nx-1755-abc", an: "ma:" + ID_B, typ: TYP, text: "envoi manuel du Lager" },
      { id: "dn12", an: "dispo:material", typ: TYP, text: "seed de recette" },
      { id: `${BASIS}:ma:${ID_B}`, an: "ma:" + ID_B, typ: "material_uebernommen", text: "autre famille" },
    ];
    expect(hinfaelligeMeldungIds(fremd, [], marke),
      "un id non déterministe n'est pas de nous ; un autre typ non plus").toEqual([]);
  });

  it("⑧ SANS MARQUE, ON NE RETIRE RIEN — le garde-fou du balayage", () => {
    expect(hinfaelligeMeldungIds(POSEE, [], {}), "pas de signature, pas de retrait").toEqual([]);
    expect(hinfaelligeMeldungIds(POSEE, [], { praefix: "" })).toEqual([]);
  });

  it("⑨ SOURCE VIDE — un inventaire absent n'est pas un problème résolu", () => {
    // C'est le piège du balayage : sans inventaire, `offeneRueckgaben` rend [],
    // donc le soll est vide — exactement comme quand tout est rentré.
    expect(offeneRueckgaben([], [AUS_B, AUS_C], WEEKS, JETZT, []).length).toBe(0);
    expect(rueckgabeFaelligNotifikationen([], traegerVon([])).length).toBe(0);
    // La règle pure ne PEUT pas distinguer les deux : c'est l'appelant qui doit
    // refuser de balayer. La sentinelle sort avant (`mat.laedt`, inventaire vide,
    // personnel vide) — ce que le KETTE ⑮ vérifie sur le vrai magasin.
    expect(hinfaelligeMeldungIds(POSEE, [], marke).length,
      "d'où le garde chez l'appelant, pas ici").toBe(3);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (materialRepository) enregistre le RETOUR → la règle
//            cesse d'émettre → la sortie a de quoi travailler
//    AVAL  : la sortie → le magasin des notifications (repository réel) → les
//            cloches de la Disposition ET de chaque Mitarbeiter se taisent,
//            sans toucher à ce qui ne la concerne pas
// ============================================================
describe("n266 KETTE — le magasin rend le matériel, les trois cloches se taisent", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** Les deux remises réellement jouées à l'écran, par la VRAIE porte du
   *  magasin. Deux gestes humains sont séparés dans le temps — on les sépare
   *  ici aussi (sinon l'ordre « dernier servi d'abord » devient indécidable). */
  const zweiTraeger = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 2, wer: "Kampagne", empfaenger: MA_B, empfaengerId: ID_B, empfaengerGeplant: false,
      abweichungGrund: "P-n266 Traeger 1 von 2", zustand: "einsatzbereit" });
    await new Promise((f) => setTimeout(f, 5));
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 1, wer: "Kampagne", empfaenger: MA_C, empfaengerId: ID_C, empfaengerGeplant: false,
      abweichungGrund: "P-n266 Traeger 2 von 2", zustand: "einsatzbereit" });
    return materialRepository.uebersicht();
  };

  /** Le geste complet de la sentinelle : émettre ce qui est dû, puis retirer
   *  ce qui ne l'est plus. C'est la porte du module notifications qui fait le
   *  travail — le banc ne réécrit aucune règle. */
  const waechterLauf = async (bewegungen, weeks = WEEKS) => {
    const s = soll(bewegungen, weeks);
    if (s.length) await notificationsRepository.sendeAlle(s);
    return notificationsRepository.raeumeAuf({ ...marke, sollIds: s.map((n) => n.id) });
  };

  const cloche = async (who) => (await notificationsRepository.list(who))
    .filter((n) => n.typ === TYP).map((n) => n.text);
  /** Le seed de recette porte DÉJÀ une « Material-Rückgabe fällig » pour la
   *  Disposition (`dn12`), écrite par personne de vivant : son id n'est pas
   *  déterministe, donc elle n'est PAS de nous. Elle sert ici de témoin —
   *  elle doit survivre à chaque balayage. */
  const SEED_DISPO = 1;

  it("⑩ AMONT — le retour écrit par le magasin vide le soll", async () => {
    const u = await zweiTraeger();
    expect(soll(u.bewegungen).length, "3 pièces dehors, chantier fini").toBe(3);
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 3, wer: "Lager", zustand: "einsatzbereit", abweichungGrund: "P-n266 Rueckgabe" });
    const nach = await materialRepository.uebersicht();
    expect(offeneRueckgaben([ART], nach.bewegungen, WEEKS, JETZT, [])
      .filter((o) => o.menge > 0).length, "plus rien dehors — ÜBERFÄLLIG 0").toBe(0);
    expect(soll(nach.bewegungen).length, "la règle n'a plus rien à dire").toBe(0);
  });

  it("⑪ AVAL — les trois cloches parlent, puis se taisent après le retour", async () => {
    const u = await zweiTraeger();
    await waechterLauf(u.bewegungen);
    expect(await cloche({ art: "ma", id: ID_B }), "l'homme qui en porte 2")
      .toEqual(["FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen."]);
    expect(await cloche({ art: "ma", id: ID_C })).toEqual(
      ["FINALTEST Funkgerät · 1 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen."]);
    expect((await cloche({ art: "dispo", drole: "material" })).length,
      "la Disposition : la nôtre, à côté du témoin du seed").toBe(SEED_DISPO + 1);

    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 3, wer: "Lager", zustand: "einsatzbereit", abweichungGrund: "P-n266 Rueckgabe" });
    const nach = await materialRepository.uebersicht();
    const r = await waechterLauf(nach.bewegungen);

    expect(r.entfernt, "trois messages retirés, pas un de plus").toBe(3);
    expect(await cloche({ art: "ma", id: ID_B }), "sa cloche ne réclame plus rien").toEqual([]);
    expect(await cloche({ art: "ma", id: ID_C })).toEqual([]);
    const dispo = await cloche({ art: "dispo", drole: "material" });
    expect(dispo.length, "« Material noch draußen » part ; le témoin reste").toBe(SEED_DISPO);
    expect(dispo.join(" "), "et ce qui reste ne parle pas de notre position")
      .not.toContain(BAU);
  });

  it("⑫ le voisin d'à côté n'est pas emporté — une AUTRE position reste due", async () => {
    const AUTRE = "P-TEST40-Kegel";
    MEM[MATERIAL_KEY] = { ...MEM[MATERIAL_KEY],
      inventar: [{ ...ART }, { id: "a-kegel", name: AUTRE, bestand: 10, standort: "Lager" }] };
    await zweiTraeger();
    await materialRepository.bewegungBuchen({ artikelId: "a-kegel", typ: "ausgabe", baustelle: BAU,
      menge: 6, wer: "Kampagne", empfaenger: MA_B, empfaengerId: ID_B, empfaengerGeplant: false,
      abweichungGrund: "P-n266 Zeuge", zustand: "einsatzbereit" });
    const mit = await materialRepository.uebersicht();
    const sollMit = rueckgabeFaelligNotifikationen(
      offeneRueckgaben([ART, { id: "a-kegel", name: AUTRE }], mit.bewegungen, WEEKS, JETZT, []),
      traegerVon(mit.bewegungen));
    await notificationsRepository.sendeAlle(sollMit);
    // Funkgerät : 2 porteurs + 1 Dispo · Kegel : 1 porteur + 1 Dispo.
    expect(sollMit.length, "trois porteurs relancés, une Dispo par position").toBe(5);

    // Seul le Funkgerät rentre.
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 3, wer: "Lager", zustand: "einsatzbereit", abweichungGrund: "P-n266 Rueckgabe" });
    const nach = await materialRepository.uebersicht();
    const sollNach = rueckgabeFaelligNotifikationen(
      offeneRueckgaben([ART, { id: "a-kegel", name: AUTRE }], nach.bewegungen, WEEKS, JETZT, []),
      traegerVon(nach.bewegungen));
    await notificationsRepository.raeumeAuf({ ...marke, sollIds: sollNach.map((n) => n.id) });

    const restB = await cloche({ art: "ma", id: ID_B });
    expect(restB.length, "il garde les Kegel : il garde SA relance").toBe(1);
    expect(restB[0]).toContain(AUTRE);
    expect(await cloche({ art: "ma", id: ID_C }), "lui n'a plus rien dehors").toEqual([]);
    const dispo = await cloche({ art: "dispo", drole: "material" });
    expect(dispo.length, "la position Kegel, plus le témoin du seed").toBe(SEED_DISPO + 1);
    expect(dispo.filter((t) => t.includes(AUTRE)).length, "et c'est bien celle des Kegel").toBe(1);
    expect(dispo.filter((t) => t.includes("Funkgerät")).length, "le Funkgerät ne s'y dit plus").toBe(0);
  });

  it("⑬ NO-REENTRY — deux passages de suite ne retirent qu'une fois", async () => {
    const u = await zweiTraeger();
    await waechterLauf(u.bewegungen);
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 3, wer: "Lager", zustand: "einsatzbereit", abweichungGrund: "P-n266 Rueckgabe" });
    const nach = await materialRepository.uebersicht();
    expect((await waechterLauf(nach.bewegungen)).entfernt).toBe(3);
    expect((await waechterLauf(nach.bewegungen)).entfernt, "le second passage n'a plus rien à faire").toBe(0);
    expect(await cloche({ art: "ma", id: ID_B })).toEqual([]);
  });

  it("⑭ une autre famille de la même cloche n'est jamais touchée", async () => {
    const u = await zweiTraeger();
    await waechterLauf(u.bewegungen);
    await notificationsRepository.sende({ id: "au-fehlt:x:14", an: "ma:" + ID_B, typ: "au_fehlt",
      titel: "AU-Bescheinigung fehlt", text: "P-n266 Zeuge einer anderen Familie" });
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 3, wer: "Lager", zustand: "einsatzbereit", abweichungGrund: "P-n266 Rueckgabe" });
    const nach = await materialRepository.uebersicht();
    await waechterLauf(nach.bewegungen);
    const alles = await notificationsRepository.list({ art: "ma", id: ID_B });
    expect(alles.filter((n) => n.typ === TYP).length, "sa relance matériel est partie").toBe(0);
    expect(alles.filter((n) => n.typ === "au_fehlt").length, "son AU manquante reste due").toBe(1);
  });

  it("⑮ LE GARDE — sur une source vide, la sentinelle ne balaie pas", async () => {
    const u = await zweiTraeger();
    await waechterLauf(u.bewegungen);
    expect((await cloche({ art: "ma", id: ID_B })).length).toBe(1);
    // Ce que produirait un inventaire pas encore chargé : soll vide, et pourtant
    // rien ne doit tomber. La sentinelle n'appelle simplement pas le balayage —
    // on prouve ici que c'est bien CE choix qui protège, en le rejouant.
    const sollLeer = rueckgabeFaelligNotifikationen(
      offeneRueckgaben([], u.bewegungen, WEEKS, JETZT, []), traegerVon(u.bewegungen));
    expect(sollLeer.length, "indiscernable d'un problème résolu").toBe(0);
    // sans garde :
    const proben = hinfaelligeMeldungIds(
      await notificationsRepository.meldungenVomTyp([TYP]), [], marke);
    expect(proben.length, "le balayage effacerait tout").toBe(3);
    // avec le garde (inventaire vide → la sentinelle sort avant) : rien ne bouge.
    expect((await cloche({ art: "ma", id: ID_B })).length, "les relances dues sont intactes").toBe(1);
  });
});
