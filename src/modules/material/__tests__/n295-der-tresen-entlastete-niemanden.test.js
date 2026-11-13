// ============================================================
//  20.08 · DÉFAUT n°295 — LE RETOUR RENDU AU COMPTOIR NE DÉCHARGEAIT
//  PERSONNE, ET DEUX ÉCRANS SE CONTREDISAIENT SUR LE MÊME HOMME.
//
//  MESURÉ EN PRODUCTION le 20.08 à 13:50 (chunk `index-BMq-Zt_M.js`), sur
//  `P-TEST40-Kegel × T12-C`, six pièces dehors, LES DEUX LECTURES CITÉES :
//
//    · `Material-QR ▸ RÜCKGABEN OFFEN` — « 6 draußen · 👤 noch bei
//      **T4-MA-STORNO · 1** · 👤 noch bei **Alex Nguefack · 5** » ;
//    · la carte d'Alex (vue Mitarbeiter) — « **6 Teile bei dir** », KPI
//      « 1 offene Positionen · 6 Teile bei dir · 1 Baustellen ».
//
//  Six d'un côté, cinq de l'autre, au même instant, pour le même homme.
//
//  QUI AVAIT RAISON — LES MOUVEMENTS TRANCHENT, PAS LA PRÉFÉRENCE. Les deux
//  écritures du litige portent la MÊME note de campagne :
//      11:09:05 · ausgabe · 1 · T4-MA-STORNO · « P-n294-20260820-001 Kampagne Beleg »
//      11:13:00 · rueckgabe · 1 · wer = l'opérateur · « P-n294-20260820-001
//                 Rueckgabe des Kampagne-Belegs »
//  Même pièce, rendue au comptoir quatre minutes plus tard. T4-MA-STORNO ne
//  portait RIEN ; les six étaient chez Alex. C'est donc la RÉPARTITION
//  (`traegerAnteile`) qui avait tort, et la vue personnelle qui avait raison —
//  l'inverse de ce que `DATA-LINEAGE` avait prédit le 19.08 (« à surveiller »).
//
//  CAUSE, famille (iii) — UN DÉCLENCHEUR MANQUANT. La règle « une reprise par
//  le Lager décharge CELUI QUI TENAIT, pas l'auteur de l'écriture » est écrite,
//  juste, et lue : c'est le n°293. Mais elle ne s'arme que derrière la porte
//  `b.einheitNr != null`. Pour une pièce SANS numéro, le débit tombait sur le
//  `wer` de l'écriture — l'opérateur, qui n'a jamais rien porté — et son solde
//  négatif était ensuite JETÉ par le filtre `> 0`. Un retour rentré au comptoir
//  ne retirait donc rien à personne : sur cette seule position, la somme brute
//  des soldes valait 15 pour six pièces réellement dehors. La répartition
//  n'était plus qu'un plafonnement de fantômes, où l'ORDRE décidait qui existe.
//
//  BALAYAGE DE FAMILLE — LE MÊME MANQUE, UN ÉCRAN PLUS LOIN. `meinMaterial`
//  se défendait du même geste par un plafond `min(le mien, tout ce qui est
//  dehors ICI)` : article-level, il ne retranchait pas ce que les AUTRES
//  porteurs détiennent, si bien que deux hommes pouvaient revendiquer chacun
//  la position entière. Mesuré sur la même position : Alex 6 et T4-MA-STORNO 1,
//  soit SEPT pièces revendiquées pour six dehors — la carte de T4-MA-STORNO
//  affichait encore la pièce rendue au comptoir à 11:13. Les deux occurrences
//  sont corrigées dans le même commit : `meinMaterial` LIT désormais
//  `traegerAnteile` au lieu de recalculer, comme `positionsTraeger` (n°294).
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · ANFORDERUNGEN-WORTLAUT l. 137 : « il doit pouvoir suivre tt ces materiel
//      en temps reel » et « Bei Nichtrückgabe direkt den Träger anschreiben » —
//      qui détient quoi MAINTENANT ;
//    · les nombres et les NOTES lus en production le 20.08 (ci-dessus) : ce
//      sont eux qui désignent le porteur réel, pas un raisonnement ;
//    · la convention déjà écrite deux fois dans le module — « les PLUS RÉCENTES
//      d'abord : ce sont elles qui ont déposé ce qui est dehors maintenant »
//      (`stornoReichweite`, et le n°147 qui a mesuré que l'inverse est faux) ;
//    · l'invariant MATERIAL : la somme des parts vaut ce que la position tient
//      — pas « au plus », EXACTEMENT ;
//    · l'invariant IDENTITY : un même homme garde une même vérité d'un écran à
//      l'autre — la ligne du magasin et « Noch bei mir » doivent dire le MÊME
//      nombre ;
//    · l'invariant SINGLE_SOURCE : `traegerAnteile` reste l'autorité de « qui
//      porte quoi » (n°265) ; on la répare, on n'en ouvre pas une deuxième.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import {
  traegerAnteile, positionsTraeger, offeneRueckgaben, materialVorschlaege,
  meinMaterial, echtzeitUebersicht, artikelStand,
} from "../logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-kegel";
const ART = { id: A, name: "P-TEST40-Kegel", bestand: 10, mindest: 2, standort: "Lager", kategorie: "absperrung" };
const BAU = "T12-C";
const ANDERE = "T12-A";
const ALEX = "Alex Nguefack";
const ID_ALEX = "alex-nguefack";
const STORNO = "T4-MA-STORNO";
const ID_STORNO = "74mhuf0";
/** L'opérateur du comptoir : il tient le stylo, il n'a jamais rien porté. */
const LAGER = "ma-4@example.invalid";

const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}, { uhrzeit: "07:00-15:00" }] }] }];
const JETZT = new Date("2026-08-20T13:50:00Z");

/** LES SIX PIÈCES D'ALEX, servies avant tout le reste. */
const ALEX_6 = { id: "a1", artikelId: A, typ: "ausgabe", menge: 6, baustelle: BAU,
  empfaenger: ALEX, empfaengerId: ID_ALEX, ts: "2026-08-20T10:44:37Z" };
/** LE BELEG DE T4-MA-STORNO — servi en DERNIER (11:09), rendu au comptoir
 *  quatre minutes plus tard. Les deux notes portent la même corrélation. */
const BELEG_AUS = { id: "s1", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  empfaenger: STORNO, empfaengerId: ID_STORNO, notiz: "P-n294-20260820-001 Kampagne Beleg",
  ts: "2026-08-20T11:09:05Z" };
const BELEG_RUECK = { id: "s2", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
  wer: LAGER, zustand: "einsatzbereit", notiz: "P-n294-20260820-001 Rueckgabe des Kampagne-Belegs",
  ts: "2026-08-20T11:13:00Z" };

/** L'ÉTAT EXACT DES DEUX ÉCRANS LE 20.08 À 13:50. */
const PROD = [ALEX_6, BELEG_AUS, BELEG_RUECK];

const position = (bewegungen, weeks = WEEKS) =>
  offeneRueckgaben([ART], bewegungen, weeks, JETZT, []).find((o) => o.baustelle === BAU);
/** Ce que la ligne de `RÜCKGABEN OFFEN` demande au module, avec SON plafond. */
const chip = (bewegungen, weeks = WEEKS) => {
  const o = position(bewegungen, weeks);
  return positionsTraeger(bewegungen, { artikelId: A, baustelle: BAU, menge: o ? o.menge : 0 });
};
const paare = (t) => t.map((x) => [x.name, x.menge]);

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n295 UNIT — un retour rendu au comptoir décharge un PORTEUR", () => {
  it("① L'ÉTAT DE PRODUCTION — six pièces, un seul porteur : Alex", () => {
    const { traeger, ohneTraeger } = chip(PROD);
    expect(paare(traeger),
      "l'écran donnait « T4-MA-STORNO · 1 » + « Alex · 5 » — le Beleg était rentré à 11:13")
      .toEqual([[ALEX, 6]]);
    expect(ohneTraeger, "personne d'anonyme sur cette position").toBe(0);
  });

  it("② MATERIAL — les parts valent EXACTEMENT ce que la position tient", () => {
    const o = position(PROD);
    const { traeger, ohneTraeger } = chip(PROD);
    expect(o.menge, "6 draußen, comme à l'écran").toBe(6);
    expect(artikelStand(ART, PROD).jeBaustelle[BAU], "la même autorité, côté stock").toBe(6);
    expect(traeger.reduce((s, t) => s + t.menge, 0) + ohneTraeger,
      "ni une pièce inventée, ni une pièce oubliée").toBe(o.menge);
  });

  it("③ CONSERVATION — la somme des SOLDES vaut le dehors, pas « au plus »", () => {
    // C'est la propriété que le plafonnement cachait : avant, les soldes bruts
    // valaient 7 pour 6 pièces (15 en production), et seul le plafond sauvait
    // l'apparence. On mesure ici la somme AVANT plafond, en demandant plus que
    // ce qui est dehors : ce que le module reconnaît doit rester 6.
    const { anteile, rest } = traegerAnteile(PROD, { artikelId: A, baustelle: BAU, menge: 999 });
    expect(anteile.reduce((s, t) => s + t.menge, 0), "les soldes réels totalisent six").toBe(6);
    expect(rest, "et le reste demandé n'appartient à personne").toBe(993);
  });

  it("④ DIFFÉRENTIEL — le retour au comptoir, et lui seul, retire le nom", () => {
    const avant = chip([ALEX_6, BELEG_AUS]);
    expect(paare(avant.traeger),
      "tant que le Beleg est dehors, ils sont DEUX et le dernier servi est en tête")
      .toEqual([[STORNO, 1], [ALEX, 6]]);
    const apres = chip(PROD);
    expect(paare(apres.traeger), "le retour de 11:13 le décharge, lui").toEqual([[ALEX, 6]]);
    // et on revient à l'état A : la mesure est réversible, pas une coïncidence.
    expect(paare(chip([ALEX_6, BELEG_AUS]).traeger)).toEqual([[STORNO, 1], [ALEX, 6]]);
  });

  it("⑤ TÉMOIN — l'ancienne règle rendait EXACTEMENT l'écran mesuré", () => {
    // La fonction fautive n'existe plus telle quelle : sa règle est réécrite
    // ici pour que la mesure de production reste opposable. Débit sur le `wer`
    // de l'écriture, soldes négatifs jetés, service du plus récent d'abord.
    const alteRegel = (bewegungen, menge) => {
      const saldo = new Map(); const letzteJe = new Map();
      for (const b of [...bewegungen].sort((x, y) => String(y.ts).localeCompare(String(x.ts)))) {
        const wer = b.typ === "rueckgabe" ? b.wer : b.empfaenger;
        if (!wer) continue;
        const k = wer.toLowerCase();
        saldo.set(k, (saldo.get(k) || 0) + (b.typ === "rueckgabe" ? -1 : 1) * b.menge);
        if (b.typ === "ausgabe" && !letzteJe.has(k)) letzteJe.set(k, b);
      }
      const out = []; let rest = menge;
      for (const k of [...letzteJe.keys()].filter((x) => saldo.get(x) > 0)
        .sort((x, y) => String(letzteJe.get(y).ts).localeCompare(String(letzteJe.get(x).ts)))) {
        if (rest <= 0) break;
        const teil = Math.min(saldo.get(k), rest); rest -= teil;
        out.push([letzteJe.get(k).empfaenger, teil]);
      }
      return out;
    };
    expect(alteRegel(PROD, 6), "c'est bien la ligne lue à 13:50 en production")
      .toEqual([[STORNO, 1], [ALEX, 5]]);
    expect(paare(chip(PROD).traeger), "et c'est celle-là qu'on ne veut plus").not.toEqual(alteRegel(PROD, 6));
  });

  it("⑥ IDENTITY — la ligne du magasin et « Noch bei mir » disent le même nombre", () => {
    const { traeger } = chip(PROD);
    const mein = meinMaterial([ART], PROD, ALEX).find((m) => m.artikelId === A);
    expect(mein.menge, "la carte d'Alex disait 6 quand la ligne lui en donnait 5").toBe(6);
    expect(traeger[0].menge, "les deux lecteurs, le même homme, le même nombre").toBe(mein.menge);
    expect(meinMaterial([ART], PROD, STORNO),
      "et celui qui a rendu ne porte plus rien, des deux côtés").toEqual([]);
  });

  it("⑦ le PORTEUR qui rend lui-même est déchargé LUI, pas son voisin", () => {
    const selbst = { id: "r1", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: ALEX, zustand: "einsatzbereit", ts: "2026-08-20T11:20:00Z" };
    expect(paare(traegerAnteile([ALEX_6, BELEG_AUS, selbst],
      { artikelId: A, baustelle: BAU, menge: 5 }).anteile))
      .toEqual([[STORNO, 1], [ALEX, 4]]);
  });

  it("⑧ un porteur ne descend jamais sous zéro — le trop-rendu passe au suivant", () => {
    // Le Beleg est chez T4-MA-STORNO ; Alex rend 7 alors qu'il n'en tient que 6.
    const zuViel = { id: "r2", artikelId: A, typ: "rueckgabe", menge: 7, baustelle: BAU,
      wer: ALEX, zustand: "einsatzbereit", ts: "2026-08-20T11:20:00Z" };
    const { anteile } = traegerAnteile([ALEX_6, BELEG_AUS, zuViel],
      { artikelId: A, baustelle: BAU, menge: 999 });
    expect(anteile, "sept rendues sur sept dehors : plus personne ne porte").toEqual([]);
  });

  it("⑨ la contre-écriture d'un STORNO ne décharge personne", () => {
    const annule = { id: "x1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      empfaenger: STORNO, empfaengerId: ID_STORNO, storniert: true, ts: "2026-08-20T11:20:00Z" };
    const gegen = { id: "x2", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: LAGER, quelle: "storno", stornoVon: "x1", ts: "2026-08-20T11:21:00Z" };
    expect(paare(traegerAnteile([...PROD, annule, gegen],
      { artikelId: A, baustelle: BAU, menge: 6 }).anteile),
    "une remise annulée n'a jamais été chez personne — sa reprise non plus")
      .toEqual([[ALEX, 6]]);
  });

  it("⑩ idem pour une Übergabe FEHLGESCHLAGEN", () => {
    const rate = { id: "y1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      empfaenger: STORNO, empfaengerId: ID_STORNO, uebergabeArt: "depot",
      fehlgeschlagen: true, ts: "2026-08-20T11:20:00Z" };
    const gegen = { id: "y2", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: LAGER, quelle: "fehlschlag", fehlschlagVon: "y1", ts: "2026-08-20T11:21:00Z" };
    expect(paare(traegerAnteile([...PROD, rate, gegen],
      { artikelId: A, baustelle: BAU, menge: 6 }).anteile)).toEqual([[ALEX, 6]]);
  });

  it("⑪ sans le lien, la `quelle` suffit — une écriture ancienne ne casse rien", () => {
    const annule = { id: "z1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      empfaenger: STORNO, storniert: true, ts: "2026-08-20T11:20:00Z" };
    const gegen = { id: "z2", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: LAGER, quelle: "storno", ts: "2026-08-20T11:21:00Z" }; // pas de stornoVon
    expect(paare(traegerAnteile([...PROD, annule, gegen],
      { artikelId: A, baustelle: BAU, menge: 6 }).anteile)).toEqual([[ALEX, 6]]);
  });

  it("⑫ un REFUS d'annahme, lui, décharge bien — la remise reste valable", () => {
    // `#uebergabeBestaetigen` écrit `annahmeVon` sur une Ausgabe qui n'est NI
    // storniert NI fehlgeschlagen : le matériel est vraiment revenu, et son
    // `wer` est le porteur. Écarter cette contre-écriture serait le défaut
    // inverse — on vérifie qu'on ne l'a pas écrit.
    const abgelehnt = { id: "w2", artikelId: A, typ: "rueckgabe", menge: 6, baustelle: BAU,
      wer: ALEX, quelle: "annahme_abgelehnt", annahmeVon: "a1",
      notiz: "Annahme abgelehnt", ts: "2026-08-20T11:20:00Z" };
    expect(paare(traegerAnteile([...PROD, abgelehnt],
      { artikelId: A, baustelle: BAU, menge: 0 }).anteile), "Alex a tout refusé").toEqual([]);
  });

  it("⑬ n°293 non regressé — l'unité numérotée décharge SON porteur, pas le voisin", () => {
    const einheitAus = { id: "e1", artikelId: A, typ: "ausgabe", menge: 1, einheitNr: 3,
      baustelle: BAU, empfaenger: STORNO, empfaengerId: ID_STORNO, ts: "2026-08-20T08:41:37Z" };
    const einheitRueck = { id: "e2", artikelId: A, typ: "rueckgabe", menge: 1, einheitNr: 3,
      baustelle: BAU, wer: LAGER, ts: "2026-08-20T08:45:51Z" };
    // La sortie d'Alex vient APRÈS le retour de l'unité : sans le registre de
    // l'unité, le retour irait chercher un porteur au hasard.
    expect(paare(traegerAnteile([einheitAus, einheitRueck, ALEX_6],
      { artikelId: A, baustelle: BAU, menge: 6 }).anteile)).toEqual([[ALEX, 6]]);
  });

  it("⑭ ORDRE — le retour anonyme prend au DERNIER servi, jamais au plus ancien", () => {
    // Trois porteurs, un retour d'une pièce booké par le comptoir.
    const b1 = { id: "o1", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      empfaenger: "Erster", ts: "2026-08-20T09:00:00Z" };
    const b2 = { id: "o2", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      empfaenger: "Zweiter", ts: "2026-08-20T10:00:00Z" };
    const b3 = { id: "o3", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      empfaenger: "Dritter", ts: "2026-08-20T11:00:00Z" };
    const tresen = { id: "o4", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: LAGER, ts: "2026-08-20T11:30:00Z" };
    expect(paare(traegerAnteile([b1, b2, b3, tresen], { artikelId: A, baustelle: BAU, menge: 2 }).anteile),
      "« Dritter », servi à 11:00, est celui dont la pièce vient de rentrer")
      .toEqual([["Zweiter", 1], ["Erster", 1]]);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (repository) — remise, reprise au comptoir, storno,
//            transfert — écrit les mouvements → la répartition les lit
//    AVAL  : la répartition → « Noch bei mir » du Mitarbeiter, l'aperçu du
//            suivi, le Vorschlag du radar et la cloche du module notifications
// ============================================================
describe("n295 KETTE — magasin → répartition → carte du MA, aperçu, radar, cloche", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** Deux gestes humains séparés : le magasin horodate lui-même, et deux
   *  écritures du même tour d'événements rendraient « le dernier servi »
   *  indécidable (leçon du n°265). */
  const pause = () => new Promise((f) => setTimeout(f, 5));

  const alsGespielt = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 6, wer: "Kampagne", empfaenger: ALEX, empfaengerId: ID_ALEX, empfaengerGeplant: true,
      zustand: "einsatzbereit", notiz: "P-n295 Traeger" });
    await pause();
    const beleg = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe",
      baustelle: BAU, menge: 1, wer: "Kampagne", empfaenger: STORNO, empfaengerId: ID_STORNO,
      empfaengerGeplant: false, abweichungGrund: "P-n295 letzter Bedienter",
      zustand: "einsatzbereit", notiz: "P-n295-20260820-001 Kampagne Beleg" });
    return { beleg, u: await materialRepository.uebersicht() };
  };

  /** La reprise au comptoir : c'est le LAGER qui écrit, pas le porteur. */
  const rueckgabeAmTresen = async () => {
    await pause();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 1, wer: LAGER, zustand: "einsatzbereit",
      notiz: "P-n295-20260820-001 Rueckgabe des Kampagne-Belegs" });
    return materialRepository.uebersicht();
  };

  const linie = (u) => {
    const o = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU);
    return { o, ...positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU,
      menge: o ? o.menge : 0 }) };
  };

  it("⑮ AMONT — ce que le magasin a écrit à deux noms, la ligne le rend à deux", async () => {
    const { u } = await alsGespielt();
    const { o, traeger } = linie(u);
    expect(o.menge, "7 pièces dehors").toBe(7);
    expect(paare(traeger)).toEqual([[STORNO, 1], [ALEX, 6]]);
  });

  it("⑯ AMONT — la reprise passée par la VRAIE porte retire SON nom, et lui seul", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const { o, traeger, ohneTraeger } = linie(u);
    expect(o.menge, "6 dehors, comme à l'écran").toBe(6);
    expect(paare(traeger), "l'écran écrivait encore « T4-MA-STORNO · 1 » après ce geste-là")
      .toEqual([[ALEX, 6]]);
    expect(ohneTraeger, "et rien ne tombe dans l'anonymat").toBe(0);
  });

  it("⑰ AMONT — un STORNO passé par la VRAIE porte ne décharge aucun vivant", async () => {
    const { beleg } = await alsGespielt();
    await pause();
    await materialRepository.ausgabeStornieren(beleg.id, LAGER, "P-n295 Kontrollfall beendet", { rolle: "material" });
    const u = await materialRepository.uebersicht();
    const { o, traeger } = linie(u);
    expect(o.menge, "l'annulation rend la pièce au Lager").toBe(6);
    expect(paare(traeger), "les six d'Alex sont intactes — on n'a pas pris chez lui")
      .toEqual([[ALEX, 6]]);
  });

  it("⑱ AMONT — un TRANSFERT sort les pièces du chantier ET des mains du porteur", async () => {
    await alsGespielt();
    await rueckgabeAmTresen();
    await pause();
    await materialRepository.transferBuchen({ artikelId: A, menge: 2, vonBaustelle: BAU,
      nachBaustelle: ANDERE, wer: LAGER, grund: "P-n295 Umbuchung", empfaenger: STORNO,
      empfaengerId: ID_STORNO, empfaengerGeplant: false, abweichungGrund: "P-n295 Ziel",
      zustand: "einsatzbereit" });
    const u = await materialRepository.uebersicht();
    const { o, traeger } = linie(u);
    expect(o.menge, "quatre restent sur T12-C").toBe(4);
    expect(paare(traeger), "Alex n'en porte plus que quatre ICI").toEqual([[ALEX, 4]]);
    expect(paare(positionsTraeger(u.bewegungen, { artikelId: A, baustelle: ANDERE, menge: 2 }).traeger),
      "et les deux autres sont chez celui qui les a reçues là-bas").toEqual([[STORNO, 2]]);
  });

  it("⑲ AVAL / IDENTITY — la ligne et « Noch bei mir » chargent le même homme du même nombre", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const { traeger } = linie(u);
    const meinAlex = meinMaterial(u.inventar, u.bewegungen, ALEX).find((m) => m.artikelId === A);
    expect(meinAlex.menge, "« 6 Teile bei dir », le KPI de sa carte").toBe(6);
    expect(traeger[0].menge,
      "c'est L'ASSERTION QUI MANQUAIT : les deux lecteurs, face à face, sur le même homme")
      .toBe(meinAlex.menge);
    expect(meinMaterial(u.inventar, u.bewegungen, STORNO),
      "et la carte de celui qui a rendu est vide").toEqual([]);
  });

  it("⑳ AVAL / SINGLE_SOURCE — l'aperçu du suivi et la ligne nomment les mêmes gens", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const zeilen = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: WEEKS })
      .filter((r) => r.material === ART.name && r.status === "zugewiesen");
    const { traeger } = linie(u);
    expect(zeilen.map((r) => [r.empfaenger, r.menge]),
      "l'aperçu donnait « 1 · T4-MA-STORNO » quand la ligne aussi — les deux se trompaient ensemble")
      .toEqual(paare(traeger));
    expect(zeilen.reduce((s, r) => s + r.menge, 0),
      "MATERIAL : l'aperçu ne compte ni plus ni moins que ce qui est dehors").toBe(6);
  });

  it("㉑ AVAL — le Vorschlag du radar nomme le porteur réel, et personne d'autre", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const v = materialVorschlaege(u.inventar, u.bewegungen, WEEKS, { now: JETZT })
      .find((x) => x.typ === "rueckgabe_faellig");
    expect(paare(v.traeger)).toEqual([[ALEX, 6]]);
    expect(v.empfaenger, "et c'est ce nom-là que la décision écrira au journal").toBe(ALEX);
    expect(v.ohneTraeger).toBe(0);
  });

  it("㉒ AVAL — la cloche relance CELUI QUE LA LIGNE NOMME, avec SON nombre", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const offen = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben);
    const traegerVon = (o) => traegerAnteile(u.bewegungen,
      { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge })
      .anteile.map((t) => ({ id: t.bewegung && t.bewegung.empfaengerId, name: t.name, menge: t.menge }));
    await notificationsRepository.sendeAlle(rueckgabeFaelligNotifikationen(offen, traegerVon));
    const seine = (await notificationsRepository.list({ art: "ma", id: ID_ALEX }))
      .filter((n) => n.typ === "material_rueckgabe_faellig");
    expect(seine.length, "le porteur que la ligne écrit est celui que la cloche relance").toBe(1);
    expect(seine[0].text, "et on lui réclame SES six, pas cinq").toContain("· 6 ·");
    expect((await notificationsRepository.list({ art: "ma", id: ID_STORNO }))
      .filter((n) => n.typ === "material_rueckgabe_faellig").length,
    "celui qui a rendu au comptoir ne reçoit rien").toBe(0);
  });

  it("㉓ DIFFÉRENTIEL PAR LA VRAIE PORTE — Alex rend tout : plus un nom, MATERIAL fermé", async () => {
    await alsGespielt();
    await rueckgabeAmTresen();
    await pause();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 6, wer: ALEX, zustand: "einsatzbereit", notiz: "P-n295 Gegenprobe" });
    const u = await materialRepository.uebersicht();
    expect(offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU), "la position quitte la liste").toBeUndefined();
    expect(positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: 0 }).traeger).toEqual([]);
    expect(meinMaterial(u.inventar, u.bewegungen, ALEX), "sa carte est vide").toEqual([]);
    expect(artikelStand(u.inventar[0], u.bewegungen).imLager,
      "et les dix pièces sont rentrées au Lager").toBe(10);
  });
});
