// ============================================================
//  TAGESBERICHT · G1 — AUFTRAG (20261125260000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  les migrations du module jouées APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part
//  pour mesurer avant / après). Concept TB.2 v7 §4 G, axe T6 §2.1–2.2. Données INVENTÉES, rôles seulement.
//  Le jour de Berlin est celui de la base (tagesbericht_heute) ; l'âge d'un Auftrag se règle en base
//  (erstellt_am reculé) pour juger le délai de quittance sans attendre.
//  D1 (20261125200000, « qui porte la fonction ») : la VRAIE migration de D1 en FIXTURE de banc
//  (__tests__/fixtures/, md5 9cb200f70358 épinglé, jamais dans supabase/migrations) ; M8 la remplace à l'intégration.
//  Le jour du banc : tagesbericht_heute() relit `tb.heute` = le premier jour ouvré (lun–ven, hors fériés RP) à partir
//  d'aujourd'hui — la règle de D1 n'appelle aucun remplaçant le week-end.
//   ⓪ sans la migration : aucune RPC (42883) ; SANS D1 : la garde lève (P0001), rien n'est posé ; puis D1 (fixture)
//     et la migration ; refus · clé tagesbericht:auftrag absente ou
//     « aus », module absent ou « aus » → les 5 RPC 42501, rien écrit
//   ① refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501, rien écrit
//   ② Abteilung : leitung ; refus · bureau → 42501 ; refus · fonction inconnue / archivée, rolle mal formée → 22023 ;
//     rejeu sans écriture ; null = aucune
//   ③ anlegen : refus · porte e18_01 non scharf → 42501 ; refus · bureau → 42501 ; refus nommés 22023 (id, fonction
//     inconnue, archivée, sans Abteilung, sans Frist, Frist passée, Frist trop loin, non besetzt) ; né ; rejeu
//     identique ; refus · id déjà prise autrement → 22023
//   ④ lesen : la leitung tout (empfang complet, Abteilungen) ; le titulaire ; le remplaçant ne le voit pas avant
//     4 h (titulaire présent) ; un bureau sans la fonction ne voit rien ; refus · datum hors fenêtre → 22023
//   ⑤ règle ohne Quittung : après 4 h sans quittance, les remplaçants le voient (als vertretung, aucun grund)
//   ⑥ règle vertretung_aktiv : titulaire absent → le remplaçant DÉSIGNÉ PAR D1 le voit tout de suite (l'autre non) ;
//     jamais le statut
//   ⑥bis selon D1 : fenêtre d'absence du titulaire, rang (le rang 1 passe devant), « Kann nicht » (le rang suivant) ;
//     TÉMOIN · l'ancien bouchon (lecture des zuordnungen) rejoué en mutant : le second remplaçant le verrait (rouge)
//   ⑦ Übernehmen : refus · non visible → 42501 ; titulaire → art haupt ; rejeu = même ligne ; refus · un autre →
//     PT409 « Schon übernommen » (jamais 40001, règle 20261021225500) ; quittancé par un autre, le remplaçant ne le voit plus ; remplaçant (ohne
//     Quittung) → art vertretung ; deux remplaçants à la fois : un seul passe ; refus · Auftrag inconnu → 22023
//   ⑧ Auskunft : soi seul, aucun paramètre de profil
//   ⑨ aucune ligne neuve dans event_log ni app_state (le magasin des todos n'est jamais écrit par le serveur)
//   ⑩ refus · tables et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS ; role_permissions intact ;
//     texte de la migration (aucun DELETE, aucun droit, aucune paie ; tagesbericht_traeger_am APPELÉE, jamais définie)
//   ⑩bis « Nie löschen » : service_role = SELECT, INSERT, UPDATE seulement (ni DELETE ni TRUNCATE, 42501, lignes gardées)
//   ⑪ le délai de quittance du serveur = QUITTUNG_STUNDEN du client
//   ⑫ aller → retour (fonctions parties, tables et lignes gardées, la base marche) → re-aller
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { QUITTUNG_STUNDEN } from "../auftrag.js";

const MIG = "20261125260000_tagesbericht_auftrag.sql";
const MIG_AUSKUNFT = "20261125340000_tagesbericht_auftrag_auskunft.sql";   // après D4 : banc auftrag-auskunft-pglite
const FIX = path.join(process.cwd(), "src", "modules", "tagesbericht", "__tests__", "fixtures");
/** La VRAIE migration de D1 (bus kvfh), en fixture de banc — md5 épinglé ; M8 la remplace à l'intégration. */
const D1_FIXTURE = path.join(FIX, "20261125200000_tagesbericht_vertretung.sql");
const D1_MD5 = "9cb200f70358";
/** L'ANCIEN bouchon serveur (lecture des zuordnungen, avant D1) : il ne vit plus qu'ici, comme mutant (⑥bis). */
const ALTER_STUB = `create or replace function public.tagesbericht_auftrag_traeger(p_profil uuid, p_datum date)
returns table (funktion_id text, art text, zu_vertreten boolean)
language sql stable security definer set search_path = ''
as $$
  select distinct on (z.funktion_id) z.funktion_id, z.art,
         not exists (
           select 1 from public.tagesbericht_zuordnungen h
            where h.funktion_id = z.funktion_id and h.art = 'haupt' and h.archiviert_am is null
              and h.profil_id <> p_profil
              and h.gueltig_ab <= p_datum and (h.gueltig_bis is null or h.gueltig_bis >= p_datum)
              and not exists (select 1 from public.tagesbericht_tage g
                               where g.profil_id = h.profil_id and g.datum = p_datum and g.archiviert_am is null
                                 and g.status in ('urlaub', 'krank', 'frei'))) as zu_vertreten
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
   where z.profil_id = p_profil and z.archiviert_am is null
     and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
   order by z.funktion_id, case z.art when 'haupt' then 0 else 1 end;
$$;`;
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125260000_tagesbericht_auftrag_inverse.sql");
const RPC = ["tagesbericht_auftrag_abteilung_setzen(text,text)", "tagesbericht_auftrag_anlegen(text,text,timestamptz)",
  "tagesbericht_auftraege_lesen(date)", "tagesbericht_auftrag_uebernehmen(text)", "tagesbericht_auftrag_auskunft()"];
const HELFER = ["tagesbericht_auftrag_an()", "tagesbericht_auftrag_konto()", "tagesbericht_auftrag_quittung_stunden()",
  "tagesbericht_auftrag_traeger(uuid,date)", "tagesbericht_auftrag_sicht(uuid,date)", "tagesbericht_auftrag_json(text,text,uuid)"];
const TABELLEN = ["tagesbericht_funktion_abteilungen", "tagesbericht_auftraege", "tagesbericht_auftrag_empfang"];

const uid = (i) => `00000000-0000-4000-8000-0000112526${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbg1.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  haupt: { sub: uid(2), email: "person-b@tbg1.test", role: "disposition", drole: "kraftstoff", name: "Person B",  aktiv: true },
  vert1: { sub: uid(3), email: "person-c@tbg1.test", role: "disposition", drole: "verwaltung", name: "Person C",  aktiv: true },
  vert2: { sub: uid(4), email: "person-d@tbg1.test", role: "disposition", drole: "verwaltung", name: "Person D",  aktiv: true },
  fremd: { sub: uid(5), email: "person-e@tbg1.test", role: "disposition", drole: "lnb",        name: "Person E",  aktiv: true },
  ma:   { sub: uid(6), email: "person-f@tbg1.test", role: "mitarbeiter", maId: "ma-f-tbg1",   name: "Person F",  aktiv: true },
  ina:  { sub: uid(7), email: "person-g@tbg1.test", role: "disposition", drole: "verwaltung", name: "Person G",  aktiv: false },
  gfx:  { sub: uid(8), email: "leitung-h@tbg1.test", role: "disposition", drole: "chefin",    name: "Leitung H", aktiv: false },
});

let db, rechteVorher, zaehlerVorher, HEUTE, ohneD1Fehler, ohneD1Reste;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const abteilung = (wer, f, r) => rpc(wer, "select public.tagesbericht_auftrag_abteilung_setzen($1, $2) r", [f, r]);
const anlegen = (wer, id, f, frist) => rpc(wer, "select public.tagesbericht_auftrag_anlegen($1, $2, $3::timestamptz) r", [id, f, frist]);
const lesen = (wer, datum = null) => rpc(wer, "select public.tagesbericht_auftraege_lesen($1) r", [datum]);
const uebernehmen = (wer, id) => rpc(wer, "select public.tagesbericht_auftrag_uebernehmen($1) r", [id]);
const auskunft = (wer) => rpc(wer, "select public.tagesbericht_auftrag_auskunft() r");
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const tagSchreiben = (wer, datum, t) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [datum, JSON.stringify(t)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:auftrag') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:auftrag": "an" };
const e18 = (scharf) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e18_01'", [scharf]);
const frist = (stunden) => new Date(Date.now() + stunden * 3600_000).toISOString();
const altern = (id, stunden) => q(`update public.tagesbericht_auftraege set erstellt_am = now() - make_interval(hours => $2) where id = $1`, [id, stunden]);
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const stand = () => q(`select 'a' t, to_jsonb(x)::text v from public.tagesbericht_auftraege x
  union all select 'e', to_jsonb(e)::text from public.tagesbericht_auftrag_empfang e
  union all select 'b', to_jsonb(b)::text from public.tagesbericht_funktion_abteilungen b order by 1, 2`);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config' and tabelle is distinct from 'app_state_c15_schalter'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
  app_state_werte: (await eins("select coalesce(md5(string_agg(key || coalesce(value::text, ''), '|' order by key)), '') h from public.app_state")).h,
});
const ids = (r) => r.auftraege.map((a) => a.id);
const A = { erst: "tba-g1-erster-0001", zwei: "tba-g1-zweiter-0002", drei: "tba-g1-dritter-0003", vier: "tba-g1-vierter-0004",
  fuenf: "tba-g1-fuenfter-0005" };
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  // intégration TB.2 : D1 est dans supabase/migrations ; ce banc la joue lui-même (garde ⓪ sans D1, puis D1) : hors du
  // monde, avec ce qui l'exige (C 210000, G2 270000, A+3 310000, D4 320000) ; F2-Auskunft (350000 exige G1), purges E4 et G1 (360000 exige
  // D4 et E4, 370000 exige 360000, Auskunft E4 380000 exige 350000) : gardes P0001, hors de ce monde aussi (R-a de M3)
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", MIG, MIG_AUSKUNFT, "20261125200000_tagesbericht_vertretung.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125270000_tagesbericht_ablauf.sql",
    "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql",
    "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql"] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  // le jour du banc : le premier jour ouvré (RP) à partir d'aujourd'hui (Berlin) ; tagesbericht_heute() le relit
  HEUTE = (await eins(`select min(d)::text d from (select ((now() at time zone 'Europe/Berlin')::date + i) d
      from generate_series(0, 10) i) x
    where extract(isodow from d) < 6 and not (d = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from d)::int), '{}'::date[])))`)).d;
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "alt", name: "Altes Büro", position: 3 },
    { art: "funktion", id: "ohne", name: "Ohne Abteilung", position: 4 },
    { art: "zuordnung", id: uid(21), profil_id: K.haupt.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.vert1.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.vert2.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(24), profil_id: K.haupt.sub, funktion_id: "ohne", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(25), profil_id: K.haupt.sub, funktion_id: "alt", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · G1 · Auftrag", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; SANS D1 → P0001, rien posé ; avec D1 (fixture) la migration se joue", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(lesen("haupt"))).toBe("42883");
    await schalter({});
    // SANS D1 : la garde ⓪ lève P0001, et rien ne reste (ni table, ni fonction)
    ohneD1Fehler = await meldung(db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8")))));
    ohneD1Reste = await eins(`select to_regclass('public.tagesbericht_auftraege')::text t,
      to_regprocedure('public.tagesbericht_auftrag_traeger(uuid,date)')::text f`);
    expect(ohneD1Fehler).toMatch(/^P0001 D1 \(20261125200000_tagesbericht_vertretung\) doit être posée avant 20261125260000/);
    expect(ohneD1Reste).toEqual({ t: null, f: null });
    // D1 (fixture, md5 épinglé), puis la nôtre
    expect(md5(fs.readFileSync(D1_FIXTURE, "utf8")).slice(0, 12)).toBe(D1_MD5);
    if (migrationsListe().includes("20261125200000_tagesbericht_vertretung.sql"))   // intégrée : le même fichier que la fixture
      expect(md5(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125200000_tagesbericht_vertretung.sql"), "utf8")).slice(0, 12)).toBe(D1_MD5);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(D1_FIXTURE, "utf8"))));
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    for (const t of TABELLEN) expect((await eins("select to_regclass('public.' || $1)::text t", [t])).t, t).not.toBeNull();
    expect((await eins("select scharf from public.app_state_c15_schalter where tuer = 'e18_01'")).scharf, "la porte reste comme elle était").toBe(false);
  });

  it("⓪ refus · clé tagesbericht:auftrag absente ou « aus » (module « an »), module absent ou « aus » : les 5 RPC → 42501, rien écrit", async () => {
    await e18(true);
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:auftrag": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:auftrag": "ja" },
      { "tagesbericht:auftrag": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:auftrag": "an" }, {}]) {
      await schalter(werte);
      for (const wer of ["haupt", "gf"]) {
        const w = JSON.stringify(werte) + " " + wer;
        expect(await code(abteilung(wer, "tank", "kraftstoff")), w).toBe("42501");
        expect(await code(anlegen(wer, A.erst, "tank", frist(48))), w).toBe("42501");
        expect(await code(lesen(wer)), w).toBe("42501");
        expect(await code(uebernehmen(wer, A.erst)), w).toBe("42501");
        expect(await code(auskunft(wer)), w).toBe("42501");
      }
    }
    expect(await stand(), "rien écrit").toEqual(vorher);
    await e18(false);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif, GF inactive : 42501, rien écrit", async () => {
    await schalter(AN);
    await e18(true);
    const vorher = await stand();
    for (const wer of [null, "ma", "ina", "gfx"]) {
      expect(await code(abteilung(wer, "tank", "kraftstoff")), String(wer)).toBe("42501");
      expect(await code(anlegen(wer, A.erst, "tank", frist(48))), String(wer)).toBe("42501");
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(uebernehmen(wer, A.erst)), String(wer)).toBe("42501");
      expect(await code(auskunft(wer)), String(wer)).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
    await e18(false);
  });

  it("② Abteilung : la leitung la pose ; refus · bureau → 42501 ; refus · fonction inconnue / archivée, rolle mal formée → 22023", async () => {
    await schalter(AN);
    expect(await code(abteilung("haupt", "tank", "kraftstoff")), "refus · bureau").toBe("42501");
    expect(await code(abteilung("gf", "gibtsnicht", "kraftstoff")), "refus · fonction inconnue").toBe("22023");
    expect(await code(abteilung("gf", null, "kraftstoff")), "refus · fonction null").toBe("22023");
    expect(await code(abteilung("gf", "tank", "Kraft-Stoff")), "refus · rolle mal formée").toBe("22023");
    expect(await stand(), "refus : rien écrit").toEqual([]);
    expect(await abteilung("gf", "tank", "kraftstoff")).toEqual({ funktion_id: "tank", rolle: "kraftstoff" });
    expect(await abteilung("gf", "alt", "verwaltung")).toEqual({ funktion_id: "alt", rolle: "verwaltung" });
    expect(await abteilung("gf", "ln", "lnb")).toEqual({ funktion_id: "ln", rolle: "lnb" });
    const z = await eins("select geaendert_am from public.tagesbericht_funktion_abteilungen where funktion_id = 'tank'");
    expect(await abteilung("gf", "tank", "kraftstoff"), "rejeu").toEqual({ funktion_id: "tank", rolle: "kraftstoff" });
    expect((await eins("select geaendert_am from public.tagesbericht_funktion_abteilungen where funktion_id = 'tank'")).geaendert_am, "rejeu sans écriture").toEqual(z.geaendert_am);
    expect(await abteilung("gf", "ohne", null), "null = aucune").toEqual({ funktion_id: "ohne", rolle: null });
    // la fonction « alt » s'archive ensuite : son Abteilung reste, la fonction ne reçoit plus rien
    await stammSchreiben([{ art: "funktion", id: "alt", name: "Altes Büro", position: 3, archiviert: true }]);
    expect(await code(abteilung("gf", "alt", "verwaltung")), "refus · fonction archivée").toBe("22023");
  });

  it("③ refus · porte e18_01 non scharf → 42501 (la garde des todos d'abord), rien écrit", async () => {
    await schalter(AN);
    await e18(false);
    const vorher = await stand();
    expect(await code(anlegen("gf", A.erst, "tank", frist(48)))).toBe("42501");
    expect(await stand()).toEqual(vorher);
  });

  it("③ refus · bureau → 42501 ; refus nommés → 22023 (id, fonction inconnue, archivée, sans Abteilung, sans Frist, Frist passée, trop loin, non besetzt), rien écrit", async () => {
    await schalter(AN);
    await e18(true);
    const vorher = await stand();
    expect(await code(anlegen("haupt", A.erst, "tank", frist(48))), "refus · bureau").toBe("42501");
    const faelle = [
      ["id mal formée", "TBA-1", "tank", frist(48)], ["id null", null, "tank", frist(48)],
      ["fonction inconnue", A.erst, "gibtsnicht", frist(48)], ["fonction archivée", A.erst, "alt", frist(48)],
      ["sans Abteilung", A.erst, "ohne", frist(48)], ["sans Frist", A.erst, "tank", null],
      ["Frist passée", A.erst, "tank", frist(-1)], ["Frist trop loin", A.erst, "tank", frist(24 * 400)],
      ["non besetzt", A.erst, "ln", frist(48)],
    ];
    for (const [n, id, f, fr] of faelle) expect(await code(anlegen("gf", id, f, fr)), "refus · " + n).toBe("22023");
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("③ un Auftrag naît (Abteilung au jour de l'envoi, Frist) ; rejeu identique = le même ; refus · id déjà prise autrement → 22023", async () => {
    await schalter(AN);
    await e18(true);
    const f = frist(48);
    const r = await anlegen("gf", A.erst, "tank", f);
    expect(r).toMatchObject({ id: A.erst, funktion_id: "tank", funktion: "Tank", rolle: "kraftstoff", als: null, ohne_quittung: false, empfang: null });
    expect(new Date(r.frist).toISOString()).toBe(f);
    expect(await anlegen("gf", A.erst, "tank", f), "rejeu").toEqual(r);
    expect((await eins("select count(*)::int n from public.tagesbericht_auftraege")).n).toBe(1);
    expect(await code(anlegen("gf", A.erst, "tank", frist(72))), "refus · même id, autre Frist").toBe("22023");
    expect(await code(anlegen("gf", A.erst, "ln", f)), "refus · même id, autre fonction").toBe("22023");
  });

  it("③bis R-c (décision propriétaire) : après un envoi, aucune colonne de tagesbericht_auftraege n'identifie l'auteur", async () => {
    const spalten = (await q(`select column_name, data_type from information_schema.columns
                               where table_schema = 'public' and table_name = 'tagesbericht_auftraege' order by ordinal_position`))
      .map((c) => [c.column_name, c.data_type]);
    expect(spalten).toEqual([["id", "text"], ["funktion_id", "text"], ["rolle", "text"], ["frist", "timestamp with time zone"],
      ["erstellt_am", "timestamp with time zone"]]);
    expect(spalten.filter(([, t]) => t === "uuid"), "aucun uuid d'acteur").toEqual([]);
    const zeile = JSON.stringify(await eins("select * from public.tagesbericht_auftraege where id = $1", [A.erst]));
    for (const w of Object.values(K)) expect(zeile, "aucun profil dans la ligne").not.toContain(w.sub);
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(roh, "texte de la migration").not.toMatch(/erstellt_von/);
  });

  it("④ lesen : la leitung voit tout ; le titulaire le voit ; le remplaçant pas avant 4 h (titulaire présent) ; un bureau sans la fonction rien ; refus · datum hors fenêtre → 22023", async () => {
    await schalter(AN);
    const l = await lesen("gf");
    expect(l.datum).toBe(HEUTE);
    expect(l.quittung_stunden).toBe(4);
    expect(ids(l)).toEqual([A.erst]);
    expect(l.abteilungen).toEqual([{ funktion_id: "alt", rolle: "verwaltung" }, { funktion_id: "ln", rolle: "lnb" }, { funktion_id: "tank", rolle: "kraftstoff" }]);
    const h = await lesen("haupt", HEUTE);
    expect(ids(h)).toEqual([A.erst]);
    expect(h.auftraege[0]).toMatchObject({ als: "haupt", empfang: null, ohne_quittung: false });
    expect(h).not.toHaveProperty("abteilungen");
    expect(ids(await lesen("vert1")), "frais : le remplaçant ne le voit pas").toEqual([]);
    expect(ids(await lesen("vert2"))).toEqual([]);
    expect(ids(await lesen("fremd")), "sans la fonction : rien").toEqual([]);
    const gestern = (await eins("select ((now() at time zone 'Europe/Berlin')::date - 1)::text d")).d;
    expect(ids(await lesen("haupt", gestern)), "envoyé aujourd'hui : rien la veille").toEqual([]);
    for (const d of [-61, 8]) {
      const datum = (await eins("select (public.tagesbericht_heute() + $1::int)::text d", [d])).d;
      expect(await code(lesen("haupt", datum)), "refus · " + d).toBe("22023");
      expect(await code(lesen("gf", datum)), "refus · gf " + d).toBe("22023");
    }
  });

  it("⑤ règle ohne Quittung : après 4 h sans quittance, les deux remplaçants le voient (als vertretung, sans grund ni profil)", async () => {
    await schalter(AN);
    await altern(A.erst, 3);
    expect(ids(await lesen("vert1")), "3 h : pas encore").toEqual([]);
    await altern(A.erst, 5);
    for (const wer of ["vert1", "vert2"]) {
      const r = await lesen(wer);
      expect(ids(r), wer).toEqual([A.erst]);
      expect(r.auftraege[0]).toMatchObject({ als: "vertretung", ohne_quittung: true, empfang: null });
      expect(JSON.stringify(r)).not.toMatch(/grund|profil_id/);
    }
    expect(ids(await lesen("fremd"))).toEqual([]);
    expect((await lesen("gf")).auftraege[0].ohne_quittung).toBe(true);
  });

  it("⑥ règle vertretung_aktiv : titulaire absent ce jour → le remplaçant voit un Auftrag frais tout de suite ; jamais le statut", async () => {
    await schalter(AN);
    await anlegen("gf", A.zwei, "tank", frist(24));
    expect(ids(await lesen("vert1"))).toEqual([A.erst]);
    await tagSchreiben("haupt", HEUTE, { status: "krank", eintraege: [] });
    const r = await lesen("vert1");
    expect(ids(r)).toEqual([A.erst, A.zwei]);
    expect(r.auftraege[1]).toMatchObject({ als: "vertretung", ohne_quittung: false });
    expect(ids(await lesen("vert2")), "D1 désigne UN remplaçant (sans rang : le plus ancien, puis le profil) — l'autre ne voit que l'Auftrag sans quittance (⑤)").toEqual([A.erst]);
    expect(JSON.stringify(r), "jamais le statut ni sa raison").not.toMatch(/krank|urlaub|frei|grund|status/);
    expect(ids(await lesen("haupt")), "le titulaire le voit aussi").toEqual([A.erst, A.zwei]);
    // le titulaire revient (statut corrigé) : le remplaçant ne voit plus l'Auftrag frais
    const v = (await eins("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.haupt.sub, HEUTE])).version;
    await rpc("haupt", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [HEUTE, JSON.stringify({ status: "buero", eintraege: [] }), v]);
    expect(ids(await lesen("vert1"))).toEqual([A.erst]);
  });

  it("⑥bis selon D1 : fenêtre d'absence du titulaire, rang, « Kann nicht » ; TÉMOIN · l'ancien bouchon en mutant (rouge)", async () => {
    await schalter(AN);
    await anlegen("gf", A.fuenf, "tank", frist(24));
    const sieht = async (wer) => ids(await lesen(wer)).includes(A.fuenf);
    expect([await sieht("vert1"), await sieht("vert2")], "titulaire présent : aucun").toEqual([false, false]);
    // une fenêtre d'absence (D1, sans motif) couvre le jour du titulaire → D1 appelle le remplaçant
    const fen = "00000000-0000-4000-8000-000011252690";
    await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, $3::date, $3::date, 'leitung')`, [fen, K.haupt.sub, HEUTE]);
    expect([await sieht("vert1"), await sieht("vert2")], "fenêtre : le désigné seul").toEqual([true, false]);
    // le rang : vert2 au rang 1, vert1 au rang 2 → vert2 passe devant
    await q("update public.tagesbericht_zuordnungen set rang = case id when $1 then 2 when $2 then 1 end where id in ($1, $2)", [uid(22), uid(23)]);
    expect([await sieht("vert1"), await sieht("vert2")], "rang 1 d'abord").toEqual([false, true]);
    // « Kann nicht » du rang 1 ce jour → le rang suivant
    await q("insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values ('tank', $1, $2::date)", [K.vert2.sub, HEUTE]);
    expect([await sieht("vert1"), await sieht("vert2")], "Kann nicht → le rang suivant").toEqual([true, false]);
    const r = (await lesen("vert1")).auftraege.find((a) => a.id === A.fuenf);
    expect(r).toMatchObject({ als: "vertretung", ohne_quittung: false });
    expect(JSON.stringify(await lesen("vert1")), "jamais la fenêtre, le rang ni le motif").not.toMatch(/fenster|rang|absage|grund|krank|urlaub/);
    // TÉMOIN : l'ancien bouchon (avant D1) ne connaît ni la fenêtre, ni le rang, ni « Kann nicht » — ici, personne
    // (la fenêtre lui échappe) ; avec un statut krank, TOUS les remplaçants (le rang ignoré) : le banc voit rouge
    await db.exec(ALTER_STUB);
    expect([await sieht("vert1"), await sieht("vert2")], "TÉMOIN : le bouchon ignore la fenêtre de D1").toEqual([false, false]);
    const tagStatus = async (status) => {
      const tv = (await eins("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.haupt.sub, HEUTE])).version;
      await rpc("haupt", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [HEUTE, JSON.stringify({ status, eintraege: [] }), tv]);
    };
    await tagStatus("krank");
    expect([await sieht("vert1"), await sieht("vert2")], "TÉMOIN : le bouchon ignore rang et « Kann nicht »").toEqual([true, true]);
    await tagStatus("buero");
    await spielen(db, MIG);   // la vraie migration revient
    expect([await sieht("vert1"), await sieht("vert2")]).toEqual([true, false]);
    // remise en état (sans DELETE) : fenêtre et absage archivées, rangs retirés
    await q("update public.tagesbericht_fenster set archiviert_am = now() where id = $1", [fen]);
    await q("update public.tagesbericht_absagen set archiviert_am = now() where profil_id = $1", [K.vert2.sub]);
    await q("update public.tagesbericht_zuordnungen set rang = null where id in ($1, $2)", [uid(22), uid(23)]);
    expect([await sieht("vert1"), await sieht("vert2")]).toEqual([false, false]);
  });

  it("⑦ Übernehmen : refus · non visible → 42501 ; titulaire → haupt ; rejeu ; « Schon übernommen » → PT409 ; le remplaçant ne le voit plus ; refus · Auftrag inconnu → 22023", async () => {
    await schalter(AN);
    const vorher = await stand();
    expect(await code(uebernehmen("vert1", A.zwei)), "refus · frais, titulaire présent").toBe("42501");
    expect(await code(uebernehmen("fremd", A.erst)), "refus · sans la fonction").toBe("42501");
    expect(await code(uebernehmen("gf", A.erst)), "refus · la leitung ne porte pas la fonction").toBe("42501");
    expect(await code(uebernehmen("haupt", "tba-gibt-es-nicht")), "refus · inconnu").toBe("22023");
    expect(await code(uebernehmen("haupt", null)), "refus · null").toBe("22023");
    expect(await stand(), "refus : rien écrit").toEqual(vorher);
    const r = await uebernehmen("haupt", A.erst);
    expect(r).toMatchObject({ id: A.erst, als: "haupt", empfang: { art: "haupt", datum: HEUTE, von_mir: true } });
    expect(r.empfang).not.toHaveProperty("profil_id");
    expect(r.empfang).not.toHaveProperty("grund");
    expect(await uebernehmen("haupt", A.erst), "rejeu").toEqual(r);
    expect((await eins("select count(*)::int n from public.tagesbericht_auftrag_empfang")).n).toBe(1);
    const sp = await uebernehmen("vert1", A.erst).then(() => null, (e) => e);
    expect(sp && sp.code, "Schon übernommen → PT409").toBe("PT409");
    expect(sp.message).toBe("Schon übernommen");
    expect(ids(await lesen("vert1")), "quittancé par un autre : le remplaçant ne le voit plus").toEqual([]);
    const g = (await lesen("gf")).auftraege.find((a) => a.id === A.erst);
    expect(g.empfang).toMatchObject({ art: "haupt", grund: "haupt", datum: HEUTE, profil_id: K.haupt.sub });
    expect(g.ohne_quittung).toBe(false);
  });

  it("⑦ un remplaçant quittance après 4 h (art vertretung) ; deux remplaçants à la fois : un seul passe, l'autre PT409", async () => {
    await schalter(AN);
    await anlegen("gf", A.drei, "tank", frist(30));
    await altern(A.drei, 6);
    // PGlite : une seule connexion, les deux gestes passent l'un après l'autre (l'index unique tranche aussi en vrai)
    const a = await code(uebernehmen("vert1", A.drei));
    const b = await code(uebernehmen("vert2", A.drei));
    expect([a, b]).toEqual(["ok", "PT409"]);
    const sieger = "vert1";
    const r = (await lesen(sieger)).auftraege.find((x) => x.id === A.drei);
    expect(r).toMatchObject({ als: "vertretung", empfang: { art: "vertretung", von_mir: true } });
    const h = (await lesen("haupt")).auftraege.find((x) => x.id === A.drei);
    expect(h.empfang, "le titulaire voit « übernommen », jamais par qui").toEqual({ art: "vertretung", datum: HEUTE, am: h.empfang.am, von_mir: false });
    expect((await lesen("gf")).auftraege.find((x) => x.id === A.drei).empfang).toMatchObject({ grund: "ohne_quittung", profil_id: K[sieger].sub });
    expect((await eins("select count(*)::int n from public.tagesbericht_auftrag_empfang where auftrag_id = $1", [A.drei])).n).toBe(1);
  });

  it("⑧ Auskunft : ses quittances seulement, aucun paramètre de profil", async () => {
    await schalter(AN);
    const sig = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('tagesbericht_auftrag_auskunft', 'tagesbericht_auftraege_lesen', 'tagesbericht_auftrag_uebernehmen')
        and 'uuid'::regtype = any (p.proargtypes::regtype[])`);
    expect(sig, "aucun paramètre de profil").toEqual([]);
    const h = await auskunft("haupt");
    expect(h.quittungen.map((x) => [x.auftrag_id, x.art, x.grund, x.funktion_id])).toEqual([[A.erst, "haupt", "haupt", "tank"]]);
    expect(JSON.stringify(h)).not.toContain(K.vert1.sub);
    expect((await auskunft("fremd")).quittungen).toEqual([]);
    expect((await auskunft("gf")).quittungen).toEqual([]);
  });

  it("⑨ aucune ligne neuve dans event_log ni app_state (le serveur n'écrit jamais le magasin des todos)", async () => {
    expect(await zaehler()).toEqual(zaehlerVorher);
  });

  it("⑩ refus · tables et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS ; role_permissions intact ; texte de la migration", async () => {
    await schalter(AN);
    for (const wer of ["haupt", "gf", null]) {
      for (const t of TABELLEN) {
        expect(await code(als(wer, () => q(`select * from public.${t}`))), `${wer} ${t}`).toBe("42501");
        const sp = { tagesbericht_funktion_abteilungen: "rolle", tagesbericht_auftraege: "rolle", tagesbericht_auftrag_empfang: "grund" }[t];
        expect(await code(als(wer, () => q(`update public.${t} set ${sp} = ${sp}`))), `${wer} ${t} update`).toBe("42501");
      }
      expect(await code(als(wer, () => q("insert into public.tagesbericht_auftrag_empfang (auftrag_id, profil_id, art, grund, datum) values ($1, $2, 'haupt', 'haupt', current_date)", [A.zwei, K.haupt.sub]))), String(wer)).toBe("42501");
      for (const f of HELFER) {
        const arg = f.includes("(uuid,date)") ? `('${K.haupt.sub}'::uuid, current_date)` : f.includes("(text,text,uuid)") ? `('${A.erst}', null, null)` : "()";
        expect(await code(als(wer, () => q(`select * from public.${f.split("(")[0]}${arg}`))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: true, def: true, cfg: ['search_path=""'] });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f).toEqual({ anon: false, auth: false, srv: true, cfg: ['search_path=""'] });
    }
    for (const t of TABELLEN) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const nu = roh.replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state|koordination/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu, "D1 : tagesbericht_traeger_am est APPELÉE").toMatch(/public\.tagesbericht_traeger_am\(z\.funktion_id, p_datum\)/);
    expect(nu, "D1 : jamais définie ici (D1 la pose)").not.toMatch(/function\s+public\.tagesbericht_traeger_am\(/);
    expect(nu, "la garde ⓪ en tête").toMatch(/^\s*do \$garde\$[\s\S]*to_regprocedure\('public\.tagesbericht_traeger_am\(text,date\)'\) is null[\s\S]*errcode = 'P0001'/);
    expect(nu, "la porte e18_01 n'est jamais armée ici").not.toMatch(/app_state_c15_schalter|scharf\s*=/);
    expect(roh, "l'ancien bouchon n'est plus dans la migration").not.toMatch(/STUB D|not exists \(\s*select 1 from public\.tagesbericht_zuordnungen h/);
  });

  it("⑩bis « Nie löschen » : service_role reçoit SELECT, INSERT, UPDATE seulement — ni DELETE ni TRUNCATE (42501, les lignes restent) ; TÉMOIN · « grant all » est vu", async () => {
    for (const t of TABELLEN) {
      expect(await eins(`select has_table_privilege('service_role', 'public.${t}', 'select') sel,
          has_table_privilege('service_role', 'public.${t}', 'insert') ins,
          has_table_privilege('service_role', 'public.${t}', 'update') upd,
          has_table_privilege('service_role', 'public.${t}', 'delete') del,
          has_table_privilege('service_role', 'public.${t}', 'truncate') trunc,
          has_table_privilege('service_role', 'public.${t}', 'references') ref,
          has_table_privilege('service_role', 'public.${t}', 'trigger') trg`), t)
        .toEqual({ sel: true, ins: true, upd: true, del: false, trunc: false, ref: false, trg: false });
      const vorher = await q(`select * from public.${t} order by 1`);
      for (const sql of [`delete from public.${t}`, `truncate public.${t} cascade`]) {
        expect(await code(als("dienst", () => q(sql))), `${t} : ${sql}`).toBe("42501");
      }
      expect(await q(`select * from public.${t} order by 1`), `${t} : rien n'a bougé`).toEqual(vorher);
      expect((await als("dienst", () => q(`select count(*)::int n from public.${t}`)))[0].n, `${t} : service_role lit`).toBe(vorher.length);
    }
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    const zuViel = (t) => /grant\s+all\s+on\s+public\.%I\s+to\s+service_role/i.test(t);
    expect(zuViel(roh), "aucun « grant all » sur les tables").toBe(false);
    expect(roh).toMatch(/revoke all on public\.%I from service_role/);
    expect(roh).toMatch(/grant select, insert, update on public\.%I to service_role/);
    expect(zuViel(roh.replace("grant select, insert, update on public.%I", "grant all on public.%I")), "TÉMOIN").toBe(true);
  });

  it("⑦bis aucune fonction de 20261125260000 ne contient 40001 (texte + prosrc) ; TÉMOIN · la mutation 40001 est vue rouge", async () => {
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const hat40001 = (t) => /40001/.test(t);
    expect(hat40001(roh), "texte de la migration (commentaires compris)").toBe(false);
    expect(roh.match(/errcode = 'PT409'/g), "les trois conflits en PT409").toHaveLength(3);
    const namen = [...RPC, ...HELFER].map((f) => f.split("(")[0]);
    const src = async () => q(`select p.proname n, p.prosrc s from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
      where ns.nspname = 'public' and p.proname = any($1::text[])`, [namen]);
    const vorher = await src();
    expect(vorher.map((x) => x.n).sort()).toEqual([...new Set(namen)].sort());
    expect(vorher.filter((x) => hat40001(x.s)).map((x) => x.n), "prosrc").toEqual([]);
    // mutation : la même migration avec 40001 à la place de PT409 → le détecteur la voit, et le refus redevient 40001
    const mutant = roh.replace(/'PT409'/g, "'40001'");
    expect(hat40001(mutant), "TÉMOIN texte").toBe(true);
    await db.exec(ohneSupabaseExtension(mutant));
    expect((await src()).filter((x) => hat40001(x.s)).map((x) => x.n).sort(), "TÉMOIN prosrc")
      .toEqual(["tagesbericht_auftrag_anlegen", "tagesbericht_auftrag_uebernehmen"]);
    await schalter(AN);
    expect(await code(uebernehmen("vert1", A.erst)), "TÉMOIN : la mutation rend 40001 (rouge)").toBe("40001");
    await spielen(db, MIG);   // la vraie migration revient
    expect((await src()).filter((x) => hat40001(x.s))).toEqual([]);
    expect(await code(uebernehmen("vert1", A.erst))).toBe("PT409");
  });

  it("⑪ le délai de quittance du serveur = QUITTUNG_STUNDEN du client (auftrag.js)", async () => {
    const s = (await eins("select public.tagesbericht_auftrag_quittung_stunden() s")).s;
    expect(QUITTUNG_STUNDEN).toBe(4);
    expect(s).toBe(QUITTUNG_STUNDEN);
  });

  it("⑫ aller → retour (fonctions parties, tables et lignes gardées, la base marche) → re-aller", async () => {
    await schalter(AN);
    const vorher = await lesen("gf");
    const zeilen = await stand();
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("gf"))).toBe("42883");
    expect(await stand(), "tables et lignes gardées").toEqual(zeilen);
    expect(await code(rpc("haupt", "select public.tagesbericht_lesen(null, $1::date - 3, $1::date) r", [HEUTE])), "la base marche").toBe("ok");
    expect(await code(rpc("gf", "select public.tagesbericht_team($1::date - 3, $1::date) r", [HEUTE]))).toBe("ok");
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await lesen("gf")).toEqual(vorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    expect((await anlegen("gf", A.vier, "tank", frist(12))).id).toBe(A.vier);
    await e18(false);
  });
});
