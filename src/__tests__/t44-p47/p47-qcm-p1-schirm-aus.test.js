// ============================================================
//  T44 · 41 P47 — LA PART ÉCRAN DU QCM P1 : POSÉE, ET ÉTEINTE.
//
//  Les 18 lignes de `travail/M4/lignes/T41/P3-P47.txt` n'étaient pas posées
//  (0/18). Elles le sont, sous UNE clé — `schale:qcm_p1_schirm` — et ce banc
//  dit les deux choses que les bancs du jeton (qcm-pk-1, qcm-w1k-3, qcm-f15,
//  cueillis avec elles) ne disent pas :
//   · que chaque geste d'écran est GARDÉ, donc qu'AUS rend l'écran du gel ;
//   · que ce fichier cité par numéro de ligne n'a gagné AUCUNE ligne.
//
//  ROUGE ATTENDU sur la base 8b2c35a640 (avec le seul module d'interrupteur
//  greffé) : ②, ③ et ⑤ — les lignes n'y sont pas.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { startAnsicht, LAGE_ANSICHT } from "../../lib/roles.js";
import { PLAN_ANSICHT, startAnsichtMitWahl } from "../../modules/schale/startWahl.js";
import { qcmP1SchirmAn, qcmP1SchirmSetzen, QCM_P1_SCHIRM_SCHALTER }
  from "../../modules/schale/qcmP1Schirm.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const ROLES = readFileSync("src/lib/roles.js", "utf8");
const zeile = (stueck) => APP.split("\n").find((l) => l.includes(stueck));

afterEach(() => qcmP1SchirmSetzen(null));

describe("41 P47 · la part écran du QCM P1, sous une seule clé", () => {
  it("① la clé : son nom est gelé, et elle est ÉTEINTE sans carte", () => {
    qcmP1SchirmSetzen(null);
    expect(QCM_P1_SCHIRM_SCHALTER).toBe("schale:qcm_p1_schirm");
    expect(qcmP1SchirmAn()).toBe(false);
    qcmP1SchirmSetzen(true); expect(qcmP1SchirmAn()).toBe(true);
    qcmP1SchirmSetzen(false); expect(qcmP1SchirmAn()).toBe(false);
    qcmP1SchirmSetzen(null); expect(qcmP1SchirmAn()).toBe(false);
  });

  it("② les QUATRE gestes de l'écran sont posés, et chacun est GARDÉ", () => {
    const pk1 = zeile("<ErsatzListe woche=");
    expect(pk1, "PK.1 — la liste des remplaçants est rendue").toBeTruthy();
    expect(pk1, "PK.1 est gardée").toContain("qcmP1SchirmAn()&&<ErsatzListe");

    const w1k3 = zeile("praesenzSchlag({");
    expect(w1k3, "W1K.3 — le schlag est appelé").toBeTruthy();
    expect(w1k3, "W1K.3 est gardé").toMatch(/if\(!qcmP1SchirmAn\(\)\)await planungRepository\.praesenzSetzen\(weekTag,offenerKasten\);else\{const pr=await praesenzSchlag\(\{/);

    const f15 = zeile('data-testid="konto-start-plan"');
    expect(f15, "F15 — la coche existe").toBeTruthy();
    expect(f15, "F15 n'est offerte que sous la clé").toContain("{startPlanDa&&(");
    expect(APP).toMatch(/startPlanDa=qcmP1SchirmAn\(\)&&startPlanMoeglich\(drole\)/);

    const pk2 = zeile('data-testid="dispopost-aufbewahrung"');
    expect(pk2, "PK.2 — la durée de conservation est écrite").toBeTruthy();
    expect(pk2, "PK.2 est gardée").toContain("qcmP1SchirmAn()&&<div");
  });

  it("③ les modules du gel sont BRANCHÉS, pas refaits", () => {
    for (const quelle of [
      'from "../modules/einsatzsteuerung/components/ErsatzListe.jsx"',
      'from "../modules/einsatzsteuerung/praesenzSchlag.js"',
      'from "../modules/chat/postAufbewahrung.js"',
      'from "../modules/schale/startWahl.js"',
      'from "../modules/schale/qcmP1Schirm.js"',
    ]) expect(APP, quelle).toContain(quelle);
  });

  it("④ AUCUNE ligne gagnée : ces deux fichiers sont cités par numéro de ligne", () => {
    expect(APP.split("\n").length, "App.jsx").toBe(22521);   // le compte du jeton lui-meme : « App.jsx 22521 → 22521 lignes, roles.js 1902 → 1902 »
    expect(ROLES.split("\n").length, "roles.js").toBe(1902);
  });

  it("⑤ la chaîne de la présence ne vit plus que sous AUS, et à un seul endroit", () => {
    const kette = APP.split("\n").filter((l) => /await\s+planungRepository\.praesenzSetzen\(/.test(l));
    expect(kette, "une seule").toHaveLength(1);
    // Sous AUS la chaîne d'avant reste INTACTE — c'est ce qu'un lot éteint
    // promet, et c'est aussi l'ancre que deux gardes du gel lisent. Sous AN,
    // le schlag sépare les deux portes : plus rien n'enchaîne la lecture à
    // l'écriture.
    expect(kette[0]).toMatch(/^\s*if\(!qcmP1SchirmAn\(\)\)await planungRepository\.praesenzSetzen\(weekTag,offenerKasten\);else\{/);
  });

  //  T44 · 41 P47b (ordre M3 ueiy, 16.11.2026) — `roles.js` NE BOUGE PLUS DU TOUT.
  //  Le lot T44 interdit d'y toucher ; la version précédente de ce lot lui avait
  //  ajouté `PLAN_ANSICHT` et un second argument `wahl`. Les deux vivent désormais
  //  dans `modules/schale/startWahl.js`, et `roles.js` est rendu à l'OCTET.
  //  L'essai n'est pas affaibli, il est RENFORCÉ : la signature d'un seul argument
  //  est épinglée, l'absence de toute trace du Plan dans `roles.js` aussi, et
  //  l'enveloppe est mesurée là où elle vit — clé ÉTEINTE comprise, ce que la
  //  version d'avant ne pouvait pas dire (sa branche `wahl` ignorait la clé).
  it("⑥ roles.js ne bouge pas : sans `wahl`, l'arrivée est EXACTEMENT celle d'avant", () => {
    for (const d of ["einsatzleiter", "lohn", "master", "verwaltung"]) {
      expect(startAnsicht(d), d).toBe(LAGE_ANSICHT);
      expect(startAnsichtMitWahl(d, null), d).toBe(LAGE_ANSICHT);
      expect(startAnsichtMitWahl(d, undefined), d).toBe(LAGE_ANSICHT);
    }
    expect(PLAN_ANSICHT).toBe("plan");
    expect(ROLES, "la signature n'a QU'UN argument, comme au gel").toContain("export function startAnsicht(drole){");
    expect(ROLES, "aucune trace du Plan dans roles.js").not.toContain("PLAN_ANSICHT");
  });

  it("⑥bis l'enveloppe est GARDÉE par la clé : éteinte, le choix du Plan ne vaut rien", () => {
    qcmP1SchirmSetzen(null);
    expect(startAnsichtMitWahl("einsatzleiter", PLAN_ANSICHT), "éteinte").toBe(LAGE_ANSICHT);
    qcmP1SchirmSetzen(true);
    expect(startAnsichtMitWahl("einsatzleiter", PLAN_ANSICHT), "allumée").toBe(PLAN_ANSICHT);
    //  Les quinze profils voient tous le Plan (DISPO_ALLOW) : « ne pas le voir »
    //  ne peut donc être qu'un NON-profil, et il retombe sur son propre compte.
    expect(startAnsichtMitWahl("gibtesnicht", PLAN_ANSICHT), "sans profil, jamais le Plan").toBe("konto");
  });
});
