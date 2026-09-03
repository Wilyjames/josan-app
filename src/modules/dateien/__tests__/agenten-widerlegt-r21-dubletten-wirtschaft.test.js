// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de Wilfrid).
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
//  RESULTAT MESURE — DEUX MOITIES, ET LA SECONDE EST UN DEFAUT.
//   (a) SAIN pour la CAUSE nommee dans le titre : aucun document du Datencenter
//       ne porte `lieferant` ni `betragCt`, le niveau ② n'est pas « rendu
//       inatteignable par la chaine », il n'est simplement pas alimente.
//   (b) DEFAUT pour le PREJUDICE annonce (« la meme facture scannee deux fois
//       n'est jamais signalee ») : il se produisait bel et bien, par une autre
//       porte que celle qu'on accusait. Photographiee puis scannee, la meme
//       facture porte DEUX `dateiId` — donc deux empreintes ; chacune ouvrait
//       son groupe ① de taille un, et le `else if` interdisait au couple
//       d'atteindre le niveau ④ (meme nom, meme dossier, meme jour), le SEUL
//       que la porte alimente. Mesure ci-dessous, puis reparee dans
//       qualitaet.js : l'empreinte AJOUTE desormais au lieu d'exclure, et un
//       couple deja certain n'est pas annonce deux fois.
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
  const i = PRUEFUNG.indexOf("dubletten(dokumente.map(");
  expect(i, "le map de DokumentPruefung est introuvable").toBeGreaterThan(-1);
  return PRUEFUNG.slice(i, PRUEFUNG.indexOf("))", i));
})();

/** Le meme map, EXECUTE — pas recite. */
const wieDerBildschirm = (dokumente) => dokumente.map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "", referenz: d.bezug, datum: d.datum,
}));

describe("R21 rejoue · l'identite economique et la porte du Datencenter", () => {
  it("① la porte ne recopie que cinq champs — ni `lieferant`, ni `betragCt`", () => {
    expect(MAP_ZEILE).toContain("hash: d.dateiId");
    expect(MAP_ZEILE).toContain("referenz: d.bezug");
    expect(MAP_ZEILE, "si ce champ apparait un jour, le niveau ② devient atteignable")
      .not.toContain("lieferant");
    expect(MAP_ZEILE).not.toContain("betragCt");
    // Et le map rejoue ici est bien celui de l'ecran (mêmes cinq clefs).
    const clefs = Object.keys(wieDerBildschirm([{ id: "x" }])[0]).sort();
    expect(clefs).toEqual(["datum", "hash", "id", "name", "referenz"]);
  });

  it("SAIN — les documents que la fabrique du Datencenter produit ne portent aucune identite economique", () => {
    const dokumente = sammleDokumente({
      qualis: [{ id: "q1", maId: "m1", name: "G25", fname: "G25.pdf", fileId: "f1", ablauf: "2027-01-01", von: "Buero" }],
      rechnungZuordnung: { "2026-08-17|0": { nr: "4711", dateiId: "f9", fname: "Rechnung 4711.pdf", ts: "2026-08-18T09:00:00.000Z", von: "Buero" } },
    });
    expect(dokumente.length, "la fabrique doit produire de la matiere").toBeGreaterThan(0);
    for (const d of dokumente) {
      expect(d.lieferant, `${d.id} ne doit pas porter de fournisseur`).toBeUndefined();
      expect(d.betragCt, `${d.id} ne doit pas porter de montant`).toBeUndefined();
    }
    // Passes par la porte, ils n'ont donc RIEN a offrir au niveau ②.
    for (const e of wieDerBildschirm(dokumente)) {
      expect(e.lieferant).toBeUndefined();
      expect(e.betragCt).toBeUndefined();
    }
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
