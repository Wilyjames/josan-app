// ============================================================
//  A.mig · 14.11.2026 · train 42 · E3/E4 — 20261113433660 (ZEILE-C « Blob aus », greffes), 433670 (liste de
//  libération)  (433680 : banc e4-azkeinstellungen-zeilen).
//   ① AUS (aucune marque) : table vide ; un domaine KERN s'écrit et se lit comme avant (blob non gelé) ;
//      schreib_zeile_an / lies_zeile_an inchangés sans clé ;
//   ② garde : sans les trois clés → {ok:false, grund:'schalter'} ; liste de libération (433670) ;
//   ③ AN (marque posée par le propriétaire) : les deux interrupteurs sont vrais ; une écriture à côté de la porte
//      laisse le blob GELÉ et suit en DELTA dans les lignes ; collision → PT409 (jamais 40001) ;
//   ⑤ rejeu des trois fichiers : une greffe par fonction ; droits (propriétaire seul, anon jamais).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, als, code } from "../m2-s-droits/_welt.js";

const lies = (v) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", v), "utf8");
const M660 = () => lies("20261115100400_e3_zeile_c_blob_aus.sql");   // ex-20261113433660 (renumérotée 15.11, M4 20nz)
const M670 = () => lies("20261115100410_e3_blob_aus_freigabe.sql");   // ex-20261113433670
const D = "azkkorrektur";
const K = "state:azkkorrektur";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const rf = (k, w) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [k])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [k, w]));
const wert = async () => (await eins("select value from public.app_state where key = $1", [K]))?.value;
const schreiben = (v) => db.query(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now()`, [K, v]);

beforeAll(async () => {
  db = await weltAufbauen();
}, 600000);

describe("E3/E4 · 433660/433670/433680 · Blob aus (inerte)", () => {
  it("① AUS : aucune marque ; le domaine s'écrit comme avant ; interrupteurs inchangés", async () => {
    expect((await eins("select count(*)::int n from public.kv_blob_aus")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.kv_zeilen_domaenen where domaene = $1", [D])).n).toBe(1);
    const a = JSON.stringify([{ id: "k1", minuten: 30 }]);
    await schreiben(a);
    expect(await wert()).toBe(a);
    const b = JSON.stringify([{ id: "k1", minuten: 45 }]);
    await schreiben(b);
    expect(await wert()).toBe(b);   // pas gelé
    const s = await eins("select public.schreib_zeile_an($1) s, public.lies_zeile_an($1) l", [D]);
    expect(s).toEqual({ s: false, l: false });
    const r = await eins("select quelle, grund from public.kv_zeilen_lesen(array[$1])", [K]);
    expect(r).toEqual({ quelle: "blob", grund: "aus" });
  });

  it("② garde : sans les clés → schalter ; liste de libération de 433670", async () => {
    expect((await eins("select public.kv_blob_aus_setzen($1) r", [D])).r).toMatchObject({ ok: false, grund: "schalter" });
    expect((await eins("select count(*)::int n from public.kv_blob_aus")).n).toBe(0);
    expect((await eins("select public.kv_blob_aus_hindernis('fuelreq') h")).h).toMatch(/Write-Skew/);
    expect((await eins("select public.kv_blob_aus_hindernis('lohn') h")).h).toMatch(/nicht geprueft/);
    expect((await eins("select public.kv_blob_aus_hindernis('gibtsnicht') h")).h).toBe("nicht angemeldet");
    await rf(`kvs:${D}`, "dual");
    expect((await eins("select public.kv_blob_aus_hindernis($1) h", [D])).h).toMatch(/dual\/tables/);
    await rf(`kvs:${D}`, null);
    expect((await eins("select public.kv_blob_aus_hindernis($1) h", [D])).h).toBe(null);   // libéré, aucune garde vive
  });

  it("③ AN (marque) : interrupteurs vrais ; blob gelé, lignes en delta ; collision PT409 ; retrait", async () => {
    const alt = await wert();
    await db.query("insert into public.kv_blob_aus (domaene) values ($1)", [D]);   // geste du propriétaire (banc)
    try {
      expect(await eins("select public.schreib_zeile_an($1) s, public.lies_zeile_an($1) l", [D])).toEqual({ s: true, l: true });
      const neu = JSON.stringify([{ id: "k1", minuten: 45 }, { id: "k2", minuten: 10 }]);
      await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [K, neu]);
      expect(await wert()).toBe(alt);   // GELÉ
      const z = await q("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null order by eintrag_id", [K]);
      expect(z.map((x) => x.eintrag_id)).toContain("k2");
      // collision : k1 a changé dans les lignes depuis le gel ; un écrivain qui part du blob gelé le réécrit
      await db.query("update public.kv_zeilen set daten = '{\"id\":\"k1\",\"minuten\":99}'::jsonb where schluessel = $1 and eintrag_id = 'k1'", [K]);
      const c = await code(db.query("update public.app_state set value = $2, version = version + 1 where key = $1",
        [K, JSON.stringify([{ id: "k1", minuten: 50 }])]));
      expect(c).toBe("PT409");
    } finally {
      await db.query("update public.kv_blob_aus set aufgehoben_am = now() where domaene = $1 and aufgehoben_am is null", [D]);   // banc : marque LEVÉE (v2, jamais de DELETE)
    }
    expect(await eins("select public.schreib_zeile_an($1) s, public.lies_zeile_an($1) l", [D])).toEqual({ s: false, l: false });
    const b = JSON.stringify([{ id: "k9" }]);
    await schreiben(b);
    expect(await wert()).toBe(b);   // sans marque : de nouveau comme avant
  });

  it("④bis v2 SANS DELETE (M4 13:18Z) : kv_blob_aus_zurueck LÈVE la marque (aufgehoben_am, journal), ne supprime rien ; une marque levée est ignorée ; aucune table ne perd de ligne", async () => {
    const tabellen = async () => {
      const t = (await q(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
         where n.nspname = 'public' and c.relkind = 'r' order by 1`)).map((r) => r.relname);
      const o = {};
      for (const x of t) o[x] = (await eins(`select count(*)::int n from public."${x}"`)).n;
      return o;
    };
    await db.query("insert into public.kv_blob_aus (domaene) values ($1)", [D]);   // geste du propriétaire (banc)
    expect((await eins("select public.kv_blob_aus_an($1) a", [D])).a).toBe(true);
    const vor = await tabellen();
    const j0 = (await eins("select count(*)::int n from public.event_log where typ = 'kv.blob_aus.aufgehoben'")).n;
    const r = (await eins("select public.kv_blob_aus_zurueck($1) r", [D])).r;
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const nach = await tabellen();
    for (const [t, n] of Object.entries(vor)) expect([t, nach[t] >= n]).toEqual([t, true]);   // aucune ligne supprimée nulle part
    expect(nach.kv_blob_aus).toBe(vor.kv_blob_aus);                                          // la marque reste, levée
    expect((await eins("select count(*)::int n from public.kv_blob_aus where domaene = $1 and aufgehoben_am is null", [D])).n).toBe(0);
    expect((await eins("select count(*)::int n from public.event_log where typ = 'kv.blob_aus.aufgehoben'")).n).toBe(j0 + 1);
    expect((await eins("select public.kv_blob_aus_an($1) a", [D])).a).toBe(false);          // levée = ignorée
    expect(await eins("select public.schreib_zeile_an($1) s, public.lies_zeile_an($1) l", [D])).toEqual({ s: false, l: false });
    await db.query("insert into public.kv_blob_aus (domaene) values ($1)", [D]);              // une nouvelle marque reste possible (index des marques ouvertes)
    expect((await eins("select public.kv_blob_aus_an($1) a", [D])).a).toBe(true);
    await db.query("update public.kv_blob_aus set aufgehoben_am = now() where domaene = $1 and aufgehoben_am is null", [D]);
    const txt = M660().replace(/--[^\n]*/g, "");
    expect(txt).not.toMatch(/\bdelete\s+from\b/i);
  });

  it("⑤ rejeu : une greffe par fonction ; droits", async () => {
    await db.exec(M660()); await db.exec(M670()); await db.exec(M660());
    for (const f of ["schreib_zeile_an(text)", "lies_zeile_an(text)", "kv_zeilen_form_trg()", "kv_zeilen_lesen(text[])", "kv_zeilen_setzen(text,jsonb,jsonb)"]) {
      const d = (await eins(`select pg_get_functiondef('public.${f}'::regprocedure) d`)).d;
      expect([f, d.split("433660 E3").length - 1]).toEqual([f, 1]);
    }
    expect((await eins("select public.kv_blob_aus_hindernis('lohn') h")).h).toMatch(/nicht geprueft/);
    expect((await eins("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_99y_kv_blob_aus'")).n).toBe(1);
    const fn = ["kv_blob_aus_setzen(text)", "kv_blob_aus_zurueck(text)", "kv_blob_aus_reparieren(text)", "kv_zeilen_wert_intern(text)",
      "kv_blob_aus_hindernis(text)", "kv_blob_aus_trg()", "kv_blob_aus_form_aus_zeilen(text,text,public.kv_zeilen_domaenen,jsonb)"];
    const x = await q(`select f, bool_or(has_function_privilege(r, 'public.' || f, 'EXECUTE')) e
      from unnest($1::text[]) f, unnest(array['anon', 'authenticated']) r group by f order by f`, [fn]);
    expect(x.filter((z) => z.e).map((z) => z.f)).toEqual([]);
    for (const f of ["kv_blob_aus_an(text)", "kv_zeilen_wert(text)"]) {
      expect((await eins(`select has_function_privilege('anon', 'public.${f}', 'EXECUTE') e`)).e).toBe(false);
    }
    expect(await als(db, "anon", () => code(db.query("select public.kv_blob_aus_an('x')")))).toBe("42501");
    expect(await als(db, "chefin", () => code(db.query("select * from public.kv_blob_aus")))).toBe("42501");
    expect(await als(db, "chefin", () => code(db.query("select public.kv_blob_aus_setzen('azkkorrektur')")))).toBe("42501");
  });

  // A.mig 15.11 (M4 20nz) : 20261115100300 (porte des lignes directe, en prod) refait kv_zeilen_lesen avec l'ancre 2
  // DEUX fois ; E3 (désormais 20261115100400, APRÈS 100300) greffe les deux. Sous Blob aus, une lecture qui ne peut
  // pas se faire en lignes rend « fehler » (jamais le blob gelé), par le chemin direct comme par l'ancien.
  const lesen = () => als(db, "chefin", async () => (await db.query("select quelle, grund from public.kv_zeilen_lesen(array[$1])", [K])).rows[0]);
  it("⑥ Blob aus AN : forme manquante → fehler ; ligne qui s'écarte → fehler (chemin direct de 100300 compris)", async () => {
    const v = JSON.stringify([{ id: "f1", minuten: 5 }, { id: "f2", minuten: 6 }]);
    await schreiben(v);
    await db.query("insert into public.kv_blob_aus (domaene) values ($1)", [D]);   // geste du propriétaire (banc)
    try {
      expect((await eins("select public.lies_zeile_an($1) l", [D])).l).toBe(true);
      await db.query("select public.kv_zeilen_rueckfuellen($1, true)", [D]);
      await db.query("update public.kv_zeilen set daten = null where schluessel = $1 and eintrag_id not in ('f1', 'f2')", [K]);   // restes des cas ③/④ : effacés (UPDATE, jamais DELETE)
      await db.query("select public.kv_zeilen_form_rueckfuellen($1)", [D]);
      expect(await lesen()).toEqual({ quelle: "zeilen", grund: null });
      const f0 = (await eins("select kv_version from public.kv_zeilen_form where schluessel = $1", [K])).kv_version;
      await db.query("update public.kv_zeilen_form set kv_version = -1 where schluessel = $1", [K]);   // forme en retard
      expect(await lesen()).toEqual({ quelle: "fehler", grund: "form" });
      await db.query("update public.kv_zeilen_form set kv_version = $2 where schluessel = $1", [K, f0]);
      const d0 = (await eins("select daten from public.kv_zeilen where schluessel = $1 and eintrag_id = 'f2'", [K])).daten;
      await db.query("update public.kv_zeilen set daten = '{\"id\":\"f2\",\"minuten\":7}'::jsonb where schluessel = $1 and eintrag_id = 'f2'", [K]);   // ligne trafiquée
      expect(await lesen()).toEqual({ quelle: "fehler", grund: "abweichung" });
      await db.query("update public.kv_zeilen set daten = $2 where schluessel = $1 and eintrag_id = 'f2'", [K, d0]);
      const def = (await eins("select pg_get_functiondef('public.kv_zeilen_lesen(text[])'::regprocedure) d")).d;
      expect(def.split("grund := 'abweichung'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if;").length - 1).toBe(2);
      expect(def.split("grund := 'abweichung'; return next; continue;").length - 1).toBe(0);
    } finally {
      await db.query("update public.kv_blob_aus set aufgehoben_am = now() where domaene = $1 and aufgehoben_am is null", [D]);   // marque LEVÉE, jamais de DELETE
    }
  });
});
