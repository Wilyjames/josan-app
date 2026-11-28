// ============================================================
//  TAGESBERICHT · ANHÄNGE (20261127120000, clé tagesbericht:anhang) sous un vrai Postgres (PGlite).
//  Le monde : toutes les migrations du dépôt SAUF la nôtre ; un schéma `storage` MINIMAL (buckets, objects ; comme
//  src/__tests__/m2-s-chantier/dat-storage-bucket-pglite.test.js) ; puis la nôtre, qui y pose bucket et policies.
//  Données INVENTÉES, rôles seulement : une leitung (chefin), deux comptes bureau (B titulaire, C son remplaçant),
//  un Mitarbeiter.
//   ① clé AUS : toute RPC 42501, le bucket ne laisse ni lire ni déposer
//   ② clé AN, droits : soi annonce, dépose, confirme, lit ; l'autre compte bureau (même remplaçant) ne lit ni ne
//      dépose ; la leitung lit (RPC et objet) mais ne retire pas ; le Mitarbeiter rien ; anon aucun EXECUTE
//   ③ limites : 10 Mo, types (extension ET MIME), 10 par jour, jour futur, jour pas enregistré, fichier pas arrivé
//   ④ retirer = archiviert_am : la ligne et le fichier restent, plus rien ne les rend ; aucun DELETE possible
//   ⑤ le texte : SECURITY DEFINER, search_path '', droits ; bucket privé 10 Mo, 7 types ; aucune policy UPDATE/DELETE
//   ⑥ aller → retour (fonctions et policies parties, table, lignes et bucket gardés) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261127120000_tagesbericht_anhang.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261127120000_tagesbericht_anhang_inverse.sql");
const BUCKET = "tagesbericht-anhang";

const uid = (i) => `00000000-0000-4000-8000-0000112710${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tban.test", role: "disposition", drole: "chefin",     name: "Leitung A" },
  bea:  { sub: uid(2), email: "person-b@tban.test",  role: "disposition", drole: "verwaltung", name: "Person B" },
  cleo: { sub: uid(3), email: "person-c@tban.test",  role: "disposition", drole: "verwaltung", name: "Person C" },
  ma:   { sub: uid(4), email: "ma-d@tban.test",      role: "mitarbeiter", maId: "ma-d",        name: "Mitarbeiter D" },
});
const T = { tank: uid(11) };
const SCHLUESSEL = ["tagesbericht:modul", "tagesbericht:vertretung", "tagesbericht:anhang"];
const PDF = "application/pdf";
const MB10 = 10 * 1024 * 1024;

let db, TAG;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - ${SCHLUESSEL.map((k) => `'${k}'`).join(" - ")})
    || excluded.value`, [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:vertretung": "an", "tagesbericht:anhang": "an" };
const schreiben = (wer, datum, t, version = null) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const anmelden = (wer, datum, name, typ, groesse) =>
  rpc(wer, "select public.tagesbericht_anhang_anmelden($1, $2, $3, $4) r", [datum, name, typ, groesse]);
const bestaetigen = (wer, id) => rpc(wer, "select public.tagesbericht_anhang_bestaetigen($1) r", [id]);
const lesen = (wer, profil, von, bis) => rpc(wer, "select public.tagesbericht_anhaenge_lesen($1, $2, $3) r", [profil, von, bis]);
const archivieren = (wer, id) => rpc(wer, "select public.tagesbericht_anhang_archivieren($1) r", [id]);
/** Le Storage : l'insert de l'objet (ce que fait l'API Storage avec le jeton de la personne), avec sa taille. */
const ablegen = (wer, name, size = 1234, bucket = BUCKET) => als(wer, () =>
  q("insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, auth.uid(), $3::jsonb) returning name", [bucket, name, JSON.stringify({ size })]));
const sehen = (wer, name) => als(wer, () => q("select count(*)::int n from storage.objects where bucket_id = $1 and name = $2", [BUCKET, name])).then((r) => r[0].n);
const lies = (p) => fs.readFileSync(p, "utf8");
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const FUNKTIONEN = ["tagesbericht_anhaenge_lesen(uuid,date,date)", "tagesbericht_anhang_ablegbar(text)", "tagesbericht_anhang_an()",
  "tagesbericht_anhang_anmelden(date,text,text,bigint)", "tagesbericht_anhang_archivieren(uuid)", "tagesbericht_anhang_bestaetigen(uuid)",
  "tagesbericht_anhang_json(uuid)", "tagesbericht_anhang_konto()", "tagesbericht_anhang_lesbar(text)", "tagesbericht_anhang_typ(text,text)"];
const funktionen = async () => (await q(`select p.oid::regprocedure::text sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname like 'tagesbericht\_anh%' order by 1`)).map((r) => r.sig.replace(/^public\./, "").replace(/, /g, ","));
const policies = async () => (await q("select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'tagesbericht_anhang%' order by 1"));

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql"] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name]);
  }
  // le schéma storage MINIMAL (pglite n'en a pas) : la migration y pose son bucket et ses policies
  await db.exec(`
    create schema if not exists storage;
    create table if not exists storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id),
      name text, owner uuid, metadata jsonb, created_at timestamptz default now(), unique (bucket_id, name));
    alter table storage.objects enable row level security;
    alter table storage.buckets enable row level security;
    grant usage on schema storage to authenticated, anon;
    grant all on storage.objects, storage.buckets to authenticated;
    grant usage on schema auth to authenticated;`);
  await db.query("insert into storage.buckets (id, name, public) values ('kv-dateien', 'kv-dateien', false) on conflict do nothing");
  await spielen(MIG_PFAD);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" });
  TAG = await eins(`select (public.tagesbericht_heute() - 2)::text a, (public.tagesbericht_heute() - 1)::text b,
    public.tagesbericht_heute()::text h, (public.tagesbericht_heute() + 3)::text z, (public.tagesbericht_heute() - 30)::text von`);
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.cleo.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ])]);
  await schreiben("bea", TAG.h, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] });
  await schreiben("bea", TAG.a, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] });
  await schreiben("cleo", TAG.h, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "vertreten" }] });
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("Anhänge · 20261127120000 — pièces jointes du Bericht du jour", () => {
  let A;   // la pièce de B, posée en ②

  it("① clé AUS : toute RPC refuse (42501), le bucket ne laisse ni déposer ni lire", async () => {
    expect(await meldung(anmelden("bea", TAG.h, "beleg.pdf", PDF, 1000))).toBe("42501 Anhänge sind ausgeschaltet");
    expect(await meldung(lesen("bea", null, TAG.h, TAG.h))).toBe("42501 Anhänge sind ausgeschaltet");
    expect(await meldung(lesen("gf", K.bea.sub, TAG.h, TAG.h))).toBe("42501 Anhänge sind ausgeschaltet");
    expect(await code(ablegen("bea", `${K.bea.sub}/${TAG.h}/${uid(90)}.pdf`))).toBe("42501");
    expect(await q("select count(*)::int n from public.tagesbericht_anhaenge")).toEqual([{ n: 0 }]);
    // la clé seule, sans le module : le module refuse d'abord
    await schalter({ "tagesbericht:anhang": "an" });
    expect(await meldung(anmelden("bea", TAG.h, "beleg.pdf", PDF, 1000))).toBe("42501 Tagesbericht ist ausgeschaltet");
    await schalter(AN);
  });

  it("② soi annonce, dépose, confirme et lit ; la leitung lit ; l'autre compte bureau (remplaçant) et le Mitarbeiter non", async () => {
    A = await anmelden("bea", TAG.h, "Lieferschein Halle 3.pdf", PDF, 2048);
    expect(A).toMatchObject({ name: "Lieferschein Halle 3.pdf", typ: PDF, groesse: 2048, hochgeladen: false, archiviert: false, bucket: BUCKET, datum: TAG.h });
    expect(A.pfad).toBe(`${K.bea.sub}/${TAG.h}/${A.id}.pdf`);
    expect(A).not.toHaveProperty("erstellt_von");
    // pas encore arrivé : la confirmation refuse ; la liste ne la montre pas
    expect(await meldung(bestaetigen("bea", A.id))).toBe("22023 Datei ist nicht angekommen — bitte erneut senden");
    expect((await lesen("bea", null, TAG.h, TAG.h)).anhaenge).toEqual([]);
    // le dépôt : l'autre compte bureau, la leitung, le Mitarbeiter, anon → refusés ; un autre chemin → refusé
    for (const wer of ["cleo", "gf", "ma"]) expect(await code(ablegen(wer, A.pfad))).toBe("42501");
    expect(await code(ablegen(null, A.pfad))).toBe("42501");
    expect(await code(ablegen("bea", `${K.bea.sub}/${TAG.h}/${uid(91)}.pdf`))).toBe("42501");
    expect(await code(ablegen("bea", A.pfad, 10, "kv-dateien"))).toBe("42501");
    expect(await ablegen("bea", A.pfad, 1999)).toEqual([{ name: A.pfad }]);
    expect(await code(ablegen("bea", A.pfad))).not.toBe("ok");                 // ni écraser ni doubler
    // la confirmation : soi seulement ; taille réelle relue ; rejeu = même réponse
    expect(await meldung(bestaetigen("cleo", A.id))).toBe("42501 Keine Berechtigung — nur die eigenen Anhänge");
    expect(await meldung(bestaetigen("gf", A.id))).toBe("42501 Keine Berechtigung — nur die eigenen Anhänge");
    const ok = await bestaetigen("bea", A.id);
    expect(ok).toMatchObject({ id: A.id, groesse: 1999, hochgeladen: true });
    expect(await bestaetigen("bea", A.id)).toEqual(ok);
    // lire : soi, la leitung ; pas le remplaçant, pas le Mitarbeiter
    const eigen = await lesen("bea", null, TAG.von, TAG.h);
    expect(eigen.anhaenge.map((x) => x.id)).toEqual([A.id]);
    expect(eigen.grenzen).toEqual({ max_bytes: MB10, max_tag: 10 });
    expect((await lesen("gf", K.bea.sub, TAG.h, TAG.h)).anhaenge.map((x) => x.name)).toEqual(["Lieferschein Halle 3.pdf"]);
    expect(await meldung(lesen("cleo", K.bea.sub, TAG.h, TAG.h))).toBe("42501 Keine Berechtigung — nur die eigenen Anhänge");
    expect((await lesen("cleo", null, TAG.h, TAG.h)).anhaenge).toEqual([]);
    expect(await code(lesen("ma", null, TAG.h, TAG.h))).toBe("42501");
    expect(await code(lesen("ma", K.bea.sub, TAG.h, TAG.h))).toBe("42501");
    expect(await code(lesen(null, K.bea.sub, TAG.h, TAG.h))).toBe("42501");   // anon : aucun EXECUTE
    // l'objet (URL signée) : soi et la leitung le voient ; le remplaçant, le Mitarbeiter, anon non
    expect(await sehen("bea", A.pfad)).toBe(1);
    expect(await sehen("gf", A.pfad)).toBe(1);
    expect(await sehen("cleo", A.pfad)).toBe(0);
    expect(await sehen("ma", A.pfad)).toBe(0);
    expect(await code(sehen(null, A.pfad))).not.toBe(1);
    // la leitung lit, elle ne retire pas ; le remplaçant non plus
    expect(await meldung(archivieren("gf", A.id))).toBe("42501 Keine Berechtigung — nur die eigenen Anhänge");
    expect(await meldung(archivieren("cleo", A.id))).toBe("42501 Keine Berechtigung — nur die eigenen Anhänge");
    // période trop longue
    expect(await code(lesen("bea", null, TAG.von, TAG.z.replace(/^(\d{4})/, (j) => String(Number(j) + 1))))).toBe("22023");
  });

  it("③ limites : 10 Mo, types (extension ET MIME), jour futur, jour pas enregistré, 10 par jour", async () => {
    expect(await meldung(anmelden("bea", TAG.h, "gross.pdf", PDF, MB10 + 1))).toBe("22023 Datei zu groß — höchstens 10 MB");
    expect(await code(anmelden("bea", TAG.h, "leer.pdf", PDF, 0))).toBe("22023");
    expect(await meldung(anmelden("bea", TAG.h, "virus.exe", "application/x-msdownload", 10)))
      .toBe("22023 Dateityp nicht erlaubt — PDF, JPG, PNG, HEIC, DOCX oder XLSX");
    expect(await code(anmelden("bea", TAG.h, "alt.doc", "application/msword", 10))).toBe("22023");
    expect(await meldung(anmelden("bea", TAG.h, "foto.png", PDF, 10))).toBe("22023 Dateityp nicht erlaubt — Endung und Inhalt passen nicht zusammen");
    expect(await code(anmelden("bea", TAG.h, "a/b.pdf", PDF, 10))).toBe("22023");
    expect(await meldung(anmelden("bea", TAG.z, "plan.pdf", PDF, 10))).toBe("22023 Anhänge erst am Tag selbst");
    expect(await meldung(anmelden("bea", TAG.b, "plan.pdf", PDF, 10))).toBe("22023 Bitte den Tag zuerst speichern, dann Dateien anhängen");
    // les types permis, MIME vide ou octet-stream compris (HEIC, Office) : l'extension décide
    const typen = [["scan.JPEG", "image/jpeg", "jpg"], ["skizze.png", "image/png", "png"], ["baustelle.heic", "", "heic"],
      ["bericht.docx", "application/octet-stream", "docx"], ["liste.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"],
      ["genau10mb.pdf", PDF, "pdf"]];
    for (const [name, typ, ext] of typen) {
      const a = await anmelden("bea", TAG.h, name, typ, name.startsWith("genau") ? MB10 : 100);
      expect(a.pfad.endsWith("." + ext)).toBe(true);
    }
    // A + 6 + 3 = 10 : la onzième refuse (les annonces sans fichier comptent 30 minutes)
    for (const n of [1, 2, 3]) await anmelden("bea", TAG.h, `zusatz-${n}.pdf`, PDF, 10);
    expect(await meldung(anmelden("bea", TAG.h, "elf.pdf", PDF, 10))).toBe("22023 Höchstens 10 Anhänge pro Tag");
    // une annonce ancienne sans fichier ne bloque plus ; et son chemin ne s'ouvre plus au dépôt
    const alt = await eins("select id, pfad from public.tagesbericht_anhaenge where name = 'zusatz-3.pdf'");
    await q("update public.tagesbericht_anhaenge set erstellt_am = now() - interval '31 minutes' where id = $1", [alt.id]);
    expect(await code(ablegen("bea", alt.pfad))).toBe("42501");
    const neu = await anmelden("bea", TAG.h, "elf.pdf", PDF, 10);
    expect(neu.name).toBe("elf.pdf");
    // un autre jour garde sa propre limite
    expect((await anmelden("bea", TAG.a, "gestern.pdf", PDF, 10)).datum).toBe(TAG.a);
  });

  it("④ retirer = archiviert_am : la ligne et le fichier restent, plus rien ne les rend ; aucun DELETE", async () => {
    const zeilen = (await eins("select count(*)::int n from public.tagesbericht_anhaenge")).n;
    expect(await archivieren("bea", A.id)).toEqual({ id: A.id, archiviert: true });
    expect(await archivieren("bea", A.id)).toEqual({ id: A.id, archiviert: true });   // rejeu
    expect((await lesen("bea", null, TAG.h, TAG.h)).anhaenge.map((x) => x.id)).not.toContain(A.id);
    expect((await lesen("gf", K.bea.sub, TAG.h, TAG.h)).anhaenge.map((x) => x.id)).not.toContain(A.id);
    expect(await sehen("bea", A.pfad)).toBe(0);
    expect(await sehen("gf", A.pfad)).toBe(0);
    expect(await meldung(bestaetigen("bea", A.id))).toBe("22023 Anhang ist entfernt");
    const z = await eins("select archiviert_am is not null a, archiviert_von::text v, hochgeladen_am is not null h from public.tagesbericht_anhaenge where id = $1", [A.id]);
    expect(z).toEqual({ a: true, v: K.bea.sub, h: true });
    expect((await eins("select count(*)::int n from public.tagesbericht_anhaenge")).n).toBe(zeilen);
    expect((await eins("select count(*)::int n from storage.objects where name = $1", [A.pfad])).n).toBe(1);   // le fichier reste
    // aucun DELETE : ni la table (aucun droit), ni l'objet (aucune policy), pour personne
    for (const wer of ["bea", "gf", "cleo", "ma"]) {
      expect(await code(als(wer, () => q("delete from public.tagesbericht_anhaenge")))).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_anhaenge set archiviert_am = null")))).toBe("42501");
      const weg = await als(wer, () => db.query("delete from storage.objects where bucket_id = $1", [BUCKET]));
      expect(weg.affectedRows).toBe(0);
      const um = await als(wer, () => db.query("update storage.objects set metadata = '{}' where bucket_id = $1", [BUCKET]));
      expect(um.affectedRows).toBe(0);
    }
    expect((await eins("select count(*)::int n from storage.objects where bucket_id = $1", [BUCKET])).n).toBe(1);
  });

  it("⑤ le texte : SECURITY DEFINER, search_path '', droits ; bucket privé ; deux policies (SELECT, INSERT), aucune UPDATE/DELETE", async () => {
    expect(await funktionen()).toEqual(FUNKTIONEN);
    const f = await q(`select p.proname, p.prosecdef s, p.proconfig::text c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'tagesbericht\_anh%' order by 1`);
    for (const x of f) {
      expect(x.c).toBe('{"search_path=\\"\\""}');
      expect(x.anon).toBe(false);
      if (x.proname !== "tagesbericht_anhang_typ") expect(x.s).toBe(true);
    }
    const offen = f.filter((x) => x.auth).map((x) => x.proname).sort();
    expect(offen).toEqual(["tagesbericht_anhaenge_lesen", "tagesbericht_anhang_ablegbar", "tagesbericht_anhang_anmelden",
      "tagesbericht_anhang_archivieren", "tagesbericht_anhang_bestaetigen", "tagesbericht_anhang_lesbar"]);
    expect(await eins("select public, file_size_limit::int l, array_length(allowed_mime_types, 1) n from storage.buckets where id = $1", [BUCKET]))
      .toEqual({ public: false, l: MB10, n: 7 });
    expect(await policies()).toEqual([{ policyname: "tagesbericht_anhang_ablegen", cmd: "INSERT" }, { policyname: "tagesbericht_anhang_lesen", cmd: "SELECT" }]);
    const t = await eins(`select c.relrowsecurity r, (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = 'tagesbericht_anhaenge') n,
      has_table_privilege('authenticated', 'public.tagesbericht_anhaenge', 'select') s from pg_class c where c.oid = 'public.tagesbericht_anhaenge'::regclass`);
    expect(t).toEqual({ r: true, n: 0, s: false });
    const sql = lies(MIG_PFAD).replace(/--[^\n]*/g, "");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/for\s+(delete|update|all)\s+to/i);
    expect(sql).not.toMatch(/public\.\w*(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)/i);   // aucune table ni fonction de paie
    expect(sql).not.toMatch(/zielbezug|hindernis/i);
  });

  it("⑥ aller → retour → re-aller : fonctions et policies partent et reviennent ; table, lignes et bucket restent", async () => {
    const zeilen = await q("select id, archiviert_am is not null a from public.tagesbericht_anhaenge order by id");
    await spielen(INVERSE);
    expect(await funktionen()).toEqual([]);
    expect(await policies()).toEqual([]);
    expect(await q("select id, archiviert_am is not null a from public.tagesbericht_anhaenge order by id")).toEqual(zeilen);
    expect((await eins("select count(*)::int n from storage.buckets where id = $1", [BUCKET])).n).toBe(1);
    expect(await sehen("bea", (await eins("select pfad from public.tagesbericht_anhaenge where hochgeladen_am is null limit 1")).pfad)).toBe(0);
    await spielen(INVERSE);                                                    // rejouable
    await spielen(MIG_PFAD);
    await spielen(MIG_PFAD);                                                   // rejouable
    expect(await funktionen()).toEqual(FUNKTIONEN);
    expect((await policies()).length).toBe(2);
    expect(await q("select id, archiviert_am is not null a from public.tagesbericht_anhaenge order by id")).toEqual(zeilen);
    expect((await lesen("gf", K.bea.sub, TAG.h, TAG.h)).anhaenge).toEqual([]);   // A archivée, les autres jamais arrivées
  });
});
