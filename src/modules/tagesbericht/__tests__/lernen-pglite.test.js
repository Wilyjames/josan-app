// ============================================================
//  TAGESBERICHT · G3 — LERNEN (20261125230000) sous un vrai Postgres (PGlite, toutes les migrations ; la nôtre
//  jouée à part pour mesurer avant / après). Concept v7 §4 G, axe T6 §2.4. Données INVENTÉES, noms de démo.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : mercredi 25.11.2026.
//   ⓪ sans la migration : aucune RPC (42883) ; puis la migration ; refus · clé tagesbericht:lernen absente, « aus »,
//     autre valeur, ou module absent / « aus » → les 3 RPC 42501, rien écrit
//   ① refus · anon, Mitarbeiter, compte bureau, TEAMLEITER, GF inactive → 42501 (lire comme décider), rien écrit
//   ② décider = le DROIT sonder.tagesbericht_lernen_entscheiden (rechte_katalog, standard master + chefin, semé à
//     geschaeftsfuehrung et administrator : « master hat immer alles », 27.10), jugé par hat_recht_fuer, plus aucun
//     nom de rôle dans le code (banc rechte/rollen-inventar-wache) ; la GF et l'Administrator lisent et décident ;
//     refus · sans le droit (retiré dans la matrice) : lire oui, darf_entscheiden false, décider → 42501, rien écrit ;
//     le droit seul, sans la leitung (compte bureau) → 42501 ; le droit n'est semé qu'une fois (rejeu)
//   ③ annehmen : l'op « thema » EXISTANTE (tâche au référentiel, position + 1, gültig ab aujourd'hui), puis la
//     décision (trace « leitung », date, thema_id) ; refus · schluessel mal formé, fonction inconnue / archivée, titre vide /
//     trop long / À MONTANT (un cas par motif), gültig ab passé / trop loin → 22023, rien écrit ; tout ou rien
//   ④ ablehnen : refus · motif vide / blanc / trop court / trop long → 22023 ; la décision (trace, date, motif) ;
//     une proposition refusée NE REVIENT PAS (ablehnen ou annehmen à nouveau → 22023) ; même schluessel dans une
//     autre fonction : libre ; acceptée : ne se redécide pas
//   ⑤ jamais par personne : la table n'a aucune colonne de personne ; la lecture ne rend aucun uuid de profil
//   ⑥ refus · table et fonctions internes en direct → 42501 ; EXECUTE ; SECURITY DEFINER, search_path '' ; RLS,
//     0 policy ; role_permissions = avant + le droit neuf (rien retiré) ; event_log / app_state intacts ; texte de
//     la migration (aucun DELETE, aucune paie, aucun nom de rôle dans les fonctions, aucune définition ni appel de
//     tagesbericht_traeger_am : G3 n'en a pas besoin)
//   ⑥bis wortlaut-532 ⑪ (FIX6, 20261125120000) : migration posée, plus AUCUNE fonction de public ne contient 40001
//     (les trois RPC de G3 non plus ; annehmen passe par stamm_schreiben, qui n'en lève pas)
//   ⑦ aller → retour (fonctions parties, décisions et droit gardés) → re-aller (une refusée ne revient toujours pas)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { schluesselVon } from "../lernen.js";
import { sqlStellenAus } from "../../../../scripts/rechte/rollen-inventar.mjs";

const MIG = "20261125230000_tagesbericht_lernen.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125230000_tagesbericht_lernen_inverse.sql");
const RPC = ["tagesbericht_lernen_lesen()", "tagesbericht_lernen_annehmen(text,text,text,date)", "tagesbericht_lernen_ablehnen(text,text,text)"];
const HELFER = ["tagesbericht_lernen_an()", "tagesbericht_lernen_konto()"];
const TABELLE = "tagesbericht_lernentscheide";
const RECHT = "sonder.tagesbericht_lernen_entscheiden";
const GESAET = [`${RECHT}|administrator`, `${RECHT}|geschaeftsfuehrung`];
const rechtRollen = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);

const uid = (i) => `00000000-0000-4000-8000-0000112523${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbl.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbl.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tbl.test",    role: "mitarbeiter", maId: "mia-m-tbl",   name: "Mia Moser",    aktiv: true },
  ada:  { sub: uid(6), email: "ada.admin@tbl.test",    role: "admin",       drole: "master",     name: "Ada Admin",    aktiv: true },
  gfx:  { sub: uid(7), email: "gerd.gestern@tbl.test", role: "disposition", drole: "chefin",     name: "Gerd Gestern", aktiv: false },
});
// le Teamleiter du monde commun (_welt.js : drole teamleiter, compte bureau actif)
const SUB = (wer) => (wer === "tom" ? KONTEN.tom.sub : K[wer].sub);
const T = { tank: uid(11), ln: uid(12), alt: uid(13) };
const HEUTE = "2026-11-25";
const S1 = schluesselVon("Postfach leeren");
const S2 = schluesselVon("Ordner sortieren");
const S3 = schluesselVon("Karten sperren");

let db, rechteVorher, zaehlerVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: SUB(wer), role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const lesen = (wer) => rpc(wer, "select public.tagesbericht_lernen_lesen() r");
const annehmen = (wer, f, s, titel, ab = null) => rpc(wer, "select public.tagesbericht_lernen_annehmen($1, $2, $3, $4) r", [f, s, titel, ab]);
const ablehnen = (wer, f, s, grund) => rpc(wer, "select public.tagesbericht_lernen_ablehnen($1, $2, $3) r", [f, s, grund]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const stammLesen = () => rpc("gf", "select public.tagesbericht_stamm_lesen() r");
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:lernen') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:lernen": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
/** Ce que l'étape peut écrire, en clair (pour « rien écrit ») : ses décisions et les tâches du référentiel. */
const stand = () => q(`select 'e' t, to_jsonb(x) - 'id' - 'entschieden_am' v from public.tagesbericht_lernentscheide x
  union all select 't', to_jsonb(t) - 'geaendert_am' - 'erstellt_am' from public.tagesbericht_themen t order by 1, 2`);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", MIG, "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", "20261125320000_tagesbericht_uebergabe.sql"] });   // C1-a hors du monde : elle exige D1 (20261125200000, garde) ; son banc : vorrat-pglite ; G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int)
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  // le décor, par les RPC du lot 1 (clé du module seule)
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "alt", name: "Altes Büro", position: 3, archiviert: true },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 4, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.alt, funktion_id: "alt", titel: "Ablage", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · G3 · Lernen (serveur)", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; puis la migration se joue", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await rechtRollen(), "le droit n'existe pas avant la migration").toEqual([]);
    await schalter(AN);
    expect(await code(lesen("gf"))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    expect(await rechtRollen(), "semé : geschaeftsfuehrung et administrator").toEqual(["administrator", "geschaeftsfuehrung"]);
  });

  it("⓪ refus · clé tagesbericht:lernen absente / « aus » / autre, module absent / « aus » : les 3 RPC → 42501, rien écrit", async () => {
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:lernen": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:lernen": "ja" }, { "tagesbericht:lernen": "an" },
      { "tagesbericht:modul": "aus", "tagesbericht:lernen": "an" }, {}]) {
      await schalter(werte);
      for (const wer of ["gf", "ada"]) {
        const w = JSON.stringify(werte) + " " + wer;
        expect(await code(lesen(wer)), w).toBe("42501");
        expect(await code(annehmen(wer, "tank", S1, "Postfach leeren")), w).toBe("42501");
        expect(await code(ablehnen(wer, "tank", S1, "Gehört nicht hierher")), w).toBe("42501");
      }
    }
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("① refus · anon, Mitarbeiter, compte bureau, Teamleiter, GF inactive : 42501 (lire comme décider), rien écrit", async () => {
    await schalter(AN);
    expect(KONTEN.tom.drole, "le Teamleiter du monde").toBe("teamleiter");
    const vorher = await stand();
    for (const wer of [null, "mia", "bea", "tom", "gfx"]) {
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(annehmen(wer, "tank", S1, "Postfach leeren")), String(wer)).toBe("42501");
      expect(await code(ablehnen(wer, "tank", S1, "Gehört nicht hierher")), String(wer)).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("② le droit sonder.tagesbericht_lernen_entscheiden : la GF et l'Administrator lisent et décident (darf_entscheiden true)", async () => {
    await schalter(AN);
    expect(await lesen("gf")).toEqual({ darf_entscheiden: true, entscheide: [] });
    expect(await lesen("ada"), "master hat immer alles (27.10) : le droit est semé à l'administrator").toEqual({ darf_entscheiden: true, entscheide: [] });
    expect(await eins("select art, gruppe, standard, unentziehbar from public.rechte_katalog where recht = $1", [RECHT]))
      .toEqual({ art: "sonder", gruppe: "Qualität", standard: ["master", "chefin"], unentziehbar: ["master"] });
  });

  it("② refus · sans le droit (retiré dans la matrice) : lire oui, darf_entscheiden false, décider → 42501, rien écrit ; rendu : décide de nouveau", async () => {
    await schalter(AN);
    const vorher = await stand();
    const gesaet = await rechtRollen();
    expect(gesaet, "semés par la migration").toEqual(["administrator", "geschaeftsfuehrung"]);
    // banc : le droit retiré aux deux profils semés (comme l'éditeur des droits le ferait), puis rendu tel quel
    await q("delete from public.role_permissions where permission = $1", [RECHT]);
    try {
      for (const wer of ["gf", "ada"]) {
        expect(await lesen(wer), wer).toEqual({ darf_entscheiden: false, entscheide: [] });
        expect(await code(annehmen(wer, "tank", S1, "Postfach leeren")), wer).toBe("42501");
        expect(await code(ablehnen(wer, "tank", S1, "Gehört nicht hierher")), wer).toBe("42501");
      }
      // le droit, pas le profil, décide : rendu à la seule GF, l'Administrator reste dehors
      await q("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', $1)", [RECHT]);
      await q("delete from public.role_permissions where permission = $1 and rolle::text = 'administrator'", [RECHT]);   // le déclencheur l'a redit
      expect((await lesen("gf")).darf_entscheiden, "gf avec le droit").toBe(true);
      expect((await lesen("ada")).darf_entscheiden, "administrator sans le droit").toBe(false);
      expect(await code(ablehnen("ada", "tank", S1, "Gehört nicht hierher")), "administrator sans le droit").toBe("42501");
    } finally {
      await q("delete from public.role_permissions where permission = $1", [RECHT]);
      for (const r of gesaet) {
        await q("insert into public.role_permissions (rolle, permission) values ($1::public.rolle, $2) on conflict do nothing", [r, RECHT]);
      }
    }
    expect(await rechtRollen()).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect(await stand(), "rien écrit").toEqual(vorher);
    expect((await lesen("gf")).darf_entscheiden).toBe(true);
    expect((await lesen("ada")).darf_entscheiden).toBe(true);
  });

  it("② refus · le droit seul n'ouvre pas sans la leitung : un compte bureau qui le tient → 42501 (lire comme décider), rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    await q("insert into public.role_permissions (rolle, permission) values ('verwaltung', $1)", [RECHT]);
    try {
      expect(await code(lesen("bea"))).toBe("42501");
      expect(await code(annehmen("bea", "tank", S1, "Postfach leeren"))).toBe("42501");
      expect(await code(ablehnen("bea", "tank", S1, "Gehört nicht hierher"))).toBe("42501");
    } finally {
      await q("delete from public.role_permissions where permission = $1 and rolle::text = 'verwaltung'", [RECHT]);
    }
    expect(await rechtRollen()).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect(await stand()).toEqual(vorher);
  });

  it("② le droit n'est semé qu'une fois : retiré dans la matrice, le rejeu de la migration ne le rend pas", async () => {
    expect(await rechtRollen()).toEqual(["administrator", "geschaeftsfuehrung"]);
    await q("delete from public.role_permissions where permission = $1 and rolle::text = 'administrator'", [RECHT]);
    try {
      await spielen(db, MIG);
      expect(await rechtRollen()).toEqual(["geschaeftsfuehrung"]);
    } finally {
      await q("insert into public.role_permissions (rolle, permission) values ('administrator', $1) on conflict do nothing", [RECHT]);
    }
    expect(await rechtRollen()).toEqual(["administrator", "geschaeftsfuehrung"]);
  });

  it("③ refus · annehmen : schluessel, fonction, titre (vide, trop long, À MONTANT : un cas par motif), gültig ab → 22023, rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    const FAELLE = [
      ["schluessel mal formé", "tank", "PAS-OK", "Postfach leeren", null],
      ["schluessel null", "tank", null, "Postfach leeren", null],
      ["fonction inconnue", "gibtsnicht", S1, "Postfach leeren", null],
      ["fonction archivée", "alt", S1, "Postfach leeren", null],
      ["titre vide", "tank", S1, "   ", null],
      ["titre trop long", "tank", S1, "x".repeat(121), null],
      ["montant · chiffre + devise", "tank", S1, "Rechnung 120 € prüfen", null],
      ["montant · devise + chiffre", "tank", S1, "EUR 45 überweisen", null],
      ["montant · prix décimal", "tank", S1, "Barkasse 12,50 abgleichen", null],
      ["montant · signe €", "tank", S1, "Belege in € erfassen", null],
      ["gültig ab passé", "tank", S1, "Postfach leeren", "2026-11-24"],
      ["gültig ab > 90 jours", "tank", S1, "Postfach leeren", "2027-02-24"],
    ];
    for (const [name, f, s, t, ab] of FAELLE) expect(await code(annehmen("gf", f, s, t, ab)), name).toBe("22023");
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("③ annehmen : l'op « thema » existante pose la tâche (position + 1, gültig ab aujourd'hui), puis la décision", async () => {
    await schalter(AN);
    const r = await annehmen("gf", "tank", S1, "  Postfach leeren  ");
    expect(Object.keys(r).sort()).toEqual(["art", "funktion_id", "gueltig_ab", "position", "schluessel", "thema_id", "titel"]);
    expect(r).toMatchObject({ funktion_id: "tank", schluessel: S1, art: "angenommen", titel: "Postfach leeren", gueltig_ab: HEUTE, position: 5 });
    const thema = (await stammLesen()).themen.find((t) => t.id === r.thema_id);
    expect(thema).toEqual({ id: r.thema_id, funktion_id: "tank", titel: "Postfach leeren", position: 5, gueltig_ab: HEUTE, gueltig_bis: null, archiviert: false });
    expect((await eins("select geaendert_von from public.tagesbericht_themen where id = $1", [r.thema_id])).geaendert_von, "l'op existante, au nom de la GF").toBe(K.gf.sub);
    const e = await eins(`select funktion_id, schluessel, art, grund, thema_id, rolle from public.${TABELLE} where schluessel = $1`, [S1]);
    expect(e).toEqual({ funktion_id: "tank", schluessel: S1, art: "angenommen", grund: null, thema_id: r.thema_id, rolle: "leitung" });
    const l = await lesen("gf");
    expect(l.entscheide).toHaveLength(1);
    expect(Object.keys(l.entscheide[0]).sort()).toEqual(["am", "art", "funktion_id", "grund", "rolle", "schluessel", "thema_id"]);
    // une date future dans les 90 jours : la tâche commence ce jour-là
    const r2 = await annehmen("gf", "ln", S3, "Karten sperren", "2026-12-01");
    expect(r2).toMatchObject({ gueltig_ab: "2026-12-01", position: 2 });
    // acceptée : ne se redécide pas
    expect(await code(annehmen("gf", "tank", S1, "Postfach leeren"))).toBe("22023");
    expect(await code(ablehnen("gf", "tank", S1, "Doch nicht"))).toBe("22023");
  });

  it("③ tout ou rien : si la décision tombe après l'op « thema », la tâche tombe avec elle", async () => {
    await schalter(AN);
    const vorher = await stand();
    await db.exec(`create function public._banc_lernen_nein() returns trigger language plpgsql as $$ begin raise exception 'banc' using errcode = 'P0001'; end $$;
      create trigger _banc_lernen_nein before insert on public.${TABELLE} for each row execute function public._banc_lernen_nein();`);
    try {
      expect(await code(annehmen("gf", "tank", S2, "Ordner sortieren"))).toBe("P0001");
    } finally {
      await db.exec(`drop trigger _banc_lernen_nein on public.${TABELLE}; drop function public._banc_lernen_nein();`);
    }
    expect(await stand(), "aucune tâche orpheline").toEqual(vorher);
  });

  it("④ refus · ablehnen : motif vide, blanc, trop court, trop long → 22023, rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    for (const g of [null, "", "     ", " ab ", "x".repeat(301)]) expect(await code(ablehnen("gf", "tank", S2, g)), JSON.stringify(g)).toBe("22023");
    expect(await code(ablehnen("gf", "tank", "PAS-OK", "Gehört nicht hierher")), "schluessel").toBe("22023");
    expect(await code(ablehnen("gf", "gibtsnicht", S2, "Gehört nicht hierher")), "fonction").toBe("22023");
    expect(await stand()).toEqual(vorher);
  });

  it("④ ablehnen : la décision (rôle, date, motif) ; refusée, elle NE REVIENT PAS ; une autre fonction reste libre", async () => {
    await schalter(AN);
    const r = await ablehnen("gf", "tank", S2, "  Einmalige Aktion, keine feste Aufgabe ");
    expect(Object.keys(r).sort()).toEqual(["am", "art", "funktion_id", "grund", "rolle", "schluessel"]);
    expect(r).toMatchObject({ funktion_id: "tank", schluessel: S2, art: "abgelehnt", grund: "Einmalige Aktion, keine feste Aufgabe", rolle: "leitung" });
    const vorher = await stand();
    expect(await code(ablehnen("gf", "tank", S2, "Noch einmal ablehnen"))).toBe("22023");
    expect(await code(annehmen("gf", "tank", S2, "Ordner sortieren")), "refusée : jamais acceptée ensuite").toBe("22023");
    expect(await stand()).toEqual(vorher);
    // même texte normalisé dans une AUTRE fonction : une autre proposition
    expect((await ablehnen("gf", "ln", S2, "Auch hier nicht nötig")).art).toBe("abgelehnt");
    expect((await lesen("ada")).entscheide.map((e) => [e.funktion_id, e.schluessel, e.art])).toEqual(
      [["ln", S2, "abgelehnt"], ["ln", S3, "angenommen"], ["tank", S1, "angenommen"], ["tank", S2, "abgelehnt"]].sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1])));
  });

  it("⑤ jamais par personne : aucune colonne de personne, aucun uuid de profil dans la lecture", async () => {
    await schalter(AN);
    const spalten = (await q("select column_name c from information_schema.columns where table_schema = 'public' and table_name = $1 order by ordinal_position", [TABELLE])).map((x) => x.c);
    expect(spalten).toEqual(["id", "funktion_id", "schluessel", "art", "grund", "thema_id", "rolle", "entschieden_am"]);
    const json = JSON.stringify(await lesen("gf"));
    for (const k of [...Object.values(K), KONTEN.tom]) expect(json, k.email).not.toContain(k.sub);
    expect(json).not.toMatch(/profil|autor|von_/);
  });

  it("⑥ refus · table et fonctions internes en direct → 42501 ; droits ; RLS ; role_permissions ; event_log / app_state ; texte", async () => {
    await schalter(AN);
    for (const wer of ["gf", "bea", null]) {
      expect(await code(als(wer, () => q(`select * from public.${TABELLE}`))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q(`update public.${TABELLE} set grund = 'x'`))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q(`insert into public.${TABELLE} (funktion_id, schluessel, art, grund, rolle) values ('tank', 'abc', 'abgelehnt', 'xyz', 'leitung')`))), String(wer)).toBe("42501");
      for (const f of HELFER) expect(await code(als(wer, () => q(`select public.${f}`))), `${wer} ${f}`).toBe("42501");
    }
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: true, srv: true, def: true, cfg: ['search_path=""'] });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f).toEqual({ anon: false, auth: false, srv: true, cfg: ['search_path=""'] });
    }
    expect(await eins(`select c.relrowsecurity rls,
        (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
        has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
        has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
        (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [TABELLE]))
      .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    const nachher = (await q(RECHTE)).map(schl).sort();
    const vorherR = rechteVorher.map(schl);
    expect(nachher.filter((x) => !vorherR.includes(x)), "le seul droit neuf, à ses deux profils semés").toEqual(GESAET);
    expect(vorherR.filter((x) => !nachher.includes(x)), "aucun droit retiré").toEqual([]);
    // plus aucun nom de rôle dans les fonctions de G3 (Rechte-Regel ③, banc rechte/rollen-inventar-wache)
    const fn = await q(`select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' sig, p.prosrc src from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'tagesbericht\\_lernen\\_%' order by 1`);
    expect(fn).toHaveLength(5);
    expect(sqlStellenAus({ fn, pol: [] }).map((x) => x.sig)).toEqual([]);
    for (const f of fn) expect(f.src, f.sig).toMatch(/hat_recht_fuer|tagesbericht_lernen_konto\(\)|app_config/);
    const z = await zaehler();
    expect(z.app_state, "app_state intact").toBe(zaehlerVorher.app_state);
    expect((await eins(`select count(*)::int n from public.event_log where tabelle = $1`, [TABELLE])).n, "aucune ligne event_log de la table").toBe(0);
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/event_log|app_state/i);
    expect(nu, "le droit, semé UNE fois (modèle 20261124230000)").toMatch(/if v_erster and to_regclass\('public\.role_permissions'\)/);
    const saat = nu.slice(nu.indexOf("insert into public.role_permissions"));
    for (const r of ["administrator", "geschaeftsfuehrung"]) expect(saat, r).toContain(`('${r}', '${RECHT}')`);
    expect(nu).toContain(`('${RECHT}', 'sonder', `);
    expect(nu).toContain("array['master', 'chefin']::text[], array['master']::text[])");
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu, "G3 n'a pas besoin de « qui porte la fonction » : ni définition ni appel (correction D 65a4)").not.toMatch(/traeger/i);
    expect(nu).toMatch(/public\.tagesbericht_stamm_schreiben\(/);   // l'op « thema » EXISTANTE, pas une copie
    expect(nu).not.toMatch(/insert\s+into\s+public\.tagesbericht_themen/i);
  });

  it("⑥bis wortlaut-532 ⑪ : avec G3 posée, plus une seule fonction de public ne lève 40001 (PT409 de FIX6 gardé)", async () => {
    const reste = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace "
      + "where n.nspname = 'public' and p.prosrc ~ '40001'");
    expect(reste.map((r) => r.proname)).toEqual([]);
    for (const f of [...RPC, ...HELFER]) {
      expect((await eins(`select prosrc ~ '40001' x from pg_proc where oid = 'public.${f}'::regprocedure`)).x, f).toBe(false);
    }
    expect((await eins("select prosrc ~ '40001' x from pg_proc where oid = 'public.tagesbericht_stamm_schreiben(jsonb)'::regprocedure")).x).toBe(false);
    expect(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8")).not.toContain("40001");
  });

  it("⑦ aller → retour (fonctions parties, décisions gardées, la base marche) → re-aller (une refusée ne revient toujours pas)", async () => {
    await schalter(AN);
    const vorher = await lesen("gf");
    const zeilen = await q(`select * from public.${TABELLE} order by funktion_id, schluessel`);
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("gf"))).toBe("42883");
    expect(await q(`select * from public.${TABELLE} order by funktion_id, schluessel`), "décisions gardées").toEqual(zeilen);
    expect(await code(stammLesen()), "la base marche").toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await lesen("gf")).toEqual(vorher);
    expect(await code(annehmen("gf", "tank", S2, "Ordner sortieren")), "refusée avant le retour : toujours refusée").toBe("22023");
    expect((await q(RECHTE)).map(schl).sort(), "le droit reste (un retrait se décide dans la matrice)").toEqual([...rechteVorher.map(schl), ...GESAET].sort());
  });
});
