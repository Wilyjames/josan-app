// ============================================================
//  V10 · LA PHOTO A DES TABLES DE LA SEQUENCE FINALE, MESUREE SUR UN VRAI
//  POSTGRES (24.09.2026).
//
//  CE QUE CE BANC TIENT. La migration staging-seulement
//  supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql,
//  appliquee TELLE QUELLE (deux fois : elle se rejoue) a un PGlite en
//  memoire, sur un decor qui porte les pieges du staging releves en lecture
//  seule le 24.09 : une table partitionnee a identite ALWAYS (event_log),
//  une colonne generee (zuweisungen.ist_gruen), une table immuable dont le
//  declencheur leve 42501 (ma_konto_bewegungen) et un declencheur d insertion
//  qui applique la bewegung au solde, un declencheur qui reecrit created_by,
//  un audit qui ecrit event_log a chaque ligne, une auto-reference et une
//  sequence serial (lohn_exporte), un cycle de clefs (mitarbeiter <-> profiles),
//  profiles pendue a auth.users, une colonne nommee « t », et des tables que
//  la photo ne porte PAS (app_state, sicherungen).
//
//   ① la garde du monde : le fichier tel quel refuse de rien poser hors du
//     staging, et des fonctions posees refusent de tourner hors du staging ;
//   ② les droits : quatre portes security definer, search_path fixe, EXECUTE
//     au PROPRIETAIRE seul pour les neuf fonctions (ni anon, ni
//     authenticated, ni public, ni service_role), et les deux schemas fermes
//     a tous ; anon comme service_role refuses a la porte, en vrai ;
//   ③ la fidelite : photo, destruction « sortie d usine + backfill » avec
//     tous les declencheurs actifs, retour : chaque table rendue a
//     l identique (empreintes), identites gardees, colonnes generees
//     recalculees, aucun declencheur n a sonne pendant le retour, les
//     sequences jamais en arriere, l ordre des clefs etrangeres, ce qui
//     n est pas dans la photo laisse tel quel ;
//   ④ deux applications du retour rendent la meme maison ;
//   ⑤ bis la porte refuse de rendre une AUTRE photo que celle qu on lui
//     nomme (photo_zurueck(p_photo_id)), sans rien toucher ;
//   ⑤ un orphelin annule TOUT le retour, la photo reste ;
//   ⑥ une photo pas rendue ne s ecrase pas quand les tables ont bouge, ni ne
//     s efface.
//
//  CE QU IL NE PROUVE PAS. Que la migration est posee au staging, ni que
//  `set local session_replication_role` y passe pour le role postgres
//  (supautils l autorise, relu le 24.09) : c est l essai a blanc de la
//  session principale (be-schluss.mjs --tabellen-probe) qui le montre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const ICI = dirname(fileURLToPath(import.meta.url));
const DATEI = join(ICI, "..", "..", "supabase", "nur-staging", "20260924150000_be_schluss_photo_der_tabellen.sql");
const SQL = readFileSync(DATEI, "utf8");
const STAGING_SID = "7666007964130682852";
const PROD_SID = "7656983981618135123";

const ROLLEN = `do $r$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
end $r$;`;

/** Le decor : les pieges du staging, en petit. */
const DEKOR = `
create schema auth;
create table auth.users (id uuid primary key);
create table public.app_state (key text primary key, value text);
create table public.tabellen_klassen (tabelle text primary key, klasse text);
create table public.dateien (id uuid primary key, name text);
create table public.sicherungen (id uuid primary key default gen_random_uuid(),
  datei_id uuid references public.dateien (id) on delete set null, inhalt jsonb,
  constraint sicherung_hat_inhalt check (inhalt is not null or datei_id is not null));
create table public.mitarbeiter (id uuid primary key, source_key text unique, name text not null, created_by uuid);
create table public.profiles (id uuid primary key references auth.users (id) on delete cascade, email text not null,
  mitarbeiter_uuid uuid references public.mitarbeiter (id), avatar_datei_id uuid references public.dateien (id) on delete set null,
  rolle text);
alter table public.mitarbeiter add constraint mitarbeiter_created_by_fkey foreign key (created_by) references public.profiles (id);
create table public.baustellen (id uuid primary key, source_key text unique, name text);
create table public.schichten (id uuid primary key, baustelle_id uuid not null references public.baustellen (id),
  source_key text unique, datum date, created_by uuid references public.profiles (id));
create table public.zuweisungen (id uuid primary key, schicht_id uuid not null references public.schichten (id) on delete cascade,
  mitarbeiter_id uuid references public.mitarbeiter (id), status text not null default 'geplant', bestaetigte_version int,
  ist_gruen boolean generated always as (status = 'bestaetigt' and bestaetigte_version is not null) stored);
create table public.event_log (id bigint generated always as identity, am timestamptz not null default now(),
  aktion text, tabelle text, primary key (id, am)) partition by range (am);
create table public.event_log_2026 partition of public.event_log for values from ('2026-01-01') to ('2027-01-01');
create table public.event_log_default partition of public.event_log default;
create table public.ma_konten (id uuid primary key, mitarbeiter_id uuid references public.mitarbeiter (id), saldo numeric not null default 0);
create table public.ma_konto_bewegungen (id uuid primary key, konto_id uuid not null references public.ma_konten (id),
  betrag numeric not null, notiz text);
create table public.lohn_exporte (id bigserial primary key, ersetzt bigint references public.lohn_exporte (id), notiz text);
create table public.urlaub_konto (id uuid primary key, mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  verbraucht numeric not null default 0);
create table public.presence (id uuid primary key, mitarbeiter_id uuid not null references public.mitarbeiter (id),
  datei_id uuid references public.dateien (id));
create table public.notizen_mit_t (id int primary key, t text);

create function public.audit_zeile() returns trigger language plpgsql as $$
begin insert into public.event_log (aktion, tabelle) values (tg_op, tg_table_name); return coalesce(new, old); end $$;
create function public.unveraenderlich() returns trigger language plpgsql as $$
begin raise exception 'Kontobewegungen sind unveraenderlich' using errcode = '42501'; end $$;
create function public.bewegung_anwenden() returns trigger language plpgsql as $$
begin update public.ma_konten set saldo = saldo + new.betrag where id = new.konto_id; return new; end $$;
create function public.erzwinge_created_by() returns trigger language plpgsql as $$
begin new.created_by := null; return new; end $$;
create function public.rolle_setzen() returns trigger language plpgsql as $$
begin new.rolle := coalesce(new.rolle, 'standard') || '+t'; return new; end $$;
create trigger trg_99_audit after insert or update or delete on public.schichten for each row execute function public.audit_zeile();
create trigger trg_99_audit after insert or update or delete on public.zuweisungen for each row execute function public.audit_zeile();
create trigger trg_99_audit after insert or update or delete on public.mitarbeiter for each row execute function public.audit_zeile();
create trigger trg_99_audit after insert or update or delete on public.baustellen for each row execute function public.audit_zeile();
create trigger trg_00_unveraenderlich before update or delete on public.ma_konto_bewegungen for each row execute function public.unveraenderlich();
create trigger trg_anwenden after insert on public.ma_konto_bewegungen for each row execute function public.bewegung_anwenden();
create trigger trg_created_by before insert on public.schichten for each row execute function public.erzwinge_created_by();
create trigger trg_rolle before insert or update on public.profiles for each row execute function public.rolle_setzen();
`;

// Des uuid lisibles.
const U = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const [U1, U2, U3] = [U(1), U(2), U(3)];
const [M1, M2, M3] = [U(11), U(12), U(13)];
const [D1, D2, D9] = [U(21), U(22), U(29)];
const [B1, B2] = [U(31), U(32)];
const [S1, S2] = [U(41), U(42)];
const [Z1, Z2] = [U(51), U(52)];
const K1 = U(61);
const [W1, W2] = [U(71), U(72)];

/** L etat de depart, pose en mode replique : des valeurs EXACTES, comme en
 *  porte une base vivante (created_by d un vrai compte, un solde deja
 *  applique, des numeros d event_log deja donnes). */
const SAAT = `
begin;
set local session_replication_role = replica;
insert into auth.users values ('${U1}'), ('${U2}');
insert into public.dateien values ('${D1}', 'au.pdf');
insert into public.mitarbeiter values ('${M1}', 'm01', 'Anna', null), ('${M2}', 'm02', 'Bert', '${U1}');
insert into public.profiles values ('${U1}', 'a@x.de', '${M1}', '${D1}', 'administrator'), ('${U2}', 'b@x.de', null, null, 'mitarbeiter');
insert into public.baustellen values ('${B1}', 'bst:karlsruhe', 'Karlsruhe');
insert into public.schichten values ('${S1}', '${B1}', 'plan:2026-40:b0:t1', '2026-10-01', '${U1}');
insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status, bestaetigte_version) values ('${Z1}', '${S1}', '${M1}', 'bestaetigt', 1);
insert into public.event_log (id, am, aktion, tabelle) overriding system value values
  (1, '2026-09-01T08:00:00Z', 'INSERT', 'schichten'), (2, '2026-09-02T08:00:00Z', 'INSERT', 'zuweisungen'), (3, '2030-01-01T00:00:00Z', 'ALT', 'x');
select setval(pg_get_serial_sequence('public.event_log', 'id'), 3, true);
insert into public.ma_konten values ('${K1}', '${M1}', 10);
insert into public.ma_konto_bewegungen values ('${W1}', '${K1}', 10, 'Vorschuss');
insert into public.lohn_exporte (id, ersetzt, notiz) values (1, null, 'Sept'), (2, 1, 'Sept bis');
select setval(pg_get_serial_sequence('public.lohn_exporte', 'id'), 2, true);
insert into public.urlaub_konto values ('${U(81)}', '${M1}', 3);
insert into public.presence values ('${U(91)}', '${M1}', '${D1}');
insert into public.notizen_mit_t values (1, 'x');
insert into public.app_state values ('state:x', 'A');
commit;`;

/** Ce que la sortie d usine et le backfill font aux tables, DECLENCHEURS
 *  ACTIFS : suppressions, remise a zero, nouvelles lignes de reference et de
 *  saisie, lien profiles.mitarbeiter_uuid, bewegung appliquee au solde, audit. */
const ZERSTOERUNG = `
delete from public.zuweisungen;
delete from public.schichten;
delete from public.baustellen;
update public.urlaub_konto set verbraucht = 0;
insert into public.mitarbeiter values ('${M3}', 'm14', 'Neu', null);
update public.profiles set mitarbeiter_uuid = '${M3}' where id = '${U1}';
insert into public.baustellen values ('${B2}', 'bst:neu', 'Neu');
insert into public.schichten values ('${S2}', '${B2}', 'plan:2026-41:b0:t1', '2026-10-08', '${U1}');
insert into public.zuweisungen (id, schicht_id, mitarbeiter_id) values ('${Z2}', '${S2}', '${M3}');
insert into public.ma_konto_bewegungen values ('${W2}', '${K1}', 5, 'backfill');
insert into public.lohn_exporte (ersetzt, notiz) values (2, 'Okt');
-- « restart identity » d une ancienne sortie d usine : la sequence repart de 1.
select setval(pg_get_serial_sequence('public.lohn_exporte', 'id'), 1, false);
insert into public.dateien values ('${D2}', 'neu.pdf');
insert into public.presence values ('${U(92)}', '${M3}', '${D2}');
update public.notizen_mit_t set t = 'y';
insert into auth.users values ('${U3}');
insert into public.profiles values ('${U3}', 'c@x.de', '${M1}', null, 'eingeladen');
update public.app_state set value = 'B' where key = 'state:x';`;

const j = (r) => r.rows[0][Object.keys(r.rows[0])[0]];
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };

let db, SID;
const q = (s, p) => db.query(s, p);
const eins = async (s) => j(await q(s));
const angepasst = () => SQL.split(STAGING_SID).join(SID);

beforeAll(async () => {
  db = new PGlite();
  SID = String(await eins("select system_identifier::text as sid from pg_control_system()"));
  await db.exec(ROLLEN);
  await db.exec(DEKOR);
  await db.exec(SAAT);
  // Le fichier, la garde reglee sur l identifiant de CE cluster : c est la
  // seule difference avec le fichier du depot. Deux fois : il se rejoue.
  await db.exec(angepasst());
  await db.exec(angepasst());
}, 120000);

afterAll(async () => { if (db) await db.close(); });

describe("① la garde du monde", () => {
  it("le fichier nomme le staging, et la production est un autre cluster", () => {
    expect(STAGING_SID).not.toBe(PROD_SID);
    expect(SQL.split(STAGING_SID).length - 1, "la garde du fichier et celle des fonctions").toBe(2);
    expect(SQL).not.toContain(PROD_SID);
    // La garde est la PREMIERE instruction : rien n est pose avant elle.
    const ersteAnweisung = SQL.split("\n").find((l) => l.trim() && !l.trim().startsWith("--"));
    expect(ersteAnweisung.trim()).toBe("do $wache$");
  });

  it("tel quel, le fichier ne pose RIEN hors du staging", async () => {
    const fremd = new PGlite();
    try {
      await fremd.exec(ROLLEN);
      const e = await fehler(fremd.exec(SQL));
      expect(e && e.message).toMatch(/n est pas le staging/);
      const r = await fremd.query("select count(*)::int as n from pg_namespace where nspname like 'be_schluss_photo%'");
      expect(r.rows[0].n).toBe(0);
    } finally { await fremd.close(); }
  }, 60000);

  it("des fonctions posees sur un autre cluster refusent de tourner", async () => {
    const fremd = new PGlite();
    try {
      await fremd.exec(ROLLEN);
      const sid = (await fremd.query("select system_identifier::text as sid from pg_control_system()")).rows[0].sid;
      // Seule la garde du fichier est levee : celle des fonctions garde le staging.
      await fremd.exec(SQL.replace(STAGING_SID, sid));
      for (const f of ["photo_nehmen()", "photo_pruefen()", "photo_zurueck()", "photo_verwerfen()"]) {
        const e = await fehler(fremd.query(`select be_schluss_photo.${f}`));
        expect(e && e.message, f).toMatch(/n est pas le staging/);
      }
    } finally { await fremd.close(); }
  }, 60000);

  it("chaque porte rejoue la garde en premier", () => {
    for (const f of ["photo_nehmen", "photo_pruefen", "photo_zurueck", "photo_verwerfen"]) {
      const koerper = SQL.slice(SQL.indexOf(`function be_schluss_photo.${f}(`));
      const begin = koerper.indexOf("\nbegin\n");
      expect(koerper.slice(begin, begin + 60), f).toContain("perform be_schluss_photo.wache();");
    }
  });
});

describe("② les droits", () => {
  const TUEREN = ["photo_nehmen(boolean)", "photo_pruefen()", "photo_zurueck(uuid)", "photo_verwerfen()"];
  const HILFEN = ["wache()", "menge()", "abdruck(text,text,text[])", "reihenfolge()", "vergleich()"];
  it("quatre portes security definer ; toutes les fonctions a search_path fixe", async () => {
    const r = await q(`select p.oid::regprocedure::text as f, p.prosecdef as sd, coalesce(array_to_string(p.proconfig, ' '), '') as konfig
                         from pg_proc p where p.pronamespace = 'be_schluss_photo'::regnamespace order by 1`);
    const liste = r.rows.map((x) => x.f.replace("be_schluss_photo.", "").replace(/, /g, ","));
    expect(liste.sort()).toEqual([...TUEREN, ...HILFEN].sort());
    for (const x of r.rows) {
      expect(x.konfig, x.f).toMatch(/search_path=pg_catalog, pg_temp/);
      const tuer = TUEREN.some((t) => x.f.replace(/, /g, ",").endsWith(t));
      expect(x.sd, x.f).toBe(tuer);
    }
  });

  // 24.09 : service_role N A PAS ce droit, et il n en a jamais eu besoin. Le
  // conducteur passe par l API de gestion, ou current_user vaut « postgres »,
  // le proprietaire de ces fonctions : un proprietaire garde son EXECUTE apres
  // tout revoke. Donner photo_zurueck (vider et recharger 205 tables en un
  // appel) a la clef la plus distribuee de l application aurait cree un
  // pouvoir de destruction neuf, pour zero besoin.
  it("EXECUTE : le proprietaire seul ; jamais anon, authenticated, public ni service_role", async () => {
    for (const f of [...TUEREN, ...HILFEN]) {
      const sig = `be_schluss_photo.${f}`;
      const r = await q(`select has_function_privilege('anon', '${sig}', 'execute') as anon,
                                has_function_privilege('authenticated', '${sig}', 'execute') as auth,
                                has_function_privilege('service_role', '${sig}', 'execute') as svc,
                                exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                                         where p.oid = '${sig}'::regprocedure and a.grantee = 0) as pub`);
      expect(r.rows[0], f).toEqual({ anon: false, auth: false, svc: false, pub: false });
    }
    // Le proprietaire, lui, entre : c est ce qui fait que fermer a tous ne
    // ferme rien au conducteur.
    const eigner = await eins("select current_user");
    for (const f of TUEREN) {
      expect(Boolean(await eins(`select has_function_privilege('${eigner}', 'be_schluss_photo.${f}', 'execute')`)), f).toBe(true);
    }
    // Et le fichier n ouvre RIEN : pas un grant.
    expect(SQL).not.toMatch(/^\s*grant /mi);
  });

  it("les schemas : ni be_schluss_photo ni sa copie ne sont ouverts a personne", async () => {
    const r = await q(`select has_schema_privilege('anon', 'be_schluss_photo', 'usage') as a,
                              has_schema_privilege('authenticated', 'be_schluss_photo', 'usage') as b,
                              has_schema_privilege('service_role', 'be_schluss_photo', 'usage') as c,
                              has_schema_privilege('service_role', 'be_schluss_photo_kopie', 'usage') as d,
                              has_schema_privilege('anon', 'be_schluss_photo_kopie', 'usage') as e`);
    expect(r.rows[0]).toEqual({ a: false, b: false, c: false, d: false, e: false });
  });

  it("anon ET service_role sont refuses a la porte, en vrai", async () => {
    for (const rolle of ["anon", "service_role"]) {
      await db.exec(`set role ${rolle}`);
      const e = await fehler(q("select be_schluss_photo.photo_pruefen()"));
      await db.exec("reset role");
      expect(e && e.message, rolle).toMatch(/permission denied/);
    }
    // Le proprietaire, lui, passe.
    const ok = await fehler(q("select be_schluss_photo.photo_pruefen()"));
    expect(ok).toBeNull();
  });
});

describe("③ ④ la photo, la destruction, le retour, deux fois", () => {
  let photo, vorher, zurueck1, zurueck2, nachDerZerstoerung;
  const snap = async () => ({
    event_log: (await q("select id::int, aktion from public.event_log order by id")).rows,
    zuweisungen: (await q("select id, ist_gruen from public.zuweisungen order by id")).rows,
    schichten: (await q("select id, created_by from public.schichten order by id")).rows,
    saldo: Number(await eins(`select saldo from public.ma_konten where id = '${K1}'`)),
    bewegungen: (await q("select id from public.ma_konto_bewegungen order by id")).rows.map((x) => x.id),
    profiles: (await q("select id, mitarbeiter_uuid, rolle from public.profiles order by id")).rows,
    mitarbeiter: (await q("select id from public.mitarbeiter order by id")).rows.map((x) => x.id),
    urlaub: Number(await eins("select verbraucht from public.urlaub_konto")),
    presence: (await q("select id from public.presence order by id")).rows.map((x) => x.id),
    dateien: (await q("select id from public.dateien order by id")).rows.map((x) => x.id),
    t: await eins("select t from public.notizen_mit_t"),
    lohn: (await q("select id::int from public.lohn_exporte order by id")).rows.map((x) => x.id),
  });

  beforeAll(async () => {
    vorher = await snap();
    photo = await eins("select be_schluss_photo.photo_nehmen() as p");
    await db.exec(ZERSTOERUNG);
    nachDerZerstoerung = await eins("select be_schluss_photo.photo_pruefen() as p");
    zurueck1 = await eins("select be_schluss_photo.photo_zurueck() as p");
  }, 60000);

  it("la photo porte chaque table de base du schema public, sauf les exclues NOMMEES", async () => {
    const r = await q("select tabelle, modus from be_schluss_photo.tabellen order by tabelle");
    expect(r.rows.map((x) => x.tabelle)).toEqual(["baustellen", "dateien", "event_log", "lohn_exporte", "ma_konten",
      "ma_konto_bewegungen", "mitarbeiter", "notizen_mit_t", "presence", "profiles", "schichten", "urlaub_konto", "zuweisungen"]);
    expect(r.rows.find((x) => x.tabelle === "profiles").modus).toBe("nur_update");
    expect(photo).toMatchObject({ tabellen: 13 });
    expect(photo.photo_id).toMatch(/^[0-9a-f-]{36}$/);
    // Les copies sont TYPEES : la meme colonne, le meme type.
    const typ = await eins("select atttypid::regtype::text from pg_attribute where attrelid = 'be_schluss_photo_kopie.event_log'::regclass and attname = 'id'");
    expect(typ).toBe("bigint");
  });

  it("apres la destruction, photo_pruefen le voit (tables, pas le magasin)", () => {
    expect(nachDerZerstoerung.da).toBe(true);
    expect(nachDerZerstoerung.status).toBe("genommen");
    expect(nachDerZerstoerung.gleich).toBe(false);
    const bewegt = nachDerZerstoerung.abweichungen.map((a) => a.tabelle).sort();
    for (const t of ["baustellen", "schichten", "zuweisungen", "mitarbeiter", "profiles", "ma_konten", "ma_konto_bewegungen",
      "urlaub_konto", "event_log", "presence", "dateien", "notizen_mit_t", "lohn_exporte"]) expect(bewegt, t).toContain(t);
    expect(nachDerZerstoerung.neue_zeilen_behalten).toEqual({ profiles: 1 });
  });

  it("le retour rend chaque table a l identique : empreintes egales a la photo", async () => {
    expect(zurueck1.gleich).toBe(true);
    expect(zurueck1.abweichungen).toEqual([]);
    expect(zurueck1.empreinte_live).toBe(photo.empreinte);
    expect(zurueck1.empreinte_photo).toBe(photo.empreinte);
    expect(zurueck1.photo_id).toBe(photo.photo_id);
    const p = await eins("select be_schluss_photo.photo_pruefen() as p");
    expect(p).toMatchObject({ gleich: true, status: "zurueckgegeben", zurueck_anzahl: 1, empreinte_live: photo.empreinte });
  });

  it("aucun declencheur n a sonne pendant le retour : ni audit, ni solde reapplique, ni created_by, ni role reecrit", async () => {
    const nach = await snap();
    expect(nach.event_log).toEqual(vorher.event_log);
    expect(nach.saldo).toBe(10);
    expect(nach.bewegungen).toEqual([W1]);
    expect(nach.schichten).toEqual([{ id: S1, created_by: U1 }]);
    const p1 = nach.profiles.find((x) => x.id === U1);
    expect(p1).toEqual({ id: U1, mitarbeiter_uuid: M1, rolle: "administrator" });
  });

  it("identites gardees, colonnes generees recalculees, sequences jamais en arriere", async () => {
    const nach = await snap();
    expect(nach.event_log.map((x) => x.id)).toEqual([1, 2, 3]);
    expect(nach.zuweisungen).toEqual([{ id: Z1, ist_gruen: true }]);
    expect(nach.lohn).toEqual([1, 2]);
    // Une sequence remise a 1 pendant la fenetre est recalee sur le plus grand
    // numero rendu : le prochain ne heurte aucune ligne.
    expect(zurueck1.sequenzen.map((x) => x.sequenz)).toEqual(["public.lohn_exporte_id_seq"]);
    const naechster = Number(await eins("select nextval(pg_get_serial_sequence('public.lohn_exporte', 'id'))"));
    expect(naechster).toBe(3);
    // Celle qui a avance pendant la fenetre ne recule pas : les numeros donnes
    // ne se redonnent pas.
    const el = Number(await eins("select last_value from public.event_log_id_seq"));
    expect(el).toBeGreaterThan(3);
  });

  it("l ordre des clefs etrangeres : les parents avant les enfants ; un cycle ne bloque rien", () => {
    const r = zurueck1.reihenfolge;
    expect(r.indexOf("baustellen")).toBeLessThan(r.indexOf("schichten"));
    expect(r.indexOf("schichten")).toBeLessThan(r.indexOf("zuweisungen"));
    expect(r.indexOf("ma_konten")).toBeLessThan(r.indexOf("ma_konto_bewegungen"));
    expect(r.indexOf("dateien")).toBeLessThan(r.indexOf("presence"));
    expect(r.length).toBe(13);
  });

  it("ce que la photo ne porte pas reste tel quel : le magasin, le compte invite", async () => {
    const nach = await snap();
    expect(await eins("select value from public.app_state where key = 'state:x'")).toBe("B");
    const p3 = nach.profiles.find((x) => x.id === U3);
    expect(p3 && p3.mitarbeiter_uuid).toBe(M1);
    expect(nach.mitarbeiter).toEqual([M1, M2]);
    expect(nach.dateien).toEqual([D1]);
    expect(nach.presence).toEqual([U(91)]);
    expect(nach.urlaub).toBe(3);
    expect(nach.t).toBe("x");
    expect(zurueck1.fehlend).toEqual({});
    expect(zurueck1.neue_zeilen_behalten).toEqual({ profiles: 1 });
  });

  it("apres le retour, le mode ordinaire est revenu DANS la meme transaction : un declencheur y sonne de nouveau", async () => {
    expect(await eins("show session_replication_role")).toBe("origin");
    const vorN = Number(await eins("select count(*) from public.event_log"));
    const res = await db.exec(`begin;
      select be_schluss_photo.photo_zurueck();
      select current_setting('session_replication_role') as be_rolle;
      insert into public.baustellen values ('${U(33)}', 'bst:probe', 'Probe');
      select count(*)::int as be_n from public.event_log;
      rollback;`);
    const wert = (k) => { const r = res.find((x) => x && x.rows && x.rows[0] && k in x.rows[0]); return r ? r.rows[0][k] : undefined; };
    expect(wert("be_rolle")).toBe("origin");
    expect(wert("be_n")).toBe(vorN + 1);
    // On rend la maison pour la suite du banc (le « rollback » a tout defait).
    zurueck2 = await eins("select be_schluss_photo.photo_zurueck() as p");
  });

  it("④ la seconde application rend la meme maison", async () => {
    expect(zurueck2.gleich).toBe(true);
    expect(zurueck2.empreinte_live).toBe(photo.empreinte);
    const nach = await snap();
    expect(nach.event_log).toEqual(vorher.event_log);
    expect(nach.saldo).toBe(10);
    expect(await eins("select zurueck_anzahl from be_schluss_photo.kopf")).toBe(2);
  });
});

describe("⑤ bis la porte refuse de rendre une AUTRE photo que celle qu on lui nomme", () => {
  it("photo_zurueck(<un autre identifiant>) : 55000, et rien n a bouge", async () => {
    // Le conducteur nomme TOUJOURS la photo qu il croit rendre. Si la base en
    // porte une autre (un photo_nehmen(true) a la main, une photo d une
    // sequence d avant, un fichier d etat repris), le geste le plus
    // destructeur de la sequence ne part pas : il se joue apres le Werksreset,
    // quand plus rien ne rattrape.
    const vraie = await eins("select id::text from be_schluss_photo.kopf");
    await db.exec("update public.notizen_mit_t set t = 'bouge'");
    const fremd = "0f9c1c4e-1f2a-4b3c-8d5e-6a7b8c9d0e1f";
    const e = await fehler(q(`select be_schluss_photo.photo_zurueck('${fremd}'::uuid)`));
    expect(e && e.code).toBe("55000");
    expect(e.message).toMatch(new RegExp(`la base porte la photo ${vraie}`));
    expect(e.message).toMatch(/retour refuse, rien n a ete touche/);
    // Rien n a ete rendu : la table bougee l est toujours, la photo n a pas change de statut.
    expect(await eins("select t from public.notizen_mit_t")).toBe("bouge");
    expect(await eins("select status from be_schluss_photo.kopf")).toBe("zurueckgegeben");
    // Nommee juste, elle rend.
    const z = await eins(`select be_schluss_photo.photo_zurueck('${vraie}'::uuid) as p`);
    expect(z.gleich).toBe(true);
    expect(z.photo_id).toBe(vraie);
    expect(await eins("select t from public.notizen_mit_t")).toBe("x");
  });
});

describe("⑤ un orphelin annule tout le retour, la photo reste", () => {
  it("une ligne hors photo (sicherungen) qui tient une datei nee apres la photo : 23503, rien n a bouge", async () => {
    await db.exec(`insert into public.dateien values ('${D9}', 'sicherung.json');
      insert into public.sicherungen (datei_id) values ('${D9}');
      insert into public.baustellen values ('${U(34)}', 'bst:reste', 'Reste');`);
    const e = await fehler(q("select be_schluss_photo.photo_zurueck()"));
    expect(e && e.code).toBe("23503");
    expect(e.message).toMatch(/sicherungen_datei_id_fkey/);
    // Rien n est parti : la datei, la sicherung, la baustelle d apres la photo.
    expect(Number(await eins(`select count(*) from public.dateien where id = '${D9}'`))).toBe(1);
    expect(Number(await eins(`select count(*) from public.baustellen where id = '${U(34)}'`))).toBe(1);
    expect(await eins("show session_replication_role")).toBe("origin");
    const p = await eins("select be_schluss_photo.photo_pruefen() as p");
    expect(p.da).toBe(true);
    expect(p.gleich).toBe(false);
    // On defait le decor de ce cas, a la main, puis le retour passe.
    await db.exec(`delete from public.sicherungen; delete from public.dateien where id = '${D9}';`);
    const z = await eins("select be_schluss_photo.photo_zurueck() as p");
    expect(z.gleich).toBe(true);
  });
});

describe("⑥ une photo pas rendue ne s ecrase pas, ni ne s efface", () => {
  it("photo neuve sur des tables inchangees : permise ; tables bougees sans retour : refusee ; remplacement explicite : permis", async () => {
    const a = await eins("select be_schluss_photo.photo_nehmen() as p");
    const b = await eins("select be_schluss_photo.photo_nehmen() as p");
    expect(b.empreinte).toBe(a.empreinte);
    await db.exec(`update public.notizen_mit_t set t = 'z'`);
    const e = await fehler(q("select be_schluss_photo.photo_nehmen()"));
    expect(e && e.code).toBe("55000");
    expect(e.message).toMatch(/n a pas ete rendue/);
    const v = await fehler(q("select be_schluss_photo.photo_verwerfen()"));
    expect(v && v.code).toBe("55000");
    // La photo d avant est intacte : le retour la rend.
    const z = await eins("select be_schluss_photo.photo_zurueck() as p");
    expect(z.gleich).toBe(true);
    expect(await eins("select t from public.notizen_mit_t")).toBe("x");
    // Une photo prise, pas rendue, des tables qui bougent : seul le
    // remplacement EXPLICITE passe (jamais le conducteur, qui n appelle que
    // photo_nehmen()).
    await eins("select be_schluss_photo.photo_nehmen() as p");
    await db.exec(`update public.notizen_mit_t set t = 'z'`);
    const c = await eins("select be_schluss_photo.photo_nehmen(true) as p");
    expect(c.empreinte).not.toBe(a.empreinte);
    const z2 = await eins("select be_schluss_photo.photo_zurueck() as p");
    expect(z2.gleich).toBe(true);
    expect(await eins("select t from public.notizen_mit_t")).toBe("z");
  });

  it("une photo rendue s efface ; ensuite photo_pruefen dit qu il n y en a pas", async () => {
    const v = await eins("select be_schluss_photo.photo_verwerfen() as p");
    expect(v.verworfen).toBe(13);
    expect(Number(await eins("select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'be_schluss_photo_kopie'"))).toBe(0);
    expect(await eins("select be_schluss_photo.photo_pruefen() as p")).toEqual({ da: false });
    const e = await fehler(q("select be_schluss_photo.photo_zurueck()"));
    expect(e && e.message).toMatch(/aucune photo/);
  });
});
