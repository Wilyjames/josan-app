// ============================================================
//  TAGESBERICHT · LOT 4 — LA REPRISE DU CLASSEUR AU SERVEUR (20261124220000) sous un vrai Postgres
//  (PGlite, TOUTES les migrations). Rouge sans la migration (aucune RPC), vert avec.
//   ① AUS (sans la clé) : la RPC refuse (42501), rien n'est écrit
//   ② AN : seule la leitung (sonder.vollzugriff) importe ; un compte bureau, un MA, anon : 42501
//   ③ un jour neuf est importé : quelle = classeur, nachgetragen = false, version 1
//   ④ un jour qui existe déjà n'est jamais écrasé (« schon ») ; un jour vide est « uebersprungen »
//   ⑤ le rejeu ne change rien
//   ⑥ la saisie est jugée (22023), tout ou rien ; un texte qui n'est pas une chaîne → « Text erwartet » ;
//     un jour écrit pendant l'appel (23505, import simultané) → « schon », jamais 23505 brut
//   ⑦ l'inverse : aller / retour / re-aller ; aucune donnée perdue, aucun droit ni policy neufs
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261124220000_tagesbericht_import.sql";
const INVERS = path.join(process.cwd(), "supabase", "rollback", "20261124220000_tagesbericht_import_inverse.sql");
const SCHLUESSEL = "tagesbericht:modul";
const GF = { sub: "00000000-0000-4000-8000-000011242201", email: "gf.probe@tb-import.test", drole: "chefin", name: "Gerda Probe" };
const ID = (n) => "00000000-0000-4000-8000-0000112422" + String(n).padStart(2, "0");
const T1 = ID(11), T2 = ID(12), T3 = ID(13), T4 = ID(14);

let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const tom = KONTEN.tom.sub;

async function als(sub, fn) {
  const claims = sub ? { sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(sub ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - '${SCHLUESSEL}') || excluded.value`,
  [JSON.stringify(wert ? { [SCHLUESSEL]: wert } : {})]);
const importieren = (wer, profil, tage) => als(wer, () => q("select public.tagesbericht_import($1, $2::jsonb) r",
  [profil, JSON.stringify(tage)])).then((r) => r[0].r);
const stamm = (ops) => als(GF.sub, () => q("select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)])).then((r) => r[0].r);
const tageVon = (profil) => q(`select g.datum::text, g.status, to_char(g.von, 'HH24:MI') von, to_char(g.bis, 'HH24:MI') bis,
  g.version, g.nachgetragen, g.quelle,
  coalesce((select jsonb_agg(jsonb_build_object('thema_id', e.thema_id, 'erledigt', e.erledigt, 'geplant', e.geplant, 'zielbezug', e.zielbezug) order by e.thema_id)
    from public.tagesbericht_eintraege e where e.tag_id = g.id), '[]'::jsonb) eintraege
  from public.tagesbericht_tage g where g.profil_id = $1 order by g.datum`, [profil]);
const zaehlen = async () => (await q("select (select count(*) from public.tagesbericht_tage)::int t, (select count(*) from public.tagesbericht_eintraege)::int e"))[0];
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";

const TAG_NEU = { datum: "2026-10-05", status: "buero", von: "08:15", bis: "16:45",
  eintraege: [{ thema_id: T1, erledigt: "Tankbelege geprüft", geplant: "Abgleich Monatsende", zielbezug: "" }] };

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", MIG, "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", "20261125320000_tagesbericht_uebergabe.sql"] });   // C1-a (20261125210000) hors du monde : elle exige D1 (20261125200000, garde) et a son propre banc (vorrat-pglite) ; G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int)
  await db.query("insert into auth.users (id, email) values ($1, $2)", [GF.sub, GF.email]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)",
    [GF.sub, GF.email, GF.drole, GF.name]);
  rechteVorher = await q(RECHTE);
  expect(await code(q("select public.tagesbericht_import(null, '[]'::jsonb)")), "sans la migration : aucune RPC").toBe("42883");
  await spielen(db, MIG);
  // le référentiel, comme la GF le pose (clé allumée le temps du décor)
  await schalter("an");
  await stamm([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "LN", position: 2 },
    { art: "thema", id: T1, funktion_id: "tank", titel: "Tankbelege", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T2, funktion_id: "tank", titel: "Alte Aufgabe", position: 2, gueltig_ab: "2026-01-01", archiviert: true },
    { art: "thema", id: T3, funktion_id: "ln", titel: "Leistungsnachweise", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T4, funktion_id: "tank", titel: "Später umbenannt", position: 3, gueltig_ab: "2026-01-01", gueltig_bis: "2026-03-31" },
    // Tom a tenu « tank » au printemps seulement : la reprise accepte ses tâches à toute date
    { art: "zuordnung", id: ID(21), profil_id: tom, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-03-01", gueltig_bis: "2026-06-30" },
  ]);
  // un jour que Tom a déjà écrit dans l'app
  await als(tom, () => q("select public.tagesbericht_tag_schreiben('2026-04-10', $1::jsonb, null)",
    [JSON.stringify({ status: "buero", von: "09:00", bis: "17:30", eintraege: [{ thema_id: T1, erledigt: "Im Cockpit geschrieben" }] })]));
  await schalter(null);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · reprise du classeur, au serveur", () => {
  it("① AUS : la RPC refuse (42501), rien n'est écrit", async () => {
    const vor = await zaehlen();
    expect(await code(importieren(GF.sub, tom, [TAG_NEU]))).toBe("42501");
    await schalter("aus");
    expect(await code(importieren(GF.sub, tom, [TAG_NEU])), "« aus » éteint comme l'absence").toBe("42501");
    await schalter("tables");
    expect(await code(importieren(GF.sub, tom, [TAG_NEU])), "seule la valeur an allume").toBe("42501");
    expect(await zaehlen()).toEqual(vor);
  });

  it("② AN : seule la leitung importe ; bureau sans droit, Mitarbeiter, anon : 42501", async () => {
    await schalter("an");
    const vor = await zaehlen();
    expect(await code(importieren(tom, tom, [TAG_NEU])), "un compte bureau n'importe pas, même pour lui").toBe("42501");
    expect(await code(importieren(KONTEN.eva.sub, tom, [TAG_NEU]))).toBe("42501");
    expect(await code(importieren(KONTEN.anna.sub, tom, [TAG_NEU]))).toBe("42501");
    expect(await code(importieren(null, tom, [TAG_NEU]))).toBe("42501");
    expect(await zaehlen()).toEqual(vor);
  });

  it("③ un jour neuf est importé : quelle = classeur, nachgetragen = false, version 1", async () => {
    const r = await importieren(GF.sub, tom, [TAG_NEU]);
    expect(r).toEqual({ neu: 1, schon: 0, uebersprungen: 0 });
    const tag = (await tageVon(tom)).find((t) => t.datum === "2026-10-05");
    expect(tag).toMatchObject({ status: "buero", von: "08:15", bis: "16:45", version: 1, nachgetragen: false, quelle: "classeur" });
    expect(tag.eintraege).toEqual([{ thema_id: T1, erledigt: "Tankbelege geprüft", geplant: "Abgleich Monatsende", zielbezug: null }]);
    // le jour écrit dans l'app garde son origine
    expect((await tageVon(tom)).find((t) => t.datum === "2026-04-10").quelle).toBe("app");
    // et Tom le lit dans son rapport, comme un autre jour
    const bericht = await als(tom, () => q("select public.tagesbericht_lesen(null, '2026-10-01', '2026-10-31') r")).then((x) => x[0].r);
    expect(bericht.tage.map((t) => t.datum)).toEqual(["2026-10-05"]);
    expect(bericht.themen.map((t) => t.id)).toContain(T1);
  });

  it("④ un jour existant n'est jamais écrasé (schon) ; un jour vide n'est pas écrit (uebersprungen)", async () => {
    const vorher = (await tageVon(tom)).find((t) => t.datum === "2026-04-10");
    const r = await importieren(GF.sub, tom, [
      { datum: "2026-04-10", status: "krank", von: "", bis: "", eintraege: [{ thema_id: T1, erledigt: "Aus der Mappe" }] },
      { datum: "2026-04-13", status: null, von: null, bis: null, eintraege: [{ thema_id: T1, erledigt: "  ", geplant: "" }] },
      { datum: "2026-02-02", status: "urlaub", eintraege: [] },
      { datum: "2026-03-02", status: "buero", von: "09:00", bis: "12:00", eintraege: [{ thema_id: T4, erledigt: "Vor der Umbenennung" }, { thema_id: T1, geplant: "x" }] },
    ]);
    expect(r).toEqual({ neu: 2, schon: 1, uebersprungen: 1 });
    expect((await tageVon(tom)).find((t) => t.datum === "2026-04-10")).toEqual(vorher);
    const tage = await tageVon(tom);
    expect(tage.map((t) => t.datum)).toEqual(["2026-02-02", "2026-03-02", "2026-04-10", "2026-10-05"]);
    expect(tage[0]).toMatchObject({ status: "urlaub", von: null, eintraege: [], quelle: "classeur" });
    expect(tage[1].eintraege.map((e) => e.thema_id).sort()).toEqual([T1, T4].sort());
  });

  it("⑤ le rejeu ne change rien", async () => {
    const vorTage = await tageVon(tom);
    const vor = await zaehlen();
    const r = await importieren(GF.sub, tom, [TAG_NEU, { datum: "2026-02-02", status: "urlaub" }, { datum: "2026-04-13", eintraege: [] }]);
    expect(r).toEqual({ neu: 0, schon: 2, uebersprungen: 1 });
    expect(await zaehlen()).toEqual(vor);
    expect(await tageVon(tom)).toEqual(vorTage);
  });

  it("⑥ la saisie est jugée (22023), et une saisie fausse n'écrit rien de l'appel", async () => {
    const vor = await zaehlen();
    const ok = { datum: "2026-05-04", status: "buero", eintraege: [{ thema_id: T1, erledigt: "gut" }] };
    const falsch = [
      [{ ...ok, datum: "2099-01-01" }],
      [{ ...ok, datum: "2025-12-31" }],
      [{ ...ok, datum: "kein Datum" }],
      [ok, { ...ok }],
      [{ ...ok, status: "ferien" }],
      [{ ...ok, von: "8:00", bis: "16:00" }],
      [{ ...ok, von: "09:00", bis: null }],
      [{ ...ok, von: "17:00", bis: "09:00" }],
      [{ ...ok, eintraege: [{ thema_id: T3, erledigt: "fremde Funktion" }] }],
      [{ ...ok, eintraege: [{ thema_id: T2, erledigt: "archiviert" }] }],
      [{ ...ok, eintraege: [{ thema_id: ID(99), erledigt: "gibt es nicht" }] }],
      [{ ...ok, eintraege: [{ thema_id: "keine-uuid" }] }],
      [{ ...ok, eintraege: [{ thema_id: T1 }, { thema_id: T1 }] }],
      [{ ...ok, eintraege: [{ thema_id: T1, erledigt: "x".repeat(20001) }] }],
      [{ ...ok, eintraege: [{ thema_id: T1, zielbezug: "x".repeat(20001) }] }],
      [{ ...ok, eintraege: Array.from({ length: 61 }, (_, i) => ({ thema_id: ID(i) })) }],
      ["kein Tag"],
      [],
    ];
    for (const tage of falsch) expect(await code(importieren(GF.sub, tom, tage)), JSON.stringify(tage).slice(0, 80)).toBe("22023");
    expect(await code(importieren(GF.sub, tom, { datum: "2026-05-04" })), "kein Array").toBe("22023");
    expect(await code(importieren(GF.sub, tom, Array.from({ length: 401 }, () => ok)))).toBe("22023");
    expect(await code(importieren(GF.sub, KONTEN.anna.sub, [ok])), "un Mitarbeiter n'a pas de rapport").toBe("22023");
    expect(await code(importieren(GF.sub, ID(98), [ok])), "un profil inconnu").toBe("22023");
    expect(await zaehlen()).toEqual(vor);
  });

  // ⑥bis la borne d'un champ : 20000 caractères (ordre du propriétaire 24.11 : saisie riche). La colonne de
  // tagesbericht_eintraege (lot 1, 20261124210000) doit porter la même borne : tant qu'elle dit 4000, ce cas attend A1.
  const BASIS = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261124210000_tagesbericht_basis.sql"), "utf8");
  const basisErlaubt20000 = /length\(erledigt\) <= 20000/.test(BASIS);
  it.skipIf(!basisErlaubt20000)("⑥bis un champ de 20000 caractères est repris ; 20001 → 22023", async () => {
    const lang = "y".repeat(20000);
    const r = await importieren(GF.sub, tom, [{ datum: "2026-05-11", status: "buero", eintraege: [{ thema_id: T1, erledigt: lang, geplant: lang, zielbezug: lang }] }]);
    expect(r).toEqual({ neu: 1, schon: 0, uebersprungen: 0 });
    const tag = (await tageVon(tom)).find((t) => t.datum === "2026-05-11");
    expect(tag.eintraege[0].erledigt.length).toBe(20000);
    expect(await code(importieren(GF.sub, tom, [{ datum: "2026-05-12", eintraege: [{ thema_id: T1, geplant: lang + "y" }] }]))).toBe("22023");
  });

  it("⑥ter la borne de la RPC est 20000, dite en allemand", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(quelle).toContain("if length(coalesce(v_e ->> f, '')) > 20000 then");
    expect(quelle).toContain("'%: höchstens 20000 Zeichen'");
    expect(quelle).not.toMatch(/> 4000\b/);
  });

  it("⑥quater un champ texte qui n'est pas une chaîne → 22023 « <feld>: Text erwartet », rien n'est écrit", async () => {
    const vor = await zaehlen();
    for (const [feld, wert] of [["erledigt", 42], ["geplant", { text: "x" }], ["zielbezug", ["x"]], ["erledigt", true]]) {
      const tage = [{ datum: "2026-05-18", status: "buero", eintraege: [{ thema_id: T1, [feld]: wert }] }];
      let fehler = null;
      try { await importieren(GF.sub, tom, tage); } catch (e) { fehler = e; }
      expect(fehler && fehler.code, `${feld}=${JSON.stringify(wert)}`).toBe("22023");
      expect(fehler.message).toBe(`${feld}: Text erwartet`);
    }
    // null et absent restent permis
    expect(await importieren(GF.sub, tom, [{ datum: "2026-05-18", status: "buero", eintraege: [{ thema_id: T1, erledigt: "ok", geplant: null }] }]))
      .toEqual({ neu: 1, schon: 0, uebersprungen: 0 });
    expect((await zaehlen()).t).toBe(vor.t + 1);
  });

  it("⑥quinquies un jour écrit pendant l'appel (unicité 23505, import simultané) : compté « schon », jamais 23505 brut ; le reste de l'appel passe", async () => {
    // La course de deux imports se rejoue sur une seule connexion : juste avant l'insertion du jour visé, un
    // déclencheur pose le même (profil, jour) — l'index unique répond 23505 comme au second de deux appels.
    await db.exec(`
      create or replace function public.tb_banc_rivale() returns trigger language plpgsql as $f$
      begin
        if new.quelle = 'classeur' and new.datum = date '2026-05-25' and pg_trigger_depth() = 1 then
          insert into public.tagesbericht_tage (profil_id, datum, status, quelle) values (new.profil_id, new.datum, 'buero', 'classeur');
        end if;
        return new;
      end $f$;
      create trigger tb_banc_rivale before insert on public.tagesbericht_tage for each row execute function public.tb_banc_rivale();`);
    try {
      const vor = await zaehlen();
      const r = await importieren(GF.sub, tom, [
        { datum: "2026-05-25", status: "buero", eintraege: [{ thema_id: T1, erledigt: "verloren gegen den Rivalen" }] },
        { datum: "2026-05-26", status: "buero", eintraege: [{ thema_id: T1, erledigt: "geht durch" }] },
      ]);
      expect(r).toEqual({ neu: 1, schon: 1, uebersprungen: 0 });
      const tage = await tageVon(tom);
      expect(tage.find((t) => t.datum === "2026-05-26").eintraege[0].erledigt).toBe("geht durch");
      // le jour perdu est défait seul (sous-transaction) : aucune entrée orpheline
      expect((await zaehlen()).e).toBe(vor.e + 1);
      expect((await q("select count(*)::int n from public.tagesbericht_eintraege where erledigt = 'verloren gegen den Rivalen'"))[0].n).toBe(0);
    } finally {
      await db.exec("drop trigger tb_banc_rivale on public.tagesbericht_tage; drop function public.tb_banc_rivale();");
    }
    const quelle = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(quelle).toMatch(/exception when unique_violation then[\s\S]{0,400}n_schon := n_schon \+ 1;/);
  });

  it("⑦ l'inverse : aller / retour / re-aller ; aucune donnée perdue, aucun droit ni policy neufs", async () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(quelle).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(quelle).not.toMatch(/lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel/i);
    const vorTage = await tageVon(tom);
    await db.exec(fs.readFileSync(INVERS, "utf8"));
    expect((await q("select to_regprocedure('public.tagesbericht_import(uuid, jsonb)')::text p"))[0].p).toBeNull();
    expect(await tageVon(tom), "retour : les jours et leur origine restent").toEqual(vorTage);
    // le quotidien marche toujours sans la RPC d'import
    expect(await code(als(tom, () => q("select public.tagesbericht_lesen(null, '2026-04-01', '2026-04-30')")))).toBe("ok");
    await db.exec(fs.readFileSync(INVERS, "utf8"));   // l'inverse se rejoue
    await spielen(db, MIG);   // re-aller
    await spielen(db, MIG);   // et la migration se rejoue
    expect(await tageVon(tom)).toEqual(vorTage);
    expect(await importieren(GF.sub, tom, [TAG_NEU])).toEqual({ neu: 0, schon: 1, uebersprungen: 0 });
    const def = (await q(`select column_default d, is_nullable n from information_schema.columns
      where table_schema = 'public' and table_name = 'tagesbericht_tage' and column_name = 'quelle'`))[0];
    expect(def).toEqual({ d: "'app'::text", n: "NO" });
    expect(await code(q("update public.tagesbericht_tage set quelle = 'excel' where false or true"))).toBe("23514");
    const schl = (x) => x.permission + "|" + x.r;
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    expect((await q("select count(*)::int n from pg_policies where tablename like 'tagesbericht%'"))[0].n).toBe(0);
    const acl = (await q("select proacl::text a from pg_proc where proname = 'tagesbericht_import'"))[0].a;
    expect(acl).not.toMatch(/(^|[{,])=X/);
    expect(acl).not.toMatch(/anon=X/);
  });
});
