// ============================================================
//  PR-gf-c-03 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. DROIT ÉCRASÉ, PRIORITÉ HAUTE.
//  Team › Konten › « ✎ Rollen », deux Administrateurs sur le même compte.
//  Admin A ajoute « lohn » au compte X. Admin B, dont la liste des comptes est
//  périmée (pas de temps réel, cache 60 s : src/lib/kontenCache.js), ouvre
//  « ✎ Rollen » de X, coche « fuhrpark » et enregistre : l'écran envoie le
//  TABLEAU ENTIER tel qu'il le tenait, le serveur le pose sans regarder l'état
//  d'avant → « lohn » est retiré sans que personne l'ait décidé. La cloche Q21
//  de B (« droits retirés », calculée sur `altListe` périmée) ne le dit pas.
//  Même forme dans l'autre sens : un rôle RETIRÉ par A revient par B.
//
//  Cause : src/legacy/App.jsx:17909 (`setRollenSel(droleListe(p))`) et :17926
//  (`callAdmin({action:"setDroles",userId:ziel.id,droles:rollenSel})`, sans l'état d'avant) ;
//  supabase/functions/admin-accounts/index.ts:719-745 (`setDroles` : lit `vorZiel`
//  pour la trace seulement, puis `.update({ role, drole: primary, droles: uniq })`).
//  Le modèle existe dans la même fonction : `kontoUmhaengen` compare
//  `vorher_mitarbeiter_id` et répond 409 `grund: "veraltet"` (index.ts:893-894).
//  À verdir : l'écran envoie `vorher_droles: altListe` ; `setDroles` répond 409
//  `{ grund: "veraltet" }` (« Das Konto wurde inzwischen geändert — bitte die Liste neu laden. »)
//  quand `vorher_droles` est donné et diffère (en ensemble) de `[vorZiel.drole, ...vorZiel.droles]` ;
//  l'écran relit la liste et rouvre la boîte.
//  (La fonction edge n'est pas importable sous vitest — `Deno.serve` — : banc de contrat de source,
//  convention du dépôt.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const EDGE = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");

describe("PR-gf-c-03 · changer les rôles d'un compte dit sur quel état on l'a décidé", () => {
  it("l'écran envoie l'état d'avant avec setDroles", () => {
    const appel = /callAdmin\(\{action:"setDroles"[^)]*\)/.exec(APP);
    expect(appel, "appel setDroles de l'écran Rollen").toBeTruthy();
    expect(appel[0]).toMatch(/vorher_droles/);
  });
  it("le serveur refuse (409 veraltet) quand l'état d'avant ne tient plus", () => {
    const a = EDGE.indexOf('if (action === "setDroles") {');
    expect(a).toBeGreaterThan(0);
    const bloc = EDGE.slice(a, EDGE.indexOf("if (action ===", a + 30));
    expect(bloc).toMatch(/vorher_droles/);
    expect(bloc).toMatch(/veraltet/);
  });
});
