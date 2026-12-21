// ============================================================
//  TAGESBERICHT · ANHANG ENTFERNEN = LÖSCHEN (Art. 17, 20261128300000) ET LE PROCESSUS QUI VIDE LA FILE
//  (supabase/functions/tagesbericht-anhang-loeschen/kern.js) — décisions de la propriétaire du 28.11.2026.
//  PGlite, monde aux droits de PRODUCTION (m2-s-droits : toutes les migrations sauf 300000, schéma storage minimal,
//  privilèges par défaut de la plateforme). Le jour de Berlin est FIXÉ (tb.heute) : 28.11.2026.
//  Données INVENTÉES, rôles seulement : l'auteur = un compte bureau « verwaltung » ; la leitung = « chefin » ; un autre
//  compte bureau = « teamleiter » ; un Mitarbeiter ; un compte inactif ; anon.
//   ROUGE (sans 300000) : « Entfernen » archive seulement — la ligne reste, rien dans la file, aucune trace au journal
//   ① droits : la leitung, un autre compte bureau, le Mitarbeiter, le compte inactif, anon → 42501, rien ne bouge ;
//     clé tagesbericht:anhang AUS → 42501, rien ne bouge
//   ② l'auteur retire : la ligne part, le chemin (et la taille) entre dans la file, une trace sans contenu au journal
//     (qui, quand, octets — jamais nom, type, chemin ni jour du Bericht) ; plus rien ne la rend (RPC, objet, Auskunft)
//   ③ rejeu → la même réponse, rien de plus ; le même id par un autre compte → 42501
//   ④ une pièce archivée sous l'ancienne règle, et une annonce jamais confirmée : retirées de même
//   ⑤ le processus : borné (menge), le fichier présent est retiré puis la ligne effacée ; l'absent compte comme
//     retiré ; un échec du Storage garde la ligne ; un chemin hors forme n'est jamais touché ; journal sans nom
//   ⑥ le texte : mêmes droits (ACL), SECURITY DEFINER, search_path '' ; aucun lien paie ; la clé
//     tagesbericht:aufbewahrung_loeschen n'est pas touchée
//   ⑦ aller → retour (corps de 20261127120000 À L'OCTET) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { loeschLauf, mengeNorm, auftragGueltig, istNichtGefunden, fehlerArt, STANDARD_MENGE, MAX_MENGE, BUCKET as KERN_BUCKET }
  from "../../../../supabase/functions/tagesbericht-anhang-loeschen/kern.js";

const ROOT = process.cwd();
const MIG = "20261128300000_tagesbericht_anhang_loeschen.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261128300000_tagesbericht_anhang_loeschen_inverse.sql");
const HEUTE = "2026-11-28";
const GESTERN = "2026-11-27";
const BUCKET = "tagesbericht-anhang";
const SIG = "public.tagesbericht_anhang_archivieren(uuid)";
const PDF = "application/pdf";
const B = KONTEN.verwaltung.sub;
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const zahl = async (sql, p) => (await eins(sql, p)).n;
const lies = (p) => fs.readFileSync(p, "utf8");
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:anhang": "an", "tagesbericht:datenschutz": "an" };
const rpc = (wer, sql, p) => als(db, wer, () => q(sql, p)).then((r) => r[0].r);
const anmelden = (wer, datum, name, groesse = 1500) => rpc(wer, "select public.tagesbericht_anhang_anmelden($1, $2, $3, $4) r", [datum, name, PDF, groesse]);
const bestaetigen = (wer, id) => rpc(wer, "select public.tagesbericht_anhang_bestaetigen($1) r", [id]);
const archivieren = (wer, id) => rpc(wer, "select public.tagesbericht_anhang_archivieren($1) r", [id]);
const lesen = (wer, profil, von, bis) => rpc(wer, "select public.tagesbericht_anhaenge_lesen($1, $2, $3) r", [profil, von, bis]);
const auskunft = (wer, jahr) => rpc(wer, "select public.tagesbericht_auskunft($1) r", [jahr]);
const ablegen = (wer, name, size) => als(db, wer, () =>
  q("insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, $3, $4::jsonb)", [BUCKET, name, KONTEN[wer].sub, JSON.stringify({ size })]));
const sehen = (wer, name) => als(db, wer, () => q("select count(*)::int n from storage.objects where bucket_id = $1 and name = $2", [BUCKET, name])).then((r) => r[0].n);
const objekt = (name) => zahl("select count(*)::int n from storage.objects where bucket_id = $1 and name = $2", [BUCKET, name]);
const file = () => q("select bucket, pfad, groesse::int g from public.tagesbericht_anhang_loeschauftraege order by pfad");
const spuren = () => q("select stichtag::text, grenze::text, ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll where zahlen ->> 'art' = 'anhang_entfernt' order by am, id");
const zeile = (id) => eins("select id, archiviert_am is not null a from public.tagesbericht_anhaenge where id = $1", [id]);
/** Envoyer un fichier comme l'écran : annoncer, déposer (policy du bucket), confirmer. */
async function senden(datum, name, size = 1500) {
  const a = await anhangAnmelden(datum, name, size);
  await ablegen("verwaltung", a.pfad, size);
  return bestaetigen("verwaltung", a.id).then((r) => ({ ...r, pfad: a.pfad }));
}
const anhangAnmelden = (datum, name, size) => anmelden("verwaltung", datum, name, size);
const stand = async () => ({ anhaenge: await q("select id, archiviert_am from public.tagesbericht_anhaenge order by id"),
  file: await file(), spuren: await spuren(), objekte: await zahl(`select count(*)::int n from storage.objects where bucket_id = '${BUCKET}'`) });

/** Le processus, branché sur ce monde : la file en service_role ; le Storage simulé (l'API retire l'objet). */
let storageFehler = null;   // (bucket, pfad) => erreur à rendre, ou null
function anschluss(log) {
  return {
    holen: async (n) => {
      await db.exec("set role service_role");
      try { return await q("select bucket, pfad from public.tagesbericht_anhang_loeschauftraege order by eingereiht_am, pfad limit $1", [n]); }
      finally { await db.exec("reset role"); }
    },
    entfernen: async (bucket, pfad) => {
      const f = storageFehler && storageFehler(bucket, pfad);
      if (f) return { fehler: f };
      const r = await db.query("delete from storage.objects where bucket_id = $1 and name = $2", [bucket, pfad]);   // l'API Storage (hors RLS)
      return { entfernt: r.affectedRows > 0 };
    },
    austragen: async (bucket, pfad) => {
      await db.exec("set role service_role");
      try { await q("delete from public.tagesbericht_anhang_loeschauftraege where bucket = $1 and pfad = $2", [bucket, pfad]); }
      finally { await db.exec("reset role"); }
    },
    protokoll: (x) => log.push(x),
  };
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql"] });   // DSGVO2 (410000, 411000, 413000) : hors du monde, leur banc dsgvo2-pglite
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter(AN);
  for (const [i, datum] of [[1, GESTERN], [2, HEUTE]]) {
    await q("insert into public.tagesbericht_tage (id, profil_id, datum, status) values ($1, $2, $3, 'buero')",
      [`00000000-0000-4000-8000-0000128300${String(i).padStart(2, "0")}`, B, datum]);
  }
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("Anhang entfernen = löschen · 20261128300000 (Art. 17) et le processus de la file", () => {
  let A, A2, ALT, OFFEN, ACL;

  it("ROUGE sans 300000 : « Entfernen » archive seulement — la ligne reste, rien dans la file, aucune trace", async () => {
    const r = await senden(GESTERN, "Lieferschein Halle 3.pdf", 2048);
    const vorher = await stand();
    expect(await archivieren("verwaltung", r.id)).toEqual({ id: r.id, archiviert: true });
    expect(await zeile(r.id)).toEqual({ id: r.id, a: true });
    expect(await file()).toEqual(vorher.file);
    expect(await spuren()).toEqual([]);
    ACL = (await eins("select proacl::text acl from pg_proc where oid = to_regprocedure($1)", [SIG])).acl;
  });

  it("pose : la migration passe (rejouable), aucune donnée touchée", async () => {
    const vorher = await stand();
    await spielen(MIG_PFAD);
    await spielen(MIG_PFAD);
    expect(await stand()).toEqual(vorher);
    expect((await eins("select proacl::text acl from pg_proc where oid = to_regprocedure($1)", [SIG])).acl, "mêmes droits").toBe(ACL);
    ALT = (await q("select id, pfad from public.tagesbericht_anhaenge where archiviert_am is not null"))[0];
  });

  it("① droits : leitung, autre compte bureau, Mitarbeiter, inactif, anon → 42501 ; clé AUS → 42501 ; rien ne bouge", async () => {
    A = await senden(HEUTE, "Baustelle Nord.pdf", 3000);
    expect(A).toMatchObject({ hochgeladen: true, groesse: 3000 });
    const vorher = await stand();
    for (const wer of ["chefin", "teamleiter", "ma", "inaktiv", "anon"]) {
      expect(await code(archivieren(wer, A.id)), wer).toBe("42501");
    }
    await schalter({ "tagesbericht:anhang": "aus" });
    expect(await code(archivieren("verwaltung", A.id)), "clé AUS").toBe("42501");
    await schalter(AN);
    expect(await code(archivieren("verwaltung", "00000000-0000-4000-8000-00001283ffff")), "id inconnu").toBe("42501");
    expect(await stand()).toEqual(vorher);
  });

  it("② l'auteur retire : ligne effacée, chemin dans la file, trace sans contenu ; plus rien ne la rend", async () => {
    A2 = await senden(HEUTE, "Zweites Foto.pdf", 4000);
    expect((await lesen("chefin", B, HEUTE, HEUTE)).anhaenge.map((x) => x.id).sort()).toEqual([A.id, A2.id].sort());
    expect((await auskunft("verwaltung", 2026)).anhaenge.map((x) => x.id)).toContain(A.id);
    const spurenVorher = (await spuren()).length;
    expect(await archivieren("verwaltung", A.id)).toEqual({ id: A.id, archiviert: true, geloescht: true });
    expect(await zeile(A.id)).toBeUndefined();
    expect(await file()).toEqual([{ bucket: BUCKET, pfad: A.pfad, g: 3000 }]);
    const s = await spuren();
    expect(s).toHaveLength(spurenVorher + 1);
    const t = s.at(-1);
    expect(t).toMatchObject({ stichtag: HEUTE, grenze: HEUTE, ausgefuehrt: true });
    expect(Object.keys(t.zahlen).sort()).toEqual(["anhang_id", "art", "datei_eingereiht", "groesse", "hochgeladen", "von"]);
    expect(t.zahlen).toEqual({ art: "anhang_entfernt", anhang_id: A.id, von: B, groesse: 3000, hochgeladen: true, datei_eingereiht: 1 });
    const json = JSON.stringify(t);
    for (const nie of ["Baustelle", ".pdf", PDF, A.pfad, "2026-11-28/"]) expect(json, nie).not.toContain(nie);
    // plus rien ne la rend : ni la liste (soi, leitung), ni l'objet, ni l'Auskunft ; la voisine reste
    expect((await lesen("verwaltung", null, HEUTE, HEUTE)).anhaenge.map((x) => x.id)).toEqual([A2.id]);
    expect((await lesen("chefin", B, HEUTE, HEUTE)).anhaenge.map((x) => x.id)).toEqual([A2.id]);
    expect(await sehen("verwaltung", A.pfad)).toBe(0);
    expect(await sehen("chefin", A.pfad)).toBe(0);
    expect(await sehen("verwaltung", A2.pfad)).toBe(1);
    const ak = await auskunft("verwaltung", 2026);
    expect(ak.anhaenge.map((x) => x.id)).not.toContain(A.id);
    expect(ak.anhaenge.map((x) => x.id)).toContain(A2.id);
    expect(JSON.stringify(ak)).not.toContain("Baustelle Nord");
    expect(await code(bestaetigen("verwaltung", A.id))).toBe("42501");
    expect(await objekt(A.pfad), "le fichier attend le processus").toBe(1);
  });

  it("③ rejeu → la même réponse, rien de plus ; le même id par un autre compte → 42501", async () => {
    const vorher = await stand();
    expect(await archivieren("verwaltung", A.id)).toEqual({ id: A.id, archiviert: true, geloescht: true });
    expect(await archivieren("verwaltung", A.id)).toEqual({ id: A.id, archiviert: true, geloescht: true });
    for (const wer of ["chefin", "teamleiter"]) expect(await code(archivieren(wer, A.id)), wer).toBe("42501");
    expect(await stand()).toEqual(vorher);
  });

  it("④ une pièce archivée sous l'ancienne règle, et une annonce jamais confirmée : retirées de même", async () => {
    expect(ALT && ALT.id).toBeTruthy();
    expect(await archivieren("verwaltung", ALT.id)).toEqual({ id: ALT.id, archiviert: true, geloescht: true });
    expect(await zeile(ALT.id)).toBeUndefined();
    OFFEN = await anhangAnmelden(HEUTE, "nie angekommen.pdf", 700);
    expect(await archivieren("verwaltung", OFFEN.id)).toEqual({ id: OFFEN.id, archiviert: true, geloescht: true });
    expect((await spuren()).at(-1).zahlen).toMatchObject({ anhang_id: OFFEN.id, hochgeladen: false, groesse: 700, datei_eingereiht: 1 });
    // le chemin d'une annonce effacée ne s'ouvre plus au dépôt
    expect(await code(ablegen("verwaltung", OFFEN.pfad, 700))).toBe("42501");
    expect((await file()).map((x) => x.pfad).sort()).toEqual([A.pfad, ALT.pfad, OFFEN.pfad].sort());
  });

  it("⑤ le processus : borné, prudent (ligne effacée après le retrait), idempotent (absent = retiré), journal sans nom", async () => {
    // les règles pures
    expect([mengeNorm(undefined), mengeNorm("x"), mengeNorm(0), mengeNorm(-3), mengeNorm(7), mengeNorm("12"), mengeNorm(5000)])
      .toEqual([STANDARD_MENGE, STANDARD_MENGE, STANDARD_MENGE, STANDARD_MENGE, 7, 12, MAX_MENGE]);
    expect(KERN_BUCKET).toBe(BUCKET);
    expect(auftragGueltig({ bucket: BUCKET, pfad: A.pfad })).toBe(true);
    for (const a of [null, { bucket: "kv-dateien", pfad: A.pfad }, { bucket: BUCKET, pfad: "../" + A.pfad }, { bucket: BUCKET, pfad: `${B}/x.pdf` },
      { bucket: BUCKET, pfad: A.pfad + ".exe" }, { bucket: BUCKET, pfad: "" }]) expect(auftragGueltig(a), JSON.stringify(a)).toBe(false);
    expect(istNichtGefunden({ statusCode: "404" })).toBe(true);
    expect(istNichtGefunden({ error: "not_found" })).toBe(true);
    expect(istNichtGefunden({ statusCode: 500 })).toBe(false);
    expect(fehlerArt({ statusCode: 500, name: "StorageApiError", message: A.pfad })).toEqual({ status: 500, name: "StorageApiError" });
    // un chemin hors forme (jamais touché), et un échec du Storage sur ALT
    await q("insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse, eingereiht_am) values ($1, 'fremd/../kv.json', 1, now() + interval '1 hour')", [BUCKET]);
    storageFehler = (bucket, pfad) => (pfad === ALT.pfad ? { statusCode: 500, name: "StorageApiError", message: `kaputt ${pfad} Lieferschein` } : null);
    const log = [];
    const objekteVorher = await zahl(`select count(*)::int n from storage.objects where bucket_id = '${BUCKET}'`);
    // ALT et A sont présents au bucket, OFFEN n'y a jamais été : passage borné à 2
    const r1 = await loeschLauf({ ...anschluss(log), menge: 2 });
    expect(r1).toMatchObject({ menge: 2, geholt: 2, mehr: true });
    const r2 = await loeschLauf({ ...anschluss(log), menge: 2 });
    expect(r2).toMatchObject({ geholt: 2, mehr: true });
    const r3 = await loeschLauf({ ...anschluss(log), menge: 2 });
    const summe = (k) => [r1, r2, r3].reduce((s, r) => s + r[k], 0);
    expect({ entfernt: summe("entfernt"), schon_weg: summe("schon_weg"), fehler: summe("fehler"), ungueltig: summe("ungueltig") })
      .toEqual({ entfernt: 1, schon_weg: 1, fehler: 3, ungueltig: 1 });
    // A retiré (fichier et ligne) ; OFFEN (absent) : ligne effacée ; ALT (échec) et le chemin hors forme : lignes restées
    expect(await objekt(A.pfad)).toBe(0);
    expect(await objekt(ALT.pfad), "échec : le fichier reste").toBe(1);
    expect(await zahl(`select count(*)::int n from storage.objects where bucket_id = '${BUCKET}'`)).toBe(objekteVorher - 1);
    expect((await file()).map((x) => x.pfad).sort()).toEqual([ALT.pfad, "fremd/../kv.json"].sort());
    expect(await objekt(A2.pfad), "la voisine n'est pas touchée").toBe(1);
    // le Storage revient : ALT part ; rejouer ne fait plus rien de plus
    storageFehler = null;
    const r4 = await loeschLauf({ ...anschluss(log), menge: 25 });
    expect(r4).toMatchObject({ geholt: 2, entfernt: 1, ungueltig: 1, fehler: 0, ok: true, mehr: false });
    expect(await objekt(ALT.pfad)).toBe(0);
    expect((await file()).map((x) => x.pfad)).toEqual(["fremd/../kv.json"]);
    const r5 = await loeschLauf({ ...anschluss(log) });
    expect(r5).toMatchObject({ menge: STANDARD_MENGE, geholt: 1, entfernt: 0, ungueltig: 1 });
    // un passage où le fichier est déjà parti mais la ligne revenue (rejeu après un effacement de ligne raté) : absent = retiré
    await q("insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse) values ($1, $2, 3000)", [BUCKET, A.pfad]);
    storageFehler = (bucket, pfad) => (pfad === A.pfad ? { statusCode: 404, name: "StorageApiError", error: "not_found" } : null);
    const r6 = await loeschLauf({ ...anschluss(log) });
    expect(r6).toMatchObject({ schon_weg: 1, ausgetragen: 1, fehler: 0 });
    storageFehler = null;
    // la file illisible : rien n'est retiré, la réponse le dit
    const r7 = await loeschLauf({ ...anschluss(log), holen: async () => { throw Object.assign(new Error("permission denied for " + A.pfad), { code: "42501" }); } });
    expect(r7).toMatchObject({ ok: false, grund: "Warteschlange nicht lesbar", geholt: 0 });
    // le journal : des nombres et des genres d'erreur, jamais un chemin, un nom de fichier, un uuid ni un message
    const j = JSON.stringify(log);
    expect(log.length).toBeGreaterThan(0);
    for (const nie of ["pdf", "Lieferschein", "kaputt", "fremd", "kv.json", "permission denied", HEUTE]) expect(j, nie).not.toContain(nie);
    expect(j).not.toMatch(UUID_RE);
    for (const e of log) {
      for (const [k, v] of Object.entries(e)) expect(["string", "number", "boolean"].includes(typeof v) || v === null, k).toBe(true);
    }
    await q("delete from public.tagesbericht_anhang_loeschauftraege where pfad = 'fremd/../kv.json'");   // le monde de banc seulement
  });

  it("⑥ le texte : mêmes droits, SECURITY DEFINER, search_path '' ; aucun lien paie ; la clé de purge intouchée", async () => {
    const f = await eins(`select p.prosecdef s, p.proconfig::text c, p.proacl::text acl,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p where p.oid = to_regprocedure($1)`, [SIG]);
    expect(f).toEqual({ s: true, c: '{"search_path=\\"\\""}', acl: ACL, anon: false, auth: true });
    expect((await eins("select has_table_privilege('authenticated', 'public.tagesbericht_loeschprotokoll', 'select') x")).x).toBe(false);
    expect((await eins("select has_table_privilege('authenticated', 'public.tagesbericht_anhang_loeschauftraege', 'select') x")).x).toBe(false);
    const nu = lies(MIG_PFAD).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/aufbewahrung_loeschen/);
    expect(nu).not.toMatch(/\bgrant\b[^;]*\bto\b[^;]*\banon\b/i);
    expect(nu).not.toMatch(/public\.\w*(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)/i);
    expect(nu).not.toMatch(/zielbezug|hindernis/i);
    expect(nu).not.toMatch(/storage\.objects/);                         // jamais d'objet effacé en SQL
    const kern = lies(path.join(ROOT, "supabase", "functions", "tagesbericht-anhang-loeschen", "kern.js"));
    const indexRoh = lies(path.join(ROOT, "supabase", "functions", "tagesbericht-anhang-loeschen", "index.ts"));
    const index = indexRoh.replace(/^\s*\/\/[^\n]*$/gm, "");
    expect(kern).not.toMatch(/^\s*import\s/m);
    expect(indexRoh).toMatch(/npx supabase functions deploy tagesbericht-anhang-loeschen --project-ref .* --use-api/);
    expect(index).toContain("Bearer ${key}");
    expect(index).not.toMatch(/console\.log\([^)]*pfad/);
    expect(index).not.toMatch(/read_from|aufbewahrung_loeschen"/);
    const rf = (await eins("select value from public.app_config where key = 'read_from'")).value;
    expect(rf["tagesbericht:aufbewahrung_loeschen"]).toBeUndefined();
  });

  it("⑦ aller → retour (corps de 20261127120000 à l'octet) → re-aller", async () => {
    const quelle = () => eins("select md5(prosrc) m, proacl::text acl, obj_description(oid, 'pg_proc') k from pg_proc where oid = to_regprocedure($1)", [SIG]);
    const tab = () => eins("select obj_description('public.tagesbericht_anhaenge'::regclass, 'pg_class') k");
    const neu = await quelle();
    const neuT = await tab();
    const daten = await stand();
    await spielen(INVERSE);
    await spielen(INVERSE);
    const zurueck = await quelle();
    const zurueckT = await tab();
    await db.exec("begin");
    const datei = lies(path.join(ROOT, "supabase", "migrations", "20261127120000_tagesbericht_anhang.sql"));
    await db.exec(datei.slice(datei.indexOf("create or replace function public.tagesbericht_anhang_archivieren"),
      datei.indexOf("grant execute on function public.tagesbericht_anhang_archivieren(uuid) to authenticated, service_role;")));
    await db.exec("comment on function public.tagesbericht_anhang_archivieren(uuid) is null");
    const altSrc = await quelle();
    await db.exec(datei.slice(datei.indexOf("comment on table public.tagesbericht_anhaenge is"), datei.indexOf("alter table public.tagesbericht_anhaenge enable")));
    const altT = await tab();
    await db.exec("rollback");
    expect(zurueck).toEqual(altSrc);
    expect(zurueckT).toEqual(altT);
    expect(zurueck.m).not.toBe(neu.m);
    expect(zurueck.acl).toBe(neu.acl);
    expect(await stand(), "le retour ne touche aucune donnée").toEqual(daten);
    // sous l'ancienne règle, le retrait redevient un archivage
    expect(await archivieren("verwaltung", A2.id)).toEqual({ id: A2.id, archiviert: true });
    expect(await zeile(A2.id)).toEqual({ id: A2.id, a: true });
    await spielen(MIG_PFAD);
    expect(await quelle()).toEqual(neu);
    expect(await tab()).toEqual(neuT);
    expect(await archivieren("verwaltung", A2.id)).toEqual({ id: A2.id, archiviert: true, geloescht: true });
    expect(await zeile(A2.id)).toBeUndefined();
  });
});
