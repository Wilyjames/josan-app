// ============================================================
//  n°394 — LE PLAFOND DU RETOUR NE SE VOYAIT QU'APRÈS LE CLIC.
//
//  MESURÉ EN PRODUCTION le 28.08 (tick R11 de MESURE, konstat K-0100),
//  profil Administrator, témoin natif `P-TEST40-Kegel` / `P-R11-BAU`
//  (1 pièce dehors), DIFFÉRENTIEL A/B dans la MÊME session, le même
//  composant (`MaterialAktionSheet.jsx`) servant les deux sens :
//
//  ① SENS `ausgabe` — Menge 1005 pour 6 im Lager :
//     bandeau « ⚠️ Nicht genügend Bestand: benötigt 1005, im Lager 6,
//     fehlt 999. » VISIBLE avant tout clic, bouton « Ausgabe verbindlich
//     buchen » DÉSACTIVÉ. L'écran refuse AVANT le geste.
//
//  ② SENS `rueckgabe` — Menge 999 pour 1 seule pièce dehors :
//     AUCUN bandeau, « ✓ Zurücknehmen » ACTIF, le clic est accepté par
//     l'écran, et le refus ne tombe QU'APRÈS, en toast éphémère
//     (« Rückgabemenge ist höher als die ausgegebene Menge »), disparu
//     de l'écran à la capture suivante. Sol vérifié : la ligne
//     `P-TEST40-Kegel`/`P-R11-BAU` est OCTET IDENTIQUE avant/après — le
//     magasin, lui, avait bien refusé (repository.js l.199-208).
//
//  LA CAUSE — famille (iii) de nouveau, UN DÉCLENCHEUR MANQUANT, et
//  une ASYMÉTRIE de miroir : `ausgabeWarnung` compare `mengeNum` à
//  `stand.imLager` ; `rueckgabeWarnung` ne dérivait QUE de
//  `einheitRueckgabeFehler` (le cas d'une unité numérotée) et ne
//  comparait jamais la Menge à ce qui est réellement dehors sur cette
//  Baustelle. La règle existe pourtant, entière, côté écriture.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ. Il vient de la décision du
//  09.08 (« un refus exige son motif » — le bouton grisé ne suffit pas,
//  l'écran NOMME l'état) et de la loi de n°288 : le juge de l'écran est
//  le MÊME que celui de l'écriture, une seule fois la règle. Le plafond
//  lui-même n'est pas touché : il vaut, comme avant, ce qui est dehors
//  sur cette Baustelle MOINS ce qu'une Rückgabe en Prüfung réserve déjà.
//
//  TROIS ÉTAGES :
//   UNIT  — la règle par la surface exportée du module.
//   ÉCRAN — le dépôt n'a NI jsdom NI testing-library : le déclencheur
//           manquant se prouve donc sur la SOURCE de l'écran. Un banc
//           qui ne testerait que la fonction pure laisserait revenir le
//           défaut intact — c'est exactement ce qui s'est passé ici,
//           `einheitFehler` étant déjà branché juste à côté.
//   KETTE — les vrais modules voisins : ce que l'écran refuse, le
//           magasin le refuse AVEC LE MÊME MOT ; ce qu'il laisse passer,
//           le magasin l'écrit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { rueckgabeFehler, rueckgabeStand, artikelStand } from "../logic.js";

const SHEET = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");

/** Le témoin de production tel que mesuré le 28.08 : 6 im Lager,
 *  1 seule pièce dehors sur `P-R11-BAU`, aucune numérotée. */
const KEGEL = { id: "p-test40-kegel", bestand: 7 };
const EINS_DRAUSSEN = [
  { artikelId: KEGEL.id, typ: "ausgabe", baustelle: "P-R11-BAU", menge: 1, einheitNr: null },
];

// ============================================================
//  UNIT — la règle du plafond par la surface exportée
// ============================================================
describe("n394 UNIT — le plafond du retour est une règle, pas un accident d'écriture", () => {
  it("① l'état mesuré en production : 6 im Lager, 1 draußen sur P-R11-BAU", () => {
    const stand = artikelStand(KEGEL, EINS_DRAUSSEN);
    expect(stand.imLager).toBe(6);
    expect(stand.draussen).toBe(1);
    expect(stand.jeBaustelle["P-R11-BAU"]).toBe(1);
  });

  it("② la Menge 999 mesurée à l'écran est refusée, avec le mot du magasin", () => {
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-BAU", menge: 999 }, EINS_DRAUSSEN))
      .toBe("Rückgabemenge ist höher als die ausgegebene Menge");
  });

  it("③ la Menge possible passe — la garde ne ferme rien de légitime", () => {
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-BAU", menge: 1 }, EINS_DRAUSSEN)).toBe(null);
    // 11.11.2026 · revue c-material §17.22 — LA DÉCIMALE SE MESURE SUR UNE
    // UNITÉ QUI EN A LE DROIT. Ce cas disait « 0,5 passe » sur un KEGEL, un
    // article qui se compte en PIÈCES (pas d'`einheit` écrite → « Stück », le
    // défaut du catalogue). Or P004-01 (« une pièce se rend entière ») est une
    // règle de la maison, et `rueckgabeEinreichen` la tenait DÉJÀ : ce juge-ci
    // l'ignorait, donc l'écran nommait le plafond là où le magasin nommait la
    // pièce — deux mots pour un seul refus, ce que n°394 a précisément fermé
    // (son cas ⑭ compare les deux et le prouve). Le juge porte maintenant la
    // règle, dans le même ORDRE que la porte.
    // Ce que ce cas-ci veut dire reste intact — « le plafond ne ferme rien de
    // légitime » — et se mesure sur une LONGUEUR, où 0,5 est légitime :
    const KABEL = { id: "p-n394-kabel", bestand: 7, einheit: "Meter" };
    const KABEL_DRAUSSEN = [{ artikelId: KABEL.id, typ: "ausgabe", baustelle: "P-R11-BAU", menge: 1, einheitNr: null }];
    expect(rueckgabeFehler({ artikel: KABEL, baustelle: "P-R11-BAU", menge: "0,5" }, KABEL_DRAUSSEN)).toBe(null);
    // et sur la PIÈCE, la demi-unité est refusée — par son nom, pas par le plafond
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-BAU", menge: "0,5" }, EINS_DRAUSSEN))
      .toBe("Stückzahl muss eine ganze Zahl sein");
  });

  it("④ le champ VIDE ne crie pas — l'avertissement naît de la saisie, pas de l'ouverture", () => {
    for (const menge of ["", null, undefined, 0])
      expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-BAU", menge }, EINS_DRAUSSEN), String(menge)).toBe(null);
  });

  it("⑤ une Baustelle sans rien dehors refuse TOUT retour", () => {
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-ANDERE", menge: 1 }, EINS_DRAUSSEN))
      .toBe("Rückgabemenge ist höher als die ausgegebene Menge");
  });

  it("⑥ le nom de la Baustelle se rapproche comme au magasin (normName), pas par ===", () => {
    // `stand.jeBaustelle[baustelle]` en accès direct rate « p-r11-bau  » ;
    // le magasin, lui, rapproche par `normName`. Deux lectures du même nom
    // finissent par diverger — l'écran promettrait un refus que l'écriture
    // n'oppose pas, ou l'inverse.
    expect(rueckgabeStand(KEGEL, "  p-r11-bau ", EINS_DRAUSSEN).frei).toBe(1);
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "  p-r11-bau ", menge: 1 }, EINS_DRAUSSEN)).toBe(null);
  });

  it("⑦ une Rückgabe en Prüfung RÉSERVE sa Menge — et le refus le dit nommément", () => {
    const inPruefung = [{ artikelId: KEGEL.id, baustelle: "P-R11-BAU", menge: 1, status: "pruefung" }];
    expect(rueckgabeStand(KEGEL, "P-R11-BAU", EINS_DRAUSSEN, inPruefung))
      .toMatchObject({ draussen: 1, inPruefung: 1, frei: 0 });
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-BAU", menge: 1 }, EINS_DRAUSSEN, inPruefung))
      .toBe("Für diese Menge läuft bereits eine Rückgabe-Prüfung");
    // Une Rückgabe DÉCIDÉE ne réserve plus rien.
    const erledigt = [{ ...inPruefung[0], status: "akzeptiert" }];
    expect(rueckgabeFehler({ artikel: KEGEL, baustelle: "P-R11-BAU", menge: 1 }, EINS_DRAUSSEN, erledigt)).toBe(null);
  });
});

// ============================================================
//  ÉCRAN — le déclencheur qui manquait, prouvé là où il manquait
// ============================================================
describe("n394 ÉCRAN — le refus du retour se voit AVANT le clic, comme celui de la sortie", () => {
  it("⑧ le sheet importe le MÊME juge que l'écriture", () => {
    expect(SHEET).toMatch(/import\s*\{[^}]*\brueckgabeFehler\b[^}]*\}\s*from\s*"\.\.\/logic\.js"/);
  });

  it("⑨ ROUGE-AVANT : `rueckgabeWarnung` ne dérive plus du SEUL cas de l'unité", () => {
    expect(SHEET, "la forme d'avant le 29.08, mot pour mot")
      .not.toMatch(/const rueckgabeWarnung = einheitRueckgabeFehler \? tt\(einheitRueckgabeFehler\) : null;/);
    expect(SHEET, "le plafond d'article est consulté par l'écran").toMatch(/rueckgabeSperre/);
  });

  it("⑩ l'écran NOMME le plafond, chiffres à l'appui — le miroir exact de l'Ausgabe", () => {
    // « Nicht genügend Bestand: benötigt 1005, im Lager 6, fehlt 999. »
    expect(SHEET).toMatch(/tt\("gewählt"\)/);
    expect(SHEET).toMatch(/tt\("möglich"\)/);
    expect(SHEET).toMatch(/tt\("zu viel"\)/);
    // Le motif vient de la règle, pas d'une copie du texte allemand.
    expect(SHEET).toMatch(/tt\(rueckgabeSperre\)/);
    expect(SHEET).not.toMatch(/tt\("Rückgabemenge ist höher/);
    expect(SHEET).not.toMatch(/tt\("Für diese Menge läuft/);
  });

  it("⑪ le bouton reste verrouillé sur ce même avertissement", () => {
    expect(SHEET).toMatch(/rueckgabeWarnung\s*&&\s*<div className="warnrow"/);
    expect(SHEET).toMatch(/disabled=\{busy \|\| !!rueckgabeWarnung/);
  });

  it("⑫ le « max » du champ dit le VRAI plafond, réservations déduites", () => {
    expect(SHEET, "le placeholder lisait stand.jeBaustelle[baustelle] en accès direct")
      .not.toMatch(/placeholder=\{"max " \+ \(stand\.jeBaustelle\[baustelle\] \|\| 0\)\}/);
    // 11.11.2026 · revue c-material §17.27 — le « max » porte DÉSORMAIS son
    // unité (« max 50 Meter ») : un plafond nu ne dit pas de quoi il est le
    // plafond. Ce que ce témoin tient — que le nombre vient de
    // `rueckgabeMoeglich` et non d'un accès direct à `jeBaustelle` — est
    // intact ; l'ancre suit la forme neuve et reste ancrée sur ce nom-là.
    expect(SHEET).toMatch(/placeholder=\{"max " \+ rueckgabeMoeglich \+ einheitZusatz\(artikel\)\}/);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n394 KETTE — un seul juge, de l'écran jusqu'au magasin", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
  });

  const semis = async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N394-Kegel", kategorie: "sonstiges", bestand: 7, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N394-BAU", menge: 1, wer: "banc-n394", empfaenger: "P-N394-MA" });
    return artikel;
  };

  it("⑬ AVAL · le geste mesuré en production : le verdict d'écran est le mot du magasin", async () => {
    const artikel = await semis();
    const { inventar, bewegungen, rueckgaben } = await materialRepository.uebersicht();
    const a = inventar.find((x) => x.id === artikel.id);

    const verdict = rueckgabeFehler({ artikel: a, baustelle: "P-N394-BAU", menge: 999 }, bewegungen, rueckgaben);
    expect(verdict).toBe("Rückgabemenge ist höher als die ausgegebene Menge");
    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: "P-N394-BAU", menge: 999, wer: "banc-n394" })).rejects.toThrow(verdict);
  });

  it("⑭ AVAL · ACCORD COMPLET — là où l'écran se tait, le magasin écrit", async () => {
    const artikel = await semis();
    for (const menge of [999, 1.5, 1]) {
      const { inventar, bewegungen, rueckgaben } = await materialRepository.uebersicht();
      const a = inventar.find((x) => x.id === artikel.id);
      const verdict = rueckgabeFehler({ artikel: a, baustelle: "P-N394-BAU", menge }, bewegungen, rueckgaben);
      const geste = () => materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
        baustelle: "P-N394-BAU", menge, wer: "banc-n394" });
      if (verdict) await expect(geste(), `menge ${menge}`).rejects.toThrow(verdict);
      else await expect(geste(), `menge ${menge}`).resolves.toBeTruthy();
    }
  });

  it("⑮ AVAL · une Rückgabe en Prüfung réserve VRAIMENT — écran et magasin le disent pareil", async () => {
    const artikel = await semis();
    await materialRepository.rueckgabeEinreichen({ artikelId: artikel.id, baustelle: "P-N394-BAU",
      menge: 1, maName: "P-N394-MA", fotoId: "foto-n394", fotoName: "n394.jpg" });
    const { inventar, bewegungen, rueckgaben } = await materialRepository.uebersicht();
    const a = inventar.find((x) => x.id === artikel.id);

    expect(rueckgabeStand(a, "P-N394-BAU", bewegungen, rueckgaben)).toMatchObject({ draussen: 1, inPruefung: 1, frei: 0 });
    const verdict = rueckgabeFehler({ artikel: a, baustelle: "P-N394-BAU", menge: 1 }, bewegungen, rueckgaben);
    expect(verdict).toBe("Für diese Menge läuft bereits eine Rückgabe-Prüfung");
    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: "P-N394-BAU", menge: 1, wer: "banc-n394" })).rejects.toThrow(verdict);
  });

  it("⑯ l'invariant MATERIAL tient : un refus n'écrit RIEN", async () => {
    const artikel = await semis();
    const avant = await materialRepository.uebersicht();
    const standAvant = artikelStand(avant.inventar.find((x) => x.id === artikel.id), avant.bewegungen);

    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "rueckgabe",
      baustelle: "P-N394-BAU", menge: 999, wer: "banc-n394" })).rejects.toThrow();

    const apres = await materialRepository.uebersicht();
    const standApres = artikelStand(apres.inventar.find((x) => x.id === artikel.id), apres.bewegungen);
    expect(apres.bewegungen).toHaveLength(avant.bewegungen.length);
    expect([standApres.imLager, standApres.draussen]).toEqual([standAvant.imLager, standAvant.draussen]);
    expect([standApres.imLager, standApres.draussen], "6 im Lager · 1 draußen, comme en production").toEqual([6, 1]);
  });
});
