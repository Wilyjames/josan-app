// ============================================================
//  LAUF 4 · D1 — CE QUE LES INSTRUMENTS DU BANC VOIENT DES QUATRE PORTES DE
//  `notifications` DONT K12 ATTEND LA FICHE `FAKTEN`.
//
//  K12 et COORD m'envoient sept fiches à mesurer. Avant d'en écrire une
//  ligne, une question : DANS LE MONDE OÙ LE BANC JOUE, QU'EST-CE QUE CHACUN
//  DE SES INSTRUMENTS VOIT DE CES PORTES ? Une fiche qui décrit un effet
//  qu'aucun instrument ne mesure sera VERTE À VIDE — et c'est exactement le
//  « faux et vert » que K12 redoute, mais pour une autre cause que le nom de
//  la porte.
//
//  LES QUATRE PORTES, deux paires adjacentes (qui écrit l'une écrit l'autre) :
//    notificationsRepository.bestaetigen            repository.js:1373
//    notificationsRepository.ablehnen               repository.js:1374
//    notificationsRepository.markUngelesen          repository.js:1397
//    notificationsRepository.quittungZuruecknehmen  repository.js:1398
//
//  ET LES DEUX PAIRES N'ONT PAS LE MÊME CHEMIN, c'est lu à la source :
//   · `bestaetigen` / `ablehnen` passent par `backends[notificationsBackend()]`
//     — trois corps (demo:209/216, kv:659/667, tables:1143/1152) ;
//   · `markUngelesen` / `quittungZuruecknehmen` routent À LA MAIN
//     « tables sinon kv » (:1397/:1398) et N'ONT AUCUN CORPS DEMO : en monde
//     de démo elles tombent donc dans le KV.
//  Et le code dit lui-même que seul le KV trace (repository.js:655-658 : « les
//  backends `demo` et `tables` ne tracent pas »).
//
//  OR LE MONDE DU BANC EST LA DÉMO : `banc/sandkasten.mjs#zustandSetzen` fait
//  `setDemo(true)`, et `DEMO` est une liaison vive que `notificationsBackend()`
//  lit (repository.js:37). CE BANC NE DEVINE RIEN DE TOUT ÇA : il JOUE les
//  quatre portes dans le monde du banc, puis mesure avec LES INSTRUMENTS DU
//  BANC IMPORTÉS — `fussabdruck`, `unterschiede`, `neueMeldungen`,
//  `neueJournalEintraege`, `JOURNAL` — jamais une copie.
//
//  LA CLAUSE ANTI-CREUX EST PARTOUT : chaque clause vérifie d'abord que la
//  porte a bien FAIT quelque chose. Une clause qui mesure l'aveuglement d'un
//  instrument sur une porte qui n'a rien fait ne mesure rien du tout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo, _kvBackend, KV_STATUS_KEY }
  from "../../modules/notifications/repository.js";
import { notificationsBackend } from "../../modules/notifications/repository.js";
import { zustandNehmen, fussabdruck, unterschiede, neueMeldungen,
  neueJournalEintraege, JOURNAL } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";

const WHO = Object.freeze({ art: "ma", id: "m05" });
const ID = "d1-23:cloche";
const cloche = () => ({ id: ID, an: "ma:m05", typ: "schicht_erfasst", prioritaet: "info",
  titel: "Schicht erfasst", text: "Deine Schicht wurde als durchgeführt erfasst." });

async function welt() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); _resetDemo();
  await notificationsRepository.sende(cloche());
}
const laCloche = async () => (await notificationsRepository.list(WHO)).find((n) => n && n.id === ID) || null;

describe("D1 · ce que les instruments du banc voient des quatre portes de statut", () => {
  beforeEach(welt);

  it("⓪ LE MONDE DU BANC EST LA DÉMO, et c'est ce qui décide le chemin des portes", () => {
    expect(notificationsBackend()).toBe("demo");
  });

  it("① LA PORTE FAIT QUELQUE CHOSE — la cloche porte sa date d'accusé", async () => {
    const avant = await laCloche();
    expect(avant).not.toBeNull();
    await notificationsRepository.bestaetigen(WHO, ID);
    const apres = await laCloche();
    // on ne nomme pas le champ d'avance : on mesure CE QUI A CHANGÉ.
    const bouges = Object.keys({ ...avant, ...apres })
      .filter((k) => JSON.stringify(avant[k]) !== JSON.stringify(apres[k]));
    expect(bouges.length, "la porte n'a rien changé sur la cloche").toBeGreaterThan(0);
  });

  it("② CE QUE LE FOOTPRINT DU BANC VOIT de ces quatre portes", async () => {
    // La table est IMPRIMÉE : c'est elle qui sert à écrire les fiches, et un
    // chiffre que le banc garde pour lui ne se vérifie pas.
    const table = [];
    for (const [nom, jouer] of [
      ["bestaetigen", () => notificationsRepository.bestaetigen(WHO, ID)],
      ["ablehnen", () => notificationsRepository.ablehnen(WHO, ID, "Grund D1")],
      ["markUngelesen", () => notificationsRepository.markUngelesen(WHO, ID, { grund: "Grund D1" })],
      ["quittungZuruecknehmen", () => notificationsRepository.quittungZuruecknehmen(WHO, ID, { grund: "Grund D1" })],
    ]) {
      await welt();
      const vor = await zustandNehmen();
      await jouer();
      const nach = await zustandNehmen();
      const ecart = unterschiede(fussabdruck(vor), fussabdruck(nach));
      const journal = neueJournalEintraege(vor, nach).map((e) => e.aktion);
      const avis = neueMeldungen(vor, nach).length;
      table.push({ porte: nom, footprint: ecart, journal, neueMeldungen: avis,
        notifstatusEcrit: JSON.stringify((vor.mem || {})[KV_STATUS_KEY] || null)
          !== JSON.stringify((nach.mem || {})[KV_STATUS_KEY] || null) });
      // La mesure, telle quelle : ce que le footprint retient de ce geste.
      expect(Array.isArray(ecart)).toBe(true);
      // `state:notifstatus` ne peut PAS y paraître : `JOURNAL` l'exclut.
      expect(JOURNAL.test(KV_STATUS_KEY)).toBe(true);
      expect(ecart).not.toContain(KV_STATUS_KEY);
    }
    console.log("D1-23 · CE QUE LES INSTRUMENTS DU BANC VOIENT, MONDE DU BANC (démo) :");
    for (const l of table)
      console.log(`   ${l.porte.padEnd(22)} footprint=${JSON.stringify(l.footprint)}`
        + ` journal=${JSON.stringify(l.journal)} neueMeldungen=${l.neueMeldungen}`
        + ` state:notifstatus écrit=${l.notifstatusEcrit}`);
    // ANTI-CREUX : au moins une des quatre doit avoir écrit le sidecar,
    // sinon je mesurerais l'aveuglement d'un instrument sur un geste nul.
    expect(table.some((l) => l.notifstatusEcrit)).toBe(true);
    // ET LA TABLE EST ÉPINGLÉE, parce que c'est elle que les fiches citeront.
    //
    // ELLE A CORRIGÉ MA PROPRE HYPOTHÈSE : j'avais annoncé à COORD que les
    // QUATRE seraient invisibles au footprint, tout leur effet vivant dans le
    // sidecar `state:notifstatus` que `JOURNAL` exclut. Mesuré : c'est vrai de
    // la SECONDE paire seulement. La première écrit DANS la cloche, donc le
    // footprint la voit (`<meldungen>`) — et c'est l'inverse pour le journal.
    //
    //   DEUX PORTES ADJACENTES PEUVENT ÊTRE VISIBLES PAR DES INSTRUMENTS
    //   DIFFÉRENTS. « QUI ÉCRIT L'UNE ÉCRIT L'AUTRE » EST VRAI DE LA PLUME ET
    //   FAUX DE LA FICHE.
    // ━━━ 15.10.2026 (SOIR) · DEUX CASES DE CETTE TABLE ONT CHANGÉ ━━━
    //  `neueMeldungen` valait 0 pour la PREMIÈRE paire. K2 a réparé son
    //  instrument le 15.10 (`banc/sandkasten.mjs:338`) : il emploie désormais
    //  la définition de la maison et voit l'avis réémis. Les deux cases
    //  passent donc à 1 — et la SECONDE paire reste à 0, légitimement : elle
    //  écrit le sidecar `state:notifstatus`, pas la cloche. La table dit
    //  maintenant la même chose avec un instrument qui voit. Détail en ③.
    expect(table).toEqual([
      { porte: "bestaetigen", footprint: ["<meldungen>"], journal: [], neueMeldungen: 1, notifstatusEcrit: false },
      { porte: "ablehnen", footprint: ["<meldungen>"], journal: [], neueMeldungen: 1, notifstatusEcrit: false },
      { porte: "markUngelesen", footprint: [], journal: ["notification_ungelesen"], neueMeldungen: 0, notifstatusEcrit: true },
      { porte: "quittungZuruecknehmen", footprint: [], journal: ["notification_quittung_zurueckgenommen"], neueMeldungen: 0, notifstatusEcrit: true },
    ]);
  });

  it("③ `neueMeldungen` LES VOIT MAINTENANT — l'instrument a guéri, et son emprunt a un défaut", async () => {
    // CE QUE CETTE CLAUSE A MESURÉ, ET QUI ÉTAIT VRAI LE JOUR OÙ ELLE L'A DIT :
    //     expect(neueMeldungen(vor, nach)).toEqual([]);
    //  « le statut change, l'id non » — l'instrument du banc ne voyait pas
    //  passer un avis modifié sous un id déjà présent.
    //
    //  LE 15.10.2026, K2 L'A RÉPARÉ (`scripts/v10/lauf4/banc/sandkasten.mjs:338`,
    //  sur une remarque de D2 relayée par la coordination) : il emploie
    //  désormais la définition de la maison, `meldungUnveraendert`
    //  (`src/modules/notifications/repository.js:319`), et marque l'avis
    //  réémis `wieder: true`. Ma clause rougissait donc sur une GUÉRISON.
    //
    //  > UNE CLAUSE QUI ASSERTE L'AVEUGLEMENT D'UN INSTRUMENT MESURE
    //  > L'INSTRUMENT, PAS LE PROGRAMME : LE JOUR OÙ IL GUÉRIT, ELLE ROUGIT —
    //  > ET C'EST UNE BONNE NOUVELLE QU'ELLE ANNONCE MAL.
    const vor = await zustandNehmen();
    await notificationsRepository.bestaetigen(WHO, ID);
    const nach = await zustandNehmen();
    // anti-creux : la cloche est bien là des deux côtés, et elle a bougé.
    expect((vor.meldungen || []).some((n) => n.id === ID)).toBe(true);
    expect((nach.meldungen || []).some((n) => n.id === ID)).toBe(true);
    const vus = neueMeldungen(vor, nach);
    expect(vus.map((n) => n.id), "l'instrument voit l'avis changé").toEqual([ID]);
    expect(vus[0].wieder, "et il dit de quelle façon").toBe(true);
    // ET VOICI LE DÉFAUT DE L'EMPRUNT, mesuré ici parce que c'est MON geste
    // qui le révèle : ce qui a changé dans cet avis, c'est que L'HOMME A
    // ACCUSÉ RÉCEPTION — `bestaetigt_am` est posé. `meldungUnveraendert`
    // n'ignore que `created_at`, donc la quittance de l'homme compte comme
    // une RÉÉMISSION. Or une quittance n'est pas une cloche qui sonne : le
    // relevé qui compte les `wieder` comptera les réponses des hommes.
    expect(vus[0].bestaetigt_am, "et ce qui a changé est la quittance de l'homme")
      .toBeTruthy();
    //  > UNE ÉGALITÉ EMPRUNTÉE À LA MAISON RÉPOND À LA QUESTION DE LA MAISON :
    //  > SI L'INSTRUMENT POSE UNE AUTRE QUESTION, L'EMPRUNT EST EXACT ET LA
    //  > RÉPONSE EST FAUSSE.
    //  Le fichier est à K2 : je le nomme, je n'y écris pas.
  });

  it("④ LE JOURNAL : la démo ne trace pas, le KV trace — mesuré des deux côtés", async () => {
    const vor = await zustandNehmen();
    await notificationsRepository.bestaetigen(WHO, ID);
    const nach = await zustandNehmen();
    const enDemo = neueJournalEintraege(vor, nach).map((e) => e.aktion);
    // le MÊME geste, par le chemin KV, celui qui tourne en production
    await welt();
    const vorKv = await zustandNehmen();
    await _kvBackend.bestaetigen(WHO, ID);
    const nachKv = await zustandNehmen();
    const enKv = neueJournalEintraege(vorKv, nachKv).map((e) => e.aktion);
    // La mesure décide, et les deux colonnes sont écrites quelle qu'elle soit.
    expect({ enDemo, enKv }).toMatchObject({ enDemo: expect.any(Array), enKv: expect.any(Array) });
    // Ce qui est VÉRIFIÉ : les deux chemins ne tracent pas la même chose.
    expect(JSON.stringify(enDemo) === JSON.stringify(enKv)).toBe(false);
    expect(enKv).toContain("notification_bestaetigt");
    console.log(`D1-23 ④ bestaetigen · journal en DÉMO = ${JSON.stringify(enDemo)} · journal par le KV = ${JSON.stringify(enKv)}`);
  });

  it("⑤ L'ASYMÉTRIE DES DEUX PAIRES, JOUÉE — la seconde paire tombe dans le KV même en démo", async () => {
    // `markUngelesen` n'a pas de corps démo : en monde de démo elle prend le
    // KV, donc elle TRACE là où sa paire adjacente ne trace pas.
    await notificationsRepository.bestaetigen(WHO, ID);     // il faut une quittance à retirer
    const vor = await zustandNehmen();
    await notificationsRepository.quittungZuruecknehmen(WHO, ID, { grund: "Grund D1" });
    const nach = await zustandNehmen();
    const vus = neueJournalEintraege(vor, nach).map((e) => e.aktion);
    expect(vus).toContain("notification_quittung_zurueckgenommen");
  });
});
