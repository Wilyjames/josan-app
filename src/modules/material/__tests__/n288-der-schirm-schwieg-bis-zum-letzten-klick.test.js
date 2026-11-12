// ============================================================
//  n°288 — L'ÉCRAN SE TAISAIT JUSQU'AU DERNIER CLIC.
//
//  MESURÉ EN PRODUCTION (chunk `index-B2n9kXbV.js`, profil
//  Geschäftsführung/Administrator), les DEUX sens :
//
//  ① SENS `ausgabe` — 20.08, TEST 60 clause ②.
//     Unité 1 de « SH2 Scheibe » DEHORS sur P-TEST13-BAU. Re-scan du
//     MÊME QR individuel `?mat=std-sh2-scheibe&unit=1` : le sheet
//     s'ouvre, « ➡ Materialausgabe starten » est ACTIF, le formulaire
//     ENTIER s'ouvre sans un mot (« bereits » : 0 occurrence dans les
//     1 867 caractères du sheet), le bouton de réservation s'active dès
//     l'Empfänger choisi, et c'est seulement au clic final que tombe
//         err :: Diese QR-Einheit ist bereits ausgegeben
//     Stock inchangé (36 im Lager · 1 draußen) : aucune donnée
//     corrompue — le magasin, lui, avait bien refusé.
//
//  ② SENS `rueckgabe` — 20.08, mesuré CE tick, le sens qui manquait.
//     `?mat=8437e1c3-1789-4b3f-974c-2f37c4dafd86&unit=3`
//     → « 📦 P-TEST40-Kegel · Einheit 3 », code M-DAFD86-003,
//        4 im Lager · 6 draußen (T12-C), Bestand gesamt: 10.
//     L'unité 3 n'est JAMAIS sortie : elle est au Lager. Le retour est
//     donc impossible. Or « ↩ Zurücknehmen (zurück ins Lager) » est
//     ACTIF — parce que l'ARTICLE, lui, a 6 pièces dehors (non
//     numérotées). Le formulaire entier s'ouvre : Baustelle « T12-C (6) »,
//     Menge « 1 » (readOnly), Zustand « einsatzbereit ». « bereits » :
//     0 occurrence dans les 360 caractères ; `.warnrow` : 0 élément.
//     « ✓ Zurücknehmen » ACTIF. Au clic : toast `.toast err`
//         « Diese QR-Einheit ist bereits im Lager »
//     Stock inchangé (4 im Lager · 6 draußen). Console error : 0.
//     Réseau : 563 requêtes /rest/v1/, ZÉRO 4xx/5xx.
//
//  LA CAUSE — famille (iii), UN DÉCLENCHEUR MANQUANT.
//  La règle est juste, elle est pure, elle est lue par l'écriture — et
//  RIEN ne l'appelait au moment où l'homme est devant l'écran.
//  `MaterialAktionSheet.jsx` n'importait même pas `einheitFehler` : il
//  jugeait par ARTICLE (`stand.imLager`, `draussenListe.length`), jamais
//  par UNITÉ. Tenir le cône n° 7 n'a jamais empêché de prendre le n° 8,
//  et six cônes dehors ne rendent pas le n° 3 retournable.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ. Il est écrit noir sur blanc
//  au-dessus de `einheitFehler` (modules/material/logic.js), décision de
//  le propriétaire du 08.08 :
//      « le porteur du téléphone remplissait tout le formulaire avant
//        d'apprendre que l'unité n° 7 était déjà sortie. Elle devient
//        pure, et l'écran la fait valoir AVANT le formulaire. »
//  Et de la loi du 09.08 : un refus exige son motif — le bouton grisé
//  ne suffit pas, l'écran NOMME l'état de l'unité.
//
//  DEUX ÉTAGES — et un troisième qui est ici la preuve du déclencheur :
//   UNIT  — la règle par la surface exportée du module.
//   ÉCRAN — le dépôt n'a NI jsdom NI testing-library : aucune porte ne
//           permet de rendre le composant au banc. La porte manquante
//           est donc prouvée sur la SOURCE de l'écran — c'est
//           précisément ce qui manquait, et un banc qui ne testerait
//           que la fonction pure laisserait le défaut revenir intact.
//   KETTE — les vrais modules voisins, dans les deux sens :
//           · AMONT `materialRepository` (magasin réel) → `einheitFehler` ;
//           · AVAL  `einheitFehler` → `materialRepository` : le verdict
//             que l'écran affiche est, mot pour mot, celui que
//             l'écriture opposera. Un seul juge, aux deux bouts.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { einheitFehler, einheitDraussen, einheitSaldo, artikelStand } from "../logic.js";

const SHEET = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const MA_BEREICH = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");

/** L'article de production tel que mesuré le 20.08 : 10 pièces, 6 dehors
 *  sur T12-C, AUCUNE numérotée — et l'unité 3 au Lager. */
const KEGEL_ID = "8437e1c3-1789-4b3f-974c-2f37c4dafd86";
const SECHS_DRAUSSEN = [
  { artikelId: KEGEL_ID, typ: "ausgabe", baustelle: "T12-C", menge: 6, einheitNr: null },
];

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n288 UNIT — la règle raisonne par UNITÉ, jamais par article", () => {
  it("① l'unité 3 mesurée en production est au Lager : son RETOUR est refusé, sa SORTIE non", () => {
    expect(einheitSaldo(KEGEL_ID, 3, SECHS_DRAUSSEN), "les 6 dehors ne sont pas numérotées").toBe(0);
    expect(einheitDraussen(KEGEL_ID, 3, SECHS_DRAUSSEN)).toBe(false);
    expect(einheitFehler({ artikelId: KEGEL_ID, einheitNr: 3, typ: "rueckgabe" }, SECHS_DRAUSSEN))
      .toBe("Diese QR-Einheit ist bereits im Lager");
    expect(einheitFehler({ artikelId: KEGEL_ID, einheitNr: 3, typ: "ausgabe" }, SECHS_DRAUSSEN))
      .toBe(null);
  });

  it("② l'ARTICLE, lui, dit « 6 dehors » — c'est CE chiffre que l'écran écoutait", () => {
    // Le pourquoi du défaut, mesuré sur la source de vérité : la porte
    // d'article ouvre, la porte d'unité ferme, et l'écran n'écoutait que
    // la première.
    const stand = artikelStand({ id: KEGEL_ID, bestand: 10 }, SECHS_DRAUSSEN);
    expect(stand.imLager).toBe(4);
    expect(stand.draussen).toBe(6);
    expect(Object.entries(stand.jeBaustelle), "draussenListe.length > 0 → bouton actif").toHaveLength(1);
    expect(stand.jeBaustelle["T12-C"]).toBe(6);
  });

  it("③ le sens miroir : une unité DEHORS refuse la sortie, et accepte le retour", () => {
    const raus = [{ artikelId: KEGEL_ID, typ: "ausgabe", baustelle: "T12-C", menge: 1, einheitNr: 7 }];
    expect(einheitFehler({ artikelId: KEGEL_ID, einheitNr: 7, typ: "ausgabe" }, raus))
      .toBe("Diese QR-Einheit ist bereits ausgegeben");
    expect(einheitFehler({ artikelId: KEGEL_ID, einheitNr: 7, typ: "rueckgabe" }, raus)).toBe(null);
  });

  it("④ EXACTEMENT UN des deux refus est non nul — c'est ce que l'écran affiche", () => {
    // L'écran n'affiche qu'UNE ligne (`einheitSperre`) : elle n'est
    // jamais ambiguë parce que les deux cas sont exclusifs et exhaustifs.
    const raus = [{ artikelId: KEGEL_ID, typ: "ausgabe", baustelle: "T12-C", menge: 1, einheitNr: 7 }];
    for (const [nr, bew] of [[3, SECHS_DRAUSSEN], [7, raus], [7, SECHS_DRAUSSEN], [3, raus]]) {
      const a = einheitFehler({ artikelId: KEGEL_ID, einheitNr: nr, typ: "ausgabe" }, bew);
      const r = einheitFehler({ artikelId: KEGEL_ID, einheitNr: nr, typ: "rueckgabe" }, bew);
      expect([a, r].filter(Boolean), `unité ${nr}`).toHaveLength(1);
    }
  });

  it("⑤ un article SANS numéro d'unité n'est pas touché — aucune régression", () => {
    expect(einheitFehler({ artikelId: KEGEL_ID, einheitNr: null, typ: "ausgabe" }, SECHS_DRAUSSEN)).toBe(null);
    expect(einheitFehler({ artikelId: KEGEL_ID, einheitNr: null, typ: "rueckgabe" }, SECHS_DRAUSSEN)).toBe(null);
  });
});

// ============================================================
//  ÉCRAN — le déclencheur qui manquait, prouvé là où il manquait
// ============================================================
describe("n288 ÉCRAN — la règle est appelée AVANT le formulaire, dans les deux sens", () => {
  it("⑥ le sheet du Lager importe le MÊME juge que l'écriture", () => {
    expect(SHEET, "MaterialAktionSheet n'importait même pas la règle")
      .toMatch(/import\s*\{[^}]*\beinheitFehler\b[^}]*\}\s*from\s*"\.\.\/logic\.js"/);
  });

  it("⑦ les DEUX boutons d'entrée portent la porte d'unité", () => {
    // ROUGE-AVANT : la forme d'avant était `<button className="btn-prim" onClick=`
    // sans aucun `disabled`, et `disabled={!draussenListe.length}` seul.
    expect(SHEET).toMatch(/disabled=\{!!einheitAusgabeFehler\}/);
    expect(SHEET).toMatch(/disabled=\{!draussenListe\.length \|\| !!einheitRueckgabeFehler\}/);
  });

  it("⑧ le refus est NOMMÉ avant le formulaire — un bouton gris ne dit rien", () => {
    expect(SHEET).toMatch(/einheitSperre\s*&&\s*<div className="warnrow"/);
    expect(SHEET, "le motif vient de la règle, pas d'une copie du texte")
      .toMatch(/\{tt\(einheitSperre\)\}/);
  });

  it("⑨ le formulaire `rueckgabe` porte le refus lui aussi — `startModus` le contourne", () => {
    // `MaterialVerfolgung` passe `startModus={vorschlagAktion?.aktion?.typ}` :
    // le formulaire peut s'ouvrir SANS passer par les boutons d'entrée.
    expect(SHEET).toMatch(/rueckgabeWarnung\s*&&\s*<div className="warnrow"/);
    expect(SHEET).toMatch(/disabled=\{busy \|\| !!rueckgabeWarnung/);
  });

  it("⑩ le formulaire `ausgabe` fait passer le refus d'UNITÉ devant celui d'ARTICLE", () => {
    expect(SHEET).toMatch(/const ausgabeWarnung = einheitAusgabeFehler/);
    // et le bouton final continue de lire `ausgabeWarnung` : la porte
    // d'unité hérite donc du verrou existant, sans en desserrer aucun.
    expect(SHEET).toMatch(/disabled=\{busy \|\| !baustelleGueltig[^}]*!!ausgabeWarnung/);
  });

  it("⑪ l'écran du Mitarbeiter juge avec la MÊME règle, et nomme AUSSI le cas miroir", () => {
    expect(MA_BEREICH).toMatch(/import\s*\{[^}]*\beinheitFehler\b[^}]*\}\s*from\s*"\.\.\/logic\.js"/);
    expect(MA_BEREICH).toMatch(/einheitNehmenFehler \|\| einheitZurueckFehler/);
    // ROUGE-AVANT : il portait SA copie du texte allemand.
    expect(MA_BEREICH, "plus une seule copie du texte de refus dans un écran")
      .not.toMatch(/tt\("Diese QR-Einheit ist bereits/);
    expect(SHEET).not.toMatch(/tt\("Diese QR-Einheit ist bereits/);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n288 KETTE — un seul juge, de l'écran jusqu'au magasin", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
  });

  it("⑫ AMONT · repository → logic : la production rejouée, 6 dehors non numérotées", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N288-Kegel", kategorie: "sonstiges", bestand: 10, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N288-BAU", menge: 6, wer: "banc-n288", empfaenger: "P-N288-MA" });
    const { inventar, bewegungen } = await materialRepository.uebersicht();
    const stand = artikelStand(inventar.find((a) => a.id === artikel.id), bewegungen);
    expect(stand.imLager, "4 im Lager, comme à l'écran").toBe(4);
    expect(stand.draussen, "6 draußen, comme à l'écran").toBe(6);
    // La porte d'ARTICLE dit « retour possible » ; la porte d'UNITÉ dit non.
    expect(Object.keys(stand.jeBaustelle)).toEqual(["P-N288-BAU"]);
    expect(einheitFehler({ artikelId: artikel.id, einheitNr: 3, typ: "rueckgabe" }, bewegungen))
      .toBe("Diese QR-Einheit ist bereits im Lager");
  });

  it("⑬ AVAL · logic → repository : ce que l'écran refuse, le magasin le refuse AVEC LE MÊME MOT", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N288-Kegel", kategorie: "sonstiges", bestand: 10, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N288-BAU", menge: 6, wer: "banc-n288", empfaenger: "P-N288-MA" });
    const { bewegungen } = await materialRepository.uebersicht();

    const verdict = einheitFehler({ artikelId: artikel.id, einheitNr: 3, typ: "rueckgabe" }, bewegungen);
    expect(verdict).toBeTruthy();
    // Le geste que l'écran laissait faire jusqu'au bout, mot pour mot.
    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: "P-N288-BAU", menge: 1, wer: "banc-n288", einheitNr: 3 }))
      .rejects.toThrow(verdict);
  });

  it("⑭ AVAL · le sens `ausgabe` : même accord, même mot", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N288-Scheibe", kategorie: "signalmittel", bestand: 5, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N288-BAU", menge: 1, wer: "banc-n288", einheitNr: 1, empfaenger: "P-N288-MA" });
    const { bewegungen } = await materialRepository.uebersicht();

    const verdict = einheitFehler({ artikelId: artikel.id, einheitNr: 1, typ: "ausgabe" }, bewegungen);
    expect(verdict).toBe("Diese QR-Einheit ist bereits ausgegeben");
    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N288-BAU", menge: 1, wer: "banc-n288", einheitNr: 1, empfaenger: "P-N288-MA" }))
      .rejects.toThrow(verdict);
  });

  it("⑮ AVAL · ACCORD COMPLET — là où l'écran se tait, le magasin écrit ; là où il parle, il refuse", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N288-Kegel2", kategorie: "sonstiges", bestand: 6, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N288-BAU", menge: 1, wer: "banc-n288", einheitNr: 2, empfaenger: "P-N288-MA" });

    // Toutes les combinaisons utiles : le verdict d'écran PRÉDIT l'écriture.
    for (const [nr, typ] of [[2, "ausgabe"], [2, "rueckgabe"], [4, "ausgabe"], [4, "rueckgabe"]]) {
      const { bewegungen } = await materialRepository.uebersicht();
      const verdict = einheitFehler({ artikelId: artikel.id, einheitNr: nr, typ }, bewegungen);
      const geste = () => materialRepository.bewegungBuchen({ artikelId: artikel.id, typ,
        baustelle: "P-N288-BAU", menge: 1, wer: "banc-n288", einheitNr: nr, empfaenger: "P-N288-MA" });
      if (verdict) await expect(geste(), `unité ${nr} · ${typ}`).rejects.toThrow(verdict);
      else await expect(geste(), `unité ${nr} · ${typ}`).resolves.toBeTruthy();
    }
  });

  it("⑯ l'invariant MATERIAL tient : un refus n'écrit RIEN", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N288-Kegel3", kategorie: "sonstiges", bestand: 10, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N288-BAU", menge: 6, wer: "banc-n288", empfaenger: "P-N288-MA" });
    const avant = await materialRepository.uebersicht();
    const standAvant = artikelStand(avant.inventar.find((a) => a.id === artikel.id), avant.bewegungen);

    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: "P-N288-BAU", menge: 1, wer: "banc-n288", einheitNr: 3 })).rejects.toThrow();

    const apres = await materialRepository.uebersicht();
    const standApres = artikelStand(apres.inventar.find((a) => a.id === artikel.id), apres.bewegungen);
    expect(apres.bewegungen).toHaveLength(avant.bewegungen.length);
    expect([standApres.imLager, standApres.draussen], "4 im Lager · 6 draußen, comme en production")
      .toEqual([standAvant.imLager, standAvant.draussen]);
    expect([standApres.imLager, standApres.draussen]).toEqual([4, 6]);
  });
});
