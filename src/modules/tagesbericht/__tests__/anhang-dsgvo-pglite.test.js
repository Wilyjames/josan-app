// ============================================================
//  TAGESBERICHT · les PIÈCES JOINTES dans la PURGE Q5 et l'AUSKUNFT Art. 15 (20261128150000, audit lot F du 28.11.2026), sous un vrai
//  Postgres (PGlite), monde aux droits de PRODUCTION (m2-s-droits : toutes les migrations sauf la nôtre, schéma
//  storage minimal, privilèges par défaut de la plateforme).
//  Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) : 15.03.2030 → grenze 01.01.2027.
//  La clé tagesbericht:aufbewahrung_loeschen n'est mise à « an » QUE dans ce monde de banc (jamais ailleurs).
//  Données INVENTÉES, rôles seulement (un compte bureau « verwaltung »).
//   ROUGE (sans 150000) : au réel, un jour échu qui porte une pièce jointe → 23503, TOUT annulé ; à blanc, la pièce
//         jointe n'est pas comptée ; l'Auskunft d'une année ne rend pas les pièces jointes
//   (e) Auskunft : l'année rend SES pièces jointes (archivées et non confirmées comprises, jamais le chemin ni un uuid
//       de compte) ; une année sans pièce jointe : JSON inchangé ; un autre compte ne reçoit pas celles de B
//   (a) à blanc : faellig compte les pièces jointes échues (archivées comprises), rien n'est effacé ni inscrit
//   (b) au réel : les pièces jointes échues partent avec leur jour, la récente reste ; leurs chemins sont inscrits
//       dans la file ; storage.objects n'est pas touché ; compte avant/après ; rejeu = 0, sans erreur
//   (c) droits : la file n'est lisible ni par authenticated ni par anon ; la purge reste service_role seul ; la clé
//       AUS refuse toujours le réel (42501)
//   (d) aller → retour (corps de 230000 À L'OCTET, md5 + ACL) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261128150000_tagesbericht_anhang_dsgvo.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261128150000_tagesbericht_anhang_dsgvo_inverse.sql");
const HEUTE = "2030-03-15";
const BUCKET = "tagesbericht-anhang";
const SIG = "public.tagesbericht_aufbewahrung_purgen(date,boolean)";
const B = KONTEN.verwaltung.sub;
const id = (i) => `00000000-0000-4000-8000-0000128150${String(i).padStart(2, "0")}`;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const spielen = (p) => db.exec(ohneSupabaseExtension(fs.readFileSync(p, "utf8")));
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:anhang": "an", "tagesbericht:datenschutz": "an", "tagesbericht:aufbewahrung_loeschen": wert })]);
/** La purge, comme la lancerait le service (service_role ; un seul appel = une transaction). */
const purgen = async (aus) => {
  await db.exec("set role service_role");
  try { return (await q("select public.tagesbericht_aufbewahrung_purgen($1::date, $2) r", [HEUTE, aus]))[0].r; }
  finally { await db.exec("reset role"); }
};
const prosrc = async () => eins("select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure($1)", [SIG]);
const auskunft = (wer, jahr) => als(db, wer, () => q("select public.tagesbericht_auskunft($1) r", [jahr])).then((r) => r[0].r);
const zahl = async (sql) => (await eins(sql)).n;
const pfad = (tag, i, ext = "pdf") => `${B}/${tag}/${id(i)}.${ext}`;

async function anhangSetzen(tagId, datum, i, { archiviert = false, hochgeladen = true } = {}) {
  await q(`insert into public.tagesbericht_anhaenge (id, tag_id, profil_id, datum, name, typ, groesse, pfad, erstellt_von,
             hochgeladen_am, archiviert_am, archiviert_von)
           values ($1, $2, $3, $4, $5, 'application/pdf', 1234, $6, $3, $7, $8, $9)`,
  [id(i), tagId, B, datum, `beleg-${i}.pdf`, pfad(datum, i), hochgeladen ? "2026-11-20T10:00:00Z" : null,
    archiviert ? "2026-11-21T10:00:00Z" : null, archiviert ? B : null]);
  await q("insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, $3, '{\"size\":1234}'::jsonb)",
    [BUCKET, pfad(datum, i), B]);
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql"] });
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter("an");
  // deux jours échus (2026) et un jour gardé (2027) du même compte bureau ; leurs pièces jointes et leurs fichiers
  for (const [i, datum] of [[1, "2026-11-20"], [2, "2026-12-30"], [3, "2027-02-01"]]) {
    await q("insert into public.tagesbericht_tage (id, profil_id, datum, status) values ($1, $2, $3, 'buero')", [id(i), B, datum]);
  }
  await anhangSetzen(id(1), "2026-11-20", 11);
  await anhangSetzen(id(1), "2026-11-20", 12, { archiviert: true });
  await anhangSetzen(id(2), "2026-12-30", 13, { hochgeladen: false });
  await anhangSetzen(id(3), "2027-02-01", 14);
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("Purge Q5 · 20261128150000 — les pièces jointes partent avec leur jour", () => {
  it("ROUGE sans 150000 : au réel → 23503 (tout annulé) ; à blanc, les pièces jointes ne sont pas comptées", async () => {
    expect(await code(purgen(true))).toBe("23503");
    expect(await zahl("select count(*)::int n from public.tagesbericht_tage")).toBe(3);
    const blanc = await purgen(false);
    expect(blanc.faellig.tagesbericht_tage).toBe(2);
    expect(blanc.faellig).not.toHaveProperty("tagesbericht_anhaenge");
    const a = await auskunft("verwaltung", 2026);
    expect(a.tage).toHaveLength(2);
    expect(a).not.toHaveProperty("anhaenge");
  });

  it("pose : la migration passe, la file est vide", async () => {
    await spielen(MIG_PFAD);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhang_loeschauftraege")).toBe(0);
  });

  it("(e) Auskunft : SES pièces jointes de l'année, archivées et non confirmées comprises, sans chemin ni uuid de compte", async () => {
    const vorher = await auskunft("verwaltung", 2028);
    expect(vorher).not.toHaveProperty("anhaenge");
    const a = await auskunft("verwaltung", 2026);
    expect(a.anhaenge.map((x) => [x.id, x.datum, x.name, x.archiviert_am !== null, x.hochgeladen_am !== null]))
      .toEqual([[id(11), "2026-11-20", "beleg-11.pdf", false, true], [id(12), "2026-11-20", "beleg-12.pdf", true, true],
        [id(13), "2026-12-30", "beleg-13.pdf", false, false]]);
    expect(Object.keys(a.anhaenge[0]).sort()).toEqual(["archiviert_am", "datum", "erstellt_am", "groesse", "hochgeladen_am", "id", "name", "typ"]);
    expect(JSON.stringify(a)).not.toContain(B);
    expect((await auskunft("verwaltung", 2027)).anhaenge.map((x) => x.id)).toEqual([id(14)]);
    expect(await auskunft("chefin", 2026)).not.toHaveProperty("anhaenge");
    expect(await code(auskunft("ma", 2026))).toBe("42501");
  });

  it("(a) à blanc : faellig compte les 3 pièces jointes échues, rien n'est effacé ni inscrit", async () => {
    const r = await purgen(false);
    expect(r.vorher.tagesbericht_anhaenge).toBe(4);
    expect(r.faellig.tagesbericht_anhaenge).toBe(3);
    expect(r.geloescht.tagesbericht_anhaenge).toBe(0);
    expect(r.anhang_dateien_eingereiht).toBe(0);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhaenge")).toBe(4);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhang_loeschauftraege")).toBe(0);
  });

  it("(c) droits : la file fermée à authenticated et anon ; la purge service_role seul ; clé AUS → 42501", async () => {
    for (const wer of ["verwaltung", "chefin", "ma", "anon"]) {
      expect(await code(als(db, wer, () => q("select count(*) from public.tagesbericht_anhang_loeschauftraege")))).toBe("42501");
      expect(await code(als(db, wer, () => q("select public.tagesbericht_aufbewahrung_purgen(null, false)")))).toBe("42501");
    }
    const t = await eins(`select c.relrowsecurity rls, has_table_privilege('service_role', c.oid, 'SELECT,INSERT,DELETE') sr,
      has_table_privilege('service_role', c.oid, 'UPDATE') sr_upd from pg_class c where c.oid = 'public.tagesbericht_anhang_loeschauftraege'::regclass`);
    expect(t).toEqual({ rls: true, sr: true, sr_upd: false });
    await schalter("aus");
    expect(await code(purgen(true))).toBe("42501");
    await schalter("an");
  });

  it("(b) au réel : les pièces jointes échues partent, la récente reste ; chemins inscrits ; storage.objects intact ; rejeu = 0", async () => {
    const objekte = await zahl(`select count(*)::int n from storage.objects where bucket_id = '${BUCKET}'`);
    const r = await purgen(true);
    expect(r.geloescht.tagesbericht_anhaenge).toBe(3);
    expect(r.geloescht.tagesbericht_tage).toBe(2);
    expect(r.nachher.tagesbericht_anhaenge).toBe(1);
    expect(r.anhang_dateien_eingereiht).toBe(3);
    expect((await q("select id::text from public.tagesbericht_anhaenge")).map((x) => x.id)).toEqual([id(14)]);
    expect((await q("select bucket, pfad, groesse::int g from public.tagesbericht_anhang_loeschauftraege order by pfad")))
      .toEqual([pfad("2026-11-20", 11), pfad("2026-11-20", 12), pfad("2026-12-30", 13)].sort()
        .map((p) => ({ bucket: BUCKET, pfad: p, g: 1234 })));
    expect(await zahl(`select count(*)::int n from storage.objects where bucket_id = '${BUCKET}'`)).toBe(objekte);
    // le fichier d'une pièce jointe effacée n'est plus lisible par personne (la ligne est partie)
    expect((await eins("select public.tagesbericht_anhang_lesbar($1) l", [pfad("2026-11-20", 11)])).l).toBe(false);
    const nochmal = await purgen(true);
    expect(nochmal.geloescht.tagesbericht_anhaenge).toBe(0);
    expect(nochmal.anhang_dateien_eingereiht).toBe(0);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhang_loeschauftraege")).toBe(3);
  });

  it("(d) aller → retour (corps de 230000 à l'octet, purge et Auskunft) → re-aller", async () => {
    const SIGA = "public.tagesbericht_auskunft(integer)";
    const asrc = () => eins("select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure($1)", [SIGA]);
    const neu = await prosrc();
    const neuA = await asrc();
    const vor = await (async () => { await spielen(INVERSE); return prosrc(); })();
    const vorA = await asrc();
    // le corps de 230000 : rejoué depuis son fichier dans une transaction annulée, pour comparer
    await db.exec("begin");
    const datei = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261126230000_tagesbericht_uebergabe_quittung.sql"), "utf8");
    const block = datei.slice(datei.indexOf("create or replace function public.tagesbericht_aufbewahrung_purgen"),
      datei.indexOf("grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;"));
    await db.exec(block);
    const ablock = datei.slice(datei.indexOf("create or replace function public.tagesbericht_auskunft("),
      datei.indexOf("revoke execute on function public.tagesbericht_auskunft(int) from public, anon;"));
    await db.exec(ablock);
    const alt = await prosrc();
    const altA = await asrc();
    await db.exec("rollback");
    expect(vor).toEqual(alt);
    expect(vor.m).not.toBe(neu.m);
    expect(vorA).toEqual(altA);
    expect(vorA.m).not.toBe(neuA.m);
    expect(vorA.acl).toBe(neuA.acl);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhang_loeschauftraege")).toBe(3);
    await spielen(MIG_PFAD);
    expect(await prosrc()).toEqual(neu);
    expect(await asrc()).toEqual(neuA);
    expect(await zahl("select count(*)::int n from public.tagesbericht_anhang_loeschauftraege")).toBe(3);
  });
});
