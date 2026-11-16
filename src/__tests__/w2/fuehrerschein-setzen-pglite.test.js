// ============================================================
//  DOKUMENTE & BEFÄHIGUNGEN (27.10.2026) — le Fuhrpark pose le permis au lieu
//  (migration 20261028010000, `befaehigung_fuehrerschein_setzen`).
//   ① fuhrpark : pose le permis d'un homme, la pièce entre (type ajouté s'il
//     manque), les autres pièces et le reste du bloc ne bougent pas, journal ;
//   ② fuhrpark : met à jour la MÊME pièce (pas de doublon) ; le même permis
//     reposé n'écrit rien ;
//   ③ fuhrpark n'écrit pas state:verwaltung en entier (RLS) : aucune autre
//     pièce, aucun autre type, aucun remplacement du bloc ;
//   ④ mitarbeiter (et un rôle sans le droit) : refusé, rien n'est écrit ;
//   ⑤ la version attendue n'est plus la bonne : refusé, rien n'est écrit ;
//   ⑥ le droit est nommé (sonder.fuehrerschein_pflegen), semé sur fuhrpark.write (+ geschaeftsfuehrung, 308000).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const SUB = "00000000-0000-4000-8000-00000000f5a1";
async function als(rolle, fn) {
  const claims = JSON.stringify({ sub: SUB, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const block = async () => { const r = (await q("select value, version from public.app_state where key = 'state:verwaltung'"))[0]; return { v: JSON.parse(r.value), version: Number(r.version) }; };
const setzen = (rolle, args) => als(rolle, async () => (await q(
  "select public.befaehigung_fuehrerschein_setzen($1, $2, $3, $4, $5, $6, $7) r",
  [args.ma, args.nummer ?? null, args.klasse ?? null, args.bis ?? null, args.privat ?? false, args.von ?? null, args.erwartet ?? null]))[0].r);
const journal = async () => (await q("select aktion, ref_text, vorher, nachher, payload from public.event_log where quelle_key = 'befaehigung_fuehrerschein' order by id"));

const ANDERE = { id: "d-g25", mitarbeiterId: "m1", typId: "t-g25", ablaufAm: "2027-02-01", pruefung: { status: "geprueft", wer: "V", am: "2026-01-01" } };
const VERWALTUNG = {
  dokumentTypen: [{ id: "t-g25", name: "G25", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] }],
  maDokumente: [ANDERE],
  schulungen: [{ id: "s1" }], urlaubKonto: { m1: 30 },
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 7)
           on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(VERWALTUNG)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Dokumente & Befähigungen · le Fuhrpark pose le permis au lieu", () => {
  it("⑥ le droit est nommé, semé sur les rôles fuhrpark.write, pas ailleurs", async () => {
    const mit = (await q("select rolle::text r from public.role_permissions where permission = 'sonder.fuehrerschein_pflegen' order by 1")).map((z) => z.r);
    const fw = (await q("select rolle::text r from public.role_permissions where permission = 'fuhrpark.write' order by 1")).map((z) => z.r);
    // 11.11.2026 (DECISIONS-1111 n° 30, migration 20261111308000) : la Geschäftsführung s'ajoute, seule.
    expect(mit).toEqual([...new Set([...fw, "geschaeftsfuehrung"])].sort());
    expect(mit).toContain("fuhrpark");
    expect(mit).not.toContain("mitarbeiter");
    const src = (await q("select prosrc from pg_proc where proname = 'befaehigung_fuehrerschein_setzen'"))[0].prosrc;
    expect(src).toContain("authorize('sonder.fuehrerschein_pflegen')");
    expect(src).not.toMatch(/aktuelle_rollen|jwt_rolle|user_role/);   // aucune liste de rôles
    expect((await q("select prosecdef, proconfig from pg_proc where proname = 'befaehigung_fuehrerschein_setzen'"))[0])
      .toMatchObject({ prosecdef: true, proconfig: ["search_path=public, pg_temp"] });
  });

  it("① fuhrpark pose le permis : la pièce entre, le reste ne bouge pas, journal", async () => {
    const r = await setzen("fuhrpark", { ma: "m1", nummer: "  B-11 ", klasse: "BE", bis: "2030-05-01", privat: true, von: "Fuhrpark Probe" });
    expect(r.geschrieben).toBe(true);
    const b = await block();
    expect(b.version).toBe(8);
    expect(b.v.maDokumente).toHaveLength(2);
    expect(b.v.maDokumente[0]).toEqual(ANDERE);
    expect(b.v.maDokumente[1]).toMatchObject({ id: "dok-fs-m1", mitarbeiterId: "m1", typId: "typ-fuehrerschein", ablaufAm: "2030-05-01",
      fuehrerschein: { nummer: "B-11", klasse: "BE", privatAuto: true }, pruefung: { status: "geprueft", wer: "Fuhrpark Probe" },
      quelle: { art: "fuhrpark", id: "m1" } });
    expect(b.v.dokumentTypen.map((t) => t.id)).toEqual(["t-g25", "typ-fuehrerschein"]);
    expect(b.v.dokumentTypen[1]).toEqual({ id: "typ-fuehrerschein", name: "Führerschein", kategorie: "schein", pflicht: false,
      voraussetzungFuerFunktionen: [], warnungTage: [60, 30, 7] });
    expect(b.v.dokumentTypen[0]).toEqual(VERWALTUNG.dokumentTypen[0]);
    expect(b.v.schulungen).toEqual(VERWALTUNG.schulungen);
    expect(b.v.urlaubKonto).toEqual(VERWALTUNG.urlaubKonto);
    const j = await journal();
    expect(j).toHaveLength(1);
    expect(j[0]).toMatchObject({ aktion: "fuehrerschein_gesetzt", ref_text: "m1", vorher: null, nachher: "2030-05-01",
      payload: { dokId: "dok-fs-m1", nummer: "B-11", klasse: "BE", neu: true } });
  });

  it("② la même pièce se met à jour, sans doublon ; le même permis reposé n'écrit rien", async () => {
    await setzen("fuhrpark", { ma: "m1", nummer: "B-12", klasse: "BE", bis: "2031-01-01", privat: true });
    let b = await block();
    expect(b.version).toBe(9);
    expect(b.v.maDokumente.filter((d) => d.typId === "typ-fuehrerschein")).toHaveLength(1);
    expect(b.v.maDokumente[1]).toMatchObject({ id: "dok-fs-m1", ablaufAm: "2031-01-01", fuehrerschein: { nummer: "B-12" } });
    expect(b.v.dokumentTypen.filter((t) => t.id === "typ-fuehrerschein")).toHaveLength(1);
    const r = await setzen("fuhrpark", { ma: "m1", nummer: "B-12", klasse: "BE", bis: "2031-01-01", privat: true });
    expect(r.geschrieben).toBe(false);
    b = await block();
    expect(b.version).toBe(9);
    const j = await journal();
    expect(j).toHaveLength(2);
    expect(j[1].payload).toMatchObject({ nummerVorher: "B-11", nummer: "B-12", neu: false });
    expect(j[1]).toMatchObject({ vorher: "2030-05-01", nachher: "2031-01-01" });
  });

  it("③ fuhrpark n'écrit pas le bloc lui-même : ni autre pièce, ni autre type, ni remplacement", async () => {
    const vorher = await block();
    const ersetzt = { dokumentTypen: [], maDokumente: [{ ...ANDERE, ablaufAm: "2099-01-01" }] };
    await als("fuhrpark", async () => {
      expect(await fehler(q("update public.app_state set value = $1 where key = 'state:verwaltung'", [JSON.stringify(ersetzt)]))
        ?? "0").toBeTruthy();
      expect(await fehler(q("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value",
        [JSON.stringify(ersetzt)]))).not.toBeNull();
    });
    expect(await block()).toEqual(vorher);
    // la fonction n'a pas de champ « type » : elle ne sait poser QUE le permis
    const args = (await q("select pg_get_function_arguments(oid) a from pg_proc where proname = 'befaehigung_fuehrerschein_setzen'"))[0].a;
    expect(args).not.toMatch(/typ|value|dokument/i);
  });

  it("④ mitarbeiter et un rôle sans le droit : refusé, rien n'est écrit", async () => {
    const vorher = await block();
    for (const rolle of ["mitarbeiter", "verwaltung"]) {
      expect(await fehler(setzen(rolle, { ma: "m1", nummer: "X", bis: "2040-01-01" })), rolle).toMatch(/Keine Berechtigung/);
    }
    expect(await block()).toEqual(vorher);
    expect(await journal()).toHaveLength(2);
  });

  it("⑤ la version attendue a bougé : refusé, rien n'est écrit", async () => {
    const vorher = await block();
    expect(await fehler(setzen("fuhrpark", { ma: "m2", nummer: "B-2", bis: "2030-01-01", erwartet: vorher.version - 1 })))
      .toMatch(/inzwischen geändert/);
    expect(await fehler(setzen("fuhrpark", { ma: "m2", bis: "31.12.2030" }))).toMatch(/JJJJ-MM-TT/);
    expect(await fehler(setzen("fuhrpark", { ma: " " }))).toMatch(/Mitarbeiter wählen/);
    expect(await block()).toEqual(vorher);
    const r = await setzen("fuhrpark", { ma: "m2", nummer: "B-2", bis: "2030-01-01", erwartet: vorher.version });
    expect(r).toMatchObject({ geschrieben: true, version: vorher.version + 1 });
  });
});
