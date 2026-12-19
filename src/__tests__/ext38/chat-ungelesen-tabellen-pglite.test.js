// ============================================================
//  EXT-38 · 28.10.2026 — Audit 26.10 P11 côté tables : chat_ungelesen_tabellen (20261030391000).
//   ① 16 rôles : pour chaque fil, le compte de la RPC == celui des deux requêtes
//     d'aujourd'hui (`tables.bilanz` : letzte_lesung_am du lecteur, puis COUNT
//     autor_id <> uid et created_at > lesung), jouées par le même rôle (même RLS) ;
//   ② cas de bord : lecture jamais posée, auteur NULL, ses propres messages,
//     message à l'instant même de la lecture, fil archivé lu par la supervision,
//     fil étranger, uuid inconnu, doublons, NULL ;
//   ③ anon refusé ; sans lecteur 0 ; bornes ; STABLE, invoker ; rien d'écrit ; rejouable.
//  ROUGE SANS LA MIGRATION (EXT38_OHNE=1). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030391000_ext38_chat_ungelesen_tabellen.sql";
const OHNE = process.env.EXT38_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e38${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const kv = (i) => `00000000-0000-4000-8000-00000038c0${String(i).padStart(2, "0")}`;
const FREMD = "00000000-0000-4000-8000-00000038ffff";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
// La référence : les deux requêtes de `tables.bilanz` (chat/repository.js), telles que PostgREST les traduit.
async function heute(id, sub) {
  const t = await q("select letzte_lesung_am from public.konversation_teilnehmer where konversation_id = $1 and profil_id = $2", [id, sub]);
  const seit = t[0] && t[0].letzte_lesung_am;
  const z = seit
    ? await q("select count(*)::int n from public.nachrichten where konversation_id = $1 and autor_id <> $2 and created_at > $3", [id, sub, seit])
    : await q("select count(*)::int n from public.nachrichten where konversation_id = $1 and autor_id <> $2", [id, sub]);
  return z[0].n;
}
const rpc = (ids) => q("select konversation_id, ungelesen from public.chat_ungelesen_tabellen($1::uuid[]) order by konversation_id", [ids]);
const KONVS = [0, 1, 2, 3, 4, 5].map(kv);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext38@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext38@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  // Comme sur Supabase (droit par défaut) : `authenticated` appelle auth.uid() ; le décor PGlite ne le donne pas.
  await db.exec("grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;");
  await db.exec("set session_replication_role = replica");   // décor : sans triggers (auteur forcé, garde d'archive)
  const typen = ["schicht", "gruppe", "direkt", "schicht", "gruppe", "schicht"];
  for (const [i, id] of KONVS.entries())
    await db.query("insert into public.konversationen (id, typ, status) values ($1, $2, $3)", [id, typen[i], i === 3 ? "archiviert" : "aktiv"]);
  // Participants : chaque rôle d'indice pair dans les fils 0–2, impair dans 1, 4 ; lectures variées (dont jamais).
  const lesung = ["2026-10-28T09:00Z", null, "2026-10-28T10:00Z"];
  for (const [i] of ROLLEN.entries()) {
    const faeden = i % 2 ? [1, 4] : [0, 1, 2];
    for (const f of faeden) await db.query("insert into public.konversation_teilnehmer (konversation_id, profil_id, letzte_lesung_am) values ($1, $2, $3)",
      [KONVS[f], uid(i), lesung[(i + f) % 3]]);
  }
  // Messages : auteurs variés (rôles, NULL), avant/après/au moment des lectures.
  const zeiten = ["2026-10-28T08:00Z", "2026-10-28T09:00Z", "2026-10-28T09:30Z", "2026-10-28T10:00Z", "2026-10-28T11:00Z"];
  for (const [f, id] of KONVS.entries()) for (const [z, ts] of zeiten.entries()) {
    const autor = (f + z) % 4 === 0 ? null : uid((f * 3 + z) % ROLLEN.length);
    await db.query("insert into public.nachrichten (konversation_id, autor_id, text, created_at) values ($1, $2, $3, $4)", [id, autor, `m${f}.${z}`, ts]);
  }
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-38 P11 tables — chat_ungelesen_tabellen", () => {
  it("① 16 rôles : la RPC == les deux requêtes de tables.bilanz, fil par fil (même RLS)", async () => {
    const ids = [...KONVS, FREMD];
    let mitZaehler = 0;
    for (const r of ROLLEN) {
      const sub = SUB[r];
      const erwartet = [];
      for (const id of ids) erwartet.push({ konversation_id: id, ungelesen: await als(sub, () => heute(id, sub)) });
      erwartet.sort((a, b) => a.konversation_id.localeCompare(b.konversation_id));
      const z = await als(sub, () => rpc(ids));
      expect(z, r).toEqual(erwartet);
      mitZaehler += erwartet.filter((e) => e.ungelesen > 0).length;
    }
    expect(mitZaehler, "aucun badge non nul : le décor ne prouve rien").toBeGreaterThan(5);
  });
  it("② doublons et NULL : une ligne par uuid distinct ; un fil étranger compte 0", async () => {
    const sub = SUB[ROLLEN[0]];
    const z = await als(sub, () => q("select konversation_id, ungelesen from public.chat_ungelesen_tabellen($1::uuid[])", [[KONVS[0], KONVS[0], null, FREMD]]));
    expect(z.map((x) => x.konversation_id).sort()).toEqual([KONVS[0], FREMD].sort());
    expect(z.find((x) => x.konversation_id === FREMD).ungelesen).toBe(0);
  });
  it("③ anon refusé ; sans lecteur 0 ; bornes ; STABLE, invoker ; rien d'écrit ; rejouable", async () => {
    expect((await q("select has_function_privilege('anon', 'public.chat_ungelesen_tabellen(uuid[])', 'execute') d"))[0].d).toBe(false);
    expect((await q("select has_function_privilege('authenticated', 'public.chat_ungelesen_tabellen(uuid[])', 'execute') d"))[0].d).toBe(true);
    const ohneLeser = await rpc(KONVS);
    expect(ohneLeser.every((x) => x.ungelesen === 0)).toBe(true);
    const viele = Array.from({ length: 201 }, (_, i) => (i === 0 ? KONVS[0] : `00000000-0000-4000-8000-0000003${String(i).padStart(5, "0")}`));
    expect(await als(SUB[ROLLEN[0]], () => rpc(viele))).toEqual([]);
    expect((await q("select provolatile v, prosecdef s from pg_proc where proname = 'chat_ungelesen_tabellen'"))[0]).toEqual({ v: "s", s: false });
    const vorher = (await q("select count(*)::int n, max(letzte_lesung_am)::text m from public.konversation_teilnehmer"))[0];
    await als(SUB[ROLLEN[1]], () => rpc(KONVS));
    expect((await q("select count(*)::int n, max(letzte_lesung_am)::text m from public.konversation_teilnehmer"))[0]).toEqual(vorher);
    await db.exec(__anwenden(() => readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    expect((await q("select count(*)::int n from pg_proc where proname = 'chat_ungelesen_tabellen'"))[0].n).toBe(1);
  });
});
