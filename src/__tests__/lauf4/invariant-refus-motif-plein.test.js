// ============================================================
//  LAUF 4 · INVARIANT — UN GESTE DE REFUS DONT LE MOTIF ATTENDU EST VIDE
//  EST UN DÉFAUT (M7, 13.10.2026, né d'une mesure de la coordination).
//
//  LA MESURE QUI LE FONDE (coordination, 86 fichiers du Drehbuch, socle et
//  branche de lot) : sur 5 822 gestes, `erwartet.ergebnis === "refus"` à
//  motif PLEIN = 1 979, `erwartet.ergebnis === "ok"` à motif VIDE = 3 843,
//  et ZÉRO dans chacune des deux combinaisons interdites. Séparation
//  parfaite. Ce banc rejoue cette séparation sur le catalogue RÉEL, à
//  chaque pose — ce n'est pas une préférence, c'est un fait du Drehbuch
//  entier, et toute violation future naît du geste qui l'a produite.
//
//  POURQUOI ÇA COMPTE : `motifPasst` (banc/ergebnis.mjs) commence par
//  `if (!erwartet) return true;` — UN ATTENDU VIDE PASSE TOUT. Un refus
//  dont le motif a été vidé ne peut plus jamais rougir : il passe de
//  DISCRIMINANT à AVEUGLE, et c'est le seul genre de défaut qui se cache
//  dans un vert.
//
//  L'ANGLE MORT NOMMÉ PAR LA COORDINATION : un scanner de poseur qui lit
//  LA SORTIE (les fichiers déjà écrits) ne prouve pas que le GÉNÉRATEUR
//  est sain — il prouve seulement que la sortie n'a pas encore été
//  régénérée par un générateur fautif (famille « le générateur est à
//  jour, sa sortie non », prise par l'autre bout). Ce banc importe donc
//  le VRAI générateur (`erzeugeKontrollen`) et lui donne une entrée dont
//  la clé ne se lit pas — il n'en décrit jamais le contrat à côté.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { erzeugeKontrollen, FAKTEN } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { motifPasst } from "../../../scripts/v10/lauf4/banc/ergebnis.mjs";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const SWEEP = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
const motifPlein = (erwartet) => !!erwartet && typeof erwartet.motif === "string" && erwartet.motif.length > 0;

describe("LAUF 4 · invariant : refus à motif plein, ok à motif vide — jamais l'inverse", () => {
  let GESTEN;
  beforeAll(() => { GESTEN = Object.values(erzeugeKontrollen().tage).flat(); });

  it("témoin du mécanisme : motifPasst(vide, n'importe quoi) rend toujours vrai — c'est pour CELA que le vide ne doit jamais atteindre un refus", () => {
    expect(motifPasst(undefined, "n'importe quoi, même un refus hors sujet")).toBe(true);
    expect(motifPasst(null, "idem")).toBe(true);
    expect(motifPasst("", "idem")).toBe(true);
  });

  it("séparation parfaite sur le catalogue RÉEL (erzeugeKontrollen, sans recette à côté) : zéro refus à motif vide, zéro ok à motif plein", () => {
    expect(GESTEN.length, "le générateur doit vraiment avoir tourné").toBeGreaterThan(1000);
    const refusVide = GESTEN.filter((g) => g.erwartet && g.erwartet.ergebnis === "refus" && !motifPlein(g.erwartet)).map((g) => g.id);
    const okPlein = GESTEN.filter((g) => g.erwartet && g.erwartet.ergebnis === "ok" && motifPlein(g.erwartet)).map((g) => g.id);
    expect(refusVide, "UN GESTE DE REFUS DONT LE MOTIF ATTENDU EST VIDE EST UN DÉFAUT").toEqual([]);
    expect(okPlein, "un « ok » qui porte un motif de refus est la même faute, par l'autre bout").toEqual([]);
  });

  it("le GÉNÉRATEUR face à une clé qui ne se lit pas (porte réelle, grund.motif effacé) : erwartet.motif garde un gabarit, jamais null", () => {
    // Porte réelle choisie parce qu'elle porte vraiment un chemin MISSING
    // REASON vert et un grund.motif non vide à l'instant du banc — si ce
    // préalable tombe un jour (la porte change), ce test le dit plutôt que
    // de mesurer en silence un autre chemin.
    const PORTE = "anschlaegeRepository.lesungZuruecknehmen";
    const original = FAKTEN[PORTE];
    expect(original, `${PORTE} doit exister dans FAKTEN`).toBeTruthy();
    expect(original.grund && original.grund.motif, "préalable : cette porte a un motif réel à effacer").toBeTruthy();

    // La clé casse : on efface motif ET quelle, comme le ferait une source
    // dont la clef attendue ne se lit vraiment pas. Tout le reste du
    // catalogue reste le VRAI FAKTEN, inchangé.
    const casse = { ...FAKTEN, [PORTE]: { ...original, grund: { motif: undefined, quelle: undefined } } };
    const erz = erzeugeKontrollen({ sweep: SWEEP, fakten: casse });
    const toutes = Object.values(erz.tage).flat();
    const g = toutes.find((x) => x.id.includes(PORTE) && x.id.includes("|ohne-grund|"));
    expect(g, "le geste MISSING REASON de cette porte doit exister même avec la clé cassée").toBeTruthy();
    expect(g.erwartet.ergebnis).toBe("refus");
    // LE POINT QUI COMPTE : jamais null, jamais vide, même sur une source
    // illisible — c'est le remède déjà posé (push 10, 0c1b27a45) que ce
    // banc rejoue désormais à chaque pose plutôt que de le supposer.
    expect(typeof g.erwartet.motif, `${g.id} : erwartet.motif`).toBe("string");
    expect(g.erwartet.motif.length, `${g.id} : erwartet.motif ne doit pas être vide`).toBeGreaterThan(0);
    // Et le générateur NOMME le trou dans son propre compte rendu — il ne
    // le tait pas : c'est le même garde-fou qui protège le motif.
    expect(erz.bericht.refusOhneMotif.some((w) => String(w).includes(PORTE)),
      "le compte rendu doit nommer la porte cassée").toBe(true);
  });
});
