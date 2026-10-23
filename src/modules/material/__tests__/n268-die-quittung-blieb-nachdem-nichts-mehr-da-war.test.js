// ============================================================
//  19.08 · DÉFAUT n°268 — L'AVIS DU GESTE SURVIVAIT À SON FAIT.
//
//  MESURÉ EN PRODUCTION le 19.08 06:40→06:45 (chunk `index-L0XS2Cyp.js`),
//  vue Mitarbeiter ouverte depuis l'Administrator :
//
//    T14-MA-B — cloche `ZU ERLEDIGEN 12`, dont `2× Material übernommen` :
//      « FINALTEST Funkgerät · 2 Stück · T10-BAU-CONFIRM — bitte Rückgabe im
//        Blick behalten. » (3 Std.)
//    Le module Material du MÊME homme, au même instant :
//      `0 offene Positionen · 0 Teile bei dir · 0 Baustellen · 0 in Prüfung`,
//      `NOCH BEI MIR (0)`, « ✓ Alles zurückgegeben ».
//      `MEIN VERLAUF (4)` : 03:11 ➡ mitgenommen ⊘ storniert · 03:27 ↩ Ausgabe
//      storniert · 03:39 ➡ mitgenommen ⊘ storniert · 03:41 ↩ Ausgabe storniert.
//    Disposition ▸ Material ▸ QR-Verfolgung, au même instant :
//      `RÜCKGABEN OFFEN (1)` — la SEULE position encore dehors est
//      `P-TEST40-Kegel · T12-C · 6 draußen · zuletzt bei Alex Nguefack`.
//      La position T10-BAU-CONFIRM n'y est plus.
//
//  DEUXIÈME OCCURRENCE DU MÊME MOTIF, mesurée dans le même tour :
//      `material-bestand:95212e15…` disait encore « FINALTEST Funkgerät:
//      Bestand 2, Mindestbestand 3 — bitte nachbestellen », alors que
//      l'ECHTZEIT-ÜBERSICHT rendait `FINALTEST Funkgerät · 5 · Lager`.
//
//  CAUSE, famille (iii) — LE DÉCLENCHEUR MANQUANT, UNE PORTE PLUS LOIN. Le
//  n°266 a donné la sortie aux SENTINELLES : elles repassent devant leur fait,
//  donc elles peuvent constater qu'il a cessé. Ces deux avis-ci sont écrits par
//  le GESTE (`materialRepository.bewegungBuchen`, `transferBuchen`) : émis une
//  fois, jamais relus. Vérifié dans tout `src/` hors tests : le module material
//  n'appelle `zurueckziehen` NULLE PART — ni au Storno, ni à la Rückgabe, ni à
//  la reprise par le Lager. Ce n'est donc pas « l'avis résiste au Storno » mais
//  « l'avis ne tombe JAMAIS », quelle que soit la porte de décharge.
//
//  LA DÉCISION (autonome, §DECISION du contrat) — L'AVIS VIT TANT QUE SON FAIT
//  DURE : « bitte Rückgabe im Blick behalten » tombe dès que l'homme ne porte
//  plus rien de cette position, PEU IMPORTE COMMENT il a été déchargé (Storno,
//  Rückgabe scannée par lui, reprise bookée par le Lager, transfert, refus
//  partiel). MOTIF : la file demandait de trancher entre « au seul Storno » et
//  « aussi à la restitution normale » ; la mesure tranche pour la seconde et
//  au-delà — gager la sortie sur UNE porte, c'est réécrire le même défaut à
//  chacune des autres. Une sentinelle, qui repasse déjà, porte la sortie.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · Konzept Optimierung §11.1 : « la notification disparaît quand le
//      problème est RÉSOLU […] pas quand elle a été LUE » ;
//    · ANFORDERUNGEN-WORTLAUT §39 : « pas de doublons ni de bruit […]
//      remplacement des anciennes par les nouvelles quand elles portent sur le
//      même objet » — d'où l'id déterministe (position × personne) ;
//    · le précédent DÉJÀ APPLIQUÉ dans la maison : n°266, la sortie d'une
//      famille de relances, avec la marque de l'émetteur pour signature ;
//    · les valeurs LUES À L'ÉCRAN ci-dessus ;
//    · l'invariant STATUS : un même objet ne peut pas être rendu ici et encore
//      dû là-bas sans transition tracée.
//
//  LA LOI DU BALAYAGE, tenue ici aussi : on ne juge QUE ce qu'on sait lire. Les
//  avis posés AVANT ce correctif ont un id aléatoire — aucune position ne peut
//  leur être rattachée. Ils ne tombent que si leur destinataire ne porte PLUS
//  RIEN nulle part. Tant qu'il porte quelque chose, on ne peut pas savoir si
//  l'avis parlait de ça : on le laisse (⑦, ⑧, ⑭).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { artikelStand, meinMaterial, offeneRueckgaben, traegerAnteile } from "../logic.js";
import { materialAusgegebenNotif, uebernommenId, hinfaelligeUebernommenIds,
  UEBERNOMMEN_PRAEFIX, BESTAND_NIEDRIG_PRAEFIX } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-funk";
const ART = { id: A, name: "FINALTEST Funkgerät", bestand: 5, mindest: 3, standort: "Lager", kategorie: "sonstiges" };
const K = "a-kegel";
const KEGEL = { id: K, name: "P-TEST40-Kegel", bestand: 10, standort: "Lager", kategorie: "sonstiges" };
const BAU = "T10-BAU-CONFIRM";
const BAU2 = "T12-C";
const MA_B = "T14-MA-B";
const MA_C = "T14-MA-C";
const ID_B = "3r9br6e";
const ID_C = "qj97n7h";
const TYP = "material_ausgegeben";
const JETZT = new Date("2026-08-19T06:40:00Z");

/** La Baustelle jouée à l'écran : dernier jour planifié = 16.08.26. */
const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [
  { titles: [BAU], days: [{ uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}, { uhrzeit: "08:00-16:00" }] },
  { titles: [BAU2], days: [{ uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}, {}] }] }];

const AUS_B = { id: "b-1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: MA_B, empfaengerId: ID_B, ts: "2026-08-19T01:11:00Z" };
const AUS_C = { id: "b-2", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  empfaenger: MA_C, empfaengerId: ID_C, ts: "2026-08-19T01:11:30Z" };

/** LE SOLL DE LA SORTIE : (position × personne) que quelqu'un porte ENCORE.
 *  Menge PLEINE — l'avis s'adresse au MA, et l'écran du MA (`meinMaterial`,
 *  NOCH BEI MIR) compte encore chez lui ce dont la Rückgabe attend sa Freigabe. */
const traegerVon = (bewegungen) => (o) =>
  traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge })
    .anteile.map((t) => ({ id: t.bewegung && t.bewegung.empfaengerId, name: t.name, menge: t.menge }))
    .filter((t) => t.id && t.menge > 0);

const porteurs = (inventar, bewegungen) =>
  offeneRueckgaben(inventar, bewegungen, WEEKS, JETZT, [])
    .map((o) => ({ o, t: traegerVon(bewegungen)(o) }));
const soll = (inventar, bewegungen) =>
  porteurs(inventar, bewegungen).flatMap(({ o, t }) => t.map((x) => uebernommenId(x.id, o)));
const mitBestand = (inventar, bewegungen) =>
  [...new Set(porteurs(inventar, bewegungen).flatMap(({ t }) => t.map((x) => x.id)))];
/** L'autre occurrence du motif : « bitte nachbestellen » n'a plus d'objet dès
 *  que le stock DISPONIBLE est repassé au-dessus du Mindestbestand. */
const bestandSoll = (inventar, bewegungen) => (inventar || [])
  .filter((a) => a && a.mindest != null && Number(artikelStand(a, bewegungen).imLager) < Number(a.mindest))
  .map((a) => BESTAND_NIEDRIG_PRAEFIX + a.id);

const ID_UB = uebernommenId(ID_B, { artikelId: A, baustelle: BAU });
const ID_UC = uebernommenId(ID_C, { artikelId: A, baustelle: BAU });

/** Ce que la production portait au moment de la mesure : quatre avis à id
 *  ALÉATOIRE, deux par homme, écrits avant ce correctif. */
const POSEE_ALT = [ID_B, ID_B, ID_C, ID_C].map((who, i) => ({
  id: "nx-178710" + i + "-abcde", an: "ma:" + who, typ: TYP, titel: "Material übernommen",
  text: "FINALTEST Funkgerät · " + (who === ID_B ? 2 : 1) + " Stück · " + BAU
    + " — bitte Rückgabe im Blick behalten." }));

// ============================================================
//  UNIT — la clé de l'avis et sa règle de sortie, par la surface exportée
// ============================================================
describe("n268 UNIT — l'avis de remise sait enfin quand se taire", () => {
  it("① la clé est DÉTERMINISTE (position × personne) — une seconde remise remplace", () => {
    const a = materialAusgegebenNotif(ID_B, { artikel: ART.name, artikelId: A, menge: "2 Stück", baustelle: BAU });
    const b = materialAusgegebenNotif(ID_B, { artikel: ART.name, artikelId: A, menge: "1 Stück", baustelle: BAU });
    expect(a.id, "la marque de l'émetteur").toMatch(new RegExp("^" + UEBERNOMMEN_PRAEFIX));
    expect(b.id, "même position, même homme → même id, donc remplacement (§39)").toBe(a.id);
    expect(materialAusgegebenNotif(ID_C, { artikel: ART.name, artikelId: A, menge: "1 Stück", baustelle: BAU }).id,
      "un autre homme, un autre avis").not.toBe(a.id);
    expect(materialAusgegebenNotif(ID_B, { artikel: ART.name, artikelId: A, menge: "2 Stück", baustelle: BAU2 }).id,
      "une autre Baustelle, un autre avis").not.toBe(a.id);
  });

  it("② sans position connue, PAS de clé — et surtout pas `id: undefined`", () => {
    const n = materialAusgegebenNotif(ID_B, { artikel: ART.name, menge: "2 Stück", baustelle: BAU });
    expect("id" in n, "un `id: undefined` écraserait l'id généré par `sende`").toBe(false);
    expect(n.an).toBe("ma:" + ID_B);
    expect(n.typ).toBe(TYP);
  });

  it("③ tout est rentré → le soll est vide → les deux avis marqués tombent", () => {
    const rueck = { id: "r-1", artikelId: A, typ: "rueckgabe", menge: 3, baustelle: BAU, wer: "Lager", ts: "2026-08-19T01:42:00Z" };
    expect(soll([ART], [AUS_B, AUS_C, rueck]), "plus personne ne porte rien").toEqual([]);
    const posee = [ID_UB, ID_UC].map((id) => ({ id, an: "ma:x", typ: TYP }));
    expect(new Set(hinfaelligeUebernommenIds(posee, [], []))).toEqual(new Set([ID_UB, ID_UC]));
  });

  it("④ tant que l'homme porte SA part, son avis ne bouge pas", () => {
    const s = soll([ART], [AUS_B, AUS_C]);
    expect(new Set(s), "deux porteurs, deux avis dus").toEqual(new Set([ID_UB, ID_UC]));
    const posee = [ID_UB, ID_UC].map((id) => ({ id, an: "ma:x", typ: TYP }));
    expect(hinfaelligeUebernommenIds(posee, s, mitBestand([ART], [AUS_B, AUS_C])),
      "un fait encore vrai ne se retire pas").toEqual([]);
  });

  it("⑤ un seul rend sa part — son avis seul tombe, celui de l'autre reste", () => {
    const rueckC = { id: "r-c", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: MA_C, ts: "2026-08-19T01:30:00Z" };
    const bew = [AUS_B, AUS_C, rueckC];
    const s = soll([ART], bew);
    expect(s, "celui qui garde ses 2 pièces garde son avis").toEqual([ID_UB]);
    const posee = [ID_UB, ID_UC].map((id) => ({ id, an: "ma:x", typ: TYP }));
    expect(hinfaelligeUebernommenIds(posee, s, mitBestand([ART], bew))).toEqual([ID_UC]);
  });

  it("⑥ LE STORNO EST UNE DÉCHARGE COMME UNE AUTRE — mêmes deux avis, même sortie", () => {
    // Le geste mesuré à l'écran : l'Ausgabe reste, marquée storniert, et un
    // mouvement compensatoire ramène la menge au Lager.
    const bew = [{ ...AUS_B, storniert: true }, { ...AUS_C, storniert: true },
      { id: "r-s1", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU, wer: "Dispo", quelle: "storno", ts: "2026-08-19T01:27:00Z" },
      { id: "r-s2", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU, wer: "Dispo", quelle: "storno", ts: "2026-08-19T01:41:00Z" }];
    expect(soll([ART], bew), "le Storno décharge : plus aucun avis dû").toEqual([]);
    expect(meinMaterial([ART], bew, MA_B), "et l'écran de l'homme le dit aussi").toEqual([]);
  });

  it("⑦ un avis NON MARQUÉ ne tombe que si son destinataire ne porte plus rien", () => {
    const bew = [AUS_B, AUS_C];
    const weg = hinfaelligeUebernommenIds(POSEE_ALT, soll([ART], bew), mitBestand([ART], bew));
    expect(weg, "les deux hommes portent encore : on ne sait pas de quoi parlent ces avis").toEqual([]);
  });

  it("⑧ … et il tombe dès que cet homme-là est déchargé, l'autre gardant le sien", () => {
    const rueckC = { id: "r-c", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: MA_C, ts: "2026-08-19T01:30:00Z" };
    const bew = [AUS_B, AUS_C, rueckC];
    const weg = hinfaelligeUebernommenIds(POSEE_ALT, soll([ART], bew), mitBestand([ART], bew));
    expect(weg.length, "les deux avis anciens de C, et eux seuls").toBe(2);
    expect(new Set(weg)).toEqual(new Set(POSEE_ALT.filter((n) => n.an === "ma:" + ID_C).map((n) => n.id)));
  });

  it("⑨ on ne touche QUE cette famille — un autre typ n'est jamais emporté", () => {
    const fremd = [
      { id: ID_UB, an: "ma:" + ID_B, typ: "material_rueckgabe_faellig", text: "autre famille, même clé" },
      { id: "au-fehlt:x:14", an: "ma:" + ID_B, typ: "au_fehlt", text: "une AU manquante" },
      { id: "nx-999-zz", an: "dispo:material", typ: "material_mitgenommen", text: "un fait, pas une obligation" },
    ];
    expect(hinfaelligeUebernommenIds(fremd, [], []), "le typ fait barrage").toEqual([]);
  });

  it("⑩ MINDESTBESTAND — le stock revenu au-dessus du seuil éteint « nachbestellen »", () => {
    // 5 au Lager, seuil 3 : après une sortie de 3 il en reste 2 → l'avis est dû.
    expect(bestandSoll([ART], [AUS_B, AUS_C])).toEqual([BESTAND_NIEDRIG_PRAEFIX + A]);
    const rueck = { id: "r-1", artikelId: A, typ: "rueckgabe", menge: 3, baustelle: BAU, wer: "Lager", ts: "2026-08-19T01:42:00Z" };
    expect(artikelStand(ART, [AUS_B, AUS_C, rueck]).imLager, "les 5 mesurés à l'écran").toBe(5);
    expect(bestandSoll([ART], [AUS_B, AUS_C, rueck]), "le fait a cessé : l'avis n'a plus d'objet").toEqual([]);
    // Un article SANS Mindestbestand n'entre jamais dans le jugement.
    expect(bestandSoll([KEGEL], [])).toEqual([]);
  });

  it("⑪ SOURCE VIDE — un inventaire absent n'est pas un problème résolu", () => {
    expect(offeneRueckgaben([], [AUS_B, AUS_C], WEEKS, JETZT, []).length).toBe(0);
    expect(soll([], [AUS_B, AUS_C]), "indiscernable de « tout est rentré »").toEqual([]);
    // La règle pure ne PEUT pas distinguer les deux : le garde est chez la
    // sentinelle, qui seule sait si sa source est chargée (KETTE ⑯).
    expect(hinfaelligeUebernommenIds([{ id: ID_UB, an: "ma:" + ID_B, typ: TYP }], [], []).length).toBe(1);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin material (bewegungBuchen / ausgabeStornieren) écrit le
//            fait ET l'avis dans le VRAI magasin des notifications
//    AVAL  : la sortie → les cloches de chaque Mitarbeiter et de la
//            Materialwirtschaft se taisent, sans toucher au voisinage
// ============================================================
describe("n268 KETTE — le magasin décharge l'homme, sa cloche se tait", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }, { ...KEGEL }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  const flush = () => new Promise((f) => setTimeout(f, 10));

  /** Les deux remises réellement jouées à l'écran, par la VRAIE porte. */
  const zweiTraeger = async () => {
    const b = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 2, wer: "Kampagne", empfaenger: MA_B, empfaengerId: ID_B, zustand: "einsatzbereit" });
    await new Promise((f) => setTimeout(f, 5));
    const c = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 1, wer: "Kampagne", empfaenger: MA_C, empfaengerId: ID_C, zustand: "einsatzbereit" });
    await flush();
    return { b, c, u: await materialRepository.uebersicht() };
  };

  /** Le geste de sortie de la sentinelle, par les portes réelles du module
   *  notifications — le banc ne réécrit aucune règle. */
  const waechterLauf = async (u) => {
    const posee = await notificationsRepository.meldungenVomTyp([TYP]);
    const weg = hinfaelligeUebernommenIds(posee, soll(u.inventar, u.bewegungen), mitBestand(u.inventar, u.bewegungen));
    const r = weg.length ? await notificationsRepository.zurueckziehenAlle(weg) : { entfernt: 0 };
    const b = await notificationsRepository.raeumeAuf({ praefix: BESTAND_NIEDRIG_PRAEFIX,
      typen: ["material_bestand_niedrig"], sollIds: bestandSoll(u.inventar, u.bewegungen) });
    return { entfernt: r.entfernt || 0, bestand: b.entfernt || 0 };
  };

  const cloche = async (who, typ = TYP) => (await notificationsRepository.list(who))
    .filter((n) => n.typ === typ).map((n) => n.text);

  it("⑫ AMONT — la remise écrit l'avis MARQUÉ dans la cloche de l'homme", async () => {
    const { u } = await zweiTraeger();
    expect(await cloche({ art: "ma", id: ID_B }))
      .toEqual(["FINALTEST Funkgerät · 2 Stück · " + BAU + " — bitte Rückgabe im Blick behalten."]);
    const posee = await notificationsRepository.meldungenVomTyp([TYP]);
    expect(new Set(posee.map((n) => n.id)), "le magasin material a signé ses deux avis")
      .toEqual(new Set([ID_UB, ID_UC]));
    expect(new Set(soll(u.inventar, u.bewegungen)), "et la règle les redit tous les deux")
      .toEqual(new Set([ID_UB, ID_UC]));
    expect((await waechterLauf(u)).entfernt, "rien à retirer tant que le fait dure").toBe(0);
  });

  it("⑬ AVAL — le STORNO des deux remises fait taire les deux cloches", async () => {
    const { b, c, u } = await zweiTraeger();
    expect((await cloche({ art: "ma", id: ID_C })).length).toBe(1);
    await materialRepository.ausgabeStornieren(b.id, "Dispo", "P-n268 Gegenprobe beendet", { rolle: "material" });
    await materialRepository.ausgabeStornieren(c.id, "Dispo", "P-n268 Gegenprobe beendet", { rolle: "material" });
    await flush();
    const nach = await materialRepository.uebersicht();
    expect(meinMaterial(nach.inventar, nach.bewegungen, MA_B), "NOCH BEI MIR (0)").toEqual([]);
    expect(meinMaterial(nach.inventar, nach.bewegungen, MA_C)).toEqual([]);

    const r = await waechterLauf(nach);
    expect(r.entfernt, "deux avis retirés, pas un de plus").toBe(2);
    expect(await cloche({ art: "ma", id: ID_B }), "sa cloche ne lui réclame plus rien").toEqual([]);
    expect(await cloche({ art: "ma", id: ID_C })).toEqual([]);
    expect(u.bewegungen.length, "et le registre du geste, lui, reste entier").toBe(2);
  });

  it("⑭ LA RESTITUTION NORMALE aussi — c'est la décharge qui compte, pas la porte", async () => {
    const { u } = await zweiTraeger();
    // Un avis ANCIEN (id aléatoire, d'avant le correctif) accompagne celui de B.
    await notificationsRepository.sende({ an: "ma:" + ID_B, typ: TYP, titel: "Material übernommen",
      text: "FINALTEST Funkgerät · 2 Stück · " + BAU + " — bitte Rückgabe im Blick behalten." });
    expect((await cloche({ art: "ma", id: ID_B })).length, "le marqué et l'ancien").toBe(2);
    expect((await waechterLauf(u)).entfernt, "B porte encore : on ne touche à rien").toBe(0);

    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 2, wer: MA_B, zustand: "einsatzbereit" });
    await flush();
    const nach = await materialRepository.uebersicht();
    expect((await waechterLauf(nach)).entfernt, "le marqué ET l'ancien, puisqu'il ne porte plus rien").toBe(2);
    expect(await cloche({ art: "ma", id: ID_B })).toEqual([]);
    expect((await cloche({ art: "ma", id: ID_C })).length, "C garde sa pièce, donc son avis").toBe(1);
  });

  it("⑮ MINDESTBESTAND — l'avis du seuil tombe quand le stock est revenu", async () => {
    const seuil = () => cloche({ art: "dispo", drole: "material" }, "material_bestand_niedrig");
    /** Le seed de recette porte DÉJÀ un avis de seuil (`dn11`, Leitkegel),
     *  écrit par personne de vivant : son id n'est pas signé, donc il n'est PAS
     *  de nous. Témoin — il doit survivre à chaque balayage. */
    const SEED = (await seuil()).filter((t) => t.includes("Leitkegel"));
    expect(SEED.length, "le témoin du seed est bien là au départ").toBe(1);

    const { u } = await zweiTraeger();
    expect((await seuil()).filter((t) => t.includes(ART.name)),
      "5 − 3 = 2 < 3 : le Lager est prévenu")
      .toEqual(["FINALTEST Funkgerät: Bestand 2, Mindestbestand 3 — bitte nachbestellen."]);
    expect((await waechterLauf(u)).bestand, "le fait dure : rien ne bouge").toBe(0);

    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 3, wer: "Lager", zustand: "einsatzbereit" });
    await flush();
    const nach = await materialRepository.uebersicht();
    expect(artikelStand(ART, nach.bewegungen).imLager, "les 5 de l'ECHTZEIT-ÜBERSICHT").toBe(5);
    expect((await waechterLauf(nach)).bestand, "« bitte nachbestellen » n'a plus d'objet").toBe(1);
    const rest = await seuil();
    expect(rest.filter((t) => t.includes(ART.name)), "le nôtre s'est tu").toEqual([]);
    expect(rest, "et le témoin non signé n'a pas été emporté").toEqual(SEED);
  });

  it("⑯ NO-REENTRY et voisinage — deux passages, un seul retrait, rien d'autre touché", async () => {
    const { b, c, u } = await zweiTraeger();
    // Une AUTRE position, portée par le même homme, et une autre famille.
    await materialRepository.bewegungBuchen({ artikelId: K, typ: "ausgabe", baustelle: BAU2,
      menge: 6, wer: "Kampagne", empfaenger: MA_B, empfaengerId: ID_B, zustand: "einsatzbereit" });
    await notificationsRepository.sende({ id: "au-fehlt:x:14", an: "ma:" + ID_B, typ: "au_fehlt",
      titel: "AU-Bescheinigung fehlt", text: "P-n268 Zeuge einer anderen Familie" });
    await flush();
    expect((await cloche({ art: "ma", id: ID_B })).length, "Funkgerät + Kegel").toBe(2);

    await materialRepository.ausgabeStornieren(b.id, "Dispo", "P-n268 nur das Funkgeraet", { rolle: "material" });
    await materialRepository.ausgabeStornieren(c.id, "Dispo", "P-n268 nur das Funkgeraet", { rolle: "material" });
    await flush();
    const nach = await materialRepository.uebersicht();
    expect((await waechterLauf(nach)).entfernt, "le Funkgerät des deux hommes").toBe(2);
    expect((await waechterLauf(nach)).entfernt, "le second passage n'a plus rien à faire").toBe(0);

    const restB = await cloche({ art: "ma", id: ID_B });
    expect(restB.length, "il garde les Kegel : il garde CET avis-là").toBe(1);
    expect(restB[0]).toContain(KEGEL.name);
    const alles = await notificationsRepository.list({ art: "ma", id: ID_B });
    expect(alles.filter((n) => n.typ === "au_fehlt").length, "son AU manquante reste due").toBe(1);
    expect(u.bewegungen.length).toBe(2);
  });
});
