// ============================================================
//  DÉFAUT n°293 — L'UNITÉ RENTRE AU LAGER, ET LE MITARBEITER LA TIENT
//  TOUJOURS.
//
//  MESURÉ EN PRODUCTION le 20.08 (`index-CsxoSj3H.js`), sur une donnée créée
//  puis rendue pendant le différentiel du n°288 :
//
//    10:41  Ausgabe de l'unité n° 3 de `P-TEST40-Kegel` (`M-DAFD86-003`)
//           à T4-MA-STORNO, sur `T12-C`
//    10:45  Rückgabe de LA MÊME unité, bookée côté LAGER par la
//           Geschäftsführung (sheet `MaterialAktionSheet`)
//
//  Côté entrepôt tout est juste : `4 im Lager · 6 draußen · gesamt 10`, et le
//  juge d'unité dit « bereits im Lager ». Côté personne, RIEN n'a bougé —
//  trois écrans mesurés à 11:38 :
//
//    ① vue Mitarbeiter, onglet Material :
//         badge « Material 1 »
//         `1 offene Positionen · 1 Teile bei dir · 1 Baustellen · 0 in Prüfung`
//         `NOCH BEI MIR (1)` · P-TEST40-Kegel · 1 · 🚧 T12-C · 🕒 seit 10:41
//    ② `MEIN VERLAUF (19)` : « ➡ mitgenommen · T12-C · 1 · 10:41 » et AUCUNE
//         ligne de retour — le registre n'inscrit que la dette
//    ③ suivi Material-QR, aperçu temps réel :
//         `P-TEST40-Kegel · 1 · T4-MA-STORNO · T12-C · ZUGEWIESEN`
//         `P-TEST40-Kegel · 5 · Alex Nguefack  · T12-C · ZUGEWIESEN`
//       — Alex en portait SIX. Sa part était prise par un homme qui avait rendu.
//
//  La même unité est donc `im Lager` pour l'entrepôt et `bei mir` pour la
//  personne, sans transition tracée de son côté : invariants STATUS et
//  IDENTITY. Et le QR qu'il scannerait pour s'en défaire lui REFUSE le retour
//  (« bereits im Lager », bouton grisé, correct en soi) : sa carte était
//  inextinguible par le geste normal.
//
//  CAUSE — FAMILLE (ii), UNE VALEUR QUE PERSONNE NE LIT.
//  Les soldes personnels nettent par ARTICLE × Baustelle et ne décomptent une
//  Rückgabe qu'au nom de son `wer` ; une reprise par le Lager porte le `wer`
//  de l'OPÉRATEUR. Le garde-fou de réconciliation existait
//  (`meinMaterial` : plafonner par ce qui est réellement dehors) mais il est
//  article-level : `min(1 chez lui, 6 réellement dehors) = 1` — six pièces NON
//  numérotées masquent le retour de l'unité 3. L'`einheitNr` est écrit sur le
//  mouvement depuis le n°287 et n'était lu par AUCUN de ces lecteurs.
//
//  C'est la même cécité par article que le n°288 (« tenir le cône n° 7 n'a
//  jamais empêché de prendre le n° 8 »), déplacée d'un écran : du droit de
//  prendre au solde des personnes.
//
//  LA RÈGLE POSÉE — une unité numérotée est un OBJET, pas une quantité : elle
//  est chez le destinataire de sa DERNIÈRE Ausgabe, et chez PERSONNE dès
//  qu'une Rückgabe la ramène, quel que soit l'auteur de l'écriture.
//  `einheitTraeger` / `einheitHalter` portent cette autorité, et TROIS
//  lecteurs la lisent : `meinMaterial`, `traegerAnteile`, `meinVerlauf`.
//
//  AUCUNE DONNÉE N'ÉTAIT CORROMPUE : les deux mouvements sont réels, tracés,
//  et se neutralisent. `meinMaterial` est une dérivation pure — la carte
//  fantôme s'éteint avec la règle, sans une seule écriture.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import {
  artikelStand, einheitFehler, einheitHalter, einheitTraeger, meinMaterial,
  meinVerlauf, offeneRueckgaben, traegerAnteile,
} from "../logic.js";
import {
  hinfaelligeUebernommenIds, rueckgabeFaelligNotifikationen, uebernommenId,
} from "../../notifications/ereignisse.js";

const KEGEL = { id: "8437e1c3-1789-4b3f-974c-2f37c4dafd86", name: "P-TEST40-Kegel",
  bestand: 10, mindest: 0, kategorie: "sonstiges" };
const BAU = "T12-C";
const MA = "T4-MA-STORNO";
const ID_MA = "t4-ma-storno";
const ALEX = "Alex Nguefack";
const ID_ALEX = "alex-nguefack";
const LAGER = "Geschäftsführung";

const T_ALEX = "2026-08-20T06:00:00.000Z";
const T_AUS = "2026-08-20T08:41:00.000Z";   // 10:41 heure locale
const T_RUECK = "2026-08-20T08:45:00.000Z"; // 10:45 heure locale
const JETZT = new Date("2026-08-20T09:38:00.000Z");

/** La production du 20.08, rejouée écriture par écriture. */
const AUS_ALEX = { id: "b-alex", artikelId: KEGEL.id, typ: "ausgabe", baustelle: BAU,
  menge: 6, empfaenger: ALEX, empfaengerId: ID_ALEX, einheitNr: null, ts: T_ALEX };
const AUS_EINHEIT = { id: "b-unit3", artikelId: KEGEL.id, typ: "ausgabe", baustelle: BAU,
  menge: 1, empfaenger: MA, empfaengerId: ID_MA, einheitNr: 3, ts: T_AUS };
const RUECK_LAGER = { id: "b-unit3-zurueck", artikelId: KEGEL.id, typ: "rueckgabe",
  baustelle: BAU, menge: 1, wer: LAGER, einheitNr: 3, ts: T_RUECK };

const PROD = [AUS_ALEX, AUS_EINHEIT, RUECK_LAGER];
/** L'instant d'AVANT le retour — le seul état où la carte doit exister. */
const VOR_RUECKGABE = [AUS_ALEX, AUS_EINHEIT];

/** La Baustelle est terminée le 16.08 : c'est ce fait qui rend la position
 *  « überfällig », donc la relance émissible. */
const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}, { uhrzeit: "08:00-16:00" }] }] }];

/** Le résolveur que monte la sentinelle `MaterialWaechter` (n°265), copié à
 *  l'identique : la relance lit `traegerAnteile`, jamais un calcul à elle. */
const traegerVon = (bewegungen) => (o, menge = Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100) =>
  traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle, menge })
    .anteile.map((t) => ({ id: t.bewegung && t.bewegung.empfaengerId, name: t.name, menge: t.menge }));

const mahnungen = (bewegungen, weeks = WEEKS) =>
  rueckgabeFaelligNotifikationen(offeneRueckgaben([KEGEL], bewegungen, weeks, JETZT, []), traegerVon(bewegungen));
const fuer = (notifs, maId) => notifs.find((n) => n.an === "ma:" + maId);

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n293 UNIT — une unité rendue n'est plus dans les mains de personne", () => {
  it("① la production rejouée donne EXACTEMENT les chiffres du Lager mesurés", () => {
    const st = artikelStand(KEGEL, PROD);
    expect(st.imLager, "4 im Lager, comme à l'écran").toBe(4);
    expect(st.draussen, "6 draußen").toBe(6);
    expect(st.jeBaustelle[BAU], "les 6 pièces non numérotées d'Alex").toBe(6);
    expect(einheitFehler({ artikelId: KEGEL.id, einheitNr: 3, typ: "rueckgabe" }, PROD),
      "le juge d'unité l'a toujours su : elle est rentrée")
      .toBe("Diese QR-Einheit ist bereits im Lager");
  });

  it("② LE CAS EXACT : NOCH BEI MIR (0) pour celui dont l'unité est rentrée", () => {
    expect(meinMaterial([KEGEL], PROD, MA), "sa carte s'éteint sans une seule écriture").toEqual([]);
  });

  it("③ CONTRE-ÉPREUVE : les six pièces non numérotées ne bougent pas d'un pouce", () => {
    const alex = meinMaterial([KEGEL], PROD, ALEX);
    expect(alex).toHaveLength(1);
    expect(alex[0].menge, "il en porte SIX, et il les porte encore").toBe(6);
    expect(alex[0].baustelle).toBe(BAU);
    expect(alex[0].seit, "datée de sa propre sortie").toBe(T_ALEX);
  });

  it("④ DIFFÉRENTIEL : AVANT le retour, la carte existe — la règle n'efface pas tout", () => {
    const mein = meinMaterial([KEGEL], VOR_RUECKGABE, MA);
    expect(mein, "l'unité 3 est chez lui tant qu'elle est dehors").toHaveLength(1);
    expect(mein[0].menge).toBe(1);
    expect(mein[0].baustelle).toBe(BAU);
    expect(mein[0].seit, "🕒 seit 10:41, la date mesurée à l'écran").toBe(T_AUS);
    expect(meinMaterial([KEGEL], VOR_RUECKGABE, ALEX)[0].menge, "et Alex en a toujours 6").toBe(6);
  });

  it("⑤ LA CÉCITÉ NOMMÉE : le plafond article-level ne pouvait PAS voir le retour", () => {
    // C'est la mesure de la cause, pas du correctif : ce que l'ancien garde-fou
    // avait sous les yeux valait 6 — il ne pouvait donc rien plafonner du tout.
    expect(artikelStand(KEGEL, PROD).jeBaustelle[BAU]).toBe(6);
    expect(Math.min(1, artikelStand(KEGEL, PROD).jeBaustelle[BAU]),
      "min(1 chez lui, 6 dehors) = 1 : le fantôme mesuré à l'écran").toBe(1);
  });

  it("⑥ l'autorité de l'unité : qui la tient, et à quel moment", () => {
    expect(einheitHalter(KEGEL.id, 3, PROD), "rentrée = chez personne").toBe(null);
    expect(einheitHalter(KEGEL.id, 3, VOR_RUECKGABE), "dehors = chez son destinataire").toBe(AUS_EINHEIT);
    expect(einheitTraeger(KEGEL.id, 3, PROD, T_RUECK), "au moment du retour, c'était lui").toBe(AUS_EINHEIT);
    expect(einheitTraeger(KEGEL.id, 3, PROD, "2026-08-20T07:00:00.000Z"), "avant sa sortie : personne").toBe(null);
    expect(einheitTraeger(KEGEL.id, 7, PROD), "une unité jamais sortie").toBe(null);
    expect(einheitTraeger(KEGEL.id, null, PROD), "pas d'unité, pas de porteur").toBe(null);
  });

  it("⑦ FAMILLE — l'aperçu du suivi rend ses six pièces au VRAI porteur", () => {
    const { anteile, rest } = traegerAnteile(PROD, { artikelId: KEGEL.id, baustelle: BAU, menge: 6 });
    expect(anteile.map((a) => [a.name, a.menge]), "une seule ligne, la sienne").toEqual([[ALEX, 6]]);
    expect(rest, "aucune pièce sans porteur").toBe(0);
    expect(anteile.some((a) => a.name === MA), "celui qui a rendu n'est plus nommé").toBe(false);
    // AVANT le retour, les deux sont nommés, chacun pour sa part exacte.
    const avant = traegerAnteile(VOR_RUECKGABE, { artikelId: KEGEL.id, baustelle: BAU, menge: 7 });
    expect(avant.anteile.map((a) => [a.name, a.menge]).sort()).toEqual([[ALEX, 6], [MA, 1]].sort());
    expect(avant.rest).toBe(0);
  });

  it("⑧ FAMILLE — le registre personnel inscrit la DÉCHARGE, pas seulement la dette", () => {
    const v = meinVerlauf(PROD, [], { maId: ID_MA, maName: MA });
    expect(v.map((x) => x.id), "l'aller ET le retour, le retour en tête (plus récent)")
      .toEqual(["b-unit3-zurueck", "b-unit3"]);
    const zurueck = v[0];
    expect(zurueck.typ).toBe("rueckgabe");
    expect(zurueck.baustelle).toBe(BAU);
    expect(zurueck.einheitNr).toBe(3);
    // Le retour d'Alex ne s'invite pas chez lui : la décharge suit l'unité.
    expect(meinVerlauf(PROD, [], { maName: ALEX }).map((x) => x.id)).toEqual(["b-alex"]);
  });

  it("⑨ NON-RÉGRESSION (n°157) : le solde SANS numéro se nette comme avant", () => {
    const bew = [
      { id: "s1", artikelId: KEGEL.id, typ: "ausgabe", baustelle: BAU, menge: 4, empfaenger: MA, ts: T_ALEX },
      { id: "s2", artikelId: KEGEL.id, typ: "rueckgabe", baustelle: BAU, menge: 4, wer: MA, ts: T_RUECK },
    ];
    expect(meinMaterial([KEGEL], bew, MA), "tout rendu de sa main : plus rien").toEqual([]);
    const teil = [bew[0], { ...bew[1], id: "s3", menge: 1 }];
    expect(meinMaterial([KEGEL], teil, MA)[0].menge, "4 pris, 1 rendu → 3").toBe(3);
  });

  it("⑩ une unité RESSORTIE chez un autre n'est plus chez le premier", () => {
    const wieder = [...PROD,
      { id: "b-unit3-neu", artikelId: KEGEL.id, typ: "ausgabe", baustelle: BAU, menge: 1,
        empfaenger: ALEX, empfaengerId: ID_ALEX, einheitNr: 3, ts: "2026-08-20T09:00:00.000Z" }];
    expect(meinMaterial([KEGEL], wieder, MA), "il l'a rendue, elle n'est plus à lui").toEqual([]);
    expect(meinMaterial([KEGEL], wieder, ALEX)[0].menge, "6 + l'unité 3 = 7").toBe(7);
    expect(einheitHalter(KEGEL.id, 3, wieder).empfaenger).toBe(ALEX);
  });
});

// ============================================================
//  KETTE AMONT — le magasin réel écrit, l'écran du porteur le lit
// ============================================================
describe("n293 KETTE AMONT — bewegungBuchen (vrai repository) → meinMaterial", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
    vi.useFakeTimers();
  });
  afterEach(() => { vi.useRealTimers(); });

  const semis = async () => {
    vi.setSystemTime(new Date(T_ALEX));
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N293-Kegel", kategorie: "sonstiges", bestand: 10, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: BAU, menge: 6, wer: LAGER, empfaenger: ALEX, empfaengerId: ID_ALEX,
      empfaengerGeplant: true });
    vi.setSystemTime(new Date(T_AUS));
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: BAU, menge: 1, einheitNr: 3, wer: LAGER, empfaenger: MA, empfaengerId: ID_MA,
      empfaengerGeplant: true });
    return artikel;
  };

  it("⑪ AMONT · la reprise au comptoir du Lager décharge le porteur, à la pièce près", async () => {
    const artikel = await semis();
    let S = await materialRepository.uebersicht();
    expect(meinMaterial(S.inventar, S.bewegungen, MA)[0].menge, "avant : l'unité est chez lui").toBe(1);
    const vor = artikelStand(S.inventar.find((a) => a.id === artikel.id), S.bewegungen);

    // …le Lager reprend l'unité 3, opérateur = Geschäftsführung, pas le porteur
    vi.setSystemTime(new Date(T_RUECK));
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: BAU, menge: 1, einheitNr: 3, wer: LAGER });

    S = await materialRepository.uebersicht();
    const nach = artikelStand(S.inventar.find((a) => a.id === artikel.id), S.bewegungen);
    expect(meinMaterial(S.inventar, S.bewegungen, MA), "NOCH BEI MIR (0)").toEqual([]);
    expect(meinMaterial(S.inventar, S.bewegungen, ALEX)[0].menge, "et Alex garde ses six").toBe(6);
    // Invariant MATERIAL : la pièce revient au Lager, elle ne disparaît pas.
    expect(nach.imLager).toBe(vor.imLager + 1);
    expect(nach.draussen).toBe(vor.draussen - 1);
    expect(nach.bestand, "l'article n'a ni gagné ni perdu une pièce").toBe(vor.bestand);
    expect(nach.imLager + nach.draussen, "10 = 4 + 6").toBe(10);
  });

  it("⑫ AMONT · le garde de rueckgabeEinreichen suit : on ne rend pas deux fois", async () => {
    const artikel = await semis();
    vi.setSystemTime(new Date(T_RUECK));
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: BAU, menge: 1, einheitNr: 3, wer: LAGER });
    // Il n'a plus rien à rendre : le repository lit `meinMaterial` et refuse.
    await expect(materialRepository.rueckgabeEinreichen({ artikelId: artikel.id, baustelle: BAU,
      menge: 1, maId: ID_MA, maName: MA, fotoId: "foto-n293" }))
      .rejects.toThrow(/noch zugeordnete Menge/);
    // …et celui qui porte vraiment peut toujours rendre la sienne.
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: artikel.id, baustelle: BAU,
      menge: 1, maId: ID_ALEX, maName: ALEX, fotoId: "foto-n293-alex" });
    expect(r.status).toBe("pruefung");
  });
});

// ============================================================
//  KETTE AVAL — la valeur produite arrive telle quelle au module voisin
// ============================================================
describe("n293 KETTE AVAL — la règle → le module notifications", () => {
  it("⑬ AVAL · la relance « Rückgabe fällig » ne réclame plus rien à celui qui a rendu", () => {
    const notifs = mahnungen(PROD);
    expect(fuer(notifs, ID_MA), "aucune demande de retour pour l'unité rentrée").toBeUndefined();
    const alex = fuer(notifs, ID_ALEX);
    expect(alex, "le vrai porteur, lui, est bien relancé").toBeTruthy();
    expect(alex.text, "pour SES SIX pièces, plus pour cinq").toContain("· 6 ·");
    expect(alex.text).toContain(BAU);
  });

  it("⑭ AVAL · DIFFÉRENTIEL — avant le retour, chacun reçoit SA part (n°265 tient)", () => {
    const notifs = mahnungen(VOR_RUECKGABE);
    expect(fuer(notifs, ID_MA).text, "1 pièce, la sienne").toContain("· 1 ·");
    expect(fuer(notifs, ID_ALEX).text, "6 pièces, les siennes").toContain("· 6 ·");
  });

  it("⑮ AVAL · la quittance « Material übernommen » tombe quand l'unité est rentrée", () => {
    const position = { artikelId: KEGEL.id, baustelle: BAU };
    const posee = [
      { id: uebernommenId(ID_MA, position), an: "ma:" + ID_MA, typ: "material_ausgegeben" },
      { id: uebernommenId(ID_ALEX, position), an: "ma:" + ID_ALEX, typ: "material_ausgegeben" },
    ];
    // Le soll de la sentinelle, monté comme dans `MaterialWaechter` (menge PLEINE).
    const offen = offeneRueckgaben([KEGEL], PROD, WEEKS, JETZT, []);
    const porteurs = offen.map((o) => ({ o, t: traegerVon(PROD)(o, o.menge).filter((x) => x && x.id && x.menge > 0) }));
    const soll = porteurs.flatMap(({ o, t }) => t.map((x) => uebernommenId(x.id, o)));
    const traegerMitBestand = [...new Set(porteurs.flatMap(({ t }) => t.map((x) => x.id)))];

    const weg = hinfaelligeUebernommenIds(posee, soll, traegerMitBestand);
    expect(weg, "la sienne, et seulement la sienne").toEqual([uebernommenId(ID_MA, position)]);
    expect(traegerMitBestand, "il ne porte plus rien nulle part").not.toContain(ID_MA);
    expect(traegerMitBestand).toContain(ID_ALEX);
  });
});
