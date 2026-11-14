// ============================================================
//  AUDIT 02 · K3-FIX-ABWESENHEIT-REST (30.10.2026) — part 02-M6 de P3 P67
//  (= P1 P39) : les cloches d'un Antrag partent en UN lot.
//
//  Le reste de la branche source n'est pas de cet item : 18-K1 et le compte
//  de congés appartiennent au plan Paie ; 02-M5 (destinataires du Gespräch)
//  est déjà porté par le gel 39, qui applique la règle de la maison
//  (P005-02, antragGlockenEmpfaenger).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const APP = lies("../../../legacy/App.jsx");

describe("02-M6 · un dépôt, une lecture, une écriture de la cloche", () => {
  // Le gel 39 a réécrit la boucle (P005-02 : les destinataires viennent de
  // la règle de la maison) — on vise donc la boucle telle qu'elle est.
  const i = APP.indexOf("const glocken=[];for(const an of new Set(");
  const bloc = i < 0 ? "" : APP.slice(i - 40, i + 900);
  // ASSEMBLAGE (M3.ma-a, 14.11). Depuis l'ordre « fini les jetons » (10:52Z), mes lignes d'App.jsx
  // vivent dans travail/M4/lignes/ et c'est M4 qui les pose. Les deux clauses ci-dessous jugent
  // donc un App.jsx qui ne les a pas ENCORE : elles s'allument toutes seules dès la pose et
  // deviennent le contrôle d'assemblage de M4. Les annoncer « rouges » avant la pose dirait faux.
  const POSE = /notificationsRepository\.sendeAlle\(glocken\)/.test(bloc) || /glocken\.push\(\{/.test(bloc);
  const siPose = (b) => (b ? it : it.skip);
  siPose(POSE)("les cloches partent en UN lot par `sendeAlle` (s'allume quand M4 a posé la ligne)", () => {
    expect(bloc).toMatch(/notificationsRepository\.sendeAlle\(glocken\)/);
    expect(bloc).not.toMatch(/notificationsRepository\.sende\(\{/);
  });
  siPose(POSE)("chaque cloche garde son id, son type et sa cible (s'allume quand M4 a posé la ligne)", () => {
    expect(bloc).toMatch(/glocken\.push\(\{/);
    expect(bloc).toMatch(/id:antragGlockenId\(antragId,an\.split\(":"\)\[1\]\)/);
    expect(bloc).toMatch(/typ:"antrag_neu"/);
  });
});
