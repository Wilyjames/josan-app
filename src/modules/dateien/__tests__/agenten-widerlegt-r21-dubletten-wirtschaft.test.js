// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire).
//
//  CAS REJOUE — R21 : « Le hash EXCLUT le rapprochement economique : la meme
//  facture scannee deux fois n'est jamais signalee » (dateien/qualitaet.js,
//  la chaine `if / else if` de `dubletten`).
//  Verdict du 02.09 : REFUTE a la LECTURE — « le seul appelant ne fournit
//  jamais l'identite economique ». Ici on rejoue par la PORTE, pas par la
//  fonction : on reconstruit le `map` de l'ecran a partir de sa source et on
//  le fait tourner sur des documents produits par le magasin du Datencenter.
//
//  PORTES ESSAYEES :
//    · DokumentPruefung.jsx — le `map` qui alimente `dubletten`, lu A LA
//      SOURCE et EXECUTE ici sur des documents (aucune liste recopiee de
//      memoire : si les trois lignes changent, ce banc rougit) ;
//    · sammleDokumente (datencenter/logic.js) — la fabrique reelle des
//      documents que cet ecran recoit ;
//    · dubletten — la fonction accusee, appelee sur CE que l'ecran passe.
//
//  RESULTAT MESURE — DEUX MOITIES, ET LA SECONDE ETAIT UN DEFAUT.
//   (a) A 14 h : la porte ne recopiait que cinq champs, aucun document du
//       Datencenter ne portait `lieferant` ni `betragCt` — le niveau ② n'etait
//       pas « rendu inatteignable par la chaine », il n'etait pas alimente.
//   (b) DEFAUT pour le PREJUDICE annonce (« la meme facture scannee deux fois
//       n'est jamais signalee ») : il se produisait bel et bien, par une autre
//       porte que celle qu'on accusait. Photographiee puis scannee, la meme
//       facture porte DEUX `dateiId` — donc deux empreintes ; chacune ouvrait
//       son groupe ① de taille un, et le `else if` interdisait au couple
//       d'atteindre le niveau ④ (meme nom, meme dossier, meme jour), le SEUL
//       que la porte alimentait. Mesure ci-dessous, puis reparee dans
//       qualitaet.js : l'empreinte AJOUTE desormais au lieu d'exclure, et un
//       couple deja certain n'est pas annonce deux fois.
//
//  03.09 (15 h 30) : R22 a repare la porte, le banc mesure la regle
//  d'aujourd'hui. `DokumentPruefung.jsx` recopie desormais SEPT champs —
//  `lieferant` et `betragCt` la franchissent, et `referenz` porte le numero de
//  piece quand la piece en a un ; `dok()` (datencenter/logic.js l.145-177) pose
//  `lieferant`/`belegNr`/`betragCt` sur le document agrege. Les deux moities
//  (a) et (b) sont donc RETOURNEES ici : le niveau ② n'est plus une mecanique
//  a vide, il se joue de bout en bout depuis le producteur reel.
//  La decision du 02.09 (« deux empreintes connues et differentes = deux
//  FICHIERS ») est tenue : le groupe rendu est « sehr wahrscheinlich », jamais
//  « identisch » — le module rapproche, il ne tranche pas, il ne supprime rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dubletten, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";
import { sammleDokumente } from "../../datencenter/logic.js";

const PRUEFUNG = readFileSync(
  new URL("../../datencenter/components/DokumentPruefung.jsx", import.meta.url), "utf8");

/** Les champs que l'ecran recopie VRAIMENT vers `dubletten`, extraits de sa
 *  source. C'est la porte : ce qui n'y figure pas n'atteint jamais la
 *  fonction, quel que soit le producteur de documents. */
const MAP_ZEILE = (() => {
  // 10.09.2026 — la porte FILTRE d'abord (une version d'export archivée n'est
  // pas un doublon, banc agenten-fix-datencenter-archivierte-exporte-keine-
  // dubletten), puis recopie les mêmes sept champs : on ancre sur le `.map(`
  // qui suit `dubletten(dokumente`, quel que soit le filtre posé devant.
  const i0 = PRUEFUNG.indexOf("dubletten(dokumente");
  expect(i0, "le map de DokumentPruefung est introuvable").toBeGreaterThan(-1);
  const i = PRUEFUNG.indexOf(".map(", i0);
  expect(i, "le map de DokumentPruefung est introuvable").toBeGreaterThan(-1);
  return PRUEFUNG.slice(i, PRUEFUNG.indexOf("))", i));
})();

/** Le meme map, EXECUTE — pas recite. Sept champs depuis la reparation R22 :
 *  `referenz` porte le NUMERO de la piece quand elle en a un, et retombe sur sa
 *  Zuordnung (niveau ④) seulement quand aucune partie n'est nommee. */
const wieDerBildschirm = (dokumente) => dokumente.map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "",
  lieferant: d.lieferant || "",
  referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
  betragCt: d.betragCt || 0, datum: d.datum,
}));

describe("R21 rejoue · l'identite economique et la porte du Datencenter", () => {
  // 03.09 (15 h 30) : R22 a repare la porte, le banc mesure la regle
  // d'aujourd'hui. La mesure de 14 h fixait « cinq champs, ni `lieferant` ni
  // `betragCt` » et l'epinglait comme un FAIT : c'est cet etat-la qui est mort.
  it("① la porte recopie SEPT champs — `lieferant` et `betragCt` la franchissent", () => {
    expect(MAP_ZEILE).toContain("hash: d.dateiId");
    expect(MAP_ZEILE, "l'identite economique entre : le niveau ② est atteignable")
      .toContain("lieferant: d.lieferant");
    expect(MAP_ZEILE).toContain("betragCt: d.betragCt");
    // `referenz` a DEUX sens dans §12.1 — le numero de piece au niveau ②, la
    // Zuordnung au niveau ④. La porte ne donne jamais la Zuordnung a une piece
    // qui nomme une partie : sinon le groupe s'annoncerait « gleiche
    // Belegnummer » pour une facture sans numero.
    expect(MAP_ZEILE).toContain("referenz: d.belegNr");
    expect(MAP_ZEILE).toContain("d.bezug");
    // Et le map rejoue ici est bien celui de l'ecran (memes sept clefs).
    const clefs = Object.keys(wieDerBildschirm([{ id: "x" }])[0]).sort();
    expect(clefs).toEqual(["betragCt", "datum", "hash", "id", "lieferant", "name", "referenz"]);
  });

  // La NEGATION PROUVEE de l'ancien « SAIN ». A 14 h ce banc affirmait « la
  // fabrique ne porte aucune identite economique » et le tenait pour un fait ;
  // `dok()` pose desormais les trois champs, et la Rechnung — la seule piece du
  // centre qui porte une identite economique COMPLETE — les remplit vraiment.
  it("REFUTE (03.09, 15 h 30) — la fabrique du Datencenter PORTE une identite economique", () => {
    const dokumente = sammleDokumente({
      qualis: [{ id: "q1", maId: "m1", name: "G25", fname: "G25.pdf", fileId: "f1", ablauf: "2027-01-01", von: "Buero" }],
      rechnungZuordnung: { "2026-08-17|0": { nr: "4711", betrag: 1240.5, dateiId: "f9", fname: "Rechnung 4711.pdf", ts: "2026-08-18T09:00:00.000Z", von: "Buero" } },
    });
    expect(dokumente.length, "la fabrique doit produire de la matiere").toBeGreaterThan(0);
    // Les trois champs existent maintenant sur CHAQUE document — jamais
    // `undefined` : une piece qui ne nomme personne dit "" , elle ne se tait pas.
    for (const d of dokumente) {
      expect(typeof d.lieferant, `${d.id} porte le champ fournisseur`).toBe("string");
      expect(typeof d.belegNr, `${d.id} porte le champ numero`).toBe("string");
      expect(Number.isFinite(d.betragCt), `${d.id} porte un montant en centimes`).toBe(true);
    }
    // Et la Rechnung les REMPLIT : la partie facturee, son numero, ses centimes.
    const re = dokumente.find((d) => d.kategorie === "rechnung");
    expect(re.lieferant, "la partie que la piece nomme est le chantier facture").toBe("2026-08-17");
    expect(re.belegNr).toBe("4711");
    expect(re.betragCt, "le montant voyage en CENTIMES, jamais en flottant").toBe(124050);
    // Passees par la porte, ces valeurs arrivent intactes au niveau ②.
    const [projete] = wieDerBildschirm([re]);
    expect(projete.lieferant).toBe("2026-08-17");
    expect(projete.referenz, "le numero de piece, pas la Zuordnung").toBe("4711");
    expect(projete.betragCt).toBe(124050);
    // Le Nachweis, lui, ne nomme aucune partie : il garde le niveau ④.
    const q = dokumente.find((d) => d.kategorie === "ma_dokument");
    expect(q.lieferant).toBe("");
    expect(wieDerBildschirm([q])[0].referenz, "sans partie, la Zuordnung reprend sa place")
      .toBe(q.bezug);
  });

  // LE FAIT DU JOUR, prouve de bout en bout : la MEME facture scannee deux fois
  // est signalee au niveau ECONOMIQUE — deux fichiers, deux noms, DEUX JOURS
  // DIFFERENTS, ce qu'aucun niveau atteignable a 14 h ne savait rapprocher.
  it("RETOURNE — la meme facture posee deux fois se rapproche au niveau ② (producteur reel + vraie porte)", () => {
    const TAG = "17.08-23.08.26";
    const woche = { tag: TAG, monday: "2026-08-17",
      blocks: [0, 1].map(() => ({ titles: Array(7).fill("Karlsruhe Gbf"), days: [], pers: [] })) };
    const dokumente = sammleDokumente({ weeks: [woche], rechnungZuordnung: {
      [`${TAG}|0`]: { nr: "4711", betrag: 1240.5, dateiId: "f-foto", fname: "IMG_2231.jpg",
        ts: "2026-08-18T09:00:00.000Z", von: "Anna" },
      [`${TAG}|1`]: { nr: "4711", betrag: 1240.5, dateiId: "f-scan", fname: "Scan_4711.pdf",
        ts: "2026-08-24T16:00:00.000Z", von: "Buero" },
    } });
    expect(dokumente).toHaveLength(2);
    // Jamais le meme octet, jamais le meme nom, jamais le meme jour.
    expect(dokumente.map((d) => d.dateiId)).toEqual(["f-foto", "f-scan"]);
    expect(new Set(dokumente.map((d) => d.name)).size).toBe(2);
    expect(new Set(dokumente.map((d) => String(d.datum).slice(0, 10))).size).toBe(2);
    const g = dubletten(wieDerBildschirm(dokumente));
    expect(g, "le controle voit enfin le double paiement").toHaveLength(1);
    expect(g[0].art, "on rapproche, on ne tranche pas").toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(g[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
    expect(g[0].dateien.map((d) => d.id)).toEqual([`re:${TAG}|0`, `re:${TAG}|1`]);
    // Le montant remonte au groupe : la liste se lit par l'argent en jeu.
    expect(g[0].betragCt).toBe(124050);
    expect(g[0].text).toContain("1.240,50 €");
  });

  // …et le niveau ③ prend le relais quand la piece n'a PAS de numero : meme
  // partie, meme montant, meme jour. C'est le second etage inatteignable a 14 h.
  it("RETOURNE — sans numero de piece, le niveau ③ rapproche (partie + montant + jour)", () => {
    const TAG = "17.08-23.08.26";
    const woche = { tag: TAG, monday: "2026-08-17",
      blocks: [0, 1].map(() => ({ titles: Array(7).fill("Karlsruhe Gbf"), days: [], pers: [] })) };
    const dokumente = sammleDokumente({ weeks: [woche], rechnungZuordnung: {
      [`${TAG}|0`]: { nr: "", betrag: 1240.5, dateiId: "f-foto", fname: "IMG.jpg",
        ts: "2026-08-18T09:00:00.000Z" },
      [`${TAG}|1`]: { nr: "", betrag: 1240.5, dateiId: "f-scan", fname: "Scan.pdf",
        ts: "2026-08-18T16:00:00.000Z" },
    } });
    const g = dubletten(wieDerBildschirm(dokumente));
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(g[0].grund).toBe("gleicher Lieferant, gleicher Betrag, gleicher Tag");
    // GARDE — le jour n'est pas negociable au niveau ③ : un autre jour, plus
    // de numero, plus de nom commun → plus rien.
    const anderer = sammleDokumente({ weeks: [woche], rechnungZuordnung: {
      [`${TAG}|0`]: { nr: "", betrag: 1240.5, dateiId: "f-foto", fname: "IMG.jpg",
        ts: "2026-08-18T09:00:00.000Z" },
      [`${TAG}|1`]: { nr: "", betrag: 1240.5, dateiId: "f-scan", fname: "Scan.pdf",
        ts: "2026-08-21T16:00:00.000Z" },
    } });
    expect(dubletten(wieDerBildschirm(anderer))).toEqual([]);
  });

  it("SAIN — par la porte, le meme fichier depose deux fois EST signale (l'empreinte fait son travail)", () => {
    const dokumente = [
      { id: "1", name: "Tankbeleg.pdf", dateiId: "datei-9", bezug: "P-KL", datum: "2027-08-10" },
      { id: "2", name: "Tankbeleg (1).pdf", dateiId: "datei-9", bezug: "P-KL", datum: "2027-08-10" },
    ];
    const d = dubletten(wieDerBildschirm(dokumente));
    expect(d).toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
    expect(d[0].anzahl).toBe(2);
  });

  // 03.09.2026 — DEFAUT MESURE PUIS REPARE (le coeur du cas R21). La ligne
  // ci-dessous mesurait `toEqual([])` : deux depots du MEME document, par la
  // porte reelle, n'etaient jamais rapproches — chaque empreinte ouvrait son
  // groupe ① de taille un, et le `else if` interdisait au couple d'atteindre le
  // niveau ④, le seul que la porte alimente. C'etait bien la cause denoncee
  // (« le hash EXCLUT le rapprochement »), et le banc voisin
  // agenten-nachspiel-dublette-zweimal-gescannt.test.js la rendait ROUGE.
  // Reparation dans qualitaet.js : l'empreinte AJOUTE au lieu d'exclure.
  it("DEFAUT REPARE — la meme facture photographiee PUIS scannee est desormais signalee", () => {
    const d = dubletten(wieDerBildschirm([
      { id: "foto", name: "Rechnung 4711.pdf", dateiId: "f1", bezug: "Karlsruhe Gbf", datum: "2027-08-10" },
      { id: "scan", name: "Rechnung 4711.pdf", dateiId: "f2", bezug: "Karlsruhe Gbf", datum: "2027-08-10" },
    ]));
    expect(d, "deux depots du meme document : le controle doit les voir").toHaveLength(1);
    expect(d[0].art, "deux octets differents restent DEUX fichiers : on rapproche, on ne tranche pas")
      .toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(d[0].dateien.map((x) => x.id)).toEqual(["foto", "scan"]);
    expect(d[0].grund).toBe("gleicher Name, gleiche Zuordnung, gleicher Tag");
  });

  it("GARDE — un couple deja CERTAIN n'est pas annonce deux fois", () => {
    const d = dubletten(wieDerBildschirm([
      { id: "a", name: "Rechnung 4711.pdf", dateiId: "f1", bezug: "Karlsruhe Gbf", datum: "2027-08-10" },
      { id: "b", name: "Rechnung 4711.pdf", dateiId: "f1", bezug: "Karlsruhe Gbf", datum: "2027-08-10" },
    ]));
    expect(d, "une seule alerte pour un seul fait").toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
  });

  it("GARDE — deux documents SANS rien de commun ne se rapprochent toujours pas", () => {
    expect(dubletten(wieDerBildschirm([
      { id: "a", name: "LN August.pdf", dateiId: "f1", bezug: "Speyer", datum: "2027-08-10" },
      { id: "b", name: "Rechnung 4711.pdf", dateiId: "f2", bezug: "Karlsruhe Gbf", datum: "2027-08-14" },
    ]))).toEqual([]);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
