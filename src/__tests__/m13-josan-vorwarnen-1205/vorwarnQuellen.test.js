// ============================================================
//  M13 · 05.12.2026 · F3 — les règles de `vorwarnQuellen` (modules/assistent/vorwarnQuellen.js), sous la carte
//  de PROD EXACTE (fixtures/carte-prod-afd5b1e51c-0801.json) : josan.vorwarnen = ein, planung:arbzg_streng = aus.
//  ① registre lu + profil visé → la source Kennzahlen, et la phrase « Rückstand » sort de vorwarnZeilen ;
//  ② profil non visé (master) → rien lu, rien demandé ; ③ clé AUS → rien lu, rien demandé ;
//  ④ lecture en échec → `null` (« non lu »), jamais un zéro, et pas de nouvel essai avant 5 minutes ;
//  ⑤ anomalie et wachen restent `null` (aucun producteur dans la maison) ; ArbZG reste muette.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { NK_QK } from "../../lib/audit/nichtkonformitaeten.js";
import { vorwarnQuellen, VORWARN_NEU_LESEN_MS } from "../../modules/assistent/vorwarnQuellen.js";
import { vorwarnZeilen } from "../../modules/assistent/components/JosanVorwarnung.jsx";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const KARTE = JSON.parse(readFileSync(path.join(HIER, "fixtures/carte-prod-afd5b1e51c-0801.json"), "utf8"));
const NK = [{ id: "nk-1", erfasstAm: "2026-11-02T08:00:00Z", massnahmen: [{ id: "m-1", frist: "2026-11-20" }] }];
const JETZT = "2026-12-05T09:00:00Z";
const WEEK = { tag: "2026-11-30", rows: [] };

beforeEach(() => { queryClient.clear(); _readFromFuerBank({ ...KARTE }); });

describe("M13 · F3 vorwarnQuellen", () => {
  it("① registre lu, chefin → Kennzahlen ; une ligne Rückstand, aucune ArbZG", () => {
    queryClient.setQueryData(NK_QK, NK);
    const q = vorwarnQuellen({ drole: "chefin" });
    expect(q.kennzahlenQuellen.rueckstaende).toEqual([{ art: "pflicht", faellig: "2026-11-20", erledigtAm: null }]);
    const z = vorwarnZeilen({ drole: "chefin", week: WEEK, jetzt: JETZT, ...q });
    expect(z.map((x) => x.art)).toEqual(["rueckstand"]);
    expect(z[0].anzahl).toBe(1);
  });
  it("② master (non visé) → rien lu, aucune lecture demandée", () => {
    expect(vorwarnQuellen({ drole: "master" })).toEqual({ kennzahlenQuellen: null, anomalie: null, wachen: null });
    expect(queryClient.getQueryState(NK_QK)).toBe(undefined);
  });
  it("③ josan.vorwarnen AUS → rien lu, aucune lecture demandée", () => {
    _readFromFuerBank({ ...KARTE, "josan.vorwarnen": "aus" });
    queryClient.setQueryData(NK_QK, NK);
    expect(vorwarnQuellen({ drole: "chefin" }).kennzahlenQuellen).toBe(null);
    _readFromFuerBank({ ...KARTE, "josan.vorwarnen": "aus" }); queryClient.clear();
    vorwarnQuellen({ drole: "chefin" });
    expect(queryClient.getQueryState(NK_QK)).toBe(undefined);
  });
  it("④ lecture en échec → null, pas de nouvel essai avant 5 minutes", async () => {
    const cache = queryClient.getQueryCache();
    const q = cache.build(queryClient, { queryKey: NK_QK, queryFn: () => Promise.reject(new Error("weg")), retry: false });
    await q.fetch().catch(() => {});
    expect(queryClient.getQueryState(NK_QK).status).toBe("error");
    const t = queryClient.getQueryState(NK_QK).errorUpdatedAt;
    expect(vorwarnQuellen({ drole: "chefin", jetzt: t + 1000 }).kennzahlenQuellen).toBe(null);
    expect(queryClient.getQueryState(NK_QK).fetchStatus).toBe("idle");
    expect(VORWARN_NEU_LESEN_MS).toBe(300000);
  });
  it("⑤ anomalie et wachen restent null ; pas encore lu → null (pas un zéro)", () => {
    const q = vorwarnQuellen({ drole: "qm" });
    expect(q).toEqual({ kennzahlenQuellen: null, anomalie: null, wachen: null });
    expect(vorwarnZeilen({ drole: "qm", week: WEEK, jetzt: JETZT, ...q })).toEqual([]);
  });
});
