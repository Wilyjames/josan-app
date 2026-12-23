// SRV3-GRUND (23.12.2026) · 20261223651000 : la cloche « Dokument läuft ab » de la nuit, même résultat, sans le carré. DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261223651000_dok_ablauf_schnell_1223.sql");
const INV = lies("supabase/rollback/20261223651000_dok_ablauf_schnell_1223_inverse.sql");
let W, db;
const q = (s, p) => W.q(s, p);
const TAG = "2026-12-23";
// un tirage fixe (mulberry32) : mêmes mondes à chaque passage
const wuerfel = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tag = (n) => new Date(Date.UTC(2026, 11, 23 + n)).toISOString().slice(0, 10);
function monde(saat) {
  const r = wuerfel(saat), aus = (l) => l[Math.floor(r() * l.length)];
  const typen = [...Array.from({ length: 8 }, (_, i) => ({ id: "t" + i, name: aus(["Bahnarzt", "Erste Hilfe", "", "Sipo"]) + i, warnungTage: aus([[60, 30, 7], [30, 7], [], [14.5], "9", null, [90, "x"]]) })),
    { id: "t1", name: "Doppelt", warnungTage: [45] }, { id: "t2", name: "ohne Stufen" }, { name: "ohne id", warnungTage: [30] }, { id: 7, name: "Zahl", warnungTage: [30] }, "kaputt", null];
  const docs = Array.from({ length: 140 }, (_, i) => ({ id: aus(["d" + i, "d" + i, "d" + i, "d" + (i % 9), i, null]), mitarbeiterId: aus(["srv3-1", "srv3-2", "srv3-3", "srv3-lang-ä", "srv3-weg", "", null, 5]), typId: aus(["t0", "t1", "t2", "t3", "t4", "t5", "t6", "t7", "gibtsnicht", 7, null, undefined]),
    ablaufAm: aus([tag(Math.floor(r() * 110) - 40), tag(Math.floor(r() * 110) - 40), tag(Math.floor(r() * 40)), tag(3) + "T23:30:00Z", tag(3) + "T10:00", "2027", "quatsch", "", null]), createdAt: aus(["2026-07-01T10:00:00Z", "2026-09-01T10:00:00Z", "2026-09-02", "", null]),
    pruefung: aus([null, { status: "geprueft" }, { status: "geprueft" }, { status: "unklar" }, { status: 3 }, "x"]), pruefungOffenSeit: aus([null, null, "2026-12-01"]), deletedAt: aus([null, null, null, null, "2026-10-01"]) }));
  docs.splice(3, 0, "kaputt", null, [1]);
  return { dokumentTypen: typen, maDokumente: docs, schulungen: [] };
}
const legen = async (v) => {   // le magasin directement : les gardes d'écriture (D5) ne laisseraient pas passer les formes abîmées que la LECTURE doit supporter
  await db.exec("alter table public.app_state disable trigger user");
  await q("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
  await db.exec("alter table public.app_state enable trigger user");
};
const soll = async () => (await q("select s.* from public.dok_ablauf_ma_soll($1::date) s", [TAG]));
/** ce que la nuit fait, puis tout est annulé : le rendu et les lignes d'avis */
const nacht = async () => {
  await db.exec("begin");
  try {
    const r = (await q("select public.dok_ablauf_ma_glocken($1::date) r", [TAG]))[0].r;
    const z = await q("select an, typ, prioritaet, titel, text, ziel, daten, quelle_id, zurueckgezogen_am is null as offen from public.notifications where typ = 'dokument_ablauf' order by quelle_id, an, empfaenger_id");
    return { r, z };
  } finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  W = await welt(); db = W.db;
  const ma = ["srv3-1", "srv3-2", "srv3-3", "srv3-lang-ä"];
  for (const [i, k] of ma.entries()) {
    const u = `00000000-0000-4000-8000-00000053300${i}`;
    await q("insert into public.mitarbeiter (name, source_key) values ($1, $2)", ["Bank Person " + i, k]);
    await q("insert into auth.users (id, email) values ($1, $2)", [u, `srv3-${i}@bank.test`]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', $3, true) on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id, role = 'mitarbeiter'", [u, `srv3-${i}@bank.test`, k]);
  }
}, 900000);
afterAll(async () => { await db?.close(); });

describe("20261223651000 · même Soll, mêmes avis", () => {
  it("douze mondes tirés, formes abîmées comprises : lignes, ordre, avis et retraits identiques", async () => {
    let zeilen = 0, weg = 0;
    for (let s = 1; s <= 12; s++) {
      await legen(monde(s));
      await db.exec(INV); const a = { s: await soll(), n: await nacht() };
      await db.exec(MIG); const b = { s: await soll(), n: await nacht() };
      expect(b).toEqual(a);
      expect(a.n.r.lauf).toBe("gelaufen");
      zeilen += a.s.length;
      // des avis en place, puis un autre monde : le retrait doit être le même
      await q("select public.dok_ablauf_ma_glocken($1::date)", [TAG]);
      await legen(monde(s + 100));
      await db.exec(INV); const c = await nacht();
      await db.exec(MIG); const d = await nacht();
      expect(d).toEqual(c);
      weg += c.r.zurueckgezogen;
    }
    expect(zeilen).toBeGreaterThan(20);
    expect(weg).toBeGreaterThan(5);
  }, 120000);
  it("source illisible : ni envoi ni retrait, comme avant", async () => {
    await legen({ maDokumente: "keine Liste" });
    expect((await nacht()).r).toMatchObject({ lauf: "quelle_unlesbar" });
  });
  it("rejouable ; corps inconnu : rien de changé ; droits inchangés", async () => {
    await db.exec(MIG);
    const md5 = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.dok_ablauf_ma_soll(date)'::regprocedure"))[0].m;
    const neu = await md5();
    await db.exec("create or replace function public.dok_ablauf_ma_glocken(p_heute date default null) returns jsonb language sql as $$ select '{}'::jsonb $$");
    await db.exec(MIG);
    expect((await q("select public.dok_ablauf_ma_glocken() r"))[0].r).toEqual({});
    await db.exec(INV);
    expect(await md5()).not.toBe(neu);
    await db.exec(MIG);
    expect(await md5()).toBe(neu);
    for (const r of ["anon", "authenticated"]) expect((await q("select has_function_privilege($1, 'public.dok_ablauf_ma_soll(date)', 'execute') x", [r]))[0].x).toBe(false);
  });
});
