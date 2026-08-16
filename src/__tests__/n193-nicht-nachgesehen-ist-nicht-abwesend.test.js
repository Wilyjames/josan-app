// ============================================================
//  16.08 · TEST 28 · DÉFAUT n°193 — « PAS ENCORE REGARDÉ » ÉTAIT ÉCRIT
//  « N'ÉTAIT PAS LÀ ».
//
//  Le TEST 28 : « Ouvre la Durchführung. Teste : durchgeführt / nicht
//  durchgeführt · motif obligatoire · le feu (vert / orange / rouge) avant et
//  après · ce qui doit être prêt avant, complet après · la relance automatique
//  et son escalade. »
//
//  Joué en production, KW 33, dimanche 16.08, chantier `T10-BAU-CONFIRM`, deux
//  personnes planifiées 08:00-16:00. Une seule a été constatée — `T4-MA-STORNO`
//  marquée « nicht durchgeführt », motif « Nicht erschienen (ohne Abmeldung) ».
//  L'autre ligne, celle de **Daniel Hebinger — un vrai collaborateur** — est
//  restée « ○ NOCH NICHT BESTÄTIGT », intouchée. Mesuré aussitôt :
//
//      ≠ WAS ANDERS WAR (1)
//        🚧 T10-BAU-CONFIRM · 16.08.26 · 2 ABWEICHUNG(EN)
//           • T4-MA-STORNO war nicht dabei (nicht_erschienen)
//           • Daniel Hebinger war nicht dabei          ← JAMAIS CONSTATÉ
//
//  Et sur le MÊME écran, deux affichages le démentaient :
//      ABSCHLUSS : « 1× Durchführung nicht bestätigt »   (donc : pas constaté)
//      PRÄSENZ-KONTROLLE : « abwesend: 0 »               (donc : aucun absent)
//
//  Trois lecteurs du même fait, un seul servi. Et le seul qui parlait fort
//  affirmait d'un homme qu'il n'était pas venu travailler.
//
//  CAUSE, famille (i) — une porte de trop. `DurchfuehrungBoard` construisait le
//  RÉEL en sautant les lignes encore ouvertes (`if (z.status === "offen")
//  continue;`). `schichtDifferenz` ne les trouvait donc plus dans `ist` et
//  concluait — correctement, pour ce qu'on lui donnait à lire — qu'elles
//  n'étaient pas là. **La faute n'était pas dans le module pur : elle était
//  dans ce qu'on lui passait.**
//
//  DECISION — le concept §5.1 dit quoi faire, et il est cité en tête de
//  `differenz.js` : « L'écran reprend automatiquement le planning.
//  L'utilisateur modifie UNIQUEMENT : absences, remplaçants… ». Tant que rien
//  n'est constaté, le réel EST le plan. Une absence s'affirme quand on l'a
//  vue, jamais parce qu'on n'a rien vu — c'est le P4 du contrat de cette
//  campagne (« not found » ≠ « absent ») et la doctrine « nommer ≠
//  condamner ».
//
//  Et on n'ouvre PAS de journée pour autant : une journée dont AUCUNE ligne
//  n'est constatée n'apparaît nulle part. Déclarer « wie geplant » ce dont
//  personne n'a rien dit serait le défaut symétrique.
// ============================================================
import { describe, it, expect } from "vitest";
import { istJeSchicht, schichtDifferenz } from "../modules/durchfuehrung/differenz.js";

/** La liste de la Durchführung telle qu'elle vit dans le board : une entrée
 *  par personne et par jour, avec son statut de constat. */
const Z = (name, status, extra = {}) => ({ name, status, block: 0, tag: 6,
  baustelle: "T10-BAU-CONFIRM", datum: "2026-08-16", von: "08:00", bis: "16:00",
  ...extra });

/** Le plan mesuré : les deux personnes du dimanche 16.08. */
const PLAN = { personen: [{ name: "T4-MA-STORNO" }, { name: "Daniel Hebinger" }],
  von: "08:00", bis: "16:00" };

const textes = (ist) => schichtDifferenz({ plan: PLAN, ist }).unterschiede.map((u) => u.text);

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le groupement du réel, seul.
// ------------------------------------------------------------
describe("n°193 · UNIT — constaté, pas constaté, et ce qu'on en dit", () => {
  it("① ⭐ le cas mesuré : une ligne constatée, une ligne encore ouverte", () => {
    const je = istJeSchicht([
      Z("T4-MA-STORNO", "nicht_durchgefuehrt", { grundId: "nicht_erschienen" }),
      Z("Daniel Hebinger", "offen"),
    ]);
    const g = je.get("0:6");
    expect(g.ist.map((p) => p.name).sort())
      .toEqual(["Daniel Hebinger", "T4-MA-STORNO"]);
    const dh = g.ist.find((p) => p.name === "Daniel Hebinger");
    expect(dh.anwesend, "non constaté = comme au plan, pas absent").toBe(true);
    expect(dh.grund, "et aucun motif inventé").toBe(null);
  });

  it("② ⭐ le défaut d'origine, REJOUÉ : sans la ligne ouverte, le diff "
    + "affirme une absence que personne n'a constatée", () => {
    // L'ancien comportement = `ist` amputé des lignes « offen ».
    const ampute = { personen: [{ name: "T4-MA-STORNO", anwesend: false,
      grund: "nicht_erschienen" }] };
    expect(textes(ampute), "sans cette reproduction, le banc ne mesurerait rien")
      .toContain("Daniel Hebinger war nicht dabei");
  });

  it("③ ⭐ avec le correctif, seul le CONSTATÉ est affirmé", () => {
    const je = istJeSchicht([
      Z("T4-MA-STORNO", "nicht_durchgefuehrt", { grundId: "nicht_erschienen" }),
      Z("Daniel Hebinger", "offen"),
    ]);
    const t = textes({ personen: je.get("0:6").ist, von: "08:00", bis: "16:00" });
    expect(t).toContain("T4-MA-STORNO war nicht dabei (nicht_erschienen)");
    expect(t, "on n'accuse plus celui qu'on n'a pas regardé")
      .not.toContain("Daniel Hebinger war nicht dabei");
  });

  it("④ ⭐ une journée dont AUCUNE ligne n'est constatée n'ouvre pas de "
    + "groupe — on ne déclare pas « wie geplant » ce qu'on n'a pas vu", () => {
    const je = istJeSchicht([Z("A", "offen"), Z("B", "offen")]);
    expect(je.size, "le défaut symétrique serait aussi grave").toBe(0);
  });

  it("⑤ le constat « durchgeführt » reste présent, et sans motif", () => {
    const g = istJeSchicht([Z("A", "durchgefuehrt")]).get("0:6");
    expect(g.ist[0]).toMatchObject({ name: "A", anwesend: true, grund: null });
  });

  it("⑥ le constat « nicht durchgeführt » garde SON motif — c'est lui qui "
    + "distingue une absence vue d'une absence supposée", () => {
    const g = istJeSchicht([Z("A", "nicht_durchgefuehrt", { grundId: "krank" })]).get("0:6");
    expect(g.ist[0]).toMatchObject({ name: "A", anwesend: false, grund: "krank" });
  });

  it("⑦ les journées ne se mélangent pas : chaque block:tag a son groupe", () => {
    const je = istJeSchicht([
      Z("A", "durchgefuehrt"),
      Z("B", "offen", { tag: 5 }),                    // autre jour, sans constat
      Z("C", "nicht_durchgefuehrt", { block: 1 }),    // autre bloc
    ]);
    expect([...je.keys()].sort()).toEqual(["0:6", "1:6"]);
    expect(je.get("0:6").ist.map((p) => p.name)).toEqual(["A"]);
  });

  it("⑧ une liste vide ou abîmée ne lève jamais", () => {
    for (const l of [null, undefined, [], [null, undefined]])
      expect(istJeSchicht(l).size).toBe(0);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le groupement et le module pur, ensemble.
//  Sens 1 (liste → diff)  : ce que le board donne à lire décide de ce que
//    `schichtDifferenz` affirme — c'est là que vivait le défaut.
//  Sens 2 (diff → écran)  : les compteurs que l'écran montre doivent
//    s'accorder avec le texte, au lieu de se contredire.
// ------------------------------------------------------------
describe("n°193 · KETTE — le board, le diff, et les compteurs de l'écran", () => {
  const liste = [
    Z("T4-MA-STORNO", "nicht_durchgefuehrt", { grundId: "nicht_erschienen" }),
    Z("Daniel Hebinger", "offen"),
  ];
  const ist = { personen: istJeSchicht(liste).get("0:6").ist, von: "08:00", bis: "16:00" };

  it("⑨ ⭐ UNE seule Abweichung — l'écran disait « 2 ABWEICHUNG(EN) »", () => {
    const d = schichtDifferenz({ plan: PLAN, ist });
    expect(d.unterschiede.filter((u) => u.art === "abwesend")).toHaveLength(1);
    expect(d.wieGeplant, "il reste une différence : elle est réelle").toBe(false);
  });

  it("⑩ ⭐ le texte s'accorde enfin avec « abwesend: 0 » de la "
    + "Präsenz-Kontrolle : un seul absent AFFIRMÉ, celui qu'on a vu", () => {
    const absents = schichtDifferenz({ plan: PLAN, ist })
      .unterschiede.filter((u) => u.art === "abwesend").map((u) => u.wer);
    expect(absents).toEqual(["T4-MA-STORNO"]);
  });

  it("⑪ ⭐ et quand la seconde ligne est constatée PRÉSENTE, plus aucune "
    + "différence de personne — la journée est « wie geplant »", () => {
    const tout = istJeSchicht([
      Z("T4-MA-STORNO", "durchgefuehrt"),
      Z("Daniel Hebinger", "durchgefuehrt"),
    ]).get("0:6").ist;
    const d = schichtDifferenz({ plan: PLAN,
      ist: { personen: tout, von: "08:00", bis: "16:00" } });
    expect(d.unterschiede.filter((u) => u.art === "abwesend")).toEqual([]);
    expect(d.wieGeplant).toBe(true);
  });

  it("⑫ ⭐ un vrai remplaçant reste signalé — on n'a pas éteint le module", () => {
    // Quelqu'un qui n'était pas au plan et qui était là doit toujours sortir.
    const d = schichtDifferenz({ plan: PLAN,
      ist: { personen: [{ name: "T4-MA-STORNO" }, { name: "Daniel Hebinger" },
        { name: "Ersatz Person" }], von: "08:00", bis: "16:00" } });
    expect(d.unterschiede.some((u) => /Ersatz Person/.test(u.text)),
      "le diff sert encore à quelque chose").toBe(true);
  });
});
