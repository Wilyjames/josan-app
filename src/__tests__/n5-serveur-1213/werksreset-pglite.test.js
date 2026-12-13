// ============================================================
//  N5 (Z1, 13.12.2026) · migration 20261213500700_n5_werksreset_geaendert_von_uuid (ordre de Z1).
//    ① sans la greffe (inverse) : 42804 à chaque appel, la transaction entière échoue, RIEN n'est vidé ;
//    ② avec : l'appel passe ; la sortie d'usine fait ce qu'elle doit — les tables de saisie (betrieb) vidées,
//      urlaub_konto : verbraucht = 0, basis_genommen = 0, le DROIT (anspruch, uebertrag, korrektur_tage) intact,
//      geaendert_von = l'uuid du profil qui déclenche ; le paramétrage (referenz) intact ; simulation inchangée ;
//    ③ la pose : garde md5, rejouable, droits inchangés, une seule expression changée ; ni DELETE ni DROP.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, BUERO } from "../lot-f-lesen-1111/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213500700_n5_werksreset_geaendert_von_uuid.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213500700_n5_werksreset_geaendert_von_uuid_inverse.sql"), "utf8");
const ALT_MD5 = "7e5c11a609eafd5fb8eb8a7ce3ca2ff5";
const MA_ID = "00000000-0000-4000-8000-0000000e5701";
let W;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const info = async () => eins("select md5(replace(prosrc, E'\\r', '')) m, proacl::text acl, prosrc from pg_proc where oid = to_regprocedure('public.werksreset_tabellen(text,text,boolean)')");
const zaehlen = async () => ({
  er: Number((await eins("select count(*) n from public.erinnerungen")).n),
  ma: Number((await eins("select count(*) n from public.mitarbeiter")).n),
  uk: await eins("select anspruch::text, uebertrag::text, verbraucht::text, korrektur_tage::text, basis_genommen::text, geaendert_von::text from public.urlaub_konto where mitarbeiter_id = $1", [MA_ID]),
});

beforeAll(async () => {
  W = await welt();
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Person N5 WR', 'n5-wr')", [MA_ID]);
  await q("insert into public.urlaub_konto (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht, korrektur_tage, basis_genommen) values ($1, 2026, 30, 4, 12, 1, 3)", [MA_ID]);
  for (let i = 0; i < 5; i++)
    await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'banc_n5', gen_random_uuid(), now(), 1, 'teamleiter')");
}, 900000);
afterAll(async () => { await W?.db.close(); });

describe("① sans la greffe", () => {
  it("42804 à chaque appel ; rien n'est vidé", async () => {
    await W.db.exec(INV);
    expect((await info()).m).toBe(ALT_MD5);
    const vor = await zaehlen();
    const r = await W.als(BUERO, async () => q("select public.werksreset_tabellen('Banc N5', 'Banc N5 : sortie d''usine', false)"));
    expect(r.code, r.fehler).toBe("42804");
    expect(await zaehlen()).toEqual(vor);
    await W.db.exec(MIG);
  });
});

describe("② avec la greffe", () => {
  it("la simulation ne change rien ; la vraie passe et fait ce qu'elle doit", async () => {
    const vor = await zaehlen();
    expect(vor.er).toBeGreaterThanOrEqual(5);
    const sim = await W.als(BUERO, async () => (await q("select public.werksreset_tabellen('Banc N5', 'Banc N5 : simulation', true) r"))[0].r);
    expect(sim.simulation).toBe(true);
    expect(await zaehlen()).toEqual(vor);
    const r = await W.als(BUERO, async () => (await q("select public.werksreset_tabellen('Banc N5', 'Banc N5 : sortie d''usine', false) r"))[0].r);
    expect(r.fehler, r.fehler).toBeUndefined();
    expect(r.simulation).toBe(false);
    const nach = await zaehlen();
    expect(nach.er).toBe(0);                                         // saisie (betrieb) vidée
    expect(nach.ma).toBe(vor.ma);                                    // paramétrage (referenz) intact
    expect(nach.uk).toEqual({ anspruch: "30", uebertrag: "4", verbraucht: "0", korrektur_tage: "1", basis_genommen: "0", geaendert_von: BUERO });
  });
});

describe("③ la pose", () => {
  it("garde md5, rejouable, droits inchangés, une seule expression changée", async () => {
    const neu = await info();
    expect(neu.m).not.toBe(ALT_MD5);
    expect(neu.acl).toBe("{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}");
    await W.db.exec(MIG);
    expect((await info()).m).toBe(neu.m);
    await W.db.exec(INV);
    const alt = await info();
    expect(alt).toMatchObject({ m: ALT_MD5, acl: neu.acl });
    const norm = (t) => t.replace("geaendert_von = auth.uid();   /* N5 20261213500700 : uuid du profil (la colonne est uuid) ; p_wer reste au protocole */", "geaendert_von = coalesce(nullif(btrim(p_wer), ''), 'Werksreset');");
    expect(norm(neu.prosrc)).toBe(alt.prosrc);
    await W.db.exec(MIG);
    expect((await info()).m).toBe(neu.m);
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b/i);
  });
});
