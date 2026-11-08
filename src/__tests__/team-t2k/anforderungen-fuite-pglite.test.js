// ============================================================
//  07.11.2026 · T2-k — BANC DE FUITE : qui LIT une Anforderung.
//  · aucune table lisible en direct (Dispo, Mitarbeiter, anon) ;
//  · un Mitarbeiter ne lit que SES Anforderungen, jamais la réponse d'un
//    collègue, jamais une Anforderung dont il n'est pas destinataire ;
//  · le panneau Dispo (toutes les Anforderungen, Q11) : seulement un compte
//    Dispo ACTIF, jamais un Testkonto, un compte désactivé, un Mitarbeiter, anon ;
//  · les portes internes ne s'appellent pas depuis le client.
//  ROUGE prouvé par mutant : T2K_MUTANT=1 rejoue team_fuer_dich_lesen SANS
//  le filtre « e.profil = ich » — le banc doit tomber.
//  Tout INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "./_welt.js";

let db;
const inStunden = (h) => new Date(Date.now() + h * 3600e3).toISOString();

beforeAll(async () => {
  db = await weltAufbauen();
  if (process.env.T2K_MUTANT === "1") {
    const src = (await eins(db, "select pg_get_functiondef('public.team_fuer_dich_lesen()'::regprocedure) as d")).d;
    await db.exec(src.replaceAll("where e.profil = ich and", "where"));
  }
  await als(db, "tom", () => db.query("select public.team_anforderung_stellen('f-anna', 'ln_anfordern', $1::timestamptz, $2::text[], '{\"text\":\"nur Anna\"}'::jsonb)",
    [inStunden(20), [KONTEN.anna.sub]]));
  await als(db, "tom", () => db.query("select public.team_anforderung_stellen('f-beide', 'verfuegbarkeit_abfragen', $1::timestamptz, $2::text[])",
    [inStunden(30), [KONTEN.anna.sub, KONTEN.ben.sub]]));
  await als(db, "ben", () => db.query("select public.team_anforderung_antworten('f-beide', '{\"ja\":false,\"text\":\"Ben privat\"}'::jsonb)"));
}, 600_000);
afterAll(async () => { await db?.close(); });

const TABELLEN = ["team_anforderung", "team_anforderung_empfaenger", "team_anforderung_verlauf"];

// Le décor (supabaseTischrechte) ROUVRE les tables à authenticated, comme la
// porte REST de Supabase : seule la RLS (sans policy) juge. Donc : refus, ou
// 0 ligne vue / 0 ligne touchée — et les lignes sont toujours là ensuite.
const leer = async (p) => { try { const r = await p; return r.rows.length === 0 && !r.affectedRows ? "leer" : "SICHTBAR"; } catch (e) { return e.code === "42501" ? "leer" : String(e.code || e.message); } };
describe("T2-k fuite · aucune table en direct", () => {
  for (const wer of ["tom", "anna", null]) {
    it(`${wer || "anon"} : rien vu, rien touché, rien inséré sur les trois tables`, async () => {
      for (const t of TABELLEN) {
        const spalte = t === "team_anforderung" ? "id" : "anforderung_id";
        expect([t, await als(db, wer, () => leer(db.query(`select * from public.${t}`)))]).toEqual([t, "leer"]);
        expect([t, await als(db, wer, () => leer(db.query(`delete from public.${t}`)))]).toEqual([t, "leer"]);
        expect([t, await als(db, wer, () => leer(db.query(`update public.${t} set ${spalte} = ${spalte}`)))]).toEqual([t, "leer"]);
      }
      expect(await als(db, wer, () => code(db.query("insert into public.team_anforderung (id, typ, von, frist) values ('direkt', 'checkliste', $1, now() + interval '1 day')", [KONTEN.tom.sub])))).toBe("42501");
      expect((await eins(db, "select count(*)::int as n from public.team_anforderung_empfaenger")).n).toBe(3);
    });
  }
});

describe("T2-k fuite · le Mitarbeiter ne lit que les siennes", () => {
  it("Ben ne voit pas « f-anna », ni la réponse d'un collègue", async () => {
    const r = (await als(db, "ben", () => eins(db, "select public.team_fuer_dich_lesen() as r"))).r;
    const ids = [...r.offen, ...r.erledigt].map((x) => x.id);
    expect(ids).not.toContain("f-anna");
    expect(JSON.stringify(r)).not.toContain("nur Anna");
  });
  it("Anna voit les deux, sans la réponse de Ben", async () => {
    const r = (await als(db, "anna", () => eins(db, "select public.team_fuer_dich_lesen() as r"))).r;
    expect(r.offen.map((x) => x.id).sort()).toEqual(["f-anna", "f-beide"]);
    expect(JSON.stringify(r)).not.toContain("Ben privat");
    expect(JSON.stringify(r)).not.toContain(KONTEN.ben.sub);
  });
  it("un Mitarbeiter désactivé ne lit rien ; il ne répond pas", async () => {
    expect((await als(db, "cem", () => eins(db, "select public.team_fuer_dich_lesen() as r"))).r).toBeNull();
    expect(await als(db, "cem", () => code(db.query("select public.team_anforderung_antworten('f-beide', '{}'::jsonb)")))).toBe("42501");
  });
});

describe("T2-k fuite · le panneau Dispo", () => {
  it("un compte Dispo actif lit tout ; Mitarbeiter, désactivé, Testkonto : null ; anon : refusé", async () => {
    expect((await als(db, "eva", () => eins(db, "select public.team_anforderungen_lesen() as r"))).r.anforderungen.length).toBeGreaterThanOrEqual(2);
    for (const wer of ["anna", "alt", "probe"]) {
      expect((await als(db, wer, () => eins(db, "select public.team_anforderungen_lesen() as r"))).r).toBeNull();
    }
    expect(await als(db, null, () => code(db.query("select public.team_anforderungen_lesen()")))).toBe("42501");
    expect(await als(db, null, () => code(db.query("select public.team_fuer_dich_lesen()")))).toBe("42501");
  });
  it("un compte Dispo n'a pas de « Für dich » de Mitarbeiter", async () => {
    expect((await als(db, "tom", () => eins(db, "select public.team_fuer_dich_lesen() as r"))).r).toBeNull();
  });
});

describe("T2-k fuite · portes internes fermées au client", () => {
  for (const f of ["team_dispo_konto(uuid)", "team_ma_konto(uuid)", "team_anforderung_details_rein(text, jsonb)", "team_anforderung_auto_erinnern()"]) {
    it(`${f} : pas d'EXECUTE pour authenticated ni anon`, async () => {
      const r = await eins(db, `select has_function_privilege('authenticated', 'public.${f}', 'execute') as a,
                                       has_function_privilege('anon', 'public.${f}', 'execute') as n`);
      expect(r).toEqual({ a: false, n: false });
    });
  }
  it("toutes les fonctions team_anforderung* / team_fuer_dich* sont SECURITY DEFINER avec search_path vide", async () => {
    const r = (await db.query(`select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and (p.proname like 'team_anforderung%' or p.proname like 'team_fuer_dich%' or p.proname in ('team_dispo_konto','team_ma_konto'))
        and p.proname not in ('team_anforderung_titel','team_anforderung_fluss','team_anforderung_details_rein')`)).rows;
    expect(r.length).toBeGreaterThanOrEqual(8);
    for (const x of r) {
      expect([x.proname, x.prosecdef]).toEqual([x.proname, true]);
      expect([x.proname, x.proconfig]).toEqual([x.proname, ['search_path=""']]);
    }
  });
});
