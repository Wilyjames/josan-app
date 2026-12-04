// ============================================================
//  NETZ 1c (28.11.2026) — 20261128900300_netz_vorschlaege : LE MOTEUR DE PROPOSITIONS, CÔTÉ BASE.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   ① les tables : RLS sans policy, jamais delete, stufe ≤ 1 en CHECK, un Anlass une seule fois, une ligne d'état ;
//   ② clé tagesbericht:netz ABSENTE = AUS : rien n'est lu, rien n'est écrit, aucun appel ;
//   ③ la LAGE : Glocken = type et id d'objet seulement (jamais titel, text, ziel, destinataire) ; dossiers = id,
//      modèle, clé d'Anlass, étapes (jamais le texte d'Anlass) ; aucune table de paie ;
//   ④ écrire : lignes valides insérées, doublons et lignes invalides comptés, curseur avancé ;
//   ⑤ un passage complet avec le VRAI noyau (netzLauf) : lage → propositions → base ;
//   ⑥ lire (Leitung, Büro) et décider (Leitung seule) ;
//   ⑦ ticken : url absente, pg_net absent, rien à faire ⇒ aucun appel ;
//   ⑧ droits.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE, NACH_D1 } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128900300_netz_vorschlaege.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261128900300_netz_vorschlaege_inverse.sql"), "utf8");
const GEHEIM = "GEHEIMER-TEXT-DARF-NICHT-RAUS";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (netz) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`,
[JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": netz ? "an" : "aus" })]);
const lage = async (bis = "2999-01-01T00:00:00Z") => (await q("select public.tagesbericht_netz_lage($1::timestamptz) r", [bis]))[0].r;
const schreiben = async (z, bis = "2026-12-01T10:00:00Z", n = {}) => (await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(z), bis, JSON.stringify(n)]))[0].r;
const ticken = async () => (await q("select public.tagesbericht_netz_ticken() r"))[0].r;
const Z = (o = {}) => ({ tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1", quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, ...o });

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await schalter(false);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG","frist_werktage":3}]'),
    ('ust_bwa', 'USt', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"USt","frist_werktage":3}]') on conflict do nothing`);
  await q("insert into public.tagesbericht_draht_entscheidungen (draht_id, entscheidung, stufe) select key, value ->> 'entscheidung', (value ->> 'stufe')::int from jsonb_each($1::jsonb) on conflict do nothing",
    [JSON.stringify(ENTSCHEIDUNGEN.entscheidungen)]);
  await q(`insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id, created_at) values
    ($1, 'arbeitsunfall', $2, $2, 'u1', '2026-12-01T08:00:00Z'), ($3, 'arbeitsunfall', $2, $2, 'u1', '2026-12-01T08:01:00Z'),
    ($1, 'lohn_abrechnung', $2, $2, 'l1', '2026-12-01T08:02:00Z')`, [KONTEN.chefin.sub, GEHEIM, KONTEN.lnb.sub]);
  // le monde est daté du 01.12 : le curseur des Glocken est posé avant lui, sinon la fenêtre par défaut (now() - 1 jour)
  // vieillit avec l'horloge réelle et le banc vire au rouge le lendemain (fiche rouges-1202).
  await q("update public.tagesbericht_netz_uhr set glocken_bis = '2026-11-30T00:00:00Z' where id = 1");
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify([{ id: "funktion_folge:arbeitsunfall:u2", kette: "funktion_folge", abgebrochen: null,
      kontext: { anlass: GEHEIM, folge: { modell: { id: "arbeitsunfall", name: "x", version: 1 } } },
      schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }] }])]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ 1c · 20261128900300 — le moteur de propositions", () => {
  it("① tables : RLS sans policy, jamais delete ; stufe ≤ 1 ; un Anlass une fois ; une ligne d'état", async () => {
    for (const t of ["tagesbericht_netz_vorschlaege", "tagesbericht_netz_uhr"]) {
      const r = (await q(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = $1) pol,
        has_table_privilege('service_role', 'public.' || $1, 'delete') del, has_table_privilege('authenticated', 'public.' || $1, 'select') auth
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]))[0];
      expect(r, t).toEqual({ rls: true, pol: 0, del: false, auth: false });
    }
    let e = null;
    try { await q("insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, anlass, quelle, stufe) values ('starten', 'x_y', 'a:b', 'glocke:x', 2)"); } catch (x) { e = x; }
    expect(e?.code).toBe("23514");
    expect((await q("select count(*)::int n from public.tagesbericht_netz_uhr"))[0].n).toBe(1);
  });

  it("② clé absente ou aus : rien n'est lu, rien n'est écrit, aucun appel, la GF ne lit rien", async () => {
    expect(await lage()).toEqual({ aus: true });
    expect(await schreiben([Z()])).toEqual({ aus: true });
    expect(await ticken()).toBe("aus");
    expect(await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r")).toMatch(/^42501 .*ausgeschaltet/);
    expect((await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege"))[0].n).toBe(0);
  });

  it("③ la LAGE : type et id d'objet ; ni contenu, ni destinataire, ni texte d'Anlass, ni titre d'Aufgabe (G5)", async () => {
    await schalter(true);
    await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ('99999999-9999-4999-8999-999999999999', 'verwaltung', $1, 1, '2026-08-01') on conflict do nothing", [GEHEIM]);
    const l = await lage();
    expect(l).toMatchObject({ heute: "2026-12-01" });
    expect(l.glocken).toEqual([{ typ: "arbeitsunfall", objekt: "u1" }, { typ: "lohn_abrechnung", objekt: "l1" }]);
    expect(l.dossiers).toEqual([{ id: "funktion_folge:arbeitsunfall:u2", modell: "arbeitsunfall", anlass: "u2", abgebrochen: false,
      schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }] }]);
    const roh = JSON.stringify(l);
    expect(roh).not.toContain(GEHEIM);
    expect(roh).not.toContain(KONTEN.chefin.sub);
    expect(roh).not.toContain(KONTEN.lnb.sub);
    expect(l.entscheidungen).toHaveLength(DRAHT_VORSCHLAEGE.length - NACH_D1.length);   // S96 & co : aucune décision avant celle de M3
    expect(l.aufgaben).toContainEqual(expect.objectContaining({ id: "99999999-9999-4999-8999-999999999999", funktion_id: "verwaltung" }));
    for (const a of l.aufgaben) expect(a).not.toHaveProperty("titel");   // G5 (20261129900100)
  });

  it("④ écrire : valide inséré, doublon et invalide comptés, curseur avancé, nombres filtrés", async () => {
    const r = await schreiben([Z(), Z(), Z({ anlass: "böse text" }), Z({ stufe: 3 }), Z({ tun: "loeschen" }), Z({ nr: 9 })], "2026-12-01T10:00:00Z", { zeilen: 6, name: "x", "BÖSE": 1 });
    expect(r).toEqual({ neu: 1, schon_da: 1, ungueltig: 4 });
    const u = (await q("select glocken_bis, letzter_grund, letzte_zaehler from public.tagesbericht_netz_uhr"))[0];
    expect(u.letzter_grund).toBe("gelaufen");
    expect(new Date(u.glocken_bis).toISOString()).toBe("2026-12-01T10:00:00.000Z");
    expect(u.letzte_zaehler).toEqual({ neu: 1, schon_da: 1, ungueltig: 4, zeilen: 6 });
  });

  it("⑤ un passage complet avec le vrai noyau : propositions de la Glocke, du calendrier, du dossier", async () => {
    await q("update public.tagesbericht_netz_uhr set glocken_bis = '2026-11-30T00:00:00Z' where id = 1");   // ex-null : même fenêtre, sans l'horloge réelle
    const l = await lage();
    const r = netzLauf({ lage: l, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    expect(r.zeilen).toContainEqual(expect.objectContaining({ tun: "starten", ablauf_id: "ust_bwa", anlass: "monatlich:2026-12" }));
    expect(r.zeilen.some((z) => /lohn/.test(z.quelle))).toBe(false);   // la Glocke de paie ne mène à rien
    const w = await schreiben(r.zeilen, "2026-12-01T11:00:00Z", r.zaehler);
    expect(w.ungueltig).toBe(0);
    expect(w.neu + w.schon_da).toBe(r.zeilen.length);
    const zweit = await schreiben(r.zeilen, "2026-12-01T11:05:00Z", r.zaehler);
    expect(zweit).toMatchObject({ neu: 0, schon_da: r.zeilen.length });
  });

  it("⑥ lire (Leitung, Büro) ; décider : Leitung seule, rejeu identique, déjà décidé refusé", async () => {
    const liste = await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r");
    expect(Array.isArray(liste) && liste.length).toBeGreaterThan(0);
    expect(await als("lnb", "select public.tagesbericht_netz_vorschlaege_lesen() r")).toEqual(liste);
    const id = liste[0].id;
    expect(await als("lnb", "select public.tagesbericht_netz_vorschlag_entscheiden($1::uuid, 'verworfen') r", [id])).toMatch(/^42501 /);
    expect(await als("chefin", "select public.tagesbericht_netz_vorschlag_entscheiden($1::uuid, 'gestartet') r", [id])).toMatch(/^22023 /);
    expect(await als("chefin", "select public.tagesbericht_netz_vorschlag_entscheiden($1::uuid, 'verworfen') r", [id])).toEqual({ id, stand: "verworfen" });
    expect(await als("chefin", "select public.tagesbericht_netz_vorschlag_entscheiden($1::uuid, 'verworfen') r", [id])).toEqual({ id, stand: "verworfen" });
    expect(await als("chefin", "select public.tagesbericht_netz_vorschlag_entscheiden($1::uuid, 'angenommen') r", [id])).toMatch(/^22023 .*schon entschieden/);
    expect((await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r")).some((v) => v.id === id)).toBe(false);
  });

  it("⑦ ticken : rien de neuf le même jour ⇒ « nichts » (aucun appel) ; puis url absente ; puis pg_net absent", async () => {
    await q("update public.tagesbericht_netz_uhr set glocken_bis = '2999-01-01', letzter_lauf = '2026-12-01T12:00:00Z', letzter_aufruf = null where id = 1");
    await q("update public.app_state set updated_at = '2026-12-01T11:00:00Z' where key = 'state:ketten'");
    expect(await ticken()).toBe("nichts");
    await q("update public.tagesbericht_netz_uhr set letzter_lauf = '2026-11-29T12:00:00Z' where id = 1");
    expect(await ticken()).toBe("url_fehlt");
    await q("update public.tagesbericht_netz_uhr set edge_url = 'https://abcdefghijklmnopqrst.supabase.co/functions/v1/netz-vorschlaege' where id = 1");
    expect(await ticken()).toMatch(/^(pg_net_fehlt|schluessel_fehlt)$/);
    let e = null;
    try { await q("update public.tagesbericht_netz_uhr set edge_url = 'https://boese.example.com/x' where id = 1"); } catch (x) { e = x; }
    expect(e?.code).toBe("23514");
  });

  it("⑧ droits : la base seule appelle ticken ; lage et schreiben : service_role ; anon : rien ; definer + search_path ; rejouable ; inverse", async () => {
    const f = (sig, r) => q(`select has_function_privilege($1, 'public.${sig}', 'execute') x`, [r]).then((x) => x[0].x);
    for (const sig of ["tagesbericht_netz_lage(timestamptz)", "tagesbericht_netz_vorschlaege_schreiben(jsonb,timestamptz,jsonb)", "tagesbericht_netz_an()"]) {
      expect(await f(sig, "authenticated"), sig).toBe(false);
      expect(await f(sig, "anon"), sig).toBe(false);
      expect(await f(sig, "service_role"), sig).toBe(true);
    }
    for (const r of ["authenticated", "anon", "service_role"]) expect(await f("tagesbericht_netz_ticken()", r), r).toBe(false);
    for (const sig of ["tagesbericht_netz_vorschlaege_lesen()", "tagesbericht_netz_vorschlag_entscheiden(uuid,text)"]) {
      expect(await f(sig, "authenticated"), sig).toBe(true);
      expect(await f(sig, "anon"), sig).toBe(false);
    }
    const defs = await q(`select p.proname n, p.prosecdef d, p.proconfig c from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname like 'tagesbericht_netz_%' and p.proname not like 'tagesbericht_netz_ereignisse_%'
        and p.proname <> 'tagesbericht_netz_stand'`);   // Netz-Stand (20261129900700) : son banc est netz-stand-pglite
    expect(defs).toHaveLength(7);   // M10-A1 intégration 4 : + tagesbericht_netz_antrag_arten (lot T2, 20261204200200 ; definer + search_path '' jugés ci-dessous comme les autres) (hier : 6)
    expect(defs.map((x) => x.n)).toContain("tagesbericht_netz_antrag_arten");   // M10-A1
    for (const x of defs) expect(x, x.n).toMatchObject({ d: true, c: ["search_path=\"\""] });
    const G5 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261129900100_netz_lage_ohne_titel.sql"), "utf8");
    const G5INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261129900100_netz_lage_ohne_titel_inverse.sql"), "utf8");
    const ohneTitel = async () => (await q("select public.tagesbericht_netz_lage('2999-01-01'::timestamptz) r"))[0].r.aufgaben.every((a) => !("titel" in a));
    await db.exec(G5INV);
    expect(await ohneTitel()).toBe(false);   // l'inverse rend le corps de 900300
    await db.exec(G5); await db.exec(G5);
    expect(await ohneTitel()).toBe(true);
    const g5code = G5.replace(/^--.*$/gm, "");
    expect(g5code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|cron\.schedule/i);
    await db.exec(MIG);
    await db.exec(INV);
    expect((await q("select to_regprocedure('public.tagesbericht_netz_lage(timestamptz)') f"))[0].f).toBeNull();
    expect((await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege"))[0].n).toBeGreaterThan(0);
    await db.exec(MIG);
    const code = MIG.replace(/^--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|cron\.schedule/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
  });
});
