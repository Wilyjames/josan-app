// ============================================================
//  AUDIT-SERVEUR (24.12.2026, compte 4, SRV2) · 20261224007900_auftraege_lesen_einmal_1224 (PGlite, arbre entier, monde de banc).
//   ① 400 ordres au hasard (Ablauf, pas, geste, état, qui a décidé, qui a créé) : l'ancienne liste, gardée sous un autre nom, et la nouvelle, au même octet,
//      pour chaque profil, chaque choix d'états, clés allumées et éteintes ; ② vernetzung_auftrag_zeile = la ligne de base + qui décide ; la ligne de base est
//      fermée à l'app ; ③ pose, rejeu, inverse.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224007900_auftraege_lesen_einmal_1224.sql"), INV = lies("supabase/rollback/20261224007900_auftraege_lesen_einmal_1224_inverse.sql");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async (f) => (await q(`select pg_get_functiondef('public.${f}'::regprocedure) d`))[0].d;
const schalter = (o) => db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(lies("supabase/rollback/20261224015800_plaene_behalten_zwei_1224_inverse.sql")); await db.exec(INV);
  await db.exec((await def("zwilling_auftraege_lesen(text[])")).replace("public.zwilling_auftraege_lesen(", "public.alt_auftraege_lesen(")); await db.exec(MIG); await db.exec("grant execute on function public.alt_auftraege_lesen(text[]) to authenticated");
  await schalter({ "zwilling:regler_1213": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, erstellt_am, erstellt_von, entschieden_von)
    select case when i % 7 = 0 then 'v2dossier:' else 'st:' end || i, (array['g1', 'lohn.freigeben', 'projekte.rechnung', 'g4'])[1 + h % 4],
           case when h % 5 > 0 then (array(select id from public.tagesbericht_ablaeufe order by id))[1 + h % 40] end, case when h % 3 = 0 then 'folge_' || (1 + h % 4) end, jsonb_build_object('n', i), 2 + h % 3,
           (array['vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler', 'ausgefuehrt', 'ausgefuehrt', 'abgelehnt', 'rueckgaengig'])[1 + (h / 7) % 9], now() - make_interval(mins => i / 2),
           ($1::uuid[])[1 + (h / 11) % 16], case when h % 2 = 0 then ($1::uuid[])[1 + (h / 13) % 16] end
      from (select i, ('x' || left(md5(i::text), 7))::bit(28)::int h from generate_series(1, 400) i) x`, [KONTEN.map((k) => k.id)]);
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224007900 : qui décide, demandé une fois par geste", () => {
  it("① la même liste, au même octet, pour chaque profil", async () => {
    const arten = new Set(); let n = 0;
    for (const ja of ["an", "aus"]) {
      await schalter({ "zwilling:ja_nur_zustaendige_1223": ja });
      for (const k of [...KONTEN.map((x) => x.id), "00000000-0000-4000-8000-0000000fffff", ""]) for (const st of [null, ["ausgefuehrt"], ["wartet_ja", "fehler", "faellig"], []]) {
        const r = []; for (const f of ["alt_auftraege_lesen", "zwilling_auftraege_lesen"]) {
          await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [k ? JSON.stringify({ sub: k, role: "authenticated" }) : ""]); await db.exec("set local role authenticated");
          try { r.push((await q(`select public.${f}($1)::text r`, [st]))[0].r); } catch (e) { r.push(`fehler ${e.code}`); } await db.exec("rollback");
        }
        expect(r[1], `${ja} ${k} ${st}`).toBe(r[0]); n++;
        for (const x of ["darf_entscheiden\": true", "darf_entscheiden\": false", "darf_rueckgaengig\": true", "darf_rueckgaengig\": false", "Das entscheidet: ", "fehler 42501"]) if (r[0].includes(x)) arten.add(x);
      }
    }
    expect(n).toBe(144); expect(arten.size).toBeGreaterThanOrEqual(5); expect([...arten]).toEqual(expect.arrayContaining(["darf_entscheiden\": false", "darf_rueckgaengig\": false"]));
  }, 300000);
  it("② la ligne d'un ordre n'a pas changé ; la ligne de base est fermée", async () => {
    await schalter({ "zwilling:ja_nur_zustaendige_1223": "an" }); await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[5].id, role: "authenticated" })]);
    expect((await q("select count(*)::int n from public.zwilling_auftraege a where public.vernetzung_auftrag_zeile(a) is distinct from public.vernetzung_auftrag_basis_1224(a) || public.zwilling_ja_zeile(a)"))[0].n).toBe(0);
    expect((await q("select has_function_privilege('authenticated', 'public.vernetzung_auftrag_basis_1224(public.zwilling_auftraege)', 'execute') a, has_function_privilege('anon', 'public.vernetzung_auftrag_basis_1224(public.zwilling_auftraege)', 'execute') b"))[0]).toEqual({ a: false, b: false });
  }, 60000);
  it("③ pose, rejeu, inverse", async () => {
    const st = () => q("select proname, md5(pg_get_functiondef(oid)) m, proacl::text a from pg_proc where proname in ('zwilling_auftraege_lesen', 'vernetzung_auftrag_zeile', 'vernetzung_auftrag_basis_1224') order by 1"), neu = await st();
    await db.exec(MIG); expect(await st()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect((await st()).length).toBe(2); expect((await def("zwilling_auftraege_lesen(text[])")).replace("zwilling_auftraege_lesen(", "x(")).toBe((await def("alt_auftraege_lesen(text[])")).replace("alt_auftraege_lesen(", "x("));
    await db.exec(MIG); expect(await st()).toEqual(neu);
  }, 60000);
});
