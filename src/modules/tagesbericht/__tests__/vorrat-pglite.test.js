// ============================================================
//  TAGESBERICHT · C1-a — LA RÉSERVE DE LA KW (20261125210000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  le module joué APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part). Données INVENTÉES.
//  Le jour de Berlin est FIXÉ par le banc (tagesbericht_heute() relit `tb.heute`) : mercredi 25.11.2026, KW 48.
//  D1 (20261125200000, M8.ctrl) n'est PAS dans ce dépôt : sa fonction tagesbericht_traeger_am(uuid, date) est un
//  STUB DU BANC (STUB_D1 ci-dessous, logique de la Stufe A : haupt ; vertretung les jours où tous les titulaires
//  sont absents), posé dans le monde du banc, JAMAIS dans une migration (bus 65a4). M8.ctrl l'enlève à l'intégration.
//   ⓪ refuse sans D1 (garde) ; refuse une D1 d'une autre forme ; rien posé ; puis le stub, puis la migration
//   ① clé tagesbericht:vorrat AUS (absente, « aus », autre valeur) = Stufe A au bit près : l'op « signal » → 22023
//     « Signale kommen erst mit Stufe C » (même message), tagesbericht_vorrat_lesen → 42501, rien écrit ;
//     module AUS → 42501
//   ② refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501 ; un compte bureau → l'op « signal » 42501
//   ③ op « signal » (clé AN) : posée, upsert (réaffectée), aktiv false, tout ou rien ; un cas par refus 22023
//   ④ GARDE PAIE : un cas nommé par code exclu, un par fragment ; les 31 autres règles réelles passent
//   ⑤ tagesbericht_vorrat_lesen : soi seul, KW en cours, fonctions portées (D1), vertretung seulement les jours
//     dus, signal inactif / fonction non portée / fonction archivée / code de paie (posé en base) jamais rendus,
//     tâche archivée → thema_id null ; aucune donnée d'une autre personne
//   ⑥ jumelles : constantes SQL = VORRAT_LOHN_REGELN / VORRAT_LOHN_WORTTEILE ; ist_lohn = istLohnRegel
//   ⑦ droits : EXECUTE, SECURITY DEFINER, search_path '' ; internes service_role seul ; table directe 42501 ;
//     role_permissions, event_log, app_state intacts ; texte de la migration (aucun DELETE/DROP, aucun droit,
//     aucune définition de tagesbericht_traeger_am, la paie seulement dans les deux listes)
//   ⑧ stamm_schreiben = le corps de 20261125000000 mot pour mot, sauf la branche « signal »
//   ⑨ aller → retour (fonctions parties, refus d'hier, corps de 20261125000000, signaux gardés, stub D1 intact)
//     → re-aller (les signaux se relisent)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { VORRAT_LOHN_REGELN, VORRAT_LOHN_WORTTEILE, istLohnRegel } from "../vorrat.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN } from "../../../lib/entscheidungen.js";

const MIG = "20261125210000_tagesbericht_vorrat.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125210000_tagesbericht_vorrat_inverse.sql");
const GARDE_PFAD = path.join(process.cwd(), "supabase", "migrations", "20261125000000_tagesbericht_thema_garde.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql"];
const NICHT = ["20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql"];
const RPC = ["tagesbericht_vorrat_lesen()"];
const HELFER = ["tagesbericht_vorrat_an()", "tagesbericht_vorrat_lohn_regeln()", "tagesbericht_vorrat_lohn_wortteile()",
  "tagesbericht_vorrat_ist_lohn(text)", "tagesbericht_signal_anwenden(jsonb,integer,uuid)"];
const OHNE_D1 = "D1 (20261125200000) doit être posée avant";

/** STUB DU BANC — remplacé par la vraie fonction de D1 à l'intégration (M8.ctrl). Logique de la Stufe A. */
const STUB_D1 = `
create or replace function public.tagesbericht_traeger_am(p_profil uuid, p_datum date)
returns table (funktion_id text, art text)
language sql stable security definer set search_path = ''
as $$
  select distinct z.funktion_id, z.art
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
   where z.profil_id = p_profil and z.archiviert_am is null
     and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
     and (z.art = 'haupt' or not exists (
       select 1 from public.tagesbericht_zuordnungen h
        where h.funktion_id = z.funktion_id and h.art = 'haupt' and h.archiviert_am is null and h.profil_id <> p_profil
          and h.gueltig_ab <= p_datum and (h.gueltig_bis is null or h.gueltig_bis >= p_datum)
          and not exists (select 1 from public.tagesbericht_tage g where g.profil_id = h.profil_id and g.datum = p_datum
                            and g.archiviert_am is null and g.status in ('urlaub', 'krank', 'frei'))))
$$;
revoke all on function public.tagesbericht_traeger_am(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_traeger_am(uuid, date) to service_role;`;

const uid = (i) => `00000000-0000-4000-8000-0000112521${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbv.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbv.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbv.test",  role: "disposition", drole: "lnb",        name: "Carl Conrad",  aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tbv.test",    role: "mitarbeiter", maId: "mia-m-tbv",   name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(5), email: "ina.inaktiv@tbv.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  gfx:  { sub: uid(6), email: "gerd.gestern@tbv.test", role: "disposition", drole: "chefin",     name: "Gerd Gestern", aktiv: false },
});
const T = { tank: uid(11), tankAlt: uid(12), ln: uid(13), arch: uid(14), alt: uid(15) };
const HEUTE = "2026-11-25";

let db, rechteVorher, zaehlerVorher;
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
/** Le message d'un refus (pour les cas nommés « en clair »). */
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return String(e.message || e); } };
const vorratLesen = (wer) => rpc(wer, "select public.tagesbericht_vorrat_lesen() r");
const stammSchreiben = (wer, ops) => rpc(wer, "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:vorrat') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:vorrat": "an" };
const signale = () => q("select typ, funktion_id, thema_id, aktiv from public.tagesbericht_signale order by typ");
const sig = (typ, funktion_id = "tank", thema_id = T.tank, extra = {}) => ({ art: "signal", typ, funktion_id, thema_id, ...extra });
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const ALLE_REGELN = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel);
const prosrc = async (sigText) => (await eins(`select prosrc from pg_proc where oid = 'public.${sigText}'::regprocedure`)).prosrc;
/** Le corps (entre les $$) de la fonction `name` dans un fichier SQL. */
function koerperAus(datei, name) {
  const t = fs.readFileSync(datei, "utf8");
  const i = t.indexOf(`create or replace function public.${name}(`);
  const a = t.indexOf("$$", i) + 2;
  return t.slice(a, t.indexOf("$$", a));
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [...DAVOR, ...NICHT, MIG] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben("gf", [
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "alt", name: "Altes Büro", position: 3 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege nachfassen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.tankAlt, funktion_id: "tank", titel: "Tankkarten", position: 2, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN der Woche einsammeln", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.arch, funktion_id: "tank", titel: "Archivierte Aufgabe", position: 3, gueltig_ab: "2026-01-01", archiviert: true },
    { art: "thema", id: T.alt, funktion_id: "alt", titel: "Ablage", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ]);
  // Bea absente jeudi (posé d'avance par elle) : ce jour-là seulement, Carl porte « tank »
  await schreiben("bea", "2026-11-26", { status: "urlaub" });
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · C1-a · Wochenvorrat", () => {
  it("⓪ refuse sans D1 : la garde lève « D1 … doit être posée avant », rien n'est posé", async () => {
    const vorher = await prosrc("tagesbericht_stamm_schreiben(jsonb)");
    expect((await eins("select to_regprocedure('public.tagesbericht_traeger_am(uuid,date)')::text p")).p).toBeNull();
    const m = await meldung(spielen(db, MIG));
    expect(m).toContain(OHNE_D1);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await prosrc("tagesbericht_stamm_schreiben(jsonb)"), "stamm_schreiben intacte").toBe(vorher);
  });

  it("⓪ refuse une D1 d'une autre forme (pas un set avec funktion_id), rien n'est posé", async () => {
    await db.exec(`create function public.tagesbericht_traeger_am(p_profil uuid, p_datum date) returns jsonb language sql as $$ select '[]'::jsonb $$;`);
    expect(await meldung(spielen(db, MIG))).toContain("doit rendre des lignes avec funktion_id");
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await db.exec("drop function public.tagesbericht_traeger_am(uuid, date);");   // banc seulement : on repart sans D1
  });

  it("⓪ avec le stub de D1 (monde du banc) : la migration se joue, et se rejoue", async () => {
    await db.exec(STUB_D1);
    await spielen(db, MIG);
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("① clé tagesbericht:vorrat AUS (module « an ») : op « signal » → 22023 avec le message d'hier ; lesen → 42501 ; rien écrit", async () => {
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:vorrat": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:vorrat": "ja" }]) {
      await schalter(werte);
      const w = JSON.stringify(werte);
      expect(await code(stammSchreiben("gf", [sig("beleg_fehlt")])), w).toBe("22023");
      expect(await meldung(stammSchreiben("gf", [sig("beleg_fehlt")])), w).toContain("Änderung Nr. 1 ungültig — Signale kommen erst mit Stufe C");
      // même un code de paie : le refus d'hier, d'abord (la clé AUS ne dit rien de plus)
      expect(await meldung(stammSchreiben("gf", [sig("lohn_ist_abweichung")])), w).toContain("Signale kommen erst mit Stufe C");
      for (const wer of ["bea", "gf"]) expect(await code(vorratLesen(wer)), `${w} ${wer}`).toBe("42501");
    }
    expect(await signale()).toEqual([]);
  });

  it("① module AUS (clé vorrat « an ») : tout → 42501", async () => {
    for (const werte of [{ "tagesbericht:vorrat": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:vorrat": "an" }]) {
      await schalter(werte);
      expect(await code(vorratLesen("bea"))).toBe("42501");
      expect(await code(stammSchreiben("gf", [sig("beleg_fehlt")]))).toBe("42501");
    }
    expect(await signale()).toEqual([]);
  });

  it("② refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501 ; un compte bureau → op « signal » 42501 ; rien écrit", async () => {
    await schalter(AN);
    for (const wer of [null, "mia", "ina", "gfx"]) {
      expect(await code(vorratLesen(wer)), String(wer)).toBe("42501");
      expect(await code(stammSchreiben(wer, [sig("beleg_fehlt")])), String(wer)).toBe("42501");
    }
    expect(await code(stammSchreiben("bea", [sig("beleg_fehlt")])), "bureau").toBe("42501");
    expect(await signale()).toEqual([]);
  });

  it("③ op « signal » posée (clé AN) ; upsert sur typ (réaffectée) ; aktiv false ; sans thema", async () => {
    await schalter(AN);
    expect(await stammSchreiben("gf", [sig("beleg_fehlt"), sig("kraftstoff_offen", "tank", null), sig("ln_fehlt", "ln", T.ln)])).toEqual({ angewendet: 3 });
    expect(await signale()).toEqual([
      { typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank, aktiv: true },
      { typ: "kraftstoff_offen", funktion_id: "tank", thema_id: null, aktiv: true },
      { typ: "ln_fehlt", funktion_id: "ln", thema_id: T.ln, aktiv: true },
    ]);
    expect((await eins("select geaendert_von from public.tagesbericht_signale where typ = 'beleg_fehlt'")).geaendert_von).toBe(K.gf.sub);
    // réaffecter (un signal = une fonction : la clé primaire) puis revenir ; éteindre sans effacer
    await stammSchreiben("gf", [sig("kraftstoff_offen", "alt", T.alt)]);
    expect((await signale()).find((s) => s.typ === "kraftstoff_offen")).toEqual({ typ: "kraftstoff_offen", funktion_id: "alt", thema_id: T.alt, aktiv: true });
    await stammSchreiben("gf", [sig("kraftstoff_offen", "tank", T.tankAlt, { aktiv: false })]);
    expect((await signale()).find((s) => s.typ === "kraftstoff_offen")).toEqual({ typ: "kraftstoff_offen", funktion_id: "tank", thema_id: T.tankAlt, aktiv: false });
    expect(await signale()).toHaveLength(3);
  });

  it.each([
    ["typ absent", { art: "signal", funktion_id: "tank" }, "Kennung der Regel"],
    ["typ trop court", sig("x"), "Kennung der Regel"],
    ["typ en majuscules", sig("Beleg_fehlt"), "Kennung der Regel"],
    ["typ avec tiret", sig("beleg-fehlt"), "Kennung der Regel"],
    ["typ de 61 caractères", sig("a".repeat(61)), "Kennung der Regel"],
    ["fonction inconnue", sig("beleg_fehlt", "gibtsnicht", null), "Funktion unbekannt oder archiviert"],
    ["tâche d'une autre fonction", sig("beleg_fehlt", "tank", T.ln), "gehört nicht zu dieser Funktion"],
    ["tâche archivée", sig("beleg_fehlt", "tank", T.arch), "gehört nicht zu dieser Funktion"],
    ["tâche inconnue", sig("beleg_fehlt", "tank", uid(99)), "gehört nicht zu dieser Funktion"],
    ["thema_id mal formé", sig("beleg_fehlt", "tank", "pas-un-uuid"), "Kennung, Datum, Zahl oder Ja/Nein"],
    ["aktiv mal formé", sig("beleg_fehlt", "tank", T.tank, { aktiv: "vielleicht" }), "Kennung, Datum, Zahl oder Ja/Nein"],
  ])("③ refus · %s → 22023, rien écrit", async (_n, op, text) => {
    await schalter(AN);
    const vorher = await signale();
    expect(await code(stammSchreiben("gf", [op]))).toBe("22023");
    expect(await meldung(stammSchreiben("gf", [op]))).toContain(text);
    expect(await signale()).toEqual(vorher);
  });

  it("③ refus · fonction archivée → 22023 ; tout ou rien : un signal valide + un refusé dans le même lot = rien", async () => {
    await schalter(AN);
    await stammSchreiben("gf", [{ art: "funktion", id: "alt", name: "Altes Büro", position: 3, archiviert: true }]);
    const vorher = await signale();
    expect(await meldung(stammSchreiben("gf", [sig("dokument_auffaelligkeit", "alt", null)]))).toContain("Funktion unbekannt oder archiviert");
    expect(await code(stammSchreiben("gf", [sig("einweisung_fehlt"), sig("lohn_ist_abweichung")]))).toBe("22023");
    expect(await meldung(stammSchreiben("gf", [sig("einweisung_fehlt"), sig("lohn_ist_abweichung")]))).toContain("Änderung Nr. 2 ungültig — Signal der Lohnabrechnung");
    expect(await signale(), "tout ou rien").toEqual(vorher);
    await stammSchreiben("gf", [{ art: "funktion", id: "alt", name: "Altes Büro", position: 3 }]);
  });

  it.each(VORRAT_LOHN_REGELN.map((c) => [c]))("④ GARDE PAIE · code réel exclu : %s → 22023 en clair, rien écrit", async (c) => {
    await schalter(AN);
    const vorher = await signale();
    expect(await code(stammSchreiben("gf", [sig(c)]))).toBe("22023");
    expect(await meldung(stammSchreiben("gf", [sig(c)]))).toContain("Signal der Lohnabrechnung (Lohn, Urlaub, Abwesenheit, AU, Vorschuss, Zeiterfassung): nie im Wochenvorrat");
    expect(await signale()).toEqual(vorher);
  });

  it.each([
    ["lohn", "lohn_vorlaeufig_offen"], ["urlaub", "urlaub_uebertrag_verfaellt"], ["abwesenheit", "neue_abwesenheit"],
    ["krank", "krankmeldung_fehlt"], ["arbeitsunfaehig", "arbeitsunfaehigkeit_offen"], ["_au_", "au_fehlt"],
    ["vorschuss", "vorschuss_offen"], ["zeitbefund", "zeitbefund_offen"], ["zeitmeldung", "zeitmeldung_fehlt"],
    ["stundenzettel", "stundenzettel_fehlt"],
  ])("④ GARDE PAIE · fragment %s : un code à venir (%s) → 22023, rien écrit", async (_w, c) => {
    await schalter(AN);
    const vorher = await signale();
    expect(await meldung(stammSchreiben("gf", [sig(c)]))).toContain("Signal der Lohnabrechnung");
    expect(await signale()).toEqual(vorher);
  });

  it("④ les 31 autres règles réelles de entscheidungen.js passent la garde (aucune exclusion de trop)", async () => {
    await schalter(AN);
    const andere = ALLE_REGELN.filter((c) => !VORRAT_LOHN_REGELN.includes(c));
    expect(andere).toHaveLength(31);
    expect(await stammSchreiben("gf", andere.map((c) => sig(c, "tank", null, { aktiv: false })))).toEqual({ angewendet: 31 });
    // on remet le décor de ③ (les autres éteintes, sans thème) : seules beleg_fehlt, kraftstoff_offen, ln_fehlt comptent
    await stammSchreiben("gf", [sig("beleg_fehlt"), sig("kraftstoff_offen", "tank", T.tankAlt, { aktiv: false }), sig("ln_fehlt", "ln", T.ln)]);
    expect((await signale()).filter((s) => s.aktiv).map((s) => s.typ)).toEqual(["beleg_fehlt", "ln_fehlt"]);
  });

  it("⑤ lesen : soi seul, KW en cours ; Bea porte « tank » (sauf jeudi), ses signaux actifs seulement", async () => {
    await schalter(AN);
    const r = await vorratLesen("bea");
    expect(Object.keys(r).sort()).toEqual(["bis", "heute", "signale", "traeger", "von"]);
    expect(r).toMatchObject({ von: "2026-11-23", bis: "2026-11-29", heute: HEUTE });
    expect(r.traeger.map((t) => [t.funktion_id, t.datum, t.art])).toEqual(
      ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"].map((d) => ["tank", d, "haupt"]));
    expect(r.signale).toEqual([{ typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank }]);
  });

  it("⑤ lesen : Carl porte « ln » (titulaire) et « tank » le seul jeudi (remplaçant) ; jamais le statut de Bea", async () => {
    await schalter(AN);
    const r = await vorratLesen("carl");
    expect(r.traeger.filter((t) => t.funktion_id === "tank")).toEqual([{ funktion_id: "tank", datum: "2026-11-26", art: "vertretung" }]);
    expect(r.traeger.filter((t) => t.funktion_id === "ln")).toHaveLength(7);
    expect(r.signale.map((s) => [s.funktion_id, s.typ]), "triés par fonction puis code").toEqual([["ln", "ln_fehlt"], ["tank", "beleg_fehlt"]]);
    const json = JSON.stringify(r);
    expect(json).not.toMatch(/urlaub|krank|frei|status/);
    expect(json).not.toContain(K.bea.sub);
    expect(json).not.toContain(K.gf.sub);
  });

  it("⑤ lesen : la GF (sans fonction) reçoit une réserve vide, jamais celle des autres", async () => {
    await schalter(AN);
    expect(await vorratLesen("gf")).toMatchObject({ traeger: [], signale: [] });
  });

  it("⑤ lesen : tâche archivée → thema_id null ; fonction archivée → rien ; code de paie posé EN BASE → jamais rendu", async () => {
    await schalter(AN);
    // un code de paie mis en base sans la RPC (l'état d'avant une garde) : la lecture filtre aussi
    await q("insert into public.tagesbericht_signale (typ, funktion_id, thema_id, aktiv) values ('abwesenheit_offen', 'tank', $1, true)", [T.tank]);
    await stammSchreiben("gf", [{ art: "thema", id: T.tankAlt, funktion_id: "tank", titel: "Tankkarten", position: 2, gueltig_ab: "2026-01-01", archiviert: true },
      sig("kraftstoff_offen", "tank", null)]);
    await q("update public.tagesbericht_signale set thema_id = $1 where typ = 'kraftstoff_offen'", [T.tankAlt]);
    const r = await vorratLesen("bea");
    expect(r.signale).toEqual([{ typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank }, { typ: "kraftstoff_offen", funktion_id: "tank", thema_id: null }]);
    expect(JSON.stringify(r)).not.toContain("abwesenheit_offen");
    await stammSchreiben("gf", [{ art: "funktion", id: "tank", name: "Tank", position: 1, archiviert: true }]);
    expect(await vorratLesen("bea"), "fonction archivée").toMatchObject({ traeger: [], signale: [] });
    await stammSchreiben("gf", [{ art: "funktion", id: "tank", name: "Tank", position: 1 }]);
    await q("update public.tagesbericht_signale set aktiv = false where typ = 'abwesenheit_offen'");
  });

  it("⑥ jumelles : constantes SQL = vorrat.js ; tagesbericht_vorrat_ist_lohn = istLohnRegel sur toutes les règles réelles", async () => {
    expect((await eins("select public.tagesbericht_vorrat_lohn_regeln() r")).r).toEqual([...VORRAT_LOHN_REGELN]);
    expect((await eins("select public.tagesbericht_vorrat_lohn_wortteile() r")).r).toEqual([...VORRAT_LOHN_WORTTEILE]);
    for (const c of [...ALLE_REGELN, "au_fehlt", "aufgabe_x", "lohnx", "x_krank", "zeit_x", null]) {
      expect((await eins("select public.tagesbericht_vorrat_ist_lohn($1) b", [c])).b, String(c)).toBe(istLohnRegel(c));
    }
  });

  it("⑦ droits : RPC (authenticated, SECURITY DEFINER, search_path '') ; internes service_role seul ; table directe 42501", async () => {
    await schalter(AN);
    for (const f of [...RPC, "tagesbericht_stamm_schreiben(jsonb)"]) {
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
      for (const wer of ["bea", "gf"]) {
        const aufruf = f.startsWith("tagesbericht_signal_anwenden") ? `select public.tagesbericht_signal_anwenden('{}'::jsonb, 1, null)`
          : f.startsWith("tagesbericht_vorrat_ist_lohn") ? "select public.tagesbericht_vorrat_ist_lohn('x')" : `select public.${f}`;
        expect(await code(als(wer, () => q(aufruf))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const wer of ["bea", "gf", null]) {
      expect(await code(als(wer, () => q("select * from public.tagesbericht_signale"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_signale set aktiv = true"))), String(wer)).toBe("42501");
    }
    expect(await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'tagesbericht_signale'`)).toEqual({ rls: true, pol: 0 });
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    expect(await zaehler(), "rien dans event_log ni app_state").toEqual(zaehlerVorher);
  });

  it("⑦ texte de la migration : aucun DELETE/DROP, aucun droit, pas de tagesbericht_traeger_am définie ; la paie seulement dans les deux listes", async () => {
    const nu = fs.readFileSync(MIG_PFAD, "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/function\s+public\.tagesbericht_traeger_am/i);
    expect(nu).toMatch(/to_regprocedure\('public\.tagesbericht_traeger_am\(uuid,date\)'\)/);
    expect(nu.indexOf("to_regprocedure"), "la garde vient en tête").toBeLessThan(nu.indexOf("create or replace function"));
    const ohneListen = nu.replace(/select array\[[^\]]*\]::text\[\]/g, "").replace(/'[^']*'/g, "''")
      .replace(/tagesbericht_vorrat_(lohn_regeln|lohn_wortteile|ist_lohn)\b/g, "");   // les noms des trois fonctions de la garde
    expect(ohneListen).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|vorschuss|krank/i);
    expect(nu).not.toMatch(/from\s+public\.(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|antraege)/i);
  });

  it("⑧ stamm_schreiben = le corps de 20261125000000 mot pour mot, sauf la branche « signal » ; la base l'a ainsi", async () => {
    const garde = koerperAus(GARDE_PFAD, "tagesbericht_stamm_schreiben");
    const unsere = koerperAus(MIG_PFAD, "tagesbericht_stamm_schreiben");
    const a = garde.split("\n"), b = unsere.split("\n");
    expect(b.length).toBe(a.length);
    const anders = a.map((z, i) => (z === b[i] ? null : i)).filter((i) => i !== null);
    expect(anders.map((i) => b[i].trim())).toEqual([
      "-- Stufe C (20261125210000) : clé tagesbericht:vorrat AUS = le refus d'hier (même message) ; AN = garde paie,",
      "-- fonction et tâche contrôlées, upsert sur typ. Toute la règle vit dans tagesbericht_signal_anwenden.",
      "perform public.tagesbericht_signal_anwenden(o, n + 1, ich);",
    ]);
    expect(b[anders[0] - 1].trim()).toBe("when 'signal' then");
    expect(await prosrc("tagesbericht_stamm_schreiben(jsonb)")).toBe(unsere);
  });

  it("⑨ aller → retour (refus d'hier, corps de 20261125000000, signaux gardés, D1 intacte) → re-aller", async () => {
    await schalter(AN);
    const zeilen = await signale();
    const lesenVorher = await vorratLesen("bea");
    const d1 = await prosrc("tagesbericht_traeger_am(uuid,date)");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(vorratLesen("bea"))).toBe("42883");
    expect(await meldung(stammSchreiben("gf", [sig("beleg_fehlt")]))).toContain("Signale kommen erst mit Stufe C");
    expect(await prosrc("tagesbericht_stamm_schreiben(jsonb)")).toBe(koerperAus(GARDE_PFAD, "tagesbericht_stamm_schreiben"));
    expect(await signale(), "les lignes restent").toEqual(zeilen);
    expect(await prosrc("tagesbericht_traeger_am(uuid,date)"), "D1 n'est pas touchée").toBe(d1);
    expect(await code(rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-25') r")), "la base marche").toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    expect(await vorratLesen("bea")).toEqual(lesenVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  });
});
