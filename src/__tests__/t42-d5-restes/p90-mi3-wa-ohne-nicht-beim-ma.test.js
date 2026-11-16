// ============================================================
//  LAUF 4 · P3 P90 (train 42) · mi-3 — state:wa_ohne N'EST PAS DEMANDÉE PAR LE
//  MITARBEITER. CE BANC MESURE, IL NE SUPPOSE PAS.
//
//  L'ORDRE (audit mae tour 4, PREUVE-T10.md:28, ORDRES-LOT-18) :
//    « mi-3 : cacher state:wa_ohne au MA (liste « verbergen »), pas seulement
//      par l'interrupteur S1. »
//
//  CE QUI EST DÉJÀ FAIT, ET PAR QUI. La part SERVEUR est posée par A.mig au
//  train 42 : migration 20261113433650, `app_state_ma_verborgen`, sous
//  `read_from["ma:wa_ohne_verbergen"]` (banc t42-sql/b7-wa-ohne-verborgen).
//  Elle CACHE la clé à la session MA. Une seule clé pour un seul comportement :
//  je n'en crée pas une seconde côté client (M3, 16:18Z).
//
//  CE QUE CE BANC ÉTABLIT, côté client : que le MA ne DEMANDE jamais cette clé.
//  Si le client la demandait, le serveur la refuserait — et chaque ouverture
//  d'écran du Mitarbeiter poserait un refus au journal, pour une liste qui ne
//  le concerne pas.
//
//  Trois chemins possibles, les trois mesurés :
//   ① le hook `useWaOhne` — qui l'appelle, et sous quelle condition ;
//   ② l'écran qui le monte (`PlanSendenKnopf`) — où il vit ;
//   ③ le chargement global de l'app — la clé n'y est pas.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const lis = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lis("../../legacy/App.jsx");
const HOOK = lis("../../modules/einsatzsteuerung/useWaOhne.js");
const KNOPF = lis("../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");

describe("P90 · mi-3 — le MA ne demande pas state:wa_ohne", () => {
  it("① la lecture ne part que sous mae:client", () => {
    expect(HOOK, "le hook lit l'interrupteur").toMatch(/const an = maeClientAn\(\);/);
    expect(HOOK, "et la requête n'est ARMÉE que sous lui").toMatch(/enabled: an/);
  });

  it("② le seul appelant du hook est la ligne « Plan senden », écran de la Dispo", () => {
    expect(KNOPF, "PlanSendenKnopf appelle le hook").toMatch(/const waOhne = useWaOhne\(\);/);
    //  l'écran du Mitarbeiter (MaPlan, maDesign2) ne le monte pas : il n'en a
    //  pas l'usage — « à qui le plan n'est pas encore parti » est une question
    //  de la Disposition.
    const ma = ["../../modules/ma/MaPlan.jsx", "../../modules/maDesign2/plan/Plan.jsx"];
    for (const p of ma) {
      expect(lis(p), p + " ne monte pas useWaOhne").not.toMatch(/useWaOhne/);
      expect(lis(p), p + " ne nomme pas la clé").not.toMatch(/state:wa_ohne/);
    }
  });

  it("③ le chargement global de l'app ne demande pas la clé", () => {
    //  App.jsx charge les clés d'état au démarrage (`lade("state:…")`). Celle-ci
    //  n'en est pas : elle se lit à la demande, par le hook, et seulement là.
    expect(APP, "aucun lade(\"state:wa_ohne\")").not.toMatch(/lade\("state:wa_ohne"/);
  });

  it("④ et la clé du serveur est bien celle d'A.mig, pas une seconde", () => {
    //  Si un jour le client doit la lire, il lira CETTE clé. Rien dans le client
    //  ne doit en inventer une autre pour le même comportement.
    const client = HOOK + KNOPF + lis("../../modules/einsatzsteuerung/planSenden.js");
    const autres = client.match(/["'][\w.]*wa_ohne[\w.]*_?verberg\w*["']/g) || [];
    expect(autres.filter((s) => !s.includes("ma:wa_ohne_verbergen")),
      "aucune clé de masquage inventée côté client").toEqual([]);
  });
});
