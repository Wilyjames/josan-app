// ============================================================
//  PR-gf-c-04 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. PRIORITÉ HAUTE (interrupteur perdu).
//  System › Schalter `read_from` (la carte domaine → kv | dual | tables), deux
//  Administrateurs ou deux onglets. A bascule `planung → tables`, B bascule
//  `verlauf → dual` au même moment : la fonction lit la carte ENTIÈRE, y pose son
//  domaine, et réécrit la carte ENTIÈRE. Le dernier upsert efface la bascule de
//  l'autre. Celui qui a perdu voit pourtant « ✓ Gespeichert » : `setzeReadFrom`
//  (src/data/backendFlag.js:236-243) met en cache SA réponse.
//
//  Cause : supabase/functions/konfig/index.ts:95 (lecture de `read_from`) puis
//  :209-212 (`const neu = { ...karte, [domain]: wert }` + `upsert(... value: neu ...)`),
//  sans verrou ni condition sur l'état lu.
//  À verdir (serveur, migration NEUVE + la fonction) : une RPC atomique, p. ex.
//  `update app_config set value = coalesce(value,'{}'::jsonb) || jsonb_build_object(p_domain, p_wert), …
//   where key = 'read_from' returning value`, appelée par la fonction ; la réponse rend la
//  carte RELUE (les deux bascules).
//  (Fonction edge non importable sous vitest : banc de contrat de source.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const KONFIG = readFileSync(new URL("../../../supabase/functions/konfig/index.ts", import.meta.url), "utf8");

describe("PR-gf-c-04 · basculer un domaine n'efface pas la bascule d'un collègue", () => {
  it("la fonction ne réécrit pas la carte entière depuis sa lecture", () => {
    expect(KONFIG).not.toMatch(/const neu = \{ \.\.\.karte, \[domain\]: wert \};\s*const \{ error \} = await admin\.from\("app_config"\)\s*\.upsert\(\{ key: "read_from", value: neu/);
  });
});
