// C2-VITESSE-SERVEUR (23.12.2026) · 20261223110000_planspiel_fassung_ablegen_1223, arbre entier sur PGlite. DONNÉES INVENTÉES.
//  La table de h95 est imitée d'après le contrat si l'arbre ne la porte pas encore ; les deux types possibles d'inhalt sont joués.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, SPALTEN } from "../m2-s-droits/_welt.js";
import { LEITUNG, BUERO } from "../../modules/planspielFassung/direkt/rechte.js";
import { FENSTER_LESER, OHNE_AUFTRAG, SCHREIBT_NUR_AUFTRAG } from "../../modules/planspielFassung/direkt/leseFenster.js";

// 20261223120000 (C2-PLAN-ABNAHME) : chaque compte a sa place « fassung.compte.droits » ; ces épreuves jouent donc une suite d'envois d'UN compte (les deux comptes : fassung-je-konto-pglite.test.js).
const NAME = "20261223110000_planspiel_fassung_ablegen_1223";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
let W;
const zeilen = async (f = "t") => (await W.query("select teil, inhalt::text inhalt, hinterlegt_am am from public.planspiel_fassung where split_part(fassung, '.', 1) = $1 order by teil", [f])).rows;
const legen = (wer, teile, vor = "0 seconds", f = "t") => als(W, wer, async () => (await W.query("select public.planspiel_fassung_ablegen($1, now() - $2::interval, $3::jsonb) r", [f, vor, JSON.stringify(teile)])).rows[0].r);
const tabelle = async (typ) => {
  await W.exec(`drop table if exists public.planspiel_fassung; create table public.planspiel_fassung (fassung text not null, teil text not null, inhalt ${typ} not null, hinterlegt_am timestamptz not null default now(), primary key (fassung, teil));
    alter table public.planspiel_fassung enable row level security; revoke all on public.planspiel_fassung from public, anon, authenticated; grant select on public.planspiel_fassung to authenticated;
    create policy bank_lesen on public.planspiel_fassung for select to authenticated using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv and p.drole::text in ('chefin', 'master')))`);
};
beforeAll(async () => { W = await weltAufbauen(); }, 240000);
afterAll(async () => { if (W) await W.close(); });

for (const typ of ["text", "jsonb"]) describe(`planspiel_fassung_ablegen · inhalt ${typ}`, () => {
  const roh = (s) => (typ === "text" ? s : JSON.stringify(s));
  it("das Büro (20261223149000), jedes Profil : jedes andere Konto 42501, nichts geschrieben", async () => {
    await tabelle(typ);
    const darf = [];
    for (const wer of SPALTEN) { const c = await code(legen(wer, { d1: "A" }, "0 seconds", "rolle-" + wer)); if (c === "ok") darf.push(wer); else expect(c, wer).toBe("42501"); }
    const buero = [...LEITUNG, ...BUERO].sort(); expect(darf.sort()).toEqual(buero);
    expect((await W.query("select distinct split_part(fassung, '.', 1) f from public.planspiel_fassung order by 1")).rows.map((x) => x.f)).toEqual(buero.map((p) => "rolle-" + p));
  });
  it("alles oder nichts, nie zurück, die Zeit der Lesung", async () => {
    await tabelle(typ);
    expect(await legen("chefin", { d1: "eins", d2: "zwei" }, "10 minutes")).toMatchObject({ ok: true, teile: 2 });
    let z = await zeilen(); expect(z.map((x) => x.inhalt)).toEqual([roh("eins"), roh("zwei")]); expect(Math.round((Date.now() - +z[0].am) / 6e4)).toBe(10);
    expect(await legen("chefin", { d1: "neu" })).toEqual({ ok: false, grund: "unvollstaendig" });
    expect(await legen("chefin", { d1: "alt", d2: "alt" }, "20 minutes")).toMatchObject({ ok: false, grund: "aelter" });
    expect((await zeilen()).map((x) => x.inhalt)).toEqual([roh("eins"), roh("zwei")]);
    expect(await legen("chefin", { d1: "neu", d2: "neu", d3: "drei" }, "1 minute")).toMatchObject({ ok: true, teile: 3 });
    z = await zeilen(); expect(z.map((x) => x.inhalt)).toEqual([roh("neu"), roh("neu"), roh("drei")]); expect(new Set(z.map((x) => +x.am)).size).toBe(1);
    // l'appareil avance de deux heures : ramené à l'heure du serveur
    expect(await legen("chefin", { d1: "v", d2: "v", d3: "v" }, "-2 hours")).toMatchObject({ ok: true }); expect(+(await zeilen())[0].am).toBeLessThanOrEqual(Date.now() + 1000);
    expect(await zeilen("andere")).toEqual([]);
  });
  it("ungültige Angaben : 22023, nichts geschrieben", async () => {
    await tabelle(typ);
    for (const [t, vor, f] of [[{}, "0 s", "t"], [{ d1: null }, "0 s", "t"], [{ d1: "" }, "0 s", "t"], [{ "d 1": "x" }, "0 s", "t"], [[1], "0 s", "t"], [{ d1: "x" }, "2 days", "t"], [{ d1: "x" }, "0 s", "a b"], [{ d1: "x" }, "0 s", ""]]) expect(await code(legen("chefin", t, vor, f)), JSON.stringify([t, vor, f])).toBe("22023");
    expect((await W.query("select count(*)::int n from public.planspiel_fassung")).rows[0].n).toBe(0);
  });
  it("direktes Schreiben bleibt zu ; das Lesen bleibt bei der Regel der Tabelle", async () => {
    await tabelle(typ); await legen("chefin", { d1: "A" });
    expect(await code(als(W, "chefin", () => W.query("update public.planspiel_fassung set fassung = 'x'")))).toBe("42501");
    const n = (wer) => als(W, wer, async () => (await W.query("select count(*)::int n from public.planspiel_fassung")).rows[0].n);
    expect([await n("chefin"), await n("master"), await n("teamleiter"), await n("ma")]).toEqual([1, 1, 0, 0]);
  });
});

describe("Pose, Inverse, Leser", () => {
  it("Pose zweimal, Inverse zweimal, ohne Tabelle", async () => {
    await W.exec("drop table if exists public.planspiel_fassung"); await W.exec(INV); await W.exec(INV); await W.exec(MIG); await W.exec(MIG);
    expect(await code(legen("chefin", { d1: "A" }))).toBe("42P01");
    const r = (await W.query("select has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') b, p.prosecdef d from pg_proc p where proname = 'planspiel_fassung_ablegen'")).rows;
    expect(r).toEqual([{ a: false, b: true, d: true }]);
  });
  it("jeder Leser des Lesefensters ist in der Datenbank da und schreibt keine Zeile", async () => {
    const r = (await W.query("select proname n, provolatile v, prosrc s from pg_proc where pronamespace = 'public'::regnamespace and proname = any($1)", [[...FENSTER_LESER]])).rows;
    expect([...new Set(r.map((x) => x.n))].sort()).toEqual([...FENSTER_LESER].sort());
    expect([...new Set(r.filter((x) => x.v === "v").map((x) => x.n))].sort()).toEqual(["kv_tabellen_lesen_versioniert", "netz_zwilling_verlauf"]);
    for (const x of r.filter((y) => y.v === "v")) expect(x.s, x.n).not.toMatch(/\b(insert\s+into|update\s+public|delete\s+from)\b/i);
  });
  it("die eine Ausnahme : die Funktion schreibt nur zwilling_auftraege, und kein behaltener Leser liest sie", async () => {
    const alle = new Map((await W.query("select proname n, string_agg(prosrc, chr(10)) s from pg_proc where pronamespace = 'public'::regnamespace group by 1")).rows.map((x) => [x.n, x.s]));
    const kette = (n) => { const g = new Set([n]), offen = [n]; while (offen.length) for (const m of (alle.get(offen.pop()) || "").matchAll(/public\.([a-z_0-9]+)\s*\(/g)) if (alle.has(m[1]) && !g.has(m[1])) { g.add(m[1]); offen.push(m[1]); } return [...g].map((x) => alle.get(x) || "").join("\n"); };
    for (const n of SCHREIBT_NUR_AUFTRAG) {
      expect(alle.has(n), n).toBe(true); expect([...new Set([...kette(n).matchAll(/\b(?:insert\s+into|update|delete\s+from)\s+(?:only\s+)?public\.([a-z_0-9]+)/gi)].map((m) => m[1]))], n).toEqual(["zwilling_auftraege"]);
    }
    const aus = (await W.query("select distinct p.proname n from pg_trigger t join pg_proc p on p.oid = t.tgfoid where t.tgrelid = 'public.zwilling_auftraege'::regclass and not t.tgisinternal")).rows.map((x) => x.n);
    for (const n of aus) expect(kette(n), n).not.toMatch(/\b(insert\s+into|update|delete\s+from)\s+public\./i);
    for (const n of OHNE_AUFTRAG) { expect(alle.has(n), n).toBe(true); expect(kette(n), n).not.toMatch(/zwilling_auftraege/); }
  });
});
