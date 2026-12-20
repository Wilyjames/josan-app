// ============================================================
//  NACHSPIEL DU 03.09.2026 — LES « SAINS » DE R21 REJOUÉS PAR LES PORTES
//  RÉELLES DE L'APPLICATION.
//
//  POURQUOI CE BANC EXISTE. Les verdicts « sain » des 02-03.09 sur le
//  Baustellen-Postfach et sur la qualité des documents ont été rendus en
//  LISANT le code (`expect(SOURCE).toMatch(...)`, relecture ligne à ligne,
//  fonctions pures appelées avec des objets écrits à la main). Ordre de
//  Proprietaire, 03.09 : « tout ce qui a été mis en faux positif doit être REJOUÉ
//  et RÉ-ÉVALUÉ ». Un verdict sans test exécuté est interdit.
//
//  CE QUI CHANGE ICI : rien n'est fabriqué à la main quand une porte existe.
//  La semaine passe par `planungRepository.writeWeek/readWeek`, les photos
//  par `dateienRepository.fotoHinzufuegen`, la suppression d'un chantier par
//  `baustellenLoeschplan` + `baustelleSidecarsLoeschen` (la porte que la
//  Disposition ET le semis empruntent), les documents par le producteur réel
//  du Datencenter `sammleDokumente`. On regarde ensuite l'ÉTAT.
//
//  LES CINQ CAS REJOUÉS (liste « sains », bancs r21-postfach-und-fotos et
//  r21-dokumentenqualitaet) :
//   ① « un dossier dont TOUS les jours sont annulés ne se déclare pas komplett »
//   ② « un jour normal sans LN est bien compté manquant » + « le volet LN
//      porte le mot brut du plan sur le jour annulé » (n°259)
//   ③ « la clé du dossier est une PLACE : un splice renomme les Kästen
//      suivants » + « la cascade nommée réindexe bien state:baustellenfotos »
//   ④ « le Tankbeleg photographié puis scanné » — les niveaux ② et ③ de
//      `dubletten` sont-ils atteignables depuis un producteur RÉEL ?
//   ⑤ « un `datum` écrit en jour NU reste lu tel quel »
//
//  VERDICT RENDU EN BAS DE CHAQUE SECTION, avec les portes essayées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { sammleDokumente } from "../../datencenter/logic.js";
import { postfachBaustellen, baustelleAusKey, postfachLn } from "../logic.js";
import { dubletten, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY } from "../repository.js";

// Les mondes de ce banc sont écrits en heure de BERLIN (« 22:00Z = minuit à Berlin », `monday` stocké comme le fait
// packWeek depuis un appareil allemand) : le fuseau est épinglé ici, au chargement, comme dans les autres bancs datés —
// sans lui, la machine en UTC lisait le lundi comme un dimanche et le banc rougissait sans faute du code.
process.env.TZ = "Europe/Berlin";

const TAG = "15.02-21.02.27";
const MONDAY = "2027-02-15";
const MO = 0, DI = 1;

/** Un Kasten du plan : lundi et mardi travaillés sur la même Baustelle.
 *  `statusMo` / `statusDi` sont la seule variable de la mesure. */
function kasten(titel, { statusMo = "", statusDi = "", ln = "", re = "" } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MO, DI]) {
    b.titles[d] = titel;
    b.days[d].uhrzeit = "07:00-16:00";
    b.days[d].kunde = "DB Netz";
    b.days[d].anr = "A-4711";
    b.days[d].ln = ln; b.days[d].re = re;
  }
  b.days[MO].status = statusMo;
  b.days[DI].status = statusDi;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MO, DI]) b.pers[0].perDay[d].gemeldet = "ANNA MUSTER";
  return b;
}

const woche = (...blocks) => ({ tag: TAG, monday: MONDAY, blocks });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

// ------------------------------------------------------------
//  ① + ② — LE VOLET LN DU DOSSIER, LU DEPUIS LE PLAN RÉEL.
//
//  LE CAS. En excluant les jours stornierts de `ohneLn`/`ohneRe` (réparation
//  du 02.09, n°116 appliqué au volet LN), on ouvrait le trou symétrique :
//  une semaine ENTIÈREMENT annulée aurait `ohneLn = 0` et `ohneRe = 0`, donc
//  « dossier complet » par forfait — sur un chantier où personne n'est allé.
//  `logic.js` l.~220 le refuse (`gearbeitet > 0`), mais rien ne le PROUVAIT
//  depuis une semaine venue du magasin du plan.
// ------------------------------------------------------------
describe("NACHSPIEL R21 — le volet LN, sur une semaine relue du magasin du plan", () => {
  it("① un dossier dont TOUS les jours sont annulés n'est PAS complet", async () => {
    await planungRepository.writeWeek(TAG,
      woche(kasten("Mannheim Rbf", { statusMo: "Storniert", statusDi: "Storniert" })));
    const w = await planungRepository.readWeek(TAG);
    const v = postfachLn(w, 0);
    // Rien n'est dû — personne n'y est allé.
    expect(v.ohneLn).toBe(0);
    expect(v.ohneRe).toBe(0);
    // …et c'est justement pour cela que le dossier ne se déclare pas complet.
    expect(v.komplett).toBe(false);
    // Les jours restent VISIBLES avec leur mot brut (n°259) : le dossier ne
    // tait pas l'annulation, il cesse seulement de réclamer un papier.
    expect(v.tage).toHaveLength(2);
    expect(v.tage.map((t) => t.status)).toEqual(["Storniert", "Storniert"]);
    expect(v.tage.every((t) => t.storniert)).toBe(true);
  });

  it("② un jour travaillé sans LN est compté manquant — et le jour annulé, non", async () => {
    await planungRepository.writeWeek(TAG,
      woche(kasten("Mannheim Rbf", { statusMo: "", statusDi: "Storniert" })));
    const w = await planungRepository.readWeek(TAG);
    const v = postfachLn(w, 0);
    expect(v.ohneLn).toBe(1);                  // le lundi seul
    expect(v.ohneRe).toBe(1);
    expect(v.komplett).toBe(false);
    expect(v.tage[1].status).toBe("Storniert");  // le mot du plan arrive intact
    expect(v.tage[1].storniert).toBe(true);
    // Le lundi rempli, le mardi toujours annulé → le dossier devient complet
    // SANS qu'on ait jamais réclamé un papier au jour annulé.
    await planungRepository.writeWeek(TAG,
      woche(kasten("Mannheim Rbf", { statusMo: "", statusDi: "Storniert", ln: "X", re: "X" })));
    const v2 = postfachLn(await planungRepository.readWeek(TAG), 0);
    expect([v2.ohneLn, v2.ohneRe]).toEqual([0, 0]);
    expect(v2.komplett).toBe(true);
  });

  it("② le sidecar state:ln vaut aussi coche — la voie par laquelle le LN arrive vraiment", async () => {
    await planungRepository.writeWeek(TAG,
      woche(kasten("Mannheim Rbf", { statusMo: "", statusDi: "Storniert", re: "X" })));
    const w = await planungRepository.readWeek(TAG);
    expect(postfachLn(w, 0).ohneLn).toBe(1);
    const lnState = { [`${TAG}|0|${MO}`]: { st: "geprueft", fileId: "f-ln-1", fname: "LN-Mo.pdf" } };
    const v = postfachLn(w, 0, lnState);
    expect(v.ohneLn).toBe(0);
    expect(v.komplett).toBe(true);
    expect(v.tage[0].lnDatei).toBe("f-ln-1");
  });

  // VERDICT ①② — SAIN, PROUVÉ PAR EXÉCUTION. Portes essayées : le magasin du
  // plan (`writeWeek`/`readWeek`, donc pack/unpack compris) et le volet LN du
  // dossier avec et sans sidecar `state:ln`. Une semaine entièrement annulée
  // ne se déclare jamais complète ; un jour travaillé sans papier compte
  // toujours ; le mot du plan traverse. Code inchangé.
});

// ------------------------------------------------------------
//  ③ — LA CLÉ DU DOSSIER EST UNE PLACE, PAS UN CHANTIER.
//
//  LE CAS (A10, ce qui rend l'affaire grave) : `${weekTag}|${bi}` désigne un
//  RANG dans la semaine. Retirer un Kasten décale tous les suivants — la
//  MÊME clé désigne alors un AUTRE chantier, et les photos, LN et factures
//  glisseraient d'un dossier à l'autre. Le 03.09, la démonstration faisait le
//  `splice` À LA MAIN dans le test et lisait `baustelleCascade.js` pour dire
//  que la réindexation existait. Ici c'est la CASCADE qui supprime.
// ------------------------------------------------------------
describe("NACHSPIEL R21 — le glissement des clés, joué par la vraie cascade", () => {
  const weeks = () => [woche(kasten("Mannheim Rbf"), kasten("Berlin Ost"))];

  it("③ la même clé désigne un autre chantier dès qu'un Kasten disparaît", async () => {
    await planungRepository.writeWeek(TAG, weeks()[0]);
    const w = await planungRepository.readWeek(TAG);
    expect(baustelleAusKey([w], `${TAG}|0`).title).toBe("Mannheim Rbf");
    expect(baustelleAusKey([w], `${TAG}|1`).title).toBe("Berlin Ost");
    // La Disposition retire le premier chantier : le plan que la cascade rend
    // porte « Berlin Ost » à la place 0. La clé n'a pas changé, le chantier si.
    const plan = baustellenLoeschplan([w], { baustelle: "Mannheim Rbf" });
    expect(plan.refs.map((r) => r.key)).toEqual([`${TAG}|0`]);
    expect(baustelleAusKey(plan.weeks, `${TAG}|0`).title).toBe("Berlin Ost");
    expect(baustelleAusKey(plan.weeks, `${TAG}|1`)).toBe(null);
    expect(postfachBaustellen(plan.weeks)).toHaveLength(1);
  });

  it("③ …et la cascade réindexe les photos : aucune ne change de dossier", async () => {
    await planungRepository.writeWeek(TAG, weeks()[0]);
    const w = await planungRepository.readWeek(TAG);
    // Les photos entrent par la VRAIE porte du magasin, pas par un sSet.
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { fileId: "f-mannheim",
      name: "Gleisbereich (vorher)", von: "Anna" });
    await dateienRepository.fotoHinzufuegen(`${TAG}|1`, { fileId: "f-berlin",
      name: "Bahnsteig 3", von: "Bodo" });
    expect(Object.keys(await sGet(BAUSTELLENFOTOS_KEY, {})).sort())
      .toEqual([`${TAG}|0`, `${TAG}|1`]);
    // La porte de suppression : celle que la Disposition et le semis appellent.
    const plan = baustellenLoeschplan([w], { baustelle: "Mannheim Rbf" });
    await baustelleSidecarsLoeschen(plan, { wer: "banc-nachspiel", grund: "Nachspiel R21" });
    const fotos = await sGet(BAUSTELLENFOTOS_KEY, {});
    // La place 0 existe toujours — mais elle porte désormais LA PHOTO DE
    // BERLIN, celle du chantier qui a pris la place. Rien n'a glissé de
    // dossier : c'est le dossier qui a suivi son chantier.
    expect(Object.keys(fotos)).toEqual([`${TAG}|0`]);
    expect(fotos[`${TAG}|0`].map((f) => f.fileId)).toEqual(["f-berlin"]);
    // Et la lecture du dossier concorde : la clé 0 nomme bien Berlin Ost.
    expect(baustelleAusKey(plan.weeks, `${TAG}|0`).title).toBe("Berlin Ost");
  });

  // VERDICT ③ — SAIN, PROUVÉ PAR EXÉCUTION. Portes essayées : le magasin du
  // plan, `dateienRepository.fotoHinzufuegen` (la porte réelle du dépôt),
  // `baustellenLoeschplan` + `baustelleSidecarsLoeschen` (la porte réelle de
  // la suppression), puis la relecture du dossier. Le décalage des clés est
  // réel et se joue ; la cascade le suit exactement. Code inchangé.
});

// ------------------------------------------------------------
//  ④ — LE TANKBELEG PHOTOGRAPHIÉ PUIS SCANNÉ.
//
//  LE CAS DÉNONCÉ (02.09, A11, GRAVE) : le même Tankbeleg Shell R-1 à
//  62,40 € arrive deux fois — photographié sur le chantier, puis scanné au
//  bureau. Jamais le même octet, toujours le même argent. `dubletten` a un
//  niveau ② (Lieferant + Belegnummer) et un niveau ③ (Lieferant + Betrag +
//  jour) pour exactement cela.
//
//  LE VERDICT DU 03.09 (14 h) a été rendu en lisant le `map` de
//  DokumentPrüfung.jsx (« il ne recopie que cinq champs »). ICI ON PRODUIT LES
//  DOCUMENTS PAR LE PRODUCTEUR RÉEL du Datencenter, `sammleDokumente`, et on
//  regarde ce que `dubletten` en fait — d'abord tels quels, ensuite avec la
//  projection de l'écran. Aucune source n'est lue.
//
//  03.09 (15 h 30) : R22 a réparé la porte, le banc mesure la règle
//  d'aujourd'hui. `dok()` pose `lieferant`/`belegNr`/`betragCt` et l'écran les
//  passe. La mesure « le producteur ne porte NI l'un NI l'autre » est donc
//  RETOURNÉE — mais elle ne l'est qu'à MOITIÉ pour le Tankbeleg, et c'est
//  exactement le cas que ce bloc ④ nomme : le montant passe, la Tankstelle
//  n'existe dans aucune source. Voir le `it` « OFFEN » et le verdict en bas.
// ------------------------------------------------------------
describe("NACHSPIEL R21/A11 — les doublons, depuis le producteur réel du Datencenter", () => {
  /** Les deux exemplaires du MÊME Beleg dans le sidecar state:fuelreq, tels
   *  que le module Kraftstoff les écrit : deux fichiers distincts, même
   *  montant, même chantier, même jour. */
  const fuelreq = (fname1, fname2) => ({
    anfragen: [], transaktionen: [],
    belege: [
      { id: "b-foto", dateiId: "f-foto-9911", fname: fname1, belegBetrag: 62.4,
        note: "Mannheim Rbf", createdAt: "2027-08-10T09:12:00.000Z", erfasstVon: "Anna" },
      { id: "b-scan", dateiId: "f-scan-9912", fname: fname2, belegBetrag: 62.4,
        note: "Mannheim Rbf", createdAt: "2027-08-10T16:40:00.000Z", erfasstVon: "Büro" },
    ],
  });
  /** La projection que l'écran §12.1 applique avant d'appeler `dubletten`
   *  (DokumentPrüfung.jsx l.54-59, après la réparation R22) : sept champs,
   *  `hash` = `dateiId`, et `referenz` = le NUMÉRO de pièce dès qu'une partie
   *  est nommée — la Zuordnung ne sert plus qu'au niveau ④. */
  const wieDerBildschirm = (docs) => docs.map((d) => ({
    id: d.id, name: d.name, hash: d.dateiId || "",
    lieferant: d.lieferant || "",
    referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
    betragCt: d.betragCt || 0, datum: d.datum }));

  // 03.09 (15 h 30) : R22 a réparé la porte, le banc mesure la règle
  // d'aujourd'hui. Cette mesure fixait `lieferant === undefined` ET
  // `betragCt === undefined` sur le producteur réel. La moitié « montant » est
  // morte : `sammleDokumente` § (2) écrit désormais les centimes du Beleg
  // (datencenter/logic.js l.229). La moitié « fournisseur » tient encore, mais
  // pour une raison qui n'est plus celle du titre — voir le `it` OFFEN.
  it("④ RETOURNÉ — le producteur réel porte désormais le MONTANT du Beleg, en centimes", () => {
    const docs = sammleDokumente({ weeks: [], fuelreq: fuelreq("IMG_2231.jpg", "Scan_Shell_R1.pdf") })
      .filter((d) => d.kategorie === "tankbeleg");
    expect(docs).toHaveLength(2);
    // Les trois champs de l'identité économique EXISTENT sur le document agrégé.
    expect(docs.every((d) => typeof d.lieferant === "string")).toBe(true);
    expect(docs.every((d) => typeof d.belegNr === "string")).toBe(true);
    // …et le montant est REMPLI — 62,40 € en centimes, jamais un flottant.
    expect(docs.map((d) => d.betragCt)).toEqual([6240, 6240]);
    // Le document ENTIER, non projeté, ne se rapproche toujours pas : il porte
    // `bezug` et `dateiId`, pas `referenz` ni `hash` — c'est l'écran qui traduit.
    expect(dubletten(docs)).toEqual([]);
  });

  // C'EST ICI QUE LA RÉPARATION R22 EST INCOMPLÈTE, et le banc ne se désarme
  // pas pour autant : il NOMME le manque au lieu de l'appeler une règle.
  //   Le niveau ③ (partie + montant + jour) exige une PARTIE. Le Tankbeleg n'en
  // a pas : `sammleDokumente` § (2) — datencenter/logic.js l.215-231 — n'écrit
  // que `betragCt` (l.229) et laisse `lieferant` au défaut "" de `dok()`
  // (l.166), parce qu'aucune source de la maison ne capte la Tankstelle :
  // kraftstoff/repository.js `belegEinreichen` (l.332) et
  // `tankbelegDirektAnlegen` (l.428) n'écrivent aucun champ de station.
  // Conséquence exacte : le cas que le grave R21 nommait — le même Beleg Shell
  // R-1 à 62,40 € photographié puis scanné sous DEUX noms — reste invisible.
  it("④ OFFEN — sans Tankstelle, deux noms différents pour le MÊME Beleg ne se rapprochent toujours pas", () => {
    const docs = sammleDokumente({ weeks: [], fuelreq: fuelreq("IMG_2231.jpg", "Scan_Shell_R1.pdf") })
      .filter((d) => d.kategorie === "tankbeleg");
    expect(docs.map((d) => d.lieferant),
      "la partie n'est nommée par aucune source — c'est le `offen` du jour").toEqual(["", ""]);
    expect(docs.map((d) => d.belegNr)).toEqual(["", ""]);
    // Le montant passe, mais seul il ne fait pas une clé : le niveau ③ dort.
    expect(dubletten(wieDerBildschirm(docs))).toEqual([]);
    // …et RIEN DE FAUX n'est écrit pour autant : `dubletten` ne supprime rien
    // et ne décide rien, il rapproche. Un rapprochement qui ne se forme pas
    // laisse les deux pièces telles quelles, chacune avec son fichier.
    expect(docs.map((d) => d.dateiId)).toEqual(["f-foto-9911", "f-scan-9912"]);
  });

  // LA PREUVE QUE LA PORTE EST BIEN OUVERTE — sur la seule pièce du centre qui
  // porte une identité économique COMPLÈTE. La même facture posée sur deux
  // Kästen du même chantier : deux fichiers, deux noms, DEUX JOURS. Aucun
  // niveau atteignable à 14 h ne savait la rapprocher ; le niveau ② le fait.
  it("④ RETOURNÉ — la même facture scannée deux fois EST signalée au niveau ÉCONOMIQUE", () => {
    const TAG = "17.08-23.08.26";
    const w = { tag: TAG, monday: "2026-08-17",
      blocks: [0, 1].map(() => ({ titles: Array(7).fill("Karlsruhe Gbf"), days: [], pers: [] })) };
    const docs = sammleDokumente({ weeks: [w], rechnungZuordnung: {
      [`${TAG}|0`]: { nr: "4711", betrag: 1240.5, dateiId: "f-foto", fname: "IMG_2231.jpg",
        ts: "2026-08-18T09:00:00.000Z", von: "Anna" },
      [`${TAG}|1`]: { nr: "4711", betrag: 1240.5, dateiId: "f-scan", fname: "Scan_4711.pdf",
        ts: "2026-08-24T16:00:00.000Z", von: "Büro" },
    } }).filter((d) => d.kategorie === "rechnung");
    expect(docs).toHaveLength(2);
    expect(docs.map((d) => d.lieferant)).toEqual(["Karlsruhe Gbf", "Karlsruhe Gbf"]);
    expect(docs.map((d) => d.belegNr)).toEqual(["4711", "4711"]);
    expect(docs.map((d) => d.betragCt)).toEqual([124050, 124050]);
    const g = dubletten(wieDerBildschirm(docs));
    expect(g, "le contrôle voit enfin les deux dépôts de la même facture").toHaveLength(1);
    expect(g[0].art, "on rapproche, on ne tranche pas").toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(g[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
    expect(g[0].betragCt).toBe(124050);
  });

  it("④ DÉFAUT RÉPARÉ (03.09) : l'empreinte n'exclut plus — les deux exemplaires sont rapprochés", () => {
    // 03.09.2026 — REJEU DES RÉFUTÉS (R21, ordre de Proprietaire). Cette mesure
    // fixait `toEqual([])` et le disait sans détour : sans `fname`, les DEUX
    // exemplaires portent le nom auto « Tankbeleg 62,40 € », le même `bezug` et
    // le même jour — tout ce que le niveau ④ demande — et ils n'étaient
    // pourtant pas rapprochés, parce que `dateiId` remplit le `hash` et que la
    // chaîne `if/else` s'arrêtait au niveau ①. C'est EXACTEMENT le préjudice
    // dénoncé par le grave R21 (« la même facture scannée deux fois n'est
    // jamais signalée »), reproduit par le producteur réel : un défaut, pas une
    // règle. Réparation dans qualitaet.js : l'empreinte AJOUTE au lieu
    // d'exclure. Ce que la décision du 02.09 gardait — « deux empreintes
    // connues et différentes sont deux FICHIERS » — tient toujours : le groupe
    // rendu est « sehr wahrscheinlich », jamais « identisch » ; le module
    // rapproche, il ne tranche pas, et il ne supprime rien.
    const docs = sammleDokumente({ weeks: [], fuelreq: fuelreq("", "") })
      .filter((d) => d.kategorie === "tankbeleg");
    expect(docs.map((d) => d.name)).toEqual(["Tankbeleg 62,40 €", "Tankbeleg 62,40 €"]);
    expect(docs.map((d) => d.bezug)).toEqual(["Mannheim Rbf", "Mannheim Rbf"]);
    const beide = dubletten(wieDerBildschirm(docs));
    expect(beide, "le contrôle doit voir les deux dépôts du même ticket").toHaveLength(1);
    expect(beide[0].art, "on rapproche, on ne tranche pas").toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(beide[0].grund).toBe("gleicher Name, gleiche Zuordnung, gleicher Tag");
    // Ce que l'écran SAIT dire, en revanche : le même fichier déposé deux
    // fois — le rejeu du dépôt, la pièce renvoyée par mail.
    const zweimal = sammleDokumente({ weeks: [], fuelreq: { anfragen: [], transaktionen: [],
      belege: [
        { id: "b-1", dateiId: "f-gleich", fname: "Tankbeleg.pdf", belegBetrag: 62.4,
          note: "Mannheim Rbf", createdAt: "2027-08-10T09:12:00.000Z" },
        { id: "b-2", dateiId: "f-gleich", fname: "Tankbeleg (1).pdf", belegBetrag: 62.4,
          note: "Mannheim Rbf", createdAt: "2027-08-10T16:40:00.000Z" },
      ] } }).filter((d) => d.kategorie === "tankbeleg");
    const g = dubletten(wieDerBildschirm(zweimal));
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe(DUBLETTE_SICHER);
    expect(g[0].anzahl).toBe(2);
    // Et le niveau ④ fonctionne — sur une pièce SANS fichier, la seule qui
    // l'atteigne : un Lieferschein enregistré par son seul nom.
    const ohneDatei = dubletten([
      { id: "1", name: "LN_Speyer.pdf", referenz: "Speyer Bf", datum: "2027-08-10" },
      { id: "2", name: "ln_speyer.pdf", referenz: "Speyer Bf", datum: "2027-08-10" },
    ]);
    expect(ohneDatei).toHaveLength(1);
    expect(ohneDatei[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
  });

  // VERDICT ④ — 03.09 (15 h 30), APRÈS LA RÉPARATION R22. Ce qui était noté
  // « reste ouvert, hors de la propriété de l'agent » a été fait : `dok()`
  // (datencenter/logic.js l.145-177) pose `lieferant`/`belegNr`/`betragCt` et
  // `DokumentPrüfung.jsx` (l.54-59) les passe. Le niveau ② se joue désormais de
  // bout en bout depuis le producteur réel, sur la Rechnung, à deux jours
  // d'écart — c'est le double paiement que le §12.1 est écrit pour montrer.
  // OFFEN, mesuré et non supposé : la moitié Tankbeleg. Le montant traverse, la
  // Tankstelle n'existe dans aucune source (kraftstoff/repository.js l.332 et
  // l.428), donc `lieferant` reste "" (datencenter/logic.js l.215-231, l.229
  // n'écrit que `betragCt`) et le niveau ③ n'a pas de clé. Le cas nommé par le
  // grave R21 — le Beleg photographié puis scanné sous deux noms — reste
  // invisible tant que la Tankstelle n'est pas captée à la saisie.
});

// ------------------------------------------------------------
//  ⑤ — UN JOUR NU RESTE UN JOUR.
//
//  LE CAS. `tagLokal` aurait pu être écrit « je reparse tout avec new
//  Date() » : « 2027-08-10 » vaut alors minuit UTC, et sur une machine à
//  offset négatif le jour recule d'un cran. La maison a déjà payé cette
//  règle (lib/dates.js, 11.08 : « UN LEISTUNGSZEITRAUM DÉSIGNE DES JOURS,
//  PAS DES INSTANTS »). Le 03.09 c'était un `it` sur des objets écrits à la
//  main plus un KETTE qui cherchait `slice(0,10)` dans le fichier. Ici : le
//  jour nu et l'horodatage arrivent par le producteur réel.
// ------------------------------------------------------------
describe("NACHSPIEL R21/A11 — le jour nu, à travers la chaîne", () => {
  it("⑤ deux pièces du même jour NU se rapprochent, deux jours nus différents non", () => {
    const nu = (id, datum) => ({ id, name: "Lieferschein", referenz: "Mannheim Rbf", datum });
    expect(dubletten([nu("a", "2027-08-10"), nu("b", "2027-08-10")])).toHaveLength(1);
    expect(dubletten([nu("a", "2027-08-10"), nu("b", "2027-08-11")])).toEqual([]);
  });

  it("⑤ le LN du mardi horodaté à 22 h UTC la veille reste le mardi — et ne colle pas au lundi", async () => {
    // La semaine réelle, écrite puis relue par le magasin du plan.
    await planungRepository.writeWeek(TAG, woche(kasten("Mannheim Rbf")));
    const w = await planungRepository.readWeek(TAG);
    // Deux dépôts du MÊME LN du mardi : l'un horodaté en journée, l'autre
    // à 22 h UTC la veille — c'est-à-dire minuit passé à Berlin, donc le
    // MÊME jour local. Le producteur réel les met en documents.
    const lnState = {
      [`${TAG}|0|${DI}`]: { st: "geprueft", fileId: "f-di-1", fname: "LN Dienstag",
        ts: "2027-02-16T09:00:00.000Z" },
    };
    const docs = sammleDokumente({ weeks: [w], lnState }).filter((d) => d.kategorie === "ln");
    expect(docs).toHaveLength(1);
    const projete = (d, id, datum) => ({ id, name: d.name, hash: "", referenz: d.bezug, datum });
    // Le même document, deux horodatages du même jour LOCAL → un doublon.
    const g = dubletten([
      projete(docs[0], "x1", "2027-02-16T09:00:00.000Z"),
      projete(docs[0], "x2", "2027-02-15T23:30:00.000Z"),   // 00 h 30 le 16 à Berlin
    ]);
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(2);
    // Et le jour d'AVANT, lui, ne s'y colle pas.
    expect(dubletten([
      projete(docs[0], "x1", "2027-02-16T09:00:00.000Z"),
      projete(docs[0], "x3", "2027-02-15T09:00:00.000Z"),
    ])).toEqual([]);
  });

  // VERDICT ⑤ — SAIN, PROUVÉ PAR EXÉCUTION. Portes essayées : le magasin du
  // plan, le producteur `sammleDokumente` (qui passe tout `datum` par
  // `toISOString()`), puis `dubletten`. Le jour nu n'est pas reparsé, et
  // l'horodatage se ramène au jour de la maison. Code inchangé.
});

// ------------------------------------------------------------
//  GARDE-FOU DE FIN — le magasin des photos ne garde pas de dossier fantôme.
//  (n°158 : toute écriture de décision laisse une trace ; ici on vérifie
//  surtout qu'une suppression totale ne laisse pas une clé vide derrière.)
// ------------------------------------------------------------
describe("NACHSPIEL R21 — après la cascade, aucun dossier fantôme", () => {
  it("un chantier supprimé ne laisse ni clé ni liste vide dans state:baustellenfotos", async () => {
    await planungRepository.writeWeek(TAG, woche(kasten("Mannheim Rbf")));
    const w = await planungRepository.readWeek(TAG);
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { fileId: "f-solo", name: "Vorher", von: "Anna" });
    const plan = baustellenLoeschplan([w], { baustelle: "Mannheim Rbf" });
    await baustelleSidecarsLoeschen(plan, { wer: "banc-nachspiel", grund: "Nachspiel R21" });
    expect(await sGet(BAUSTELLENFOTOS_KEY, {})).toEqual({});
    // Et le sidecar n'a pas été remplacé par autre chose qu'un objet.
    expect(typeof (await sGet(BAUSTELLENFOTOS_KEY, null))).toBe("object");
  });
});

// Un `sSet` reste importé pour la lisibilité du banc : aucune mesure ne
// passe par lui — toutes les écritures empruntent une porte du domaine.
void sSet;
