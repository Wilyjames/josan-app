// ============================================================
//  19.08 · DÉFAUT n°265 — LA RELANCE « RÜCKGABE FÄLLIG » PARTAIT AU DERNIER
//  SERVI, AVEC LA QUANTITÉ DE TOUS.
//
//  MESURÉ EN PRODUCTION le 19.08 01:10→01:13 (semis `P-n265`, article jetable
//  `FINALTEST Funkgerät`, bestand 5, Baustelle `T10-BAU-CONFIRM` dont le
//  dernier jour planifié est le 16.08.26 — donc ÜBERFÄLLIG) :
//
//      01:11 · Ausgabe · 2 · T14-MA-B
//      01:11 · Ausgabe · 1 · T14-MA-C
//
//  · la cloche de T14-MA-C : « Material-Rückgabe fällig — FINALTEST Funkgerät
//    · **3** · T10-BAU-CONFIRM — bitte ins Lager zurückbringen. »
//  · la cloche de T14-MA-B (badge 10 → 11) : **AUCUNE** relance. Il porte
//    pourtant 2 pièces sur 3.
//
//  LE DISCRIMINANT EST DANS LA MÊME CLOCHE : à côté de la relance à 3,
//  T14-MA-C lit « Material übernommen — FINALTEST Funkgerät · **1 Stück** ».
//  L'application connaît donc déjà le bon nombre pour cet homme, et lui en
//  réclame trois fois plus dans le message d'à côté.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT. Le producteur partait
//  de `letzterEmpfaenger` (UN nom, le dernier servi) et lui collait `faellig`,
//  la quantité de TOUTE la position. La vérité par personne existe pourtant et
//  elle est exacte : c'est la règle que l'aperçu applique depuis le n°264. Elle
//  vivait à l'intérieur de `echtzeitUebersicht` ; elle en sort ici sous le nom
//  `traegerAnteile`, et les DEUX lecteurs la lisent — une seule autorité.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · ANFORDERUNGEN-WORTLAUT §39 (l. 491) : « Le système de notification doit
//      être OPTIMISÉ : BONNES PERSONNES, bon moment, pas de doublons ni de
//      bruit […] et remplacement des anciennes par les nouvelles quand elles
//      portent sur le même objet » ;
//    · les nombres LUS À L'ÉCRAN le 19.08 (2 · T14-MA-B, 1 · T14-MA-C,
//      3 dehors sur 5, ÜBERFÄLLIG 1) ;
//    · le message voisin que l'app émet DÉJÀ juste (« Material übernommen ·
//      1 Stück ») — le même fait, le bon nombre ;
//    · l'invariant IDENTITY : un même homme garde une même vérité d'un module
//      à l'autre — ce qu'on lui réclame doit valoir ce que « Noch bei mir »
//      lui attribue ;
//    · l'invariant MATERIAL : la somme de ce qui est réclamé vaut ce qui est
//      réellement dehors — ni une pièce inventée, ni une pièce oubliée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { traegerAnteile, offeneRueckgaben, meinMaterial, echtzeitUebersicht } from "../logic.js";
import { rueckgabeFaelligNotifikationen, rueckgabeFaelligBasis } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-funk";
const ART = { id: A, name: "FINALTEST Funkgerät", bestand: 5, mindest: 1, standort: "Lager", kategorie: "sonstiges" };
const BAU = "T10-BAU-CONFIRM";
const MA_B = "T14-MA-B";
const MA_C = "T14-MA-C";
const ID_B = "t14-ma-b";
const ID_C = "t14-ma-c";

/** La Baustelle jouée à l'écran : dernier jour planifié = 16.08.26, donc
 *  terminée le 19.08 — c'est CE fait qui rend la position « überfällig ». */
const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}, { uhrzeit: "08:00-16:00" }] }] }];
const JETZT = new Date("2026-08-19T01:11:00Z");

/** Les deux remises réellement jouées à l'écran : mêmes quantités, même ordre. */
const AUS_B = { id: "b-1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: MA_B, empfaengerId: ID_B, ts: "2026-08-19T01:11:00Z" };
const AUS_C = { id: "b-2", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  empfaenger: MA_C, empfaengerId: ID_C, ts: "2026-08-19T01:11:30Z" };

/** Le résolveur que monte la sentinelle : l'id vient du mouvement, le nom sert
 *  de repli pour les remises anciennes qui n'en portent pas. */
const traegerVon = (bewegungen, mitarbeiter = []) => (o) =>
  traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle,
    menge: Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100 })
    .anteile.map((t) => {
      const ausId = t.bewegung && t.bewegung.empfaengerId;
      const m = !ausId && mitarbeiter.find((x) => x.name.toLowerCase() === String(t.name).toLowerCase());
      return { id: ausId || (m && m.id) || null, name: t.name, menge: t.menge };
    });

const mahnungen = (bewegungen, mitarbeiter = [], weeks = WEEKS) => {
  const offen = offeneRueckgaben([ART], bewegungen, weeks, JETZT, []);
  return rueckgabeFaelligNotifikationen(offen, traegerVon(bewegungen, mitarbeiter));
};
const anMa = (notifs) => notifs.filter((n) => String(n.an).startsWith("ma:"));
const fuer = (notifs, maId) => notifs.find((n) => n.an === "ma:" + maId);

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n265 UNIT — chaque porteur est relancé pour SA part", () => {
  it("① deux porteurs → DEUX relances, pas une", () => {
    const ma = anMa(mahnungen([AUS_B, AUS_C]));
    expect(ma.length, "l'app n'en envoyait qu'une, au dernier servi").toBe(2);
    expect(fuer(ma, ID_B), "celui qui en porte le plus n'était prévenu de rien").toBeTruthy();
    expect(fuer(ma, ID_C)).toBeTruthy();
  });

  it("② chacune porte SA quantité — 2 et 1, jamais 3", () => {
    const ma = anMa(mahnungen([AUS_B, AUS_C]));
    expect(fuer(ma, ID_B).text, "il en a pris 2 : on lui en réclame 2").toContain("· 2 ·");
    expect(fuer(ma, ID_C).text, "il en a pris 1 : on ne lui en réclame plus 3").toContain("· 1 ·");
    expect(fuer(ma, ID_C).text).not.toContain("· 3 ·");
  });

  it("③ MATERIAL — la somme réclamée vaut ce qui est réellement dehors", () => {
    const ma = anMa(mahnungen([AUS_B, AUS_C]));
    const somme = ma.reduce((s, n) => s + Number(String(n.text).match(/· (\d+(?:\.\d+)?) ·/)[1]), 0);
    expect(somme, "ni une pièce inventée, ni une pièce oubliée").toBe(3);
  });

  it("④ la Disposition garde UN message pour la position entière", () => {
    const notifs = mahnungen([AUS_B, AUS_C]);
    const dispo = notifs.filter((n) => n.an === "dispo:material");
    expect(dispo.length, "un seul rappel pour aller rechercher la position").toBe(1);
    expect(dispo[0].text, "et lui parle bien des 3 pièces").toContain("· 3 ·");
  });

  it("⑤ CONTRE-ÉPREUVE — un seul porteur reste UN seul message", () => {
    const ma = anMa(mahnungen([AUS_B]));
    expect(ma.length).toBe(1);
    expect(ma[0].text).toContain("· 2 ·");
  });

  // ------------------------------------------------------------------
  //  MESURÉ EN PRODUCTION le 19.08 01:27 — LE PREMIER CORRECTIF A CRÉÉ UN
  //  DOUBLON. Il donnait l'id historique `…:ma` au PREMIER porteur (pour ne
  //  pas laisser l'ancienne relance orpheline). Un storno de position rend les
  //  Übergaben UNE PAR UNE : le temps d'un battement, la position n'avait plus
  //  qu'un porteur, le survivant est devenu « le premier », et il a reçu `…:ma`
  //  EN PLUS de son `…:ma:<id>` — DEUX « Material-Rückgabe fällig · 2 ·
  //  T10-BAU-CONFIRM » dans la même cloche (badge 12 → 13).
  //  LEÇON : un id qui dépend de la COMPOSITION DU GROUPE n'est pas
  //  déterministe. Il ne dépend plus que de (position × personne), et
  //  l'ancienne notification globale est RETIRÉE (§11.1), pas recyclée.
  // ------------------------------------------------------------------
  it("⑥ l'id ne dépend que de (position × personne) — jamais du groupe", () => {
    const idB = (bewegungen) => anMa(mahnungen(bewegungen)).find((n) => n.an === "ma:" + ID_B).id;
    expect(idB([AUS_B, AUS_C]), "le même homme, la même position, le même id")
      .toBe(idB([AUS_B]));
  });

  it("⑦ le groupe qui rétrécit ne laisse pas DEUX relances au survivant", () => {
    // Exactement la séquence de production : C rend sa pièce, B garde les siennes.
    const rueckC = { id: "r-c", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: MA_C, zustand: "einsatzbereit", ts: "2026-08-19T01:27:00Z" };
    const ma = anMa(mahnungen([AUS_B, AUS_C, rueckC]));
    expect(ma.length, "un seul débiteur, un seul message").toBe(1);
    expect(ma[0].an).toBe("ma:" + ID_B);
    expect(ma[0].text).toContain("· 2 ·");
  });

  it("⑧ aucune relance ne reprend l'id global `:ma` d'avant le n°265", () => {
    const ids = anMa(mahnungen([AUS_B, AUS_C])).map((n) => n.id);
    expect(ids.some((i) => /:ma$/.test(i)),
      "cet id-là n'appartient à personne : il se RETIRE, il ne se recycle pas").toBe(false);
    expect(new Set(ids).size, "deux ids distincts : deux entrées, pas une écrasée").toBe(2);
  });

  it("⑧b une position qui n'est PAS überfällig ne relance personne", () => {
    // Même semis, mais le chantier a encore un jour à venir.
    const spaeter = [{ tag: "17.08-23.08", monday: "2026-08-17", blocks: [{ titles: [BAU],
      days: [{}, {}, {}, {}, { uhrzeit: "08:00-16:00" }, {}, {}] }] }];
    expect(mahnungen([AUS_B, AUS_C], [], spaeter).length,
      "l'équipe travaille encore : rien à réclamer").toBe(0);
  });

  it("⑧c ce qui est déjà en Prüfung n'est pas réclamé une seconde fois", () => {
    const offen = offeneRueckgaben([ART], [AUS_B, AUS_C], WEEKS, JETZT, []);
    const mitPruefung = offen.map((o) => ({ ...o, inPruefung: 3 }));
    expect(rueckgabeFaelligNotifikationen(mitPruefung, traegerVon([AUS_B, AUS_C])).length,
      "tout est déjà remonté en photo : plus aucune relance").toBe(0);
  });

  it("⑨ un porteur qu'on ne sait pas nommer ne bloque pas les autres", () => {
    // Remise ancienne, sans `empfaengerId` NI Mitarbeiter correspondant.
    const ohneId = { id: "b-3", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      empfaenger: "Unbekannt Extern", ts: "2026-08-19T01:12:00Z" };
    const ma = anMa(mahnungen([AUS_B, ohneId]));
    expect(ma.length, "on relance ceux qu'on sait joindre").toBe(1);
    expect(fuer(ma, ID_B).text).toContain("· 2 ·");
  });

  it("⑩ le repli par NOM sert les remises anciennes sans empfaengerId", () => {
    const alt = { id: "b-4", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      empfaenger: MA_C, ts: "2026-08-19T01:12:00Z" };
    const ma = anMa(mahnungen([AUS_B, alt], [{ id: ID_C, name: MA_C }]));
    expect(ma.length).toBe(2);
    expect(fuer(ma, ID_C).text).toContain("· 1 ·");
  });

  it("⑪ un mouvement STORNIERT n'est chez personne — pas de relance fantôme", () => {
    const annule = { id: "s1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      empfaenger: MA_C, empfaengerId: ID_C, storniert: true, ts: "2026-08-19T00:50:00Z" };
    const rueckLager = { id: "r1", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: "Lager", zustand: "einsatzbereit", ts: "2026-08-19T00:51:00Z" };
    const ma = anMa(mahnungen([annule, rueckLager, AUS_B]));
    expect(ma.length, "l'annulé ne rend personne débiteur").toBe(1);
    expect(fuer(ma, ID_B).text).toContain("· 2 ·");
  });

  it("⑫ `traegerAnteile` — la même règle que l'aperçu, à la pièce près", () => {
    const { anteile, rest } = traegerAnteile([AUS_B, AUS_C],
      { artikelId: A, baustelle: BAU, menge: 3 });
    expect(anteile.map((t) => [t.name, t.menge]),
      "du dernier servi au premier, comme l'aperçu").toEqual([[MA_C, 1], [MA_B, 2]]);
    expect(rest, "personne d'anonyme sur cette position").toBe(0);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (repository) écrit deux remises → la relance nomme les
//            deux porteurs, chacun avec sa part
//    AVAL  : la relance → le magasin des notifications (repository réel) → la
//            cloche de CHAQUE Mitarbeiter, et l'accord avec « Noch bei mir »
// ============================================================
describe("n265 KETTE — magasin → relance → cloche de chaque porteur", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** L'état joué à l'écran, par la VRAIE porte du magasin.
   *  Le magasin horodate lui-même à la milliseconde. Deux `bewegungBuchen`
   *  enchaînés dans le même tour d'événements peuvent porter LE MÊME `ts`, et
   *  l'ordre « dernier servi d'abord » devient alors indécidable : le banc
   *  passait ou non selon la vitesse de la machine. Deux gestes humains sont
   *  séparés dans le temps — on les sépare ici aussi. */
  const zweiTraeger = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 2, wer: "Kampagne", empfaenger: MA_B, empfaengerId: ID_B, empfaengerGeplant: false,
      abweichungGrund: "P-n265 Kampagnen-Traeger 1 von 2", zustand: "einsatzbereit" });
    await new Promise((f) => setTimeout(f, 5));
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 1, wer: "Kampagne", empfaenger: MA_C, empfaengerId: ID_C, empfaengerGeplant: false,
      abweichungGrund: "P-n265 Kampagnen-Traeger 2 von 2", zustand: "einsatzbereit" });
    return materialRepository.uebersicht();
  };

  it("⑬ AMONT — ce que le magasin a écrit à DEUX noms, la relance l'envoie à deux", async () => {
    const u = await zweiTraeger();
    const ma = anMa(mahnungen(u.bewegungen));
    expect(ma.length).toBe(2);
    expect(fuer(ma, ID_B).text).toContain("· 2 ·");
    expect(fuer(ma, ID_C).text).toContain("· 1 ·");
  });

  it("⑭ AVAL — la cloche de chaque homme porte SA relance, et une seule", async () => {
    const u = await zweiTraeger();
    await notificationsRepository.sendeAlle(mahnungen(u.bewegungen));
    // `list({art:"ma",id})` est la VRAIE porte de la cloche : c'est la règle de
    // livraison du module notifications (`wirdGeliefert`) qui répond, pas un filtre du banc.
    for (const [id, soll] of [[ID_B, "· 2 ·"], [ID_C, "· 1 ·"]]) {
      const seine = (await notificationsRepository.list({ art: "ma", id }))
        .filter((n) => n.typ === "material_rueckgabe_faellig");
      expect(seine.length, `la cloche de ${id} : une relance, pas deux`).toBe(1);
      expect(seine[0].text).toContain(soll);
    }
  });

  it("⑭b AVAL — la cloche d'un homme ne porte PAS la relance de l'autre", async () => {
    const u = await zweiTraeger();
    await notificationsRepository.sendeAlle(mahnungen(u.bewegungen));
    const seine = (await notificationsRepository.list({ art: "ma", id: ID_B }))
      .filter((n) => n.typ === "material_rueckgabe_faellig");
    expect(seine[0].text, "chacun ne lit que sa dette").not.toContain("· 1 ·");
  });

  it("⑮ AVAL — IDENTITY : on ne réclame à un homme que ce que « Noch bei mir » lui donne", async () => {
    const u = await zweiTraeger();
    const ma = anMa(mahnungen(u.bewegungen));
    for (const [name, id] of [[MA_B, ID_B], [MA_C, ID_C]]) {
      const mein = meinMaterial(u.inventar, u.bewegungen, name).find((m) => m.artikelId === A);
      expect(fuer(ma, id).text, `« Noch bei mir » de ${name} dit ${mein.menge}`)
        .toContain("· " + mein.menge + " ·");
    }
  });

  it("⑯ AVAL — l'aperçu et la relance disent le même nombre pour le même homme", async () => {
    const u = await zweiTraeger();
    const zeilen = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: WEEKS })
      .filter((r) => r.material === ART.name && r.status === "zugewiesen");
    const ma = anMa(mahnungen(u.bewegungen));
    for (const [name, id] of [[MA_B, ID_B], [MA_C, ID_C]]) {
      const zeile = zeilen.find((r) => r.empfaenger === name);
      expect(fuer(ma, id).text, `l'aperçu donne ${zeile.menge} à ${name}`)
        .toContain("· " + zeile.menge + " ·");
    }
  });

  it("⑰ NO-REENTRY — rejouer la sentinelle n'empile pas les relances", async () => {
    const u = await zweiTraeger();
    const lot = mahnungen(u.bewegungen);
    await notificationsRepository.sendeAlle(lot);
    await notificationsRepository.sendeAlle(lot);
    for (const id of [ID_B, ID_C]) {
      const seine = (await notificationsRepository.list({ art: "ma", id }))
        .filter((n) => n.typ === "material_rueckgabe_faellig");
      expect(seine.length, `${id} : une relance après deux tours — ids déterministes`).toBe(1);
    }
  });

  it("⑰b AVAL — l'ancienne relance globale `:ma` est RETIRÉE de la cloche", async () => {
    const u = await zweiTraeger();
    const offen = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .filter((o) => o.ueberfaellig);
    // La relance telle que l'app l'écrivait AVANT le n°265 : un id global, le
    // dernier servi, la quantité de TOUS. Elle est dans la cloche du 19.08.
    await notificationsRepository.sendeAlle([{ id: rueckgabeFaelligBasis(offen[0]) + ":ma",
      an: "ma:" + ID_C, typ: "material_rueckgabe_faellig", prioritaet: "wichtig",
      titel: "Material-Rückgabe fällig",
      text: `${ART.name} · 3 · ${BAU} — bitte ins Lager zurückbringen.` }]);
    // Ce que la sentinelle fait maintenant : elle envoie le lot PUIS retire l'ancienne.
    await notificationsRepository.sendeAlle(mahnungen(u.bewegungen));
    for (const o of offen)
      await notificationsRepository.zurueckziehen(rueckgabeFaelligBasis(o) + ":ma");
    const seine = (await notificationsRepository.list({ art: "ma", id: ID_C }))
      .filter((n) => n.typ === "material_rueckgabe_faellig");
    expect(seine.length, "une seule relance, pas l'ancienne à côté de la neuve").toBe(1);
    expect(seine[0].text, "et c'est la neuve, celle de SA part").toContain("· 1 ·");
  });

  it("⑰c AVAL — LA SÉQUENCE DE PRODUCTION : le groupe rétrécit, la cloche ne double pas", async () => {
    // 19.08 01:27 — un storno de position rend les Übergaben UNE PAR UNE. Entre
    // les deux, la position n'a plus qu'un porteur : la sentinelle réémet. Si
    // l'id dépendait du groupe, le survivant recevrait une SECONDE relance.
    const u = await zweiTraeger();
    await notificationsRepository.sendeAlle(mahnungen(u.bewegungen));
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 1, wer: MA_C, zustand: "einsatzbereit", notiz: "P-n265 Zwischenzustand" });
    const u2 = await materialRepository.uebersicht();
    await notificationsRepository.sendeAlle(mahnungen(u2.bewegungen));
    const seine = (await notificationsRepository.list({ art: "ma", id: ID_B }))
      .filter((n) => n.typ === "material_rueckgabe_faellig");
    expect(seine.length, "une seule relance chez le survivant, pas deux").toBe(1);
    expect(seine[0].text).toContain("· 2 ·");
  });

  it("⑱ CONTRE-ÉPREUVE par la VRAIE porte — T14-MA-B rend ses 2, seul l'autre reste relancé", async () => {
    await zweiTraeger();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 2, wer: MA_B, zustand: "einsatzbereit", notiz: "P-n265 Gegenprobe" });
    const u = await materialRepository.uebersicht();
    const ma = anMa(mahnungen(u.bewegungen));
    expect(ma.length, "il ne reste qu'un débiteur").toBe(1);
    expect(fuer(ma, ID_C).text).toContain("· 1 ·");
    expect(meinMaterial(u.inventar, u.bewegungen, MA_B).length,
      "et « Noch bei mir » de T14-MA-B est vide — les deux modules d'accord").toBe(0);
  });
});
