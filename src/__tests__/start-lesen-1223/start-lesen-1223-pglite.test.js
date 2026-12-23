// Z5-SERVER · 23.12.2026 — perf:start_lesen_1223, ce que la fenêtre du démarrage affirme, prouvé en base (PGlite, arbre entier, semaine inventée).
//  ① chaque nom de START_LESER est STABLE : la base refuse elle-même qu'il écrive ; ② chaque nom de START_NUR_ZWILLING, réellement appelé avec ce que l'app envoie :
//  les tables écrites pendant l'appel (compteurs avant et après) sont celles du Zwilling, jamais le magasin, le plan ni les documents.  DONNÉES INVENTÉES. UTC et Europe/Berlin.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { START_LESER, START_NUR_ZWILLING } from "../../lib/startLesen1223.js";

let db; const q = async (s, p) => (await db.query(s, p)).rows, J = JSON.stringify;
beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  const keys = (await q(`select distinct m[1] k from pg_proc p, regexp_matches(p.prosrc, 'value ->> ''([a-z0-9_]+:[a-z0-9_]+)''', 'g') m where p.pronamespace = 'public'::regnamespace and p.proname ~ '(_an|_tx)$' and p.proname ~ '^(zwilling|v2_|netz)'`)).map((r) => r.k);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J(Object.fromEntries([...keys, "tagesbericht:modul", "tagesbericht:ablauf", "zwilling:mein_zwilling_1205", "zwilling:q2_konzept_1213", "zwilling:ein_zustand_1213", "zwilling:mein_profil_schritte_1208"].map((k) => [k, "an"])))]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const FAKT = [{ id: "ln_fehlt:bank", herkunft: "ln_fehlt", regel: "ln_fehlt", titel: "LN fehlt", frist: new Date().toISOString().slice(0, 10), schwere: "rot", inhaber: ["chefin"], daten: { text: "LN fehlt" } }];
const RUFE = {
  zwilling_fakten_melden: ["zwilling_fakten_melden('kompass', array['ln_fehlt'], $1::jsonb)", [J(FAKT)]],
  zwilling_vorwarnung_melden: ["zwilling_vorwarnung_melden()", []],
  zwilling_messung_stunden_setzen: ["zwilling_messung_stunden_setzen($1::jsonb)", [J([{ id: "kompass:ln_fehlt:bank", h: 22.5, schichten: 3 }])]],
  zwilling_prognose_schreiben: ["zwilling_prognose_schreiben('2026-12-28'::date, '{\"1\":450,\"2\":450}'::jsonb)", []],
  zwilling_mein_zwilling_spiegeln: ["zwilling_mein_zwilling_spiegeln()", []],
};
const stand = async () => new Map((await q("select relid::regclass::text t, (n_tup_ins + n_tup_upd + n_tup_del)::int n from pg_stat_xact_user_tables")).map((x) => [x.t, x.n]));
describe("perf:start_lesen_1223 · la base", () => {
  it("① les lectures ajoutées sont STABLE", async () => {
    const r = await q("select proname, provolatile::text v from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [[...START_LESER]]);
    expect(new Set(r.map((x) => x.proname))).toEqual(new Set(START_LESER)); expect(r.filter((x) => x.v === "v")).toEqual([]);
  });
  it("② les écritures des moteurs restent dans les tables du Zwilling", async () => {
    expect(Object.keys(RUFE).sort()).toEqual([...START_NUR_ZWILLING].sort()); const alle = {}, chef = KONTEN.find((k) => k.drole === "chefin");
    await q("select set_config('request.jwt.claims', $1, false)", [J({ sub: chef.id, role: "authenticated" })]);
    for (const n of Object.keys(RUFE)) {
      await db.exec("begin"); const vor = await stand(); await q("set local role authenticated"); const [sql, p] = RUFE[n]; const r = (await q(`select public.${sql} r`, p))[0].r; await q("reset role");
      alle[n] = [...(await stand())].filter(([t, z]) => z > (vor.get(t) || 0)).map(([t]) => t).sort(); expect(r, n).toBeTruthy(); await db.exec("commit");
    }
    for (const [n, t] of Object.entries(alle)) expect(t.filter((x) => !/^zwilling_/.test(x)), `${n} : ${t.join(", ")}`).toEqual([]);
    expect(alle.zwilling_fakten_melden).toContain("zwilling_fakten"); expect(alle.zwilling_prognose_schreiben.length).toBeGreaterThan(0); expect(alle.zwilling_messung_stunden_setzen.length).toBeGreaterThan(0);   // le relevé voit bien une écriture
  });
});
