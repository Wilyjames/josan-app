// ============================================================
//  M2 (12.11.2026) — dokument_version_archivieren OHNE WARTEN
//  Migration 20261112431220_m2_dokument_version_archivieren_ohne_warten.sql,
//  Schalter read_from["dokumente:archiv_ohne_warten"] = "an".
//
//  ① EIN, Zeile von einer ANDEREN Transaktion gesperrt → {ok:false, grund:'beschaeftigt'}, ohne Fehler.
//     PGlite hat nur EINE Verbindung. Die « andere Transaktion » ist eine vorbereitete
//     Transaktion (PREPARE TRANSACTION) : sie hält ihre Zeilensperre, von der Sitzung gelöst,
//     bis ROLLBACK PREPARED — für den Sperrmanager eine andere Transaktion. Dafür startet die
//     Basis neu mit max_prepared_transactions > 0 (dumpDataDir → loadDataDir).
//     ROT unter AUS : nicht ausführbar in PGlite (eine wartende Sperre dreht im WASM-Prozess
//     endlos, lock_timeout feuert nicht) — gezeigt : die Zeile ist fremd gehalten (NOWAIT → 55P03)
//     und der AUS-Zweig sperrt ohne NOWAIT (er würde warten ; Prod : 57014 nach 8 s).
//  ② EIN + veraltet → nachzug_ausstehend, app_state unverändert (Version, md5).
//  ③ EIN, Normalfall → gleiche jsonb-Ergebnisse und gleicher Endzustand wie AUS.
//  ④ AUS = der Körper von heute : gleiche Ergebnisse wie die Basis OHNE die Migration ;
//     der Text des Körpers von 20261103171100 steht Wort für Wort im AUS-Zweig.
//  ⑤ EIN : dokumente_vorversionen_plan wird EINMAL gerufen (pg_stat_user_functions), AUS : zweimal.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261112431220_m2_dokument_version_archivieren_ohne_warten.sql";
const MIG = path.resolve(__dirname, "../../../supabase/migrations");
const ADM = "00000000-0000-4000-8000-0000000dd431";
const KEY = "state:dokumente";

const fiche = (id, wurzel, version, extra = {}) => ({
  id, wurzel, version, zustand: "Entwurf", erstelltAm: `2026-10-0${version}T08:00:00Z`, vorlage: "lnw", akte: "A", ...extra,
});
const LISTE = [
  fiche("a1v1", "a1", 1), fiche("a1v2", "a1", 2, { vorgaenger: "a1v1" }),
  fiche("b1v1", "b1", 1), fiche("b1v2", "b1", 2, { vorgaenger: "b1v1" }),
  fiche("c1v1", "c1", 1, { unterschriften: [{ von: "x", am: "2026-10-01" }] }), fiche("c1v2", "c1", 2, { vorgaenger: "c1v1" }),
  fiche("e1v1", "e1", 1),
];

let neu; // Basis MIT der Migration
let alt; // Basis OHNE die Migration (Prod heute)

const q = async (db, s, p) => (await db.query(s, p)).rows;

async function decor(db) {
  await q(db, "insert into auth.users (id, email) values ($1,'adm.431220@test') on conflict do nothing", [ADM]);
  await q(db, "insert into public.profiles (id, email, role, drole) values ($1,'adm.431220@test','disposition',$2) on conflict (id) do nothing", [ADM, ROLLE_ZU_DROLE.administrator]);
  await q(db, `insert into public.app_state (key, value, version) values ($1, $2, 50)
               on conflict (key) do update set value = excluded.value, version = 50`, [KEY, JSON.stringify(LISTE)]);
}

const schalter = (db, an) => an
  ? q(db, `update public.app_config set value = value || '{"dokumente:archiv_ohne_warten": "an"}'::jsonb where key = 'read_from'`)
  : q(db, "update public.app_config set value = value - 'dokumente:archiv_ohne_warten' where key = 'read_from'");

const stand = async (db) => (await q(db, "select version::int v, md5(value) m from public.app_state where key = $1", [KEY]))[0];

/** Der Aufruf des Clients (ADM, authenticated). Rend { r } ou { code }. */
async function arch(db, id, version) {
  await q(db, "select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADM, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    return { r: (await q(db, "select public.dokument_version_archivieren($1, $2, $3) r", [KEY, id, version]))[0].r };
  } catch (e) {
    return { code: e.code || "?", message: String(e.message).slice(0, 160) };
  } finally {
    await db.exec("reset role");
    await q(db, "select set_config('request.jwt.claims', '', false)");
  }
}

/** Dieselbe Folge auf einer Basis : Ergebnisse und Endzustand. */
async function folge(db) {
  const out = [];
  const v = async () => (await stand(db)).v;
  out.push(await arch(db, "a1v1", await v()));        // ok
  out.push(await arch(db, "c1v1", await v()));        // gehalten (unterschrift)
  out.push(await arch(db, "e1v1", await v()));        // gehalten (geltend)
  out.push(await arch(db, "zz", await v()));          // fiche_fehlt
  out.push(await arch(db, "b1v1", (await v()) - 1));  // kollision
  out.push(await arch(db, "b1v1", await v()));        // ok
  out.push(await arch(db, "", await v()));            // 22023
  out.push(await arch(db, "a1v2", null));             // 22023
  const ende = {
    app_state: await stand(db),
    versionen: await q(db, `select key, id, wurzel, vorgaenger, version, vorlage, akte, zustand, md5(daten_text) d, kv_version::int, lauf
                              from public.dokumente_versionen where key = $1 order by id`, [KEY]),
  };
  return { out, ende };
}

beforeAll(async () => {
  neu = await r32Base();
  await decor(neu);
  alt = await r32Base({ ohne: [MIGRATION] });
  await decor(alt);
}, 600000);
afterAll(async () => { await neu?.close(); await alt?.close(); });

describe("M2 431220 — dokument_version_archivieren ohne Warten", () => {
  it("④ AUS = der Körper von heute : gleiche Ergebnisse und gleicher Endzustand wie ohne Migration ; Text Wort für Wort", async () => {
    const a = await alt.clone(); const n = await neu.clone();
    const ohne = await folge(a);
    const mit = await folge(n);
    expect(ohne.out[0].r).toMatchObject({ ok: true, id: "a1v1" });
    expect(ohne.out[1].r).toMatchObject({ ok: false, grund: "gehalten", haltegrund: "unterschrift" });
    expect(ohne.out[2].r).toMatchObject({ ok: false, grund: "gehalten", haltegrund: "geltend" });
    expect(ohne.out[3].r).toMatchObject({ ok: false, grund: "fiche_fehlt" });
    expect(ohne.out[4].r).toMatchObject({ ok: false, grund: "kollision" });
    expect(ohne.out[5].r).toMatchObject({ ok: true, id: "b1v1" });
    expect(ohne.out[6].code).toBe("22023");
    expect(ohne.out[7].code).toBe("22023");
    expect(mit).toEqual(ohne);
    // der Text : der Körper von 20261103171100 steht unverändert im AUS-Zweig
    const quelle = fs.readFileSync(path.join(MIG, "20261103171100_lotb_dokumente_blob_nachzug.sql"), "utf8");
    const i = quelle.indexOf("create or replace function public.dokument_version_archivieren");
    const koerper = quelle.slice(quelle.indexOf("\nbegin\n", i) + 7, quelle.indexOf("\nend;\n$body$", i));
    expect(koerper.startsWith("  if p_key is null")).toBe(true);
    const src = (await q(n, "select prosrc from pg_proc where oid = 'public.dokument_version_archivieren(text,text,bigint)'::regprocedure"))[0].prosrc;
    const aus = src.slice(src.indexOf("  if not v_ein then\n"), src.indexOf("-- ---- Ende AUS ----"));
    expect(aus).toContain(koerper);
    // gleiche Signatur, Definer, search_path
    const meta = (await q(n, `select p.prosecdef, p.proconfig from pg_proc p where p.oid = 'public.dokument_version_archivieren(text,text,bigint)'::regprocedure`))[0];
    expect(meta.prosecdef).toBe(true);
    // C24 (18.12) : 20261216100900 (FIX-VITESSE, appliquée) ajoute work_mem=16MB à cette fonction, après le search_path.
    expect(meta.proconfig).toEqual(["search_path=public, pg_temp", "work_mem=16MB"]);
    await a.close(); await n.close();
  });

  it("③ EIN, Normalfall : gleiche Ergebnisse und gleicher Endzustand wie AUS", async () => {
    const aus = await neu.clone(); const ein = await neu.clone();
    await schalter(ein, true);
    const ra = await folge(aus);
    const re = await folge(ein);
    expect(re.out[0].r).toMatchObject({ ok: true, id: "a1v1", archiviert: 1 });
    expect(re).toEqual(ra);
    await aus.close(); await ein.close();
  });

  it("② EIN + veraltet → nachzug_ausstehend, app_state unverändert (Version, md5) ; AUS zieht in der Geste nach", async () => {
    for (const an of [true, false]) {
      const d = await neu.clone();
      await schalter(d, an);
      await q(d, `insert into public.dokumente_blob_stand (key, veraltet, seit) values ($1, true, now())
                  on conflict (key) do update set veraltet = true`, [KEY]);
      const vor = await stand(d);
      await q(d, "set track_functions = 'all'"); await q(d, "select pg_stat_reset()");
      const r = await arch(d, "a1v1", vor.v);
      await q(d, "select pg_stat_force_next_flush()");
      const geste = (await q(d, "select coalesce(sum(calls), 0)::int n from pg_stat_user_functions where funcname in ('dokumente_vor_ganzer_geste', 'dokumente_blob_nachziehen_intern')"))[0].n;
      const nach = await stand(d);
      if (an) {
        expect(r).toEqual({ r: { ok: false, grund: "nachzug_ausstehend" } });
        expect(nach).toEqual(vor);
        expect(geste).toBe(0);
        expect((await q(d, "select veraltet from public.dokumente_blob_stand where key = $1", [KEY]))[0].veraltet).toBe(true);
      } else {
        // ROT unter AUS : die Geste ruft dokumente_vor_ganzer_geste und den Nachzug
        expect(r.r?.grund).not.toBe("nachzug_ausstehend");
        expect(geste).toBeGreaterThanOrEqual(2);
      }
      await d.close();
    }
  });

  it("⑤ EIN : dokumente_vorversionen_plan EINMAL gerufen ; AUS : zweimal", async () => {
    const zaehlen = async (an) => {
      const d = await neu.clone();
      await schalter(d, an);
      await q(d, "set track_functions = 'all'"); await q(d, "select pg_stat_reset()");
      const r = await arch(d, "a1v1", (await stand(d)).v);
      await q(d, "select pg_stat_force_next_flush()");
      const n = (await q(d, "select coalesce(sum(calls), 0)::int n from pg_stat_user_functions where funcname = 'dokumente_vorversionen_plan'"))[0].n;
      await d.close();
      return { r, n };
    };
    const ein = await zaehlen(true);
    const aus = await zaehlen(false);
    expect(ein.r.r).toMatchObject({ ok: true, id: "a1v1" });
    expect(aus.r.r).toMatchObject({ ok: true, id: "a1v1" });
    expect(aus.n).toBe(2);
    expect(ein.n).toBe(1);
  });

  it("① EIN, Zeile von einer anderen (vorbereiteten) Transaktion gesperrt → beschaeftigt, ohne Fehler ; AUS sperrt ohne NOWAIT", async () => {
    const quelle = await neu.clone();
    const tar = await quelle.dumpDataDir();
    await quelle.close();
    const d = new PGlite({ loadDataDir: tar, extensions: { pgcrypto }, startParams: [...PGlite.defaultStartParams, "-c", "max_prepared_transactions=4"] });
    await d.waitReady;
    expect((await q(d, "show max_prepared_transactions"))[0].max_prepared_transactions).toBe("4");
    const vor = await stand(d);
    // die ANDERE Transaktion : sperrt die Zeile und wird vorbereitet (hält die Sperre ohne Sitzung)
    await d.exec(`begin; select 1 from public.app_state where key = '${KEY}' for update; prepare transaction 'm2_halter';`);
    expect((await q(d, "select count(*)::int n from pg_prepared_xacts where gid = 'm2_halter'"))[0].n).toBe(1);

    // ROT unter AUS — NICHT AUSGEFÜHRT, und warum : PGlite ist EIN WASM-Prozess ohne Zeitgeber.
    // Eine wartende Sperre dreht dort endlos (gemessen : 100 % CPU > 10 min, lock_timeout = 300 ms
    // feuert nie), denn niemand ausser der wartenden Sitzung könnte die Sperre lösen. Gezeigt wird
    // stattdessen : (a) die Zeile ist von einer ANDEREN Transaktion gehalten (ein NOWAIT des
    // Superusers scheitert mit 55P03) ; (b) der AUS-Zweig nimmt die Sperre ohne NOWAIT (UPDATE,
    // und unter veraltet FOR UPDATE im Nachzug) — er würde warten, in Prod bis 57014 (8 s).
    let gehalten = null;
    await d.exec("begin");
    try { await q(d, `select 1 from public.app_state where key = '${KEY}' for update nowait`); } catch (e) { gehalten = e.code; }
    await d.exec("rollback");
    expect(gehalten).toBe("55P03");
    const src = (await q(d, "select prosrc from pg_proc where oid = 'public.dokument_version_archivieren(text,text,bigint)'::regprocedure"))[0].prosrc;
    const ausZweig = src.slice(src.indexOf("  if not v_ein then\n"), src.indexOf("-- ---- Ende AUS ----"));
    expect(ausZweig).toMatch(/update public\.app_state a/);
    expect(ausZweig).not.toMatch(/nowait/i);

    // EIN : sofort beschaeftigt, kein Fehler
    await schalter(d, true);
    const ein = await arch(d, "a1v1", vor.v);
    expect(ein).toEqual({ r: { ok: false, grund: "beschaeftigt" } });

    await d.exec("rollback prepared 'm2_halter'");
    expect(await stand(d)).toEqual(vor);
    // die Sperre ist weg : dieselbe Geste geht durch
    const frei = await arch(d, "a1v1", vor.v);
    expect(frei.r).toMatchObject({ ok: true, id: "a1v1" });
    await d.close();
  }, 300000);
});
