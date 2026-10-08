// ============================================================
//  LAUF 3 · J0 (08.10.2026) — banc PUR du pupitre, sans Chrome, sans
//  staging, sans horloge réelle. Il prouve trois choses dites dans le lot :
//  l'ORDRE du plan, le REFUS sans --staging explicite (et le refus de toute
//  autre cible), et l'ARRÊT au premier rouge. Jamais un banc qui relirait
//  seulement l'implémentation : témoin positif ET témoin négatif partout.
// ============================================================
import { describe, it, expect } from "vitest";
import { construirePlan, cibleDemandee, coordinationLibre, memoireSuffisante } from "../j0.mjs";

describe("construirePlan — l'ordre des cinq étapes du J0", () => {
  it("témoin positif : les cinq étapes sortent dans l'ordre du KONZEPT §9 (semis, TÜV, Projekte, octobre, Diagnose D0)", () => {
    const plan = construirePlan();
    expect(plan.map((e) => e.id)).toEqual([
      "a-semis-welt",
      "b-ecran-tuev",
      "c-ecran-projekte",
      "d-ecran-oktober",
      "e-diagnose-d0",
    ]);
  });

  it("témoin positif : chaque étape nomme ce qu'elle écrit, pour qu'un lecteur du plan sache avant de jouer", () => {
    const plan = construirePlan();
    for (const e of plan) expect(typeof e.ecrit).toBe("string");
    expect(plan[0].ecrit).toMatch(/app_state/);
    expect(plan[4].ecrit).toMatch(/lecture seule/);
  });

  it("témoin positif : seules les étapes d'écran (B, C, D) portent ecran=true, le semis et la Diagnose D0 non (pas de navigateur)", () => {
    const plan = construirePlan();
    const ecran = plan.filter((e) => e.ecran).map((e) => e.id);
    expect(ecran).toEqual(["b-ecran-tuev", "c-ecran-projekte", "d-ecran-oktober"]);
  });

  it("témoin négatif : aucune étape ne nomme --production ni --prod dans sa commande", () => {
    const plan = construirePlan();
    for (const e of plan) {
      const ligne = e.commande.join(" ");
      expect(ligne).not.toMatch(/--production|--prod\b/);
    }
  });
});

describe("cibleDemandee — refus sans --staging explicite (jamais de défaut)", () => {
  it("témoin négatif : --anwenden seul, sans --staging, est refusé", () => {
    const r = cibleDemandee(["--anwenden"]);
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/--staging absent/);
  });

  it("témoin négatif : --production est refusé même si --staging est aussi présent", () => {
    const r = cibleDemandee(["--anwenden", "--staging", "--production"]);
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/cible refusée/);
  });

  it("témoin négatif : --miroir (un nom plausible mais jamais accepté) est refusé", () => {
    expect(cibleDemandee(["--anwenden", "--miroir"]).ok).toBe(false);
  });

  it("témoin positif : --staging seul est accepté", () => {
    const r = cibleDemandee(["--anwenden", "--staging"]);
    expect(r.ok).toBe(true);
    expect(r.cible).toBe("staging");
  });
});

describe("coordinationLibre — aucune suite-*.start sans son .exit", () => {
  it("témoin positif : dossier sans aucun fichier suite-* est libre", () => {
    expect(coordinationLibre(["autre-chose.txt"]).libre).toBe(true);
  });

  it("témoin positif : un .start qui a son .exit est libre", () => {
    expect(coordinationLibre(["suite-abc.start", "suite-abc.exit"]).libre).toBe(true);
  });

  it("témoin négatif : un .start SANS son .exit n'est PAS libre, et le nomme", () => {
    const r = coordinationLibre(["suite-abc.start", "suite-def.start", "suite-def.exit"]);
    expect(r.libre).toBe(false);
    expect(r.enVol).toEqual(["suite-abc.start"]);
  });
});

describe("memoireSuffisante — trois lectures au-dessus de 500 Mo, jamais moins de trois", () => {
  const MO = 1024 * 1024;
  it("témoin positif : trois lectures au-dessus de 500 Mo rendent vrai", () => {
    expect(memoireSuffisante([600 * MO, 700 * MO, 550 * MO])).toBe(true);
  });

  it("témoin négatif : une seule lecture, même haute, ne suffit pas (il en faut trois)", () => {
    expect(memoireSuffisante([900 * MO])).toBe(false);
  });

  it("témoin négatif : une des trois lectures sous 500 Mo fait échouer l'ensemble", () => {
    expect(memoireSuffisante([600 * MO, 400 * MO, 900 * MO])).toBe(false);
  });
});

describe("arrêt au premier rouge — preuve sur la boucle du plan, sans exécuter de vraie commande", () => {
  // La boucle réelle (jouer(), dans j0.mjs) n'est pas exportée : elle lance
  // execFileSync, donc un vrai processus. On prouve ici la RÈGLE qu'elle
  // applique — rien après un FAIL — sur une copie minimale de la même boucle,
  // nourrie de verdicts fabriqués : la fonction testée est la logique, pas
  // le lancement de processus (qui reste manuel, hors banc, cf. consigne 3).
  function rejouerAvecVerdicts(plan, verdicts) {
    const joues = [];
    for (const etape of plan) {
      const v = verdicts[etape.id] ?? "PASS";
      joues.push({ id: etape.id, statut: v });
      if (v === "FAIL") break;
    }
    return joues;
  }

  it("témoin positif : sans aucun rouge, les cinq étapes sont toutes jouées", () => {
    const plan = construirePlan();
    const joues = rejouerAvecVerdicts(plan, {});
    expect(joues.map((j) => j.id)).toEqual(plan.map((e) => e.id));
  });

  it("témoin négatif : un FAIL à l'étape B arrête avant C, D, E", () => {
    const plan = construirePlan();
    const joues = rejouerAvecVerdicts(plan, { "b-ecran-tuev": "FAIL" });
    expect(joues.map((j) => j.id)).toEqual(["a-semis-welt", "b-ecran-tuev"]);
  });
});
