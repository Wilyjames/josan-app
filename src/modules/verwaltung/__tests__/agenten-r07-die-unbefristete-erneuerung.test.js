// ============================================================
//  R07 · DOCUMENTS PFLICHT ET PLANBARKEIT — LA LISTE D'ÉCHÉANCES
//  ET LA PORTE DU PLANNING NE LISENT PAS LE MÊME DOSSIER
//
//  CE QUI L'A FAIT NAÎTRE. Le n°180 (16.08) a appris à `laeuftAbListe`
//  ce que `maPlanbar` savait depuis le 24.07 : on juge PAR TYPE, un
//  renouvellement fait taire l'alarme du périmé. Son commentaire, en
//  toutes lettres dans logic.js : « on retient l'exemplaire dont la
//  couverture va le PLUS LOIN […] On ne se tait que lorsqu'un
//  exemplaire couvre RÉELLEMENT au-delà. »
//
//  Deux exemplaires du même type que la maison a pourtant prévus ne
//  passent pas cette porte :
//   · le renouvellement UNBEFRISTET (aucune Ablaufdatum) — la
//     couverture la plus longue qui soit ; `maPlanbar` le compte
//     (`const gueltig = !d.ablaufAm || tageBis(...) >= 0`),
//     `laeuftAbListe` le jette d'entrée (`if (d.deletedAt || !d.ablaufAm) continue`).
//   · le renouvellement NON CONTRÔLÉ — daté loin, mais que le Bloc 9
//     refuse de compter ; `maPlanbar` bloque l'homme, `laeuftAbListe`
//     le prend pour le massgeblich et se tait.
//
//  CE QUI EST MESURÉ : les deux fonctions reçoivent EXACTEMENT le même
//  dossier et la même horloge, et on lit ce que chacune répond. Rien
//  n'est supposé : le désaccord est imprimé par les deux appels.
// ============================================================
import { describe, it, expect } from "vitest";
import { laeuftAbListe, maPlanbar, dokumentPruefung } from "../logic.js";

const NOW = new Date("2026-09-02T09:00:00");

// Un type PFLICHT (n°75) : son absence de validité bloque toutes les fonctions.
const TYP = {
  id: "P-typ-bahnarzt", name: "P-G25-Untersuchung", kategorie: "medizinisch", /* restes 2 A (10.11.2026) : un homme sans fonction se lit Helfer — le décor porte donc un Pflicht NON exempté (le Bahnarzt ne le fermerait plus) */
  pflicht: true, voraussetzungFuerFunktionen: [], warnungTage: [30, 7],
};
const MA = [{ id: "P-ma-1", name: "P-Muster, Max" }];

// L'ancien : périmé depuis le 30.06.2025, saisi avant le Stichtag → Bestand geprüft.
const ALT = {
  id: "P-dok-alt", mitarbeiterId: "P-ma-1", typId: TYP.id,
  ausgestelltAm: "2024-06-30", ablaufAm: "2025-06-30",
  createdAt: "2024-07-01T08:00:00.000Z", deletedAt: null,
};

describe("R07 · le renouvellement UNBEFRISTET ne fait pas taire l'alarme", () => {
  // Le renouvellement sans échéance : contrôlé, valable pour toujours.
  const NEU_UNBEFRISTET = {
    id: "P-dok-neu", mitarbeiterId: "P-ma-1", typId: TYP.id,
    ausgestelltAm: "2026-08-01", ablaufAm: null,
    createdAt: "2026-08-01T08:00:00.000Z", deletedAt: null,
    pruefung: { status: "geprueft", wer: "P-Verwaltung", am: "2026-08-01T09:00:00.000Z" },
  };
  const DOSSIER = [ALT, NEU_UNBEFRISTET];

  it("MESURE — la porte du planning, elle, compte le renouvellement : l'homme est planbar", () => {
    const p = maPlanbar(DOSSIER, [TYP], [], NOW);
    expect(dokumentPruefung(NEU_UNBEFRISTET), "le renouvellement est contrôlé").toBe("geprueft");
    expect(p.planbar, "un exemplaire unbefristet et geprüft satisfait la Voraussetzung").toBe(true);
    expect(p.gruende).toEqual([]);
  });

  it("DÉFAUT — la liste d'échéances alarme quand même sur le périmé remplacé", () => {
    const liste = laeuftAbListe(DOSSIER, [TYP], MA, NOW);
    // La couverture la plus longue qui soit est au dossier : la liste doit se taire.
    expect(liste.map((d) => d.id),
      "un renouvellement UNBEFRISTET couvre au-delà de toute date — rien à annoncer").toEqual([]);
  });

  // 02.09.2026, agents — RÉPARÉ : la mesure disait « 1 ligne, P-dok-alt,
  // abgelaufen, −430 jours ». `laeuftAbListe` juge désormais la couverture
  // comme `maPlanbar` (valable ET geprüft) : l'unbefristet couvre, la liste se
  // tait, et les deux fonctions répondent enfin la même chose sur ce dossier.
  it("MESURE — ce que la liste répond APRÈS la réparation, en toutes lettres", () => {
    const liste = laeuftAbListe(DOSSIER, [TYP], MA, NOW);
    expect(liste).toHaveLength(0);
    expect(maPlanbar(DOSSIER, [TYP], [], NOW).planbar, "…et l'homme reste planbar").toBe(true);
  });

  it("SAIN — sans le renouvellement, la liste alarme (on ne masque rien)", () => {
    const liste = laeuftAbListe([ALT], [TYP], MA, NOW);
    expect(liste.map((d) => d.id)).toEqual(["P-dok-alt"]);
  });
});

describe("R07 · le renouvellement NON CONTRÔLÉ fait taire l'alarme qu'il ne couvre pas", () => {
  // Déposé après le Stichtag du Bloc 9, jamais contrôlé : « noch nicht kontrolliert ».
  const NEU_UNGEPRUEFT = {
    id: "P-dok-neu2", mitarbeiterId: "P-ma-1", typId: TYP.id,
    ausgestelltAm: "2026-08-01", ablaufAm: "2028-08-01",
    createdAt: "2026-08-20T08:00:00.000Z", deletedAt: null,
  };
  const DOSSIER = [ALT, NEU_UNGEPRUEFT];

  it("MESURE — la porte du planning REFUSE l'homme : le renouvellement ne compte pas", () => {
    expect(dokumentPruefung(NEU_UNGEPRUEFT), "déposé après le Stichtag, jamais contrôlé").toBe("ungeprueft");
    const p = maPlanbar(DOSSIER, [TYP], [], NOW);
    expect(p.planbar, "un exemplaire non contrôlé ne satisfait pas la Voraussetzung").toBe(false);
    expect(p.gruende).toHaveLength(1);
    expect(p.gruende[0].pruef).toBe("ungeprueft");
  });

  it("DÉFAUT — la liste d'échéances se tait alors que rien ne couvre", () => {
    const liste = laeuftAbListe(DOSSIER, [TYP], MA, NOW);
    // L'homme est bloqué ; la seule liste qui dit à la Verwaltung quoi faire
    // n'affiche RIEN. Le périmé est masqué par un exemplaire qui, de l'aveu
    // même de `maPlanbar`, ne couvre pas.
    expect(liste.length,
      "un exemplaire non contrôlé ne couvre pas — l'alarme doit rester").toBeGreaterThan(0);
  });

  // 02.09.2026, agents — RÉPARÉ : la mesure disait « zéro ligne à l'échéancier »
  // pendant que la porte du planning refusait l'homme. Un exemplaire non
  // contrôlé ne couvre rien : il ne peut plus faire taire l'alarme du périmé.
  it("MESURE — la liste parle enfin, pendant que la porte refuse", () => {
    const liste = laeuftAbListe(DOSSIER, [TYP], MA, NOW);
    expect(liste, "l'échéancier montre le seul dossier à traiter").toHaveLength(1);
    expect(liste[0].id).toBe("P-dok-alt");
    expect(liste[0].status).toBe("abgelaufen");
    expect(maPlanbar(DOSSIER, [TYP], [], NOW).planbar, "…et l'homme reste bloqué").toBe(false);
  });
});
