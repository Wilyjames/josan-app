// ============================================================
//  21.08 · DÉFAUT n°318 — L'AVIS DE CAPACITÉ N'AVAIT PAS DE PORTE POUR UNE
//  MAISON DÉJÀ PARTIE.
//
//  MESURÉ EN PRODUCTION le 21.08 (chunk `index-CQiqk9cm.js`, profil
//  Administrator, période `Alle` + `einzeln zeigen`) : sur 171 avis, DEUX
//  disaient encore
//
//      « Kapazität überschritten: FINALTEST-UK-02 »
//      « FINALTEST-UK-02: 6 geplant, 0 untergebracht — 4 Plätze. »  (12.08.)
//
//  — pour une maison SUPPRIMÉE par l'écran le 13.08 (le n°125 raconte cette
//  suppression). Neuf jours de sonnerie pour un logement qui n'existe plus.
//
//  POURQUOI LE n°315 NE LES ATTEIGNAIT PAS. Le n°315 a donné sa sortie à
//  `pruefeKapazitaet` : les quatre gestes qui règlent le débordement
//  (`zuordnung.beenden`, `zuordnung.aendern`, `unterkunft.loeschen`,
//  `unterkunft.aendern`) appellent maintenant `zieheKapazitaetZurueck`. Mais
//  un geste ne se produit que sur un objet qui EXISTE : la maison partie, plus
//  aucun de ces quatre chemins ne peut être emprunté pour elle. Le correctif
//  était juste et il ne pouvait pas, par construction, atteindre ces deux-là.
//
//  ET IL N'Y AVAIT AUCUNE AUTRE PORTE — recensement du 21.08 (file l.182) :
//    · aucun `zurueckziehen` sur le préfixe `uk-kap:` hors du n°315 ;
//    · `notifications/aufraeumen.js#PRUEFBARE` ne connaît que TROIS familles
//      (`antrag`, `antrag-lohn`, `beleg-fehlt`) — le balayage groupé de
//      l'écran des notifications ne juge donc jamais celle-ci ;
//    · `NotificationCenter.jsx` n'offre aucun `✕` par ligne ;
//    · le seul retrait restant, `kuerzen`, rogne au-delà de 2 000 avis ceux
//      qui ont été LUS — exactement le critère que le §11.1 interdit
//      (« résolu, pas lu »). Une disparition par pression mémoire n'est pas
//      une résolution.
//  Famille (iii), LE DÉCLENCHEUR MANQUANT, côté sortie — pour les avis nés
//  avant que la porte du n°315 existe.
//
//  LA DÉCISION (autonome, §DECISION du contrat) — LE PORTEUR EST L'ÉCRAN QUI
//  REPASSE DÉJÀ. La file demandait de trancher entre (a+b) « enrôler la
//  famille dans `PRUEFBARE` + apprendre à `zerlege()` les ids à trois
//  segments » et (c) « un balayage des avis dont l'objet n'existe plus ».
//  MOTIF : (c), parce que la maison la possède déjà. `UnterkunftUebersicht`
//  repasse devant TOUTES les maisons à chaque rendu, garantit déjà sa source
//  (`geladen`) et balaie déjà DEUX familles par soll depuis le n°316. Le
//  n°268 a écrit le précédent mot pour mot : « la sentinelle, qui repasse
//  déjà, porte leur sortie » — c'est exactement le cas d'un avis écrit par un
//  geste que plus personne ne refait. (a+b) aurait au contraire créé un
//  SECOND juge de « cette maison déborde-t-elle ? » dans un module qui n'en
//  lit ni les maisons ni les Zuordnungen, et obligé à modifier `zerlege()`
//  pour six familles dont on ne sait pas dire la condition de clôture.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · Konzept Optimierung §11.1, cité dans `notifications/repository.js`
//      l.400-404 : « la notification disparaît quand le problème est RÉSOLU
//      […] l'émetteur du fait est celui qui la retire, avec l'id déterministe
//      qu'il avait utilisé pour l'envoyer » ;
//    · ANFORDERUNGEN-WORTLAUT §39 : « BONNES PERSONNES, bon moment, pas de
//      doublons ni de bruit » ;
//    · la règle du module elle-même, `kapazitaetsBilanz` — celle que
//      `pruefeKapazitaet` lit pour décider d'émettre. Une seule autorité
//      décide de l'émission ET de la survie (n°266) ;
//    · les valeurs LUES À L'ÉCRAN le 21.08 (4 avis `uk-kap`, dont 2 orphelins
//      « 6 geplant, 0 untergebracht — 4 Plätze » et 2 vivants
//      « P-TEST51-FRIST-NAH: 5 geplant, 0 untergebracht — 2 Plätze ») ;
//    · l'invariant STATUS : un même objet ne peut pas être supprimé ici et
//      déclaré en dépassement là, sans transition tracée.
//
//  LE GARDE QUI COMPTE AUTANT QUE LA RÈGLE (n°266) : une source PAS ENCORE
//  CHARGÉE ressemble trait pour trait à un problème résolu. Balayer sur une
//  liste de maisons vide effacerait TOUS les avis de capacité en cours. Le
//  garde est chez l'appelant — `geladen` — et il est testé ici (⑥, ⑫).
//
//  ON NE POSE AUCUNE CLOCHE NEUVE, et c'est délibéré (n°315) : annoncer là où
//  cet écran n'annonçait pas serait un changement de comportement, pas une
//  réparation. Le soll ne sert que de liste de SURVIE. Testé en ⑪.
//
//  DEUX ÉTAGES :
//   · UNIT  — la règle de sortie par la surface exportée
//             (`hinfaelligeMeldungIds`, `kapazitaetsBilanz`, `raeumeAuf`) ;
//   · KETTE — les VRAIS modules voisins, dans les DEUX sens :
//             · AMONT `unterkunftZuordnungRepository` (dépôt réel) →
//               `unterkunft/logic#kapazitaetsBilanz` : le fait naît vraiment ;
//             · AVAL  `unterkunft` → `modules/notifications` (dépôt réel) →
//               `notifications/logic` (`gruppiere`, `zaehleUngelesen`) : la
//               cloche du destinataire baisse vraiment.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../../../lib/storage.js";
import { unterkunftZuordnungRepository, unterkunftRepository,
  UNTERKUNFT_KAPAZITAET_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { kapazitaetsBilanz } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { hinfaelligeMeldungIds } from "../../notifications/ereignisse.js";
import { gruppiere, zaehleUngelesen } from "../../notifications/logic.js";
import { PRUEFBARE } from "../../notifications/aufraeumen.js";

const ECRAN = readFileSync(new URL("../components/UnterkunftUebersicht.jsx", import.meta.url), "utf8");
const DEPOT = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

// La marque de l'émetteur — écrite ici en toutes lettres, pour que le banc
// tombe si quelqu'un renomme le préfixe ou le type d'un seul côté.
const KAP_PRAEFIX = "uk-kap:";
const KAP_TYPEN = ["unterkunft_kapazitaet_unzureichend"];

const iso = (d) => d.toISOString().slice(0, 10);
const dans = (tage) => { const d = new Date(); d.setDate(d.getDate() + tage); return iso(d); };
const HEUTE = iso(new Date());

/** Deux maisons : celle qui débordera et restera, celle qui débordera puis
 *  DISPARAÎTRA — le cas exact de `FINALTEST-UK-02`. */
const UK_VOLL = { id: "u1", name: "P-BANC-N318-VOLL", plaetze: 2, status: "Aktiv",
  adresse: "Bahnhofstr. 1, 67059 Ludwigshafen", belegungen: [], zahlungen: [] };
const UK_WEG = { id: "u2", name: "P-BANC-N318-WEG", plaetze: 4, status: "Aktiv",
  adresse: "Ringstr. 3, 67059 Ludwigshafen", belegungen: [], zahlungen: [] };

/** L'id que l'ÉMETTEUR compose (`pruefeKapazitaet`, dépôt l.452) : préfixe,
 *  destinataire, maison. Le banc l'écrit une seule fois. */
const idKap = (drole, uId) => `${KAP_PRAEFIX}${drole}:${uId}`;

/** Le soll tel que l'écran doit le composer : la règle EXPORTÉE du module
 *  décide qui déborde, la liste EXPORTÉE des destinataires décide à qui.
 *  Une maison absente de `unterkuenfte` n'a pas de bilan — donc pas d'id.
 *  C'est la règle générale qui emporte l'orphelin, sans clause pour lui. */
function kapSollVon(unterkuenfte, zuordnungen, datum = HEUTE) {
  const soll = [];
  for (const u of unterkuenfte || []) {
    if (!u || !u.id) continue;
    const b = kapazitaetsBilanz(u, zuordnungen, datum);
    if (!(b.ueberplant || b.ueberbelegt)) continue;
    for (const drole of UNTERKUNFT_KAPAZITAET_EMPFAENGER) soll.push(idKap(drole, u.id));
  }
  return soll;
}

/** Le balayage tel que l'écran doit l'appeler. */
const balayerKapazitaet = (sollIds) =>
  notificationsRepository.raeumeAuf({ praefix: KAP_PRAEFIX, typen: KAP_TYPEN, sollIds });

const clocheDe = async (drole) => notificationsRepository.list({ art: "dispo", drole });

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK_VOLL }, { ...UK_WEG }] };
  MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] };
});

// ============================================================
//  ÉTAGE UNIT — la règle de sortie par la surface exportée.
// ============================================================
describe("n°318 · UNIT — ce que la règle décide, sans écran", () => {
  it("① l'avis dont la maison a quitté le soll est rendu ; celui qui y est reste", () => {
    const posee = [
      { id: idKap("unterkunft", "u2"), typ: KAP_TYPEN[0] },
      { id: idKap("einsatzleiter", "u2"), typ: KAP_TYPEN[0] },
      { id: idKap("unterkunft", "u1"), typ: KAP_TYPEN[0] },
      { id: idKap("einsatzleiter", "u1"), typ: KAP_TYPEN[0] },
    ];
    const soll = [idKap("unterkunft", "u1"), idKap("einsatzleiter", "u1")];
    expect(hinfaelligeMeldungIds(posee, soll, { praefix: KAP_PRAEFIX, typen: KAP_TYPEN }).sort())
      .toEqual([idKap("unterkunft", "u2"), idKap("einsatzleiter", "u2")].sort());
  });

  it("② UNE MAISON ABSENTE N'A PAS DE BILAN — donc pas d'id au soll. C'est le défaut mesuré", () => {
    // `FINALTEST-UK-02` a été supprimée le 13.08 ; ses deux avis datent du
    // 12.08. Aucune clause spéciale : la maison n'est pas dans la liste, donc
    // la boucle du soll ne la voit pas, donc ses avis n'y figurent pas.
    const zs = [{ id: "z-mort", unterkunftId: "u2", baustelle: "P-BANC-N318-BAU",
      von: dans(-30), bis: dans(30), geplant: 9, tatsaechlich: 0, beendet: false }];
    // tant que la maison est là et déborde, ses deux avis SONT au soll
    expect(kapSollVon([UK_VOLL, UK_WEG], zs).sort())
      .toEqual([idKap("unterkunft", "u2"), idKap("einsatzleiter", "u2")].sort());
    // la maison partie, plus rien — et sa Zuordnung orpheline n'y change rien
    expect(kapSollVon([UK_VOLL], zs)).toEqual([]);
  });

  it("③ le soll suit LA règle du module, pas une seconde lecture", () => {
    // Le prédicat est `ueberplant || ueberbelegt` — celui de `kapazitaetsBilanz`,
    // celui-là même que `pruefeKapazitaet` lit pour décider d'émettre.
    const zPlein = [{ id: "z1", unterkunftId: "u1", baustelle: "B", von: dans(-1),
      bis: dans(10), geplant: 5, tatsaechlich: 0, beendet: false }];
    expect(kapazitaetsBilanz(UK_VOLL, zPlein, HEUTE).ueberplant).toBe(true);
    expect(kapSollVon([UK_VOLL], zPlein)).toHaveLength(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length);
    // ramené sous la capacité : plus de débordement, donc plus de survie
    const zJuste = [{ ...zPlein[0], geplant: 2 }];
    expect(kapazitaetsBilanz(UK_VOLL, zJuste, HEUTE).ueberplant).toBe(false);
    expect(kapSollVon([UK_VOLL], zJuste)).toEqual([]);
    // close, elle sort des actives : le bilan retombe, l'avis n'a plus d'objet
    const zClose = [{ ...zPlein[0], beendet: true }];
    expect(kapSollVon([UK_VOLL], zClose)).toEqual([]);
  });

  it("④ TOUS les destinataires de l'émetteur sont couverts — un ajout demain ne crée pas d'orphelin", () => {
    // L'émetteur boucle sur `UNTERKUNFT_KAPAZITAET_EMPFAENGER` ; le balayage
    // DOIT boucler sur la même liste, sinon le destinataire oublié garde son
    // avis pour toujours — et personne ne le saurait.
    expect(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length).toBeGreaterThanOrEqual(2);
    const zPlein = [{ id: "z1", unterkunftId: "u1", baustelle: "B", von: dans(-1),
      bis: dans(10), geplant: 5, tatsaechlich: 0, beendet: false }];
    expect(kapSollVon([UK_VOLL], zPlein).sort())
      .toEqual(UNTERKUNFT_KAPAZITAET_EMPFAENGER.map((d) => idKap(d, "u1")).sort());
  });

  it("⑤ le préfixe EST la signature — les familles voisines et les envois manuels restent", () => {
    const posee = [
      { id: "uk-zahlung:unterkunft:z1", typ: "unterkunft_zahlung_ueberfaellig" },
      { id: "uk-vertrag:verwaltung:ablauf:v1", typ: "unterkunft_vertrag_ablauf" },
      { id: "uk-belegt-namenlos:unterkunft:b1", typ: "unterkunft_belegung_ohne_konto" },
      { id: "nx-1755-manuel", typ: KAP_TYPEN[0] }, // même TYPE, id non déterministe
      { id: idKap("unterkunft", "u-mort"), typ: KAP_TYPEN[0] },
    ];
    expect(hinfaelligeMeldungIds(posee, [], { praefix: KAP_PRAEFIX, typen: KAP_TYPEN }))
      .toEqual([idKap("unterkunft", "u-mort")]);
  });

  it("⑥ un soll VIDE emporte TOUT — c'est exactement pourquoi le garde `geladen` existe", () => {
    const posee = [
      { id: idKap("unterkunft", "u1"), typ: KAP_TYPEN[0] },
      { id: idKap("einsatzleiter", "u1"), typ: KAP_TYPEN[0] },
    ];
    expect(hinfaelligeMeldungIds(posee, [], { praefix: KAP_PRAEFIX, typen: KAP_TYPEN })).toHaveLength(2);
    // et sur une liste de maisons non chargée, le soll EST vide : le danger est réel
    expect(kapSollVon([], [])).toEqual([]);
  });

  it("⑦ `raeumeAuf` sur le VRAI dépôt ne retire que ce qu'il doit, et le compte", async () => {
    await notificationsRepository.sendeAlle([
      { id: idKap("unterkunft", "u2"), an: "dispo:unterkunft", typ: KAP_TYPEN[0],
        prioritaet: "warnung", titel: "Kapazität überschritten: P-BANC-N318-WEG",
        text: "orphelin", ziel: { view: "unterkunft" } },
      { id: idKap("einsatzleiter", "u2"), an: "dispo:einsatzleiter", typ: KAP_TYPEN[0],
        prioritaet: "warnung", titel: "Kapazität überschritten: P-BANC-N318-WEG",
        text: "orphelin", ziel: { view: "unterkunft" } },
      { id: idKap("unterkunft", "u1"), an: "dispo:unterkunft", typ: KAP_TYPEN[0],
        prioritaet: "warnung", titel: "Kapazität überschritten: P-BANC-N318-VOLL",
        text: "vivant", ziel: { view: "unterkunft" } },
    ]);
    const r = await balayerKapazitaet([idKap("unterkunft", "u1"), idKap("einsatzleiter", "u1")]);
    expect(r.entfernt).toBe(2);
    const restants = (await clocheDe("unterkunft")).map((n) => n.id);
    expect(restants).toContain(idKap("unterkunft", "u1"));
    expect(restants).not.toContain(idKap("unterkunft", "u2"));
    expect((await clocheDe("einsatzleiter")).map((n) => n.id)).not.toContain(idKap("einsatzleiter", "u2"));
  });

  it("⑧ NO-REENTRY — rebalayer ne retire pas deux fois, et ne réveille rien", async () => {
    await notificationsRepository.sendeAlle([
      { id: idKap("unterkunft", "u2"), an: "dispo:unterkunft", typ: KAP_TYPEN[0],
        prioritaet: "warnung", titel: "Kapazität überschritten", text: "orphelin",
        ziel: { view: "unterkunft" } },
    ]);
    expect((await balayerKapazitaet([])).entfernt).toBe(1);
    expect((await balayerKapazitaet([])).entfernt).toBe(0);
    expect((await balayerKapazitaet([])).ids).toEqual([]);
  });
});

// ============================================================
//  ÉTAGE ÉCRAN — là où le défaut vivait. La règle de sortie existait déjà
//  (n°266) ; personne ne l'appelait pour CETTE famille.
// ============================================================
describe("n°318 · ÉCRAN — la troisième famille reçoit enfin sa porte", () => {
  it("⑨ la famille est balayée avec SA marque et SES types", () => {
    expect(ECRAN).toMatch(/UK_KAP_PRAEFIX = "uk-kap:"/);
    expect(ECRAN).toMatch(/UK_KAP_TYPEN = \["unterkunft_kapazitaet_unzureichend"\]/);
    expect(ECRAN).toMatch(/praefix: UK_KAP_PRAEFIX[\s\S]{0,80}typen: UK_KAP_TYPEN/);
    // et les deux familles du n°316 n'ont pas bougé
    expect(ECRAN).toMatch(/praefix: UK_ZAHLUNG_PRAEFIX[\s\S]{0,80}typen: UK_ZAHLUNG_TYPEN/);
    expect(ECRAN).toMatch(/praefix: UK_VERTRAG_PRAEFIX[\s\S]{0,80}typen: UK_VERTRAG_TYPEN/);
  });

  it("⑩ le soll appelle LA règle du module et LA liste de l'émetteur — pas une copie", () => {
    expect(ECRAN).toMatch(/UNTERKUNFT_KAPAZITAET_EMPFAENGER/);
    expect(ECRAN).toMatch(/const b = kapazitaetsBilanz\(u, zuordnungen, tag\);/);
    expect(ECRAN).toMatch(/if \(!\(b\.ueberplant \|\| b\.ueberbelegt\)\) continue;/);
    expect(ECRAN).toMatch(/kapSoll\.push\(`uk-kap:\$\{drole\}:\$\{u\.id\}`\)/);
    // le gabarit d'id est celui de l'ÉMETTEUR, mot pour mot
    expect(DEPOT).toMatch(/id: `uk-kap:\$\{drole\}:\$\{unterkunftId\}`/);
  });

  it("⑪ AUCUNE cloche neuve — le soll ne sert que de liste de survie", () => {
    // `kapSoll` ne doit jamais alimenter `lot` : cet écran n'a jamais annoncé
    // un débordement, et se mettre à le faire serait un changement de
    // comportement, pas une réparation (n°315).
    expect(ECRAN).not.toMatch(/lot\.push\([\s\S]{0,200}uk-kap/);
    expect(ECRAN).not.toMatch(/unterkunft_kapazitaet_unzureichend[\s\S]{0,200}lot\.push/);
    const iSoll = ECRAN.indexOf("const kapSoll = []");
    const iLot = ECRAN.indexOf("if (lot.length) await notificationsRepository.sendeAlle(lot)");
    expect(iSoll).toBeGreaterThan(0);
    expect(iLot).toBeGreaterThan(iSoll); // le soll se compose AVANT, hors du lot
  });

  it("⑫ le garde de source tient, et `zuordnungen` réveille le balayage", () => {
    expect(ECRAN).toMatch(/if \(!geladen\) return;/);
    expect(ECRAN).toMatch(/geladen = false/); // valeur par défaut : sûre
    // le soll de capacité LIT les Zuordnungen : sans elles dans les
    // dépendances, une Zuordnung close ne réveillerait le balayage que par le
    // rebond d'un autre champ.
    // 23.12.2026 : karteDa (la carte des interrupteurs est lue, lib/karteGelesen.js) réveille aussi le balayage.
    expect(ECRAN).toMatch(/\}, \[faelligkeiten, vertragsAlarm, unterkuenfte, zuordnungen, tag, karteDa, geladen\]\);/);
  });

  it("⑬ ENTRER puis SORTIR, dans cet ordre (n°266) — et la capacité en dernier", () => {
    const iEnvoi = ECRAN.indexOf("sendeAlle(lot)");
    const iKap = ECRAN.indexOf("praefix: UK_KAP_PRAEFIX");
    expect(iEnvoi).toBeGreaterThan(0);
    expect(iKap).toBeGreaterThan(iEnvoi);
  });

  it("⑭ LE CONSTAT QUI JUSTIFIE CETTE PORTE : il n'y en avait aucune autre", () => {
    // `PRUEFBARE` ne connaît toujours pas cette famille — et c'est volontaire :
    // le balayage groupé du NotificationCenter ne lit ni les maisons ni les
    // Zuordnungen, il n'a donc pas de quoi dire quand le fait est réglé.
    expect(PRUEFBARE.map((p) => p.praefix)).not.toContain("uk-kap");
    // le seul retrait du n°315 vit dans le DÉPÔT, et il est TOUJOURS derrière
    // un geste : `zieheKapazitaetZurueck` n'est ni exportée, ni appelée
    // ailleurs. Mesuré : 1 déclaration + 4 sites d'appel, et pas un de plus.
    expect((DEPOT.match(/zieheKapazitaetZurueck\(/g) || []).length).toBe(5);
    expect(DEPOT).not.toMatch(/export (async )?function zieheKapazitaetZurueck/);
    // les 4 sites, nommés — pour qu'un cinquième ne se glisse pas sans un mot
    expect(DEPOT).toMatch(/if \(!\(b\.ueberplant \|\| b\.ueberbelegt\)\) await zieheKapazitaetZurueck\(id\);/); // aendern
    expect(DEPOT).toMatch(/if \(!u\) return zieheKapazitaetZurueck\(unterkunftId\);/); // maison partie
    expect(DEPOT).toMatch(/if \(!\(b\.ueberplant \|\| b\.ueberbelegt\)\) return zieheKapazitaetZurueck\(unterkunftId\);/);
    // …et chacun de ces chemins exige un OBJET EXISTANT : c'est toute la raison
    // pour laquelle les deux avis du 12.08 étaient hors d'atteinte.
    expect(DEPOT).toMatch(/async function zieheKapazitaetZurueck\(unterkunftId\)/);
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins, dans les deux sens.
// ============================================================
describe("n°318 · KETTE — du geste métier jusqu'à la cloche du destinataire", () => {
  /** Le décor : une Zuordnung qui déborde vraiment la maison, posée par le
   *  VRAI dépôt — donc l'avis part par le VRAI chemin d'émission. */
  const decor = (unterkunftId, geplant) => unterkunftZuordnungRepository.anlegen({
    unterkunftId, baustelle: "P-BANC-N318-BAU", von: dans(-1), bis: dans(30),
    geplant, tatsaechlich: 0 }, "Banc n318").finally(_ukGlockenRuhe);

  it("⑮ AMONT — le geste réel fait naître le fait ET l'avis, chez les DEUX destinataires", async () => {
    const sol = {};
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER) sol[d] = zaehleUngelesen(await clocheDe(d));
    await decor("u1", 5); // 5 planifiés pour 2 places
    const zs = await unterkunftZuordnungRepository.liste();
    // le FAIT, lu par la règle exportée du module (pas par l'écran)
    const b = kapazitaetsBilanz(UK_VOLL, zs, HEUTE);
    expect(b.kapazitaet).toBe(2);
    expect(b.geplant).toBe(5);
    expect(b.ueberplant).toBe(true);
    // l'AVIS, lu dans le vrai dépôt des notifications
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER) {
      const liste = await clocheDe(d);
      expect(liste.map((n) => n.id)).toContain(idKap(d, "u1"));
      expect(zaehleUngelesen(liste)).toBeGreaterThan(sol[d]);
      const avis = liste.find((n) => n.id === idKap(d, "u1"));
      expect(avis.titel).toBe("Kapazität überschritten: P-BANC-N318-VOLL");
      expect(avis.text).toBe("P-BANC-N318-VOLL: 5 geplant, 0 untergebracht — 2 Plätze.");
    }
  });

  it("⑯ LE CAS MESURÉ — la maison disparaît hors de portée du n°315, et le balayage la rattrape", async () => {
    await decor("u1", 5);   // celle qui restera : elle déborde encore
    await decor("u2", 9);   // celle qui va disparaître
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
      expect((await clocheDe(d)).map((n) => n.id)).toContain(idKap(d, "u2"));

    // La suppression telle qu'elle a eu lieu le 13.08 : AVANT que la porte du
    // n°315 existe. On retire la maison du magasin sans passer par le geste —
    // c'est précisément ce qui rend les deux avis inatteignables.
    MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK_VOLL }] };
    const restantes = await unterkunftRepository.liste();
    expect(restantes.map((u) => u.id)).toEqual(["u1"]);

    // AVAL — l'écran repasse : soll composé sur la source CHARGÉE, puis sortie.
    const zs = await unterkunftZuordnungRepository.liste();
    const r = await balayerKapazitaet(kapSollVon(restantes, zs));
    expect(r.entfernt).toBe(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length);
    expect(r.ids.sort()).toEqual(UNTERKUNFT_KAPAZITAET_EMPFAENGER.map((d) => idKap(d, "u2")).sort());

    // la cloche du destinataire le montre : l'orphelin part, le vivant reste
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER) {
      const liste = await clocheDe(d);
      expect(liste.map((n) => n.id)).not.toContain(idKap(d, "u2"));
      expect(liste.map((n) => n.id)).toContain(idKap(d, "u1"));
      // et le VRAI classement de la cloche le voit : la famille passe de deux
      // avis à un seul, sans qu'aucun autre groupe ne bouge.
      const { zuErledigen, infos } = gruppiere(liste);
      const kapVus = [...zuErledigen, ...infos].filter((n) => String(n.id).startsWith(KAP_PRAEFIX));
      expect(kapVus.map((n) => n.id)).toEqual([idKap(d, "u1")]);
      // ⚠ MESURÉ, PAS PRÉSUMÉ : cet avis est une INFORMATION, pas un devoir —
      // `istOffen` ne le retient pas (aucune Handlung à exécuter, priorité
      // `warnung`). Le banc l'écrit pour que personne ne le range ailleurs sans
      // s'en apercevoir ; c'est aussi ce que l'écran montre en production, où
      // les 4 `uk-kap` ne figuraient pas dans les 43 `ZU ERLEDIGEN`.
      expect(infos.map((n) => n.id)).toContain(idKap(d, "u1"));
      expect(zuErledigen.map((n) => n.id)).not.toContain(idKap(d, "u1"));
    }
  });

  it("⑰ LA PORTE DU n°315 N'EST PAS REMPLACÉE — les deux coexistent", async () => {
    const z = await decor("u1", 5);
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
      expect((await clocheDe(d)).map((n) => n.id)).toContain(idKap(d, "u1"));
    // le geste, seul, retire déjà (n°315)
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Banc n318", "fin de banc"); await _ukGlockenRuhe();
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
      expect((await clocheDe(d)).map((n) => n.id)).not.toContain(idKap(d, "u1"));
    // et le balayage qui suit ne trouve plus rien à faire : pas de double effet
    const zs = await unterkunftZuordnungRepository.liste();
    expect((await balayerKapazitaet(kapSollVon(await unterkunftRepository.liste(), zs))).entfernt).toBe(0);
  });

  it("⑱ LE GARDE, EN CONDITIONS RÉELLES — source vide, aucun avis vivant emporté", async () => {
    await decor("u1", 5);
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
      expect((await clocheDe(d)).map((n) => n.id)).toContain(idKap(d, "u1"));
    // Ce que l'écran ferait SANS son garde : soll composé sur une liste de
    // maisons pas encore arrivée. Le banc le montre pour que personne ne
    // cherche la protection ailleurs qu'où elle est — chez l'appelant.
    const sollSansSource = kapSollVon([], await unterkunftZuordnungRepository.liste());
    expect(sollSansSource).toEqual([]);
    expect(hinfaelligeMeldungIds(
      await notificationsRepository.meldungenVomTyp(KAP_TYPEN),
      sollSansSource, { praefix: KAP_PRAEFIX, typen: KAP_TYPEN }))
      .toHaveLength(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length); // il les emporterait TOUS
    // le garde de l'écran est donc bien la seule chose qui l'en empêche
    expect(ECRAN).toMatch(/if \(!geladen\) return;/);
  });
});
