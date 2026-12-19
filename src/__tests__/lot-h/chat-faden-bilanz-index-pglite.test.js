// ============================================================
//  03.11.2026 · LOT H — chat_faden_bilanz (20261103177000) : la RLS sur les
//  clés demandées, plus sur toute la table — LE MÊME BILAN.
//   ① l'ancienne fonction (20261030390200, rejouée sous un autre nom) et la
//     nouvelle rendent EXACTEMENT les mêmes lignes : 16 rôles, avec et sans
//     p_mich, avec et sans dédoublonnage, fils variés (doublons d'id, clé
//     demandée deux fois, fragments, clés absentes, hors chat:konv:%, valeurs
//     cassées) ;
//   ② la porte ne change pas : SECURITY INVOKER, STABLE, anon refusé,
//     une seule fonction, rejouable.
//  Les chiffres (Prod 440 → 23–30 ms, Staging 1 034–1 084 → 45–49 ms) sont
//  dans l'en-tête de la migration et le rapport du lot. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const ALT = "20261030390200_ext32_chat_faden_bilanz.sql";
const NEU = "20261103177000_lot_h_chat_faden_bilanz_index.sql";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000f77${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const K = (id) => "chat:konv:" + id;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const msg = (id, ts, extra = {}) => ({ id, ts, text: "t" + id, vonName: "M1 Muster", vonId: "ma1", gelesenVon: [], ...extra });
const FAEDEN = {
  a_lohn_m1: { messages: [msg("1", "1"), msg("2", "2", { vonRolle: "lohn", vonName: "Büro", vonId: "gf", gelesenVon: ["ma1"] }), msg("3", "3"), msg("3", "3"), null,
    msg("", "4"), msg(0, "5"), msg("4", "6", { gelesenVon: "gf,xy" }), msg("5", "7", { vonId: 7 })], archiviertAm: "2026-10-28T13:00Z", archiviertVon: "gf" },
  "b_baustelle-x_b1": { messages: [msg("f1", "1"), msg("f2", "2", { vonId: "gf" })] },
  "b_baustelle-x_b1_frag": { messages: [msg("f2", "2", { gelesenVon: ["gf"] }), msg("f3", "3", { vonName: "—" })] },
  "e_einsatz_1": { messages: Array.from({ length: 40 }, (_, i) => msg("e" + (i % 30), String(i), { gelesenVon: i % 3 ? ["gf"] : [], vonRolle: i % 4 ? null : "dispo" })) },
  leer: { messages: [] },
  kaputt: { messages: "nein" },
  ohne: { titel: "x" },
};
const GRUPPEN = [["a_lohn_m1"], ["b_baustelle-x_b1", "b_baustelle-x_b1_frag"], ["fehlt"], ["leer"], ["kaputt"], ["fehlt", "b_baustelle-x_b1_frag"],
  ["e_einsatz_1", "a_lohn_m1", "e_einsatz_1"], ["ohne"], ["a_lohn_m1", "b_baustelle-x_b1_frag", "e_einsatz_1"]].map((g) => g.map(K));
GRUPPEN.push(["state:lot-h-chat", K("leer")]);   // hors chat:konv:% : ignoré, comme avant

beforeAll(async () => {
  db = await r32Base();
  // l'ancienne fonction, telle que 20261030390200 la pose, sous un autre nom
  const alt = readFileSync(`supabase/migrations/${ALT}`, "utf8").replaceAll("public.chat_faden_bilanz(", "public.chat_faden_bilanz_alt(");
  await db.exec(alt);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.loth@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.loth@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (const [id, store] of Object.entries(FAEDEN))
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 5) on conflict (key) do update set value = excluded.value", [K(id), JSON.stringify(store)]);
  await db.query("insert into public.app_state (key, value) values ('state:lot-h-chat', '{\"messages\":[1]}') on conflict (key) do nothing");
  for (let i = 0; i < 60; i++) await db.query("insert into public.app_state (key, value) values ($1, '[]') on conflict (key) do nothing", ["state:lot-h-fuell-" + i]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const lauf = (fn, mich, dedup) => q(`select * from public.${fn}($1::jsonb, $2, $3) order by gruppe`, [JSON.stringify(GRUPPEN), mich, dedup]);

describe("LOT H — chat_faden_bilanz : même bilan, index d'abord", () => {
  it("① 16 rôles × p_mich (gf, ma1, null) × dédoublonnage : ancienne == nouvelle, ligne pour ligne", async () => {
    let lesend = 0, zeilen = 0;
    for (const r of ROLLEN) {
      for (const mich of ["gf", "ma1", null]) {
        for (const dedup of [true, false]) {
          const [a, n] = await als(r, async () => [await lauf("chat_faden_bilanz_alt", mich, dedup), await lauf("chat_faden_bilanz", mich, dedup)]);
          expect(n, `${r} mich=${mich} dedup=${dedup}`).toEqual(a);
          zeilen += a.length;
          if (a.length && mich === "gf" && dedup) lesend++;
        }
      }
    }
    expect(lesend, "aucun rôle ne lit un fil").toBeGreaterThan(0);
    expect(zeilen).toBeGreaterThan(0);
    // service (sans RLS) : identique aussi
    expect(await lauf("chat_faden_bilanz", "gf", true)).toEqual(await lauf("chat_faden_bilanz_alt", "gf", true));
  });
  it("② même porte : invoker, STABLE, anon refusé, une seule fonction, rejouable", async () => {
    expect((await q("select provolatile v, prosecdef s from pg_proc where proname = 'chat_faden_bilanz'"))[0]).toEqual({ v: "s", s: false });
    expect((await q("select has_function_privilege('anon', 'public.chat_faden_bilanz(jsonb, text, boolean)', 'execute') d"))[0].d).toBe(false);
    expect((await q("select has_function_privilege('authenticated', 'public.chat_faden_bilanz(jsonb, text, boolean)', 'execute') d"))[0].d).toBe(true);
    await db.exec(__anwenden(() => readFileSync(`supabase/migrations/${NEU}`, "utf8")));
    expect((await q("select count(*)::int n from pg_proc where proname = 'chat_faden_bilanz'"))[0].n).toBe(1);
    expect(await lauf("chat_faden_bilanz", "gf", true)).toEqual(await lauf("chat_faden_bilanz_alt", "gf", true));
  });
});
