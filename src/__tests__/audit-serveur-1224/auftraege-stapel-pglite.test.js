// ============================================================
//  AUDIT-SERVEUR (24.12.2026, compte 4, SRV2) · 20261224007700_auftraege_stapel_1224 (PGlite, arbre entier, monde de banc).
//   ① créer en lot = créer un par un (même réponse, même ligne), dans l'ordre reçu ; un ordre refusé n'arrête pas les autres ; ② clore et réserver en un appel =
//      les deux appels ; une fausse marque ne clôt rien et n'empêche pas la suite ; ③ LE STOPP mis entre deux ordres arrête le suivant ; ④ clé éteinte, Mitarbeiter,
//      sans compte : refusé ; plus de 100 : refusé ; ⑤ pose, rejeu, inverse.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224007700_auftraege_stapel_1224.sql"), INV = lies("supabase/rollback/20261224007700_auftraege_stapel_1224_inverse.sql");
const N = "projekte.ablauf.nachtragKreislauf"; let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (drole, sql, p = []) => {
  const id = drole && KONTEN.find((k) => k.drole === drole).id;
  await q("select set_config('request.jwt.claims', $1, false)", [id ? JSON.stringify({ sub: id, role: "authenticated" }) : ""]); await db.exec(`set role ${id ? "authenticated" : "anon"}`);
  try { return (await q(`select ${sql} r`, p))[0].r; } catch (e) { return e.code; } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
};
const schalter = (o) => db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const ordre = (k, m = {}) => ({ geste: "g", ablauf: N, schritt: "projekte.mehrleistungAlsNachtrag", entwurf: { a: k }, stufe: 2, schluessel: `st-${k}`, ...m });
const ohne = (r) => { return JSON.stringify({ ...r, id: 0, erstellt_am: 0, einspruch_bis: 0 }).replace(/st-[a-z]+-/g, "st-"); };
const faellig = (ids) => q("update public.zwilling_auftraege set status = 'faellig' where id = any ($1::uuid[])", [ids]);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(MIG);
  await schalter({ "zwilling:regler_1213": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "vernetzung:auto_max_1217": "an", "planspiel:eingestellt_real_1221": "an", "vernetzung:wirkung_projekte_1217": "an" });
  await db.exec(lies("supabase/migrations/20261223421000_projekte_auto_stufen.sql"));   // les niveaux des projets s'écrivent sous leur clé
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224007700 : les ordres du Zwilling en moins d'appels", () => {
  it("① créer en lot", async () => {
    const l = ["c", "a", "b"], einzeln = [];
    for (const k of l) einzeln.push(await als("chefin", "public.zwilling_auftrag_anlegen($1, $2, $3, $4, $5, $6)", ["g", N, "projekte.mehrleistungAlsNachtrag", JSON.stringify({ a: k }), 2, `st-eins-${k}`]));
    const stapel = await als("chefin", "public.zwilling_auftraege_anlegen_1224($1)", [JSON.stringify([...l.map((k) => ordre(k, { schluessel: `st-lot-${k}` })), ordre("x", { stufe: 9 }), ordre("y", { stufe: "zwei" }), ordre("c", { schluessel: "st-lot-c" })])]);
    expect(stapel.length).toBe(6); expect(stapel.slice(0, 3).map(ohne)).toEqual(einzeln.map(ohne)); expect(stapel[3]).toMatchObject({ fehler: true, code: "22023" }); expect(stapel[4]).toMatchObject({ fehler: true, code: "22P02" });
    expect(stapel[5]).toMatchObject({ id: stapel[0].id, neu: false }); expect((await q("select count(*)::int n from public.zwilling_auftraege where schluessel like 'st-lot-%'"))[0].n).toBe(3); expect(await als("chefin", "public.zwilling_auftraege_anlegen_1224('[]')")).toEqual([]);
  }, 60000);
  it("② clore et réserver, ③ Stopp entre deux ordres", async () => {
    const ids = (await als("chefin", "public.zwilling_auftraege_anlegen_1224($1)", [JSON.stringify(["1", "2", "3", "4"].map((k) => ordre(k)))])).map((x) => x.id); await faellig(ids);
    const w = (f, n) => als("chefin", "public.zwilling_auftrag_weiter_1224($1, $2)", [f && JSON.stringify(f), n]);
    const eins = await w(null, ids[0]); expect(eins.fertig).toBe(null); expect(eins.naechste).toMatchObject({ reserviert: true, mal: 1, wiederholt: false, auftrag: { id: ids[0] } });
    const zwei = await w({ id: ids[0], marke: eins.naechste.marke, ok: true, ergebnis: { x: 1 } }, ids[1]); expect(zwei.fertig).toMatchObject({ id: ids[0], status: "ausgefuehrt" }); expect(zwei.naechste).toMatchObject({ reserviert: true });
    const falsch = await w({ id: ids[1], marke: eins.naechste.marke, ok: true }, ids[2]); expect(falsch.fertig).toMatchObject({ fehler: true, code: "PT409" }); expect(falsch.naechste).toMatchObject({ reserviert: true });
    expect((await q("select status from public.zwilling_auftraege where id = $1", [ids[1]]))[0].status).toBe("faellig");
    expect(await w({ id: ids[0], marke: eins.naechste.marke, ok: true }, ids[1])).toMatchObject({ fertig: { status: "ausgefuehrt" }, naechste: { reserviert: false, grund: "laeuft" } });   // rejoué ; pris ailleurs
    // ③ le Stopp : la même réponse que la porte d'aujourd'hui, au même moment
    const d = (await q("select pg_get_functiondef('public.zwilling_stopp_haelt(public.zwilling_auftraege)'::regprocedure) d"))[0].d;
    await db.exec("create or replace function public.zwilling_stopp_haelt(a public.zwilling_auftraege) returns boolean language sql stable as 'select true'");
    expect(await w({ id: ids[2], marke: falsch.naechste.marke, ok: false }, ids[3])).toMatchObject({ fertig: { status: "fehler" }, naechste: { reserviert: false, grund: "stopp" } }); await db.exec(d);
  }, 60000);
  it("③b la marque choisie par l'app : une réponse perdue se redemande, sans « wiederholt » ; ni à un autre, ni après un Stopp", async () => {
    const ids = (await als("chefin", "public.zwilling_auftraege_anlegen_1224($1)", [JSON.stringify(["m1", "m2"].map((k) => ordre(k)))])).map((x) => x.id); await faellig(ids);
    const M = "11111111-1111-4111-8111-111111111111", w = (r, n, m, f = null) => als(r, "public.zwilling_auftrag_weiter_1224($1, $2, 120, $3)", [f && JSON.stringify(f), n, m]);
    const eins = await w("chefin", ids[0], M); expect(eins.naechste).toMatchObject({ reserviert: true, marke: M, mal: 1, wiederholt: false });
    const nochmal = await w("chefin", ids[0], M); expect(nochmal.naechste).toMatchObject({ reserviert: true, marke: M, mal: 1, wiederholt: false }); expect(Object.keys(nochmal.naechste).sort()).toEqual(Object.keys(eins.naechste).sort()); expect(nochmal.naechste.auftrag).toEqual(eins.naechste.auftrag);
    expect((await w("master", ids[0], M)).naechste).toMatchObject({ reserviert: false, grund: "laeuft" }); expect((await w("chefin", ids[0], "22222222-2222-4222-8222-222222222222")).naechste).toMatchObject({ reserviert: false, grund: "laeuft" });
    await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 minute' where id = $1", [ids[0]]); expect((await w("chefin", ids[0], M)).naechste).toMatchObject({ reserviert: true, mal: 1, wiederholt: false });   // expirée, reprise par la même app
    const d = (await q("select pg_get_functiondef('public.zwilling_stopp_haelt(public.zwilling_auftraege)'::regprocedure) d"))[0].d;
    await db.exec("create or replace function public.zwilling_stopp_haelt(a public.zwilling_auftraege) returns boolean language sql stable as 'select true'"); expect((await w("chefin", ids[0], M)).naechste).toEqual({ reserviert: false, grund: "stopp" }); await db.exec(d);
    const zu = await w("chefin", ids[1], "33333333-3333-4333-8333-333333333333", { id: ids[0], marke: M, ok: true }); expect(zu).toMatchObject({ fertig: { status: "ausgefuehrt" }, naechste: { reserviert: true } }); expect((await w("chefin", ids[0], M)).naechste).toMatchObject({ reserviert: false, grund: "schon" });
    await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 minute' where id = $1", [ids[1]]); expect((await w("chefin", ids[1], M)).naechste).toMatchObject({ reserviert: true, marke: M, mal: 2, wiederholt: true });   // une autre tentative : comme aujourd'hui
  }, 60000);
  it("④ fermé comme les portes d'aujourd'hui", async () => {
    for (const r of [null, "mitarbeiter"]) for (const s of ["public.zwilling_auftrag_weiter_1224(null, null)", "public.zwilling_auftraege_anlegen_1224('[]')"]) expect(await als(r, s), `${r} ${s}`).toBe("42501");
    expect(await als("chefin", "public.zwilling_auftraege_anlegen_1224((select jsonb_agg(i) from generate_series(1, 101) i))")).toBe("22023");
    await schalter({ "vernetzung:ausfuehrer_1217": "aus" }); expect(await als("chefin", "public.zwilling_auftrag_weiter_1224(null, null)")).toBe("55000"); expect(await als("chefin", "public.zwilling_auftraege_anlegen_1224('[]')")).toBe("55000"); await schalter({ "vernetzung:ausfuehrer_1217": "an" });
  }, 60000);
  it("⑤ pose, rejeu, inverse", async () => {
    const st = () => q("select proname, md5(prosrc) m, proacl::text a from pg_proc where proname in ('zwilling_auftrag_weiter_1224', 'zwilling_auftraege_anlegen_1224') order by 1"); const v = await st(); expect(v.length).toBe(2);
    await db.exec(MIG); expect(await st()).toEqual(v); await db.exec(INV); await db.exec(INV); expect(await st()).toEqual([]); await db.exec(MIG); expect(await st()).toEqual(v);
  }, 60000);
});
