// ============================================================
//  R3.4 (27.10.2026) — 20261029160420 : la garde des documents du MA en temps
//  linéaire. Staging (compte Sakra) : statement timeout sur state:dokumente ;
//  la garde W4 était quadratique (un balayage de la liste neuve par document,
//  la liste rendue recopiée à chaque document).
//   ① MÊME RÉSULTAT que la garde d'avant (chargée ici sous un autre nom, mot
//     pour mot depuis 20261027035900), cas par cas : rien changé, signature à
//     son id, signature d'un autre, Umlauf, Entscheidung/Verlauf à son nom ou
//     non, Rückmeldung, « unterschrieben », champs interdits, ordre changé,
//     doublons d'id, document ajouté/retiré, forme fausse, liste vide ;
//   ② LE TEMPS : 2000 documents, un seul signé — la nouvelle sous 1 s et sous
//     le quart de l'ancienne, même résultat (ROUGE SANS LE CORRECTIF) ;
//   ③ de bout en bout : un MA signe par dokument_setzen sur 2000 documents
//     (garde trg_15, miroir) en moins d'1 s.
//     Mesuré (PGlite) : 300 documents 391 → 31 ms ; 1000 documents 2128 → 78 ms
//     (R34_N pour une autre taille).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ID = "ma-r34", NAME = "anna muster";
const neu = (alt, n) => q("select public.app_state_ma_dokumente($1::jsonb, $2::jsonb, $3, $4) r", [JSON.stringify(alt), JSON.stringify(n), ID, NAME]).then((r) => r[0].r);
const vorher = (alt, n) => q("select public.r34_ma_dokumente_vorher($1::jsonb, $2::jsonb, $3, $4) r", [JSON.stringify(alt), JSON.stringify(n), ID, NAME]).then((r) => r[0].r);

const dok = (i, extra = {}) => ({ id: "dok-" + i, version: 1, zustand: "gesendet", felder: { a: { wert: "w" + i }, text: "x".repeat(1500) },
  umlauf: [], unterschriften: [], entscheidungen: [], verlauf: [{ von: "Dispo", aktion: "angelegt" }], ...extra });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // la garde d'AVANT, mot pour mot, sous un autre nom
  const w4 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql"), "utf8");
  const a = w4.indexOf("create or replace function public.app_state_ma_dokumente(");
  const e = w4.indexOf("end $function$;", a) + "end $function$;".length;
  await db.exec(w4.slice(a, e).replace("public.app_state_ma_dokumente(", "public.r34_ma_dokumente_vorher("));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const SIG = { maId: ID, name: "Anna Muster", am: "2026-10-27T20:00:00Z" };
const FREMD = { maId: "ma-andere", name: "Bert", am: "2026-10-27T20:00:00Z" };

describe("20261029160420 · app_state_ma_dokumente linéaire", () => {
  it("① même résultat que la garde d'avant, cas par cas", async () => {
    const alt = [dok(1), dok(2), dok(3, { rueckmeldung: null })];
    const faelle = {
      unveraendert: alt,
      signatur_eigen: [dok(1), dok(2, { unterschriften: [SIG], zustand: "unterschrieben", geaendertAm: "2026-10-27", ausgabe: { an: "x" } }), dok(3, { rueckmeldung: null })],
      signatur_fremd: [dok(1, { unterschriften: [FREMD] }), dok(2), dok(3, { rueckmeldung: null })],
      umlauf_eigen: [dok(1, { umlauf: [{ art: "geoeffnet", maId: ID }] }), dok(2), dok(3, { rueckmeldung: null })],
      verlauf_name: [dok(1, { verlauf: [{ von: "Dispo", aktion: "angelegt" }, { von: " Anna  Muster ", aktion: "gelesen" }] }), dok(2), dok(3, { rueckmeldung: null })],
      entscheidung_fremd: [dok(1, { entscheidungen: [{ von: "Bert", wahl: "ok" }] }), dok(2), dok(3, { rueckmeldung: null })],
      rueckmeldung_eigen: [dok(1), dok(2), dok(3, { rueckmeldung: { von: "Anna Muster", text: "ok" }, ausgabe: { kanal: "app" } })],
      rueckmeldung_fremd: [dok(1), dok(2), dok(3, { rueckmeldung: { von: "Bert", text: "x" } })],
      verboten_felder: [dok(1, { felder: { a: { wert: "gefälscht" } }, zustand: "freigegeben" }), dok(2), dok(3, { rueckmeldung: null })],
      gemischt: [dok(1, { felder: { a: { wert: "gefälscht" } }, unterschriften: [SIG] }), dok(2, { zustand: "unterschrieben" }), dok(3, { rueckmeldung: null })],
      reihenfolge: [dok(3, { rueckmeldung: null }), dok(1, { unterschriften: [SIG] }), dok(2)],
      doppelt: [dok(1, { unterschriften: [SIG] }), dok(1, { unterschriften: [FREMD] }), dok(2), dok(3, { rueckmeldung: null })],
      hinzugefuegt: [...alt, dok(4)],
      entfernt: [dok(1), dok(2)],
      ohne_id: [dok(1), dok(2), { zustand: "x" }],
      leer: [],
    };
    for (const [name, n] of Object.entries(faelle)) {
      expect(await neu(alt, n), name).toEqual(await vorher(alt, n));
    }
    expect(await neu([], []), "liste vide").toEqual(await vorher([], []));
    expect(await neu({}, []), "forme fausse").toEqual(await vorher({}, []));
    expect(await neu(alt, faelle.signatur_eigen)).toMatchObject({ wert: [{ id: "dok-1" }, { id: "dok-2", unterschriften: [SIG], zustand: "unterschrieben" }, { id: "dok-3" }] });
  });

  it("② 2000 documents, un seul signé : sous 1 s, sous le quart du temps d'avant, même résultat", async () => {
    const alt = Array.from({ length: Number(process.env.R34_N || 2000) }, (_, i) => dok(i));
    const n = alt.map((d, i) => (i === 150 ? { ...d, unterschriften: [SIG] } : d));
    const zeit = async (f) => { const t = performance.now(); const r = await f(alt, n); return [performance.now() - t, r]; };
    await zeit(neu);
    const [tVorher, rVorher] = await zeit(vorher);
    const [tNeu, rNeu] = await zeit(neu);
    expect(rNeu).toEqual(rVorher);
    process.stderr.write(`R34-ZEIT neu ${Math.round(tNeu)} ms, vorher ${Math.round(tVorher)} ms\n`);
    expect(tNeu, `neu ${Math.round(tNeu)} ms, vorher ${Math.round(tVorher)} ms`).toBeLessThan(tVorher / 4);
    expect(tNeu).toBeLessThan(1000);
  }, 600000);

  it("③ de bout en bout : un MA signe un document sur 2000 (dokument_setzen, garde, miroir) en moins d'1 s", async () => {
    const MA = "00000000-0000-4000-8000-0000034e0003";
    await q("insert into auth.users (id, email) values ($1, 'ma@r34e.test')", [MA]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r34e.test', 'mitarbeiter', $2, 'Anna Muster')", [MA, ID]);
    await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ mitarbeiter: [{ id: ID, name: "Anna Muster" }] })]);
    const liste = Array.from({ length: 2000 }, (_, i) => dok(i));
    await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(liste)]);
    await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let r, t;
    try {
      t = performance.now();
      r = (await q("select public.dokument_setzen('state:dokumente', $1, 1) r", [JSON.stringify({ ...dok(1500), unterschriften: [SIG] })]))[0].r;
      t = performance.now() - t;
    } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
    process.stderr.write(`R34-ZEIT bout-en-bout ${Math.round(t)} ms\n`);
    expect(r).toMatchObject({ ok: true });
    const gespeichert = JSON.parse((await q("select value from public.app_state where key = 'state:dokumente'"))[0].value);
    expect(gespeichert.find((d) => d.id === "dok-1500").unterschriften).toEqual([SIG]);
    expect(t).toBeLessThan(1000);
  }, 600000);
});
