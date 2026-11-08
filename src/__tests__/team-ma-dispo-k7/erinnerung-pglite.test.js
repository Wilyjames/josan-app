// ============================================================
//  08.11.2026 · LAUF 4 · B.k7 — AN-08 : le type « erinnerung » (20261108260100),
//  aller-retour Dispo → MA → Dispo sous un vrai Postgres : la Dispo envoie une
//  Erinnerung, le MA la voit dans « Für dich » (titre du serveur, jamais
//  « Aufgabe », aucun flux), répond « Gesehen » (antworten {}), la Dispo lit
//  « erledigt ». Les sept types d'avant ne bougent pas. Mutants à la fin.
//  Rouge sans 260100. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const AN08 = "20261108260100_team_anforderung_typ_erinnerung.sql";
const T = KONTEN;
const SIEBEN = {
  schicht_bestaetigen: ["Schicht bestätigen", "bestaetigung"], ln_anfordern: ["Leistungsnachweis senden", "ln"],
  tankbeleg_anfordern: ["Tankbeleg senden", "kraftstoff"], verfuegbarkeit_abfragen: ["Verfügbarkeit angeben", "verfuegbarkeit"],
  aushang_lesebestaetigung: ["Aushang lesen & bestätigen", "anschlaege"], checkliste: ["Baustellen-Checkliste", "checkliste"],
  wochenplan_senden: ["Wochenplan ansehen", "bestaetigung"],
};

let db;
const fehler = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code}:${e.message}`; } };
const stellen = (id, typ, an, details = {}) => eins(db, "select public.team_anforderung_stellen($1, $2, now() + interval '30 hours', $3::text[], $4::jsonb) as r",
  [id, typ, an, JSON.stringify(details)]).then((x) => x.r);

beforeAll(async () => {
  expect(migrationsListe()).toContain(AN08);
  db = await weltAufbauen();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("AN-08 · Erinnerung, aller-retour", () => {
  it("la Dispo envoie une Erinnerung à deux MA ; une cloche chacun, sans « Aufgabe »", async () => {
    const r = await als(db, "tom", () => stellen("er-1", "erinnerung", [T.anna.sub, T.ben.sub], { text: "Helm mitbringen" }));
    expect(r).toMatchObject({ id: "er-1", neu: true, empfaenger: 2 });
    const g = (await db.query("select titel, text from public.notifications where empfaenger_id = $1 and typ = 'team_anforderung'", [T.anna.sub])).rows;
    expect(g).toHaveLength(1);
    expect(g[0].text).toContain("Erinnerung");
    expect(JSON.stringify(g)).not.toMatch(/Aufgabe/i);
    expect(JSON.stringify(g)).not.toContain("Helm");                      // jamais le texte dans la cloche
  });

  it("« Für dich » du MA : titre « Erinnerung », aucun flux, le texte de la Dispo", async () => {
    const f = await als(db, "anna", () => eins(db, "select public.team_fuer_dich_lesen() as r").then((x) => x.r));
    const p = f.offen.find((x) => x.id === "er-1");
    expect(p).toMatchObject({ typ: "erinnerung", titel: "Erinnerung", fluss: null });
    expect(JSON.stringify(f)).not.toMatch(/Aufgabe/i);
  });

  it("« Gesehen » = antworten {} → erledigt ; la Dispo lit 1 sur 2 ; Ben reste offen", async () => {
    expect(await als(db, "anna", () => eins(db, "select public.team_anforderung_antworten('er-1', '{}'::jsonb) as r").then((x) => x.r)))
      .toEqual({ id: "er-1", status: "erledigt" });
    const e = (await db.query("select profil, status from public.team_anforderung_empfaenger where anforderung_id = 'er-1' order by profil")).rows;
    expect(Object.fromEntries(e.map((x) => [x.profil, x.status]))).toEqual({ [T.anna.sub]: "erledigt", [T.ben.sub]: "offen" });
    const l = await als(db, "tom", () => eins(db, "select public.team_anforderungen_lesen() as r").then((x) => x.r));
    expect(JSON.stringify(l)).toContain("er-1");
    const f = await als(db, "anna", () => eins(db, "select public.team_fuer_dich_lesen() as r").then((x) => x.r));
    expect(f.offen.map((x) => x.id)).not.toContain("er-1");
  });

  it("les portes ne bougent pas : un MA n'envoie pas d'Erinnerung ; un MA non destinataire ne répond pas", async () => {
    expect((await als(db, "anna", () => fehler(stellen("er-x", "erinnerung", [T.ben.sub])))).split(":")[0]).toBe("42501");
    await als(db, "tom", () => stellen("er-2", "erinnerung", [T.ben.sub]));
    expect((await als(db, "anna", () => fehler(db.query("select public.team_anforderung_antworten('er-2', '{}'::jsonb)")))).split(":")[0]).toBe("42501");
  });

  it("les sept types d'avant : mêmes titres, mêmes flux ; un type inconnu reste refusé", async () => {
    for (const [typ, [titel, fluss]] of Object.entries(SIEBEN)) {
      expect(await eins(db, "select public.team_anforderung_titel($1) as t, public.team_anforderung_fluss($1) as f", [typ])).toEqual({ t: titel, f: fluss });
    }
    expect(await eins(db, "select public.team_anforderung_titel('aufgabe') as t, public.team_anforderung_fluss('erinnerung') as f")).toEqual({ t: null, f: null });
    expect((await als(db, "tom", () => fehler(stellen("er-y", "aufgabe", [T.anna.sub])))).split(":")[0]).toBe("22023");
    expect((await fehler(db.query("insert into public.team_anforderung (id, typ, von, frist) values ('chk-x', 'aufgabe', $1, now() + interval '1 day')", [T.tom.sub]))).split(":")[0]).toBe("23514");
  });

  it("droits reposés : titel et fluss jamais pour anon", async () => {
    for (const f of ["team_anforderung_titel(text)", "team_anforderung_fluss(text)"]) {
      expect(await eins(db, "select has_function_privilege('anon', $1, 'execute') as n, has_function_privilege('authenticated', $1, 'execute') as a", [`public.${f}`]))
        .toEqual({ n: false, a: true });
    }
  });
});

// La geste sous mutant, dans la transaction : un savepoint garde la transaction vivante si elle échoue.
async function unterMutant(wer, sql, params) {
  await db.query("savepoint geste");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: T[wer].sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
  let r = "ok";
  try { await db.query(sql, params); } catch (e) { r = e.code; await db.query("rollback to savepoint geste"); }
  await db.exec("reset role");
  return r;
}
const STELLEN_SQL = "select public.team_anforderung_stellen($1, 'erinnerung', now() + interval '30 hours', $2::text[], '{}'::jsonb)";

describe("mutants (chacun tué)", () => {
  it("E1 CHECK sans « erinnerung » : la table refuse le type, l'envoi tombe", async () => {
    await db.exec("begin");
    try {
      await db.exec(`alter table public.team_anforderung drop constraint team_anforderung_typ_check;
        alter table public.team_anforderung add constraint team_anforderung_typ_check check (typ in ('schicht_bestaetigen', 'ln_anfordern',
          'tankbeleg_anfordern', 'verfuegbarkeit_abfragen', 'aushang_lesebestaetigung', 'checkliste', 'wochenplan_senden')) not valid`);
      expect(await unterMutant("tom", STELLEN_SQL, ["m-e1", [T.anna.sub]])).toBe("23514");
    } finally { await db.exec("rollback"); }
  });
  it("E2 titel sans « erinnerung » : le serveur ne connaît plus le type (22023)", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.team_anforderung_titel(text)'::regprocedure) as d")).d;
    await db.exec("begin");
    try {
      await db.exec(def.replace("when 'erinnerung'               then 'Erinnerung'", ""));
      expect(await unterMutant("tom", STELLEN_SQL, ["m-e2", [T.anna.sub]])).toBe("22023");
    } finally { await db.exec("rollback"); }
  });
});
