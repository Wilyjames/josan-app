// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P08 : app_state_datei_meta (20261030390000).
//   ① 16 rôles : la RPC rend EXACTEMENT les clés file:% que le rôle lit par un
//     SELECT direct sur app_state (même RLS, aucun droit en plus ni en moins) ;
//   ② ce qu'elle rend : name/typ/groesse/sha256, jamais la data URL ;
//   ③ anon ne l'exécute pas ; elle n'écrit rien ; une clé hors file:% n'est
//     pas rendue ; 200 clés au plus ; rejouable.
//  ROUGE SANS LA MIGRATION (EXT32_META_OHNE=1). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030390000_ext32_datei_meta.sql";
const OHNE = process.env.EXT32_META_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e32${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const DATA = "data:application/pdf;base64," + "Q".repeat(5000);
const KEYS = ["file:ext32-a", "file:ext32-b", "file:ext32-c"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext32@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext32@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (const [j, k] of KEYS.entries())
    await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
      [k, JSON.stringify({ name: `Pièce ${j}.pdf`, type: "application/pdf", data: DATA, sha256: "ab".repeat(32) })]);
  await db.query("insert into public.app_state (key, value) values ('state:ext32-kein-file', '{\"name\":\"x\"}') on conflict (key) do nothing");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-32 P08 — app_state_datei_meta", () => {
  it("① 16 rôles : la RPC rend exactement ce que le SELECT direct laisse lire", async () => {
    const urteil = {};
    for (const r of ROLLEN) {
      const direkt = await als(r, () => q("select key from public.app_state where key = any($1) order by key", [KEYS]));
      const err = await fehler(als(r, () => q("select key from public.app_state_datei_meta($1) order by key", [KEYS])));
      expect(err, `${r} : la RPC lève`).toBeNull();
      const meta = await als(r, () => q("select key from public.app_state_datei_meta($1) order by key", [KEYS]));
      expect(meta.map((z) => z.key), r).toEqual(direkt.map((z) => z.key));
      urteil[r] = direkt.length;
    }
    // Le banc doit éprouver la RLS, pas la contourner : au moins un rôle lit les pièces.
    expect(Object.values(urteil).some((n) => n === KEYS.length), JSON.stringify(urteil)).toBe(true);
  });
  it("② name/typ/groesse/sha256, jamais la data URL", async () => {
    const z = (await als("administrator", () => q("select * from public.app_state_datei_meta($1) order by key", [KEYS])))[0];
    expect(Object.keys(z).sort()).toEqual(["groesse", "key", "name", "sha256", "typ"]);
    expect(z).toMatchObject({ key: "file:ext32-a", name: "Pièce 0.pdf", typ: "application/pdf", sha256: "ab".repeat(32) });
    expect(Number(z.groesse)).toBe(DATA.length);
    expect(JSON.stringify(z)).not.toContain("base64");
  });
  it("③ anon refusé ; hors file:% ignoré ; 200 clés au plus ; rien d'écrit ; rejouable", async () => {
    expect((await q("select has_function_privilege('anon', 'public.app_state_datei_meta(text[])', 'execute') d"))[0].d).toBe(false);
    expect(await als("administrator", () => q("select key from public.app_state_datei_meta(array['state:ext32-kein-file'])"))).toEqual([]);
    const viele = Array.from({ length: 250 }, (_, i) => (i === 230 ? KEYS[0] : "file:leer" + i));
    expect(await als("administrator", () => q("select key from public.app_state_datei_meta($1)", [viele]))).toEqual([]);
    expect((await q("select provolatile v, prosecdef s from pg_proc where proname = 'app_state_datei_meta'"))[0]).toEqual({ v: "s", s: false });
    await db.exec(__anwenden(() => readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    expect((await q("select count(*)::int n from pg_proc where proname = 'app_state_datei_meta'"))[0].n).toBe(1);
  });
});
