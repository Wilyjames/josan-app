// ============================================================
//  TAGESBERICHT · DSGVO2 (lot du 28.11.2026 après-midi ; décisions de la propriétaire et du coordinateur) — pièces
//  jointes et journal d'effacement :
//   · 20261128410000 : la file d'effacement ne se bloque plus (échecs comptés, jamais essayées d'abord, mise de côté
//     après 10 échecs, jamais effacée) — exercée PAR kern.js, branché comme index.ts ;
//   · 20261128411000 : aucun uuid de personne dans tagesbericht_loeschprotokoll (la trace Art. 17 sans `von`, les
//     traces écrites nettoyées sans DELETE) ;
//   · 20261128413000 : la Textfassung 5 corrigée reste 5 — une confirmation ne stocke que deux numéros ; la garde
//     refuse la pose si quelqu'un a déjà confirmé la v5.
//  PGlite, monde aux droits de PRODUCTION (m2-s-droits : toutes les migrations sauf 410000, 411000, 413000, schéma
//  storage minimal). Le jour de Berlin est FIXÉ (tb.heute) : 28.11.2026. Données INVENTÉES, rôles seulement.
//   ROUGE ① (sans 410000) : 25 échecs permanents en tête de file — le fichier qui suit n'est JAMAIS effacé
//   ROUGE ⑤ (sans 411000) : la trace d'un retrait porte `von` = l'uuid du compte
//   ②–④ 410000 ; ⑥–⑧ 411000 ; ⑨ 413000 ; ⑩ allers-retours des inverses
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { loeschLauf, VERSUCHE_MAX } from "../../../../supabase/functions/tagesbericht-anhang-loeschen/kern.js";

const ROOT = process.cwd();
const MIG = (f) => path.join(ROOT, "supabase", "migrations", f);
const INV = (f) => path.join(ROOT, "supabase", "rollback", f.replace(/\.sql$/, "_inverse.sql"));
const M410 = "20261128410000_tagesbericht_loeschauftraege_versuche.sql";
const M411 = "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql";
const M413 = "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql";
const HEUTE = "2026-11-28";
const BUCKET = "tagesbericht-anhang";
const SIG = "public.tagesbericht_anhang_archivieren(uuid)";
const B = KONTEN.verwaltung.sub;
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const PERSONEN = Object.values(KONTEN).map((k) => k.sub);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const zahl = async (sql, p) => (await eins(sql, p)).n;
const lies = (p) => fs.readFileSync(p, "utf8");
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return e; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify(werte)]);
const rpc = (wer, sql, p) => als(db, wer, () => q(sql, p)).then((r) => r[0].r);
const anmelden = (wer, name, groesse) => rpc(wer, "select public.tagesbericht_anhang_anmelden($1, $2, 'application/pdf', $3) r", [HEUTE, name, groesse]);
const bestaetigen = (wer, id) => rpc(wer, "select public.tagesbericht_anhang_bestaetigen($1) r", [id]);
const archivieren = (wer, id) => rpc(wer, "select public.tagesbericht_anhang_archivieren($1) r", [id]);
const ablegen = (wer, name, size) => als(db, wer, () =>
  q("insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, $3, $4::jsonb)", [BUCKET, name, KONTEN[wer].sub, JSON.stringify({ size })]));
async function senden(name, size = 1500) {
  const a = await anmelden("verwaltung", name, size);
  await ablegen("verwaltung", a.pfad, size);
  return bestaetigen("verwaltung", a.id).then((r) => ({ ...r, pfad: a.pfad }));
}
const objekt = (name) => zahl("select count(*)::int n from storage.objects where bucket_id = $1 and name = $2", [BUCKET, name]);
const spuren = () => q("select id, am, zahlen from public.tagesbericht_loeschprotokoll where zahlen ->> 'art' = 'anhang_entfernt' order by am, id");
const alsService = async (fn) => { await db.exec("set role service_role"); try { return await fn(); } finally { await db.exec("reset role"); } };
const uid = (i) => `00000000-0000-4000-8000-0000${String(i).padStart(8, "0")}`;
/** Une ligne de file au chemin de la forme posée par tagesbericht_anhang_anmelden, avec (ou sans) son objet au bucket. */
async function auftrag(i, { objektDa = true, eingereiht = "2026-11-28T08:00:00Z" } = {}) {
  const pfad = `${B}/${HEUTE}/${uid(i)}.pdf`;
  await q("insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse, eingereiht_am) values ($1, $2, 100, $3)", [BUCKET, pfad, eingereiht]);
  if (objektDa) await q("insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, $3, '{}'::jsonb)", [BUCKET, pfad, B]);
  return pfad;
}

/** Le Storage simulé : l'API retire l'objet ; `kaputt` = chemins dont le retrait échoue toujours. */
const kaputt = new Set();
const entfernen = async (bucket, pfad) => {
  if (kaputt.has(pfad)) return { fehler: { statusCode: 500, name: "StorageApiError", message: `kaputt ${pfad}` } };
  const r = await db.query("delete from storage.objects where bucket_id = $1 and name = $2", [bucket, pfad]);
  return { entfernt: r.affectedRows > 0 };
};
const austragen = (bucket, pfad) => alsService(() => q("delete from public.tagesbericht_anhang_loeschauftraege where bucket = $1 and pfad = $2", [bucket, pfad]));
/** Le branchement d'AVANT (index.ts de a4bd41e9d2) : la file par eingereiht_am, pfad ; aucun compte des échecs. */
const altAnschluss = (log) => ({
  holen: (n) => alsService(() => q("select bucket, pfad from public.tagesbericht_anhang_loeschauftraege order by eingereiht_am, pfad limit $1", [n])),
  entfernen, austragen, protokoll: (x) => log.push(x),
});
/** Le branchement d'APRÈS (index.ts de ce lot) : les trois RPC de 410000, en service_role. */
const neuAnschluss = (log) => ({
  holen: (n) => alsService(() => q("select * from public.tagesbericht_anhang_loeschauftraege_holen($1)", [n])),
  fehlschlag: (bucket, pfad) => alsService(() => q("select public.tagesbericht_anhang_loeschauftrag_fehlschlag($1, $2) r", [bucket, pfad])).then((r) => r[0].r),
  stand: () => alsService(() => q("select public.tagesbericht_anhang_loeschauftraege_stand() r")).then((r) => r[0].r),
  entfernen, austragen, protokoll: (x) => log.push(x),
});
const file = () => q("select pfad, versuche, beiseite_am is not null beiseite from public.tagesbericht_anhang_loeschauftraege order by pfad");

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [M410, M411, M413] });
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:anhang": "an" });
  await q("insert into public.tagesbericht_tage (id, profil_id, datum, status) values ('00000000-0000-4000-8000-000012841001', $1, $2, 'buero')", [B, HEUTE]);
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("DSGVO2 · 410000 la file ne se bloque plus", () => {
  const KAPUTT = [];
  let GUT;

  it("① ROUGE sans 410000 : 25 échecs permanents en tête — le fichier suivant n'est jamais effacé", async () => {
    for (let i = 1; i <= 25; i += 1) { const p = await auftrag(i, { eingereiht: "2026-11-28T07:00:00Z" }); KAPUTT.push(p); kaputt.add(p); }
    GUT = await auftrag(100, { eingereiht: "2026-11-28T09:00:00Z" });
    const log = [];
    for (let n = 0; n < 5; n += 1) {
      const r = await loeschLauf({ ...altAnschluss(log) });
      expect(r).toMatchObject({ geholt: 25, fehler: 25, entfernt: 0, mehr: true });
    }
    expect(await objekt(GUT), "bloqué : le fichier reste").toBe(1);
    expect((await q("select pfad from public.tagesbericht_anhang_loeschauftraege")).map((x) => x.pfad)).toContain(GUT);
  });

  it("② pose : rejouable, aucune ligne touchée (colonnes neuves à leur défaut) ; droits : service_role seul", async () => {
    const vorher = await q("select bucket, pfad, groesse, eingereiht_am from public.tagesbericht_anhang_loeschauftraege order by pfad");
    await spielen(MIG(M410));
    await spielen(MIG(M410));
    expect(await q("select bucket, pfad, groesse, eingereiht_am from public.tagesbericht_anhang_loeschauftraege order by pfad")).toEqual(vorher);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhang_loeschauftraege where versuche <> 0 or letzter_versuch is not null or beiseite_am is not null")).toBe(0);
    for (const sig of ["public.tagesbericht_anhang_loeschauftraege_holen(int)", "public.tagesbericht_anhang_loeschauftrag_fehlschlag(text, text)",
      "public.tagesbericht_anhang_loeschauftraege_stand()"]) {
      const f = await eins(`select p.prosecdef s, p.proconfig::text c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') srv
        from pg_proc p where p.oid = to_regprocedure($1)`, [sig]);
      expect(f, sig).toEqual({ s: true, c: '{"search_path=\\"\\""}', anon: false, auth: false, srv: true });
    }
    for (const wer of ["verwaltung", "chefin", "ma", "anon"]) {
      expect(await code(als(db, wer, () => q("select * from public.tagesbericht_anhang_loeschauftraege_holen(5)"))), wer).toBe("42501");
    }
    // la table : aucun droit neuf (service_role : select, insert, delete — jamais update)
    expect((await eins("select has_table_privilege('service_role', 'public.tagesbericht_anhang_loeschauftraege', 'update') x")).x).toBe(false);
    expect((await eins("select has_table_privilege('authenticated', 'public.tagesbericht_anhang_loeschauftraege', 'select') x")).x).toBe(false);
  });

  it("③ VERT : le fichier bloqué part au 2e passage ; les échecs passent derrière ; journal en nombres seulement", async () => {
    const log = [];
    const r1 = await loeschLauf({ ...neuAnschluss(log) });          // les 25 plus anciennes, jamais essayées
    expect(r1).toMatchObject({ geholt: 25, fehler: 25, beiseite_neu: 0, offen: 26, beiseite: 0 });
    const r2 = await loeschLauf({ ...neuAnschluss(log) });          // la jamais essayée passe d'abord
    expect(r2).toMatchObject({ entfernt: 1, ausgetragen: 1 });
    expect(await objekt(GUT)).toBe(0);
    expect((await file()).map((x) => x.pfad)).not.toContain(GUT);
    // une ligne neuve passe devant les échecs, même tard
    const NEU = await auftrag(101, { eingereiht: "2026-11-28T12:00:00Z" });
    const r3 = await loeschLauf({ ...neuAnschluss(log), menge: 1 });
    expect(r3).toMatchObject({ geholt: 1, entfernt: 1, fehler: 0 });
    expect(await objekt(NEU)).toBe(0);
    // un fichier déjà absent compte comme retiré : la ligne part
    const WEG = await auftrag(102, { objektDa: false, eingereiht: "2026-11-28T12:30:00Z" });
    const r4 = await loeschLauf({ ...neuAnschluss(log), menge: 1 });
    expect(r4).toMatchObject({ geholt: 1, schon_weg: 1, ausgetragen: 1 });
    expect((await file()).map((x) => x.pfad)).not.toContain(WEG);
    const j = JSON.stringify(log);
    expect(j).not.toMatch(UUID_RE);
    for (const nie of ["pdf", "kaputt", HEUTE]) expect(j, nie).not.toContain(nie);
    for (const e of log) for (const [k, v] of Object.entries(e)) expect(["string", "number", "boolean"].includes(typeof v) || v === null, k).toBe(true);
  });

  it(`④ après ${VERSUCHE_MAX} échecs : mise de côté — jamais effacée (ni la ligne, ni le fichier), comptée au journal ; un chemin hors forme aussi`, async () => {
    await q("insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse) values ($1, 'fremd/../kv.json', 1)", [BUCKET]);
    const log = [];
    let beiseite = 0;
    for (let n = 0; n < VERSUCHE_MAX + 2; n += 1) beiseite += (await loeschLauf({ ...neuAnschluss(log), menge: 100 })).beiseite_neu;
    expect(beiseite, "chaque ligne une fois").toBe(26);
    const f = await file();
    expect(f).toHaveLength(26);
    expect(f.every((x) => x.beiseite && x.versuche === VERSUCHE_MAX)).toBe(true);
    for (const p of KAPUTT) expect(await objekt(p), "le fichier reste").toBe(1);
    const leer = await loeschLauf({ ...neuAnschluss(log) });
    expect(leer).toMatchObject({ geholt: 0, mehr: false, offen: 0, beiseite: 26, ok: true });
    expect(log.filter((e) => e.ereignis === "lauf").at(-1)).toMatchObject({ beiseite_neu: 0, offen: 0, beiseite: 26 });
    expect(JSON.stringify(log)).not.toMatch(UUID_RE);
    // remise en jeu (geste de la coordination) : la ligne repasse, le Storage revenu l'efface
    kaputt.delete(KAPUTT[0]);
    await q("update public.tagesbericht_anhang_loeschauftraege set versuche = 0, letzter_versuch = null, beiseite_am = null where pfad = $1", [KAPUTT[0]]);
    expect(await loeschLauf({ ...neuAnschluss(log) })).toMatchObject({ geholt: 1, entfernt: 1, ausgetragen: 1 });
    expect(await objekt(KAPUTT[0])).toBe(0);
    // une ligne inconnue : rien écrit
    expect(await alsService(() => q("select public.tagesbericht_anhang_loeschauftrag_fehlschlag($1, 'x') r", [BUCKET])).then((r) => r[0].r))
      .toEqual({ versuche: null, beiseite: false });
    await q("delete from public.tagesbericht_anhang_loeschauftraege where pfad = 'fremd/../kv.json' or pfad like $1", [`${B}/${HEUTE}/0000%`]);   // le monde de banc seulement
  });
});

describe("DSGVO2 · 411000 aucun uuid de personne au journal", () => {
  let A, A2, ALT_SPUR, ACL;

  it("⑤ ROUGE sans 411000 : la trace d'un retrait porte `von` = l'uuid du compte", async () => {
    A = await senden("Rechnung Lager.pdf", 2222);
    expect(await archivieren("verwaltung", A.id)).toEqual({ id: A.id, archiviert: true, geloescht: true });
    const t = (await spuren()).at(-1);
    expect(t.zahlen.von).toBe(B);
    ALT_SPUR = t;
    ACL = (await eins("select proacl::text acl from pg_proc where oid = to_regprocedure($1)", [SIG])).acl;
  });

  it("⑥ pose : rejouable ; les traces écrites perdent `von` sans DELETE (mêmes lignes, mêmes id) ; mêmes droits", async () => {
    const vorher = await q("select id, am, stichtag, grenze, ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll order by id");
    await spielen(MIG(M411));
    const nachher = await q("select id, am, stichtag, grenze, ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll order by id");
    expect(nachher.map((x) => x.id)).toEqual(vorher.map((x) => x.id));
    for (const [i, v] of vorher.entries()) {
      const rest = { ...v.zahlen };
      if (v.zahlen.art === "anhang_entfernt") delete rest.von;
      expect(nachher[i]).toEqual({ ...v, zahlen: rest });
    }
    expect((await spuren()).find((x) => x.id === ALT_SPUR.id).zahlen).not.toHaveProperty("von");
    await spielen(MIG(M411));
    expect(await q("select id, am, stichtag, grenze, ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll order by id")).toEqual(nachher);
    const f = await eins(`select p.prosecdef s, p.proconfig::text c, p.proacl::text acl, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p where p.oid = to_regprocedure($1)`, [SIG]);
    expect(f).toEqual({ s: true, c: '{"search_path=\\"\\""}', acl: ACL, anon: false });
    const k = (await eins("select obj_description('public.tagesbericht_loeschprotokoll'::regclass, 'pg_class') k")).k;
    expect(k).toContain("nie ein uuid einer Person");
    expect(k).toContain("keine Aufbewahrungsfrist nötig");
    expect(k).toContain("Nie löschen");
  });

  it("⑦ VERT : un retrait écrit quand, octets, genre — jamais qui ; nulle part un uuid de personne", async () => {
    A2 = await senden("Foto Halle.pdf", 3333);
    expect(await archivieren("verwaltung", A2.id)).toEqual({ id: A2.id, archiviert: true, geloescht: true });
    const t = (await spuren()).at(-1);
    expect(t.zahlen).toEqual({ art: "anhang_entfernt", anhang_id: A2.id, groesse: 3333, hochgeladen: true, datei_eingereiht: 1 });
    expect(t.am).toBeTruthy();
    expect(await objekt(A2.pfad), "le fichier attend le processus").toBe(1);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhaenge where id = $1", [A2.id])).toBe(0);
    const alles = JSON.stringify(await q("select * from public.tagesbericht_loeschprotokoll"));
    for (const p of PERSONEN) expect(alles, "uuid de personne").not.toContain(p);
    for (const nie of ["Foto Halle", "Rechnung", ".pdf", A2.pfad]) expect(alles, nie).not.toContain(nie);
  });

  it("⑧ rejeu → la même réponse, rien écrit ; un id inconnu ou la pièce vivante d'un autre → 42501 ; clé AUS → 42501", async () => {
    const n = await zahl("select count(*)::int n from public.tagesbericht_loeschprotokoll");
    expect(await archivieren("verwaltung", A2.id)).toEqual({ id: A2.id, archiviert: true, geloescht: true });
    expect(await archivieren("verwaltung", A.id)).toEqual({ id: A.id, archiviert: true, geloescht: true });   // trace nettoyée : reconnue
    // conséquence voulue (le compte n'est plus écrit) : un autre compte du module reçoit la même réponse, rien n'est écrit
    expect(await archivieren("teamleiter", A2.id)).toEqual({ id: A2.id, archiviert: true, geloescht: true });
    expect(await zahl("select count(*)::int n from public.tagesbericht_loeschprotokoll")).toBe(n);
    const LEBT = await senden("Lebt noch.pdf", 10);
    for (const wer of ["chefin", "teamleiter", "ma", "inaktiv", "anon"]) expect(await code(archivieren(wer, LEBT.id)), wer).toBe("42501");
    expect(await code(archivieren("verwaltung", "00000000-0000-4000-8000-00001284ffff"))).toBe("42501");
    await schalter({ "tagesbericht:anhang": "aus" });
    expect(await code(archivieren("verwaltung", LEBT.id))).toBe("42501");
    await schalter({ "tagesbericht:anhang": "an" });
    expect(await zahl("select count(*)::int n from public.tagesbericht_loeschprotokoll")).toBe(n);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhaenge where id = $1", [LEBT.id])).toBe(1);
    // le texte : aucune clé interdite, aucun lien paie, jamais d'objet effacé en SQL
    const nu = lies(MIG(M411)).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/'von'\s*,/);
    expect(nu).not.toMatch(/\bdelete\s+from\s+public\.tagesbericht_loeschprotokoll/i);
    expect(nu).not.toMatch(/aufbewahrung_loeschen|datenschutz'|storage\.objects/);
    expect(nu).not.toMatch(/public\.\w*(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)/i);
    expect(nu).not.toMatch(/zielbezug|hindernis/i);
  });
});

describe("DSGVO2 · 413000 Textfassung 5 corrigée, sans Fassung neuve", () => {
  it("⑨ une confirmation ne stocke que deux numéros ; la garde refuse si la v5 est déjà confirmée ; sinon rien ne change", async () => {
    const spalten = (await q(`select column_name from information_schema.columns where table_schema = 'public'
      and table_name = 'tagesbericht_personen' and column_name like 'hinweis%' order by column_name`)).map((x) => x.column_name);
    expect(spalten).toEqual(["hinweis_am", "hinweis_fassung", "hinweis_textfassung"]);
    const fn = () => eins("select md5(prosrc) m, proacl::text acl, provolatile v from pg_proc where oid = 'public.tagesbericht_hinweis_textfassung()'::regprocedure");
    const vor = await fn();
    await db.exec("begin");
    await q("insert into public.tagesbericht_personen (profil_id, hinweis_fassung, hinweis_textfassung, hinweis_am) values ($1, 1, 5, now()) on conflict (profil_id) do update set hinweis_textfassung = 5", [KONTEN.lohn.sub]);
    const e = await fehlerVon(db.exec(ohneSupabaseExtension(lies(MIG(M413)))));
    await db.exec("rollback");
    expect(e && e.code).toBe("P0001");
    expect(String(e.message)).toContain("Textfassung 6");
    await spielen(MIG(M413));
    await spielen(MIG(M413));
    expect(await fn()).toEqual(vor);
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(5);
    expect((await eins("select obj_description('public.tagesbericht_hinweis_textfassung()'::regprocedure, 'pg_proc') k")).k).toContain("20261128413000");
    const nu = lies(MIG(M413)).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/zielbezug|hindernis/i);
    expect(nu).not.toMatch(/create\s+or\s+replace|grant|revoke|delete|update\s/i);
  });
});

describe("DSGVO2 · inverses", () => {
  it("⑩ 411000 aller → retour (corps de 300000 à l'octet) → re-aller ; 413000 et 410000 aussi", async () => {
    const quelle = () => eins("select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure($1)", [SIG]);
    const neu = await quelle();
    await spielen(INV(M411));
    const zurueck = await quelle();
    await db.exec("begin");
    const datei = lies(MIG("20261128300000_tagesbericht_anhang_loeschen.sql"));
    await db.exec(datei.slice(datei.indexOf("create or replace function public.tagesbericht_anhang_archivieren"), datei.indexOf("-- ② ----")));
    const alt = await quelle();
    await db.exec("rollback");
    expect(zurueck).toEqual(alt);
    expect(zurueck.m).not.toBe(neu.m);
    await spielen(MIG(M411));
    expect(await quelle()).toEqual(neu);
    const k = () => eins("select obj_description('public.tagesbericht_hinweis_textfassung()'::regprocedure, 'pg_proc') k").then((r) => r.k);
    const k413 = await k();
    await spielen(INV(M413));
    expect(await k()).not.toContain("413000");
    await spielen(MIG(M413));
    expect(await k()).toBe(k413);
    await spielen(INV(M410));
    expect((await eins("select to_regprocedure('public.tagesbericht_anhang_loeschauftraege_holen(int)') is null x")).x).toBe(true);
    await spielen(MIG(M410));
    expect((await eins("select to_regprocedure('public.tagesbericht_anhang_loeschauftraege_holen(int)') is null x")).x).toBe(false);
  });
});
