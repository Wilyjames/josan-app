// ============================================================
//  T44 · 41 P47b — L'ENVELOPPE SUIT LE MENU VIVANT, PAS LE CATALOGUE.
//  (complément CTRL 4w92, ordre M3 3p3z du 16.11.2026)
//
//  K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-M1) : « l'accueil se choisit dans
//  le menu VIVANT (role_permissions) — un écran retiré n'est plus jamais
//  l'accueil ; sans table, le menu est la liste du code, et rien ne change ».
//  `roles.js#startAnsicht` l'applique déjà (l.670, `const menu=ansichtenVon(drole)`).
//  L'enveloppe `startAnsichtMitWahl`, qui peut RENDRE le Plan, doit la même
//  obéissance : un `ansicht.plan` retiré dans la matrice doit emporter le choix
//  du profil, pas l'inverse. Sinon la coche d'un profil rouvrirait un écran que
//  la Disposition vient de lui retirer.
//
//  ROUGE sur `m3/t44-41-p47b-1116@f24d73ca54` : l'enveloppe y lisait
//  `DISPO_ALLOW[drole]`, le catalogue FIGÉ du code, que la matrice ne touche
//  jamais. Cas ② et ③.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const DROLE = "einsatzleiter";

async function frisch() {
  vi.resetModules();
  const sp = await import("../../lib/rechteSpeicher.js");
  const kat = await import("../../lib/rechteKatalog.js");
  const roles = await import("../../lib/roles.js");
  const wahl = await import("../../modules/schale/startWahl.js");
  const schalter = await import("../../modules/schale/qcmP1Schirm.js");
  const zeilen = [];
  for (const e of kat.rechteKatalog())
    for (const d of e.standard)
      if (sp.DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: sp.DROLE_ZU_ROLLE[d], permission: e.recht });
  return { sp, roles, wahl, schalter, zeilen };
}
const ohne = (zeilen, drole, sp, ...rechte) =>
  zeilen.filter((z) => !(z.rolle === sp.DROLE_ZU_ROLLE[drole] && rechte.includes(z.permission)));

describe("P47b · l'enveloppe obéit au menu vivant (K3-FIX-W1M-RECHTE)", () => {
  it("① témoin : table posée, clé allumée, le choix du Plan est rendu", async () => {
    const { sp, roles, wahl, schalter, zeilen } = await frisch();
    sp.setRechteZeilen(zeilen);
    schalter.qcmP1SchirmSetzen(true);
    expect(roles.ansichtenVon(DROLE), "le Plan est dans le menu vivant").toContain(wahl.PLAN_ANSICHT);
    expect(wahl.startAnsichtMitWahl(DROLE, wahl.PLAN_ANSICHT)).toBe(wahl.PLAN_ANSICHT);
  });

  it("② le Plan RETIRÉ des droits vivants : le choix du profil ne le rouvre pas", async () => {
    const { sp, roles, wahl, schalter, zeilen } = await frisch();
    sp.setRechteZeilen(ohne(zeilen, DROLE, sp, "ansicht.plan"));
    schalter.qcmP1SchirmSetzen(true);
    expect(roles.ansichtenVon(DROLE), "la matrice l'a retiré").not.toContain(wahl.PLAN_ANSICHT);
    expect(wahl.startAnsichtMitWahl(DROLE, wahl.PLAN_ANSICHT), "un écran retiré n'est jamais l'accueil")
      .not.toBe(wahl.PLAN_ANSICHT);
  });

  it("③ et l'arrivée est EXACTEMENT celle que roles.js donne tout seul", async () => {
    const { sp, roles, wahl, schalter, zeilen } = await frisch();
    sp.setRechteZeilen(ohne(zeilen, DROLE, sp, "ansicht.plan"));
    schalter.qcmP1SchirmSetzen(true);
    expect(wahl.startAnsichtMitWahl(DROLE, wahl.PLAN_ANSICHT)).toBe(roles.startAnsicht(DROLE));
  });

  it("③bis la COCHE n'est même plus offerte : `startPlanMoeglich` suit la même règle", async () => {
    //  Ordre M3 fmcz (16.11) : la coche du profil ne doit pas s'afficher pour un
    //  écran que la matrice a retiré. Sinon elle reste là, cochable, et inerte.
    const { sp, roles, wahl, zeilen } = await frisch();
    sp.setRechteZeilen(zeilen);
    expect(wahl.startPlanMoeglich(DROLE), "témoin : table posée, la coche est offerte").toBe(true);
    sp.setRechteZeilen(ohne(zeilen, DROLE, sp, "ansicht.plan"));
    expect(roles.ansichtenVon(DROLE)).not.toContain(wahl.PLAN_ANSICHT);
    expect(wahl.startPlanMoeglich(DROLE), "Plan retiré : plus de coche").toBe(false);
  });

  it("④ sans table, rien ne change : le menu est la liste du code", async () => {
    const { roles, wahl, schalter } = await frisch();
    schalter.qcmP1SchirmSetzen(true);
    expect(roles.ansichtenVon(DROLE)).toContain(wahl.PLAN_ANSICHT);
    expect(wahl.startAnsichtMitWahl(DROLE, wahl.PLAN_ANSICHT)).toBe(wahl.PLAN_ANSICHT);
    schalter.qcmP1SchirmSetzen(null);
    expect(wahl.startAnsichtMitWahl(DROLE, wahl.PLAN_ANSICHT), "clé éteinte").toBe(roles.startAnsicht(DROLE));
  });
});
