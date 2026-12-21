// ============================================================
//  13.11.2026 · train 39 · E7 · 20261113432970 (QCM K26.7d + K26.7c) : la
//  projection Dispo de state:notation (profils SANS menu Notation, lecture
//  app_state_eigen_lesen) sans détail par personne — SEULEMENT sous
//  read_from["notation:dispo_zusammenfassung"] = "an". AUS = la prod
//  d'aujourd'hui, au caractère près. Monde de la matrice RLS (droits de
//  PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261113432970_e7_k26_notation_dispo_zusammenfassung.sql");
const CLE = "notation:dispo_zusammenfassung";
const WERT = {
  bewertungEreignisse: [{ id: "e1", createdAt: "2026-11-10T08:00:00Z", mitarbeiterId: "anna-a", maId: "anna-a", maName: "Anna Arndt",
    quelle: "manuell", delta: -5, refTabelle: "schichten", refId: "s1", erstelltVon: "chefin", notiz: "erfunden" }],
  stellungnahmen: [{ id: "s1", betreff: "Verspätung", status: "offen", text: "Bericht erfunden", verursacher: ["anna-a"],
    schuldfrage: { "anna-a": { status: "offen", begruendung: "erfunden" } } }],
  notenVorschlaege: [],
};
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
async function essai(wer, sql, params = []) {
  await db.exec("begin");
  try {
    const claims = wer === "anon" ? { role: "anon" } : { sub: KONTEN[wer].sub, role: "authenticated" };
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec(wer === "anon" ? "set local role anon" : "set local role authenticated");
    return { ok: true, rows: (await db.query(sql, params)).rows };
  } catch (e) { return { ok: false, code: e.code || String(e.message || e) }; } finally { await db.exec("rollback"); }
}
const lies = async (wer) => { const r = await essai(wer, "select public.app_state_eigen_lesen('state:notation') r"); return r.ok ? r.rows[0].r : r.code; };
const direkt = async (wer) => { const r = await essai(wer, "select value::text v from public.app_state where key = 'state:notation'"); return r.ok ? (r.rows[0] ? "ganz" : "0rows") : r.code; };
const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm", "ma"];
const direktAlle = async () => Object.fromEntries(await Promise.all(PROFILE.map(async (w) => [w, await direkt(w)])));
const spec = async () => (await db.query("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'state:notation'")).rows[0].s;
const OHNE_MENU = ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb"];
const GANZ = ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "qm"];
const wert = (r) => (r && typeof r === "object" && r.value != null ? JSON.parse(r.value) : r);
const M = {};
async function projektionen() { const o = {}; for (const w of [...OHNE_MENU, "ma"]) o[w] = wert(await lies(w)); return o; }
async function direktMessung() { const o = {}; for (const w of PROFILE) o[w] = await direkt(w); return o; }
const PFAD = ["bewertungEreignisse", "*", "quelle"];
const pfadSetzen = () => db.query(`update public.app_state_eigen_spec set spec = jsonb_set(spec, '{dispo,ohne,0,pfade}', (spec #> '{dispo,ohne,0,pfade}') || jsonb_build_array($1::jsonb))
  where grundschluessel = 'state:notation'`, [JSON.stringify(PFAD)]);
const hatPfad = async () => (await db.query("select exists (select 1 from jsonb_array_elements((select spec #> '{dispo,ohne,0,pfade}' from public.app_state_eigen_spec where grundschluessel = 'state:notation')) y where y = $1::jsonb) b", [JSON.stringify(PFAD)])).rows[0].b;
const kern = async (wer) => { const r = await essai(wer, "select value, da, quelle, grund from public.kv_zeilen_lesen(array['state:notation'])"); return r.ok ? r.rows[0] : r.code; };
async function kernAlle() { const o = {}; for (const w of [...OHNE_MENU, ...GANZ]) o[w] = await kern(w); return o; }

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value) values ('state:notation', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(WERT)]);
  M.spec0 = await spec();
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));   // pose x2 (la 1re vient de la liste des migrations)
  M.specPose = await spec();
  M.aus = await projektionen(); M.direktAus = await direktMessung();
  await schalter(true);
  M.an = await projektionen(); M.direktAn = await direktMessung(); M.specAn = await spec();
  await schalter(true); M.specAn2 = await spec();   // même état : rien ne bouge
  await schalter(false);
  M.zurueck = await projektionen(); M.specZurueck = await spec();
  // un chemin DÉJÀ présent avant la bascule reste après le retour
  await pfadSetzen(); M.specMitPfad = await spec();
  await schalter(true); await schalter(false);
  M.pfadBleibt = await hatPfad(); M.specMitPfadZurueck = await spec();
  // ── CHEMIN KERN (réserve A.mig …0km4 b) : state:notation est inscrite en kv_zeilen (U8 20261031530000).
  //    Lignes allumées (schreib_zeile + lies_zeile.notation = ein) et remplies depuis le KV (kv_zeilen_rueckfuellen + kv_zeilen_form_rueckfuellen),
  //    comme une prod qui aurait basculé. Un profil sans menu qui lit par kv_zeilen_lesen ne voit pas le détail,
  //    ni sous AUS ni sous AN : la porte de kv_zeilen_lesen est app_state_lesbar (= la RLS directe, « 0rows »).
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.notation":"ein","lies_zeile.notation":"ein"}')
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query("select public.kv_zeilen_rueckfuellen('notation', true)");
  await db.query("select public.kv_zeilen_form_rueckfuellen('notation')");   // la forme, comme le runbook (sinon grund « form » → blob)
  M.kernAus = await kernAlle(); await schalter(true); M.kernAn = await kernAlle(); await schalter(false);
}, 600000);

describe("E7 432970 · K26.7d + K26.7c : projection Dispo de state:notation, sous AUS", () => {
  it("la pose ne change rien (AUS)", () => { expect(M.specPose).toBe(M.spec0); });
  it("AUS : la prod d'aujourd'hui — sans menu, la projection porte le détail par personne (seule la notiz est retirée)", () => {
    for (const w of OHNE_MENU) {
      const v = M.aus[w];
      expect(v.bewertungEreignisse[0], w).toMatchObject({ mitarbeiterId: "anna-a", maName: "Anna Arndt", quelle: "manuell", delta: -5 });
      expect(v.bewertungEreignisse[0].notiz, w).toBeUndefined();
      expect(v.stellungnahmen[0], w).toMatchObject({ text: "Bericht erfunden", schuldfrage: { "anna-a": { begruendung: "erfunden" } } });
    }
  });
  it("AN : les 9 profils sans menu ne gardent que le résumé (id, createdAt) et la Stellungnahme sans rapport ni justification", () => {
    for (const w of OHNE_MENU) {
      const v = M.an[w];
      expect(v.bewertungEreignisse, w).toEqual([{ id: "e1", createdAt: "2026-11-10T08:00:00Z" }]);
      expect(v.stellungnahmen, w).toEqual([{ id: "s1", betreff: "Verspätung", status: "offen", verursacher: ["anna-a"], schuldfrage: { "anna-a": { status: "offen" } } }]);
    }
  });
  it("les lecteurs entiers ne changent pas (lecture directe) : master, chefin, teamleiter, einsatzleiter, lohn, qm", () => {
    expect(M.direktAn).toEqual(M.direktAus);
    expect(GANZ.filter((w) => M.direktAus[w] === "ganz").sort()).toEqual([...GANZ].sort());
    for (const w of OHNE_MENU) expect(M.direktAus[w], w).toBe("0rows");
  });
  it("la projection du Mitarbeiter ne change pas", () => { expect(M.an.ma).toEqual(M.aus.ma); });
  it("AN deux fois : rien ne bouge ; retour AUS : la spec et les projections de départ, au caractère près", () => {
    expect(M.specAn2).toBe(M.specAn);
    expect(M.specZurueck).toBe(M.spec0);
    expect(M.zurueck).toEqual(M.aus);
  });
  it("un chemin déjà présent avant la bascule n'est pas retiré au retour", () => {
    expect(M.pfadBleibt).toBe(true);
    expect(M.specMitPfadZurueck).toBe(M.specMitPfad);
  });
  it("CHEMIN KERN (kv_zeilen_lesen, lies_zeile.notation = ein) : sans menu → « verweigert », aucune valeur, sous AUS comme sous AN ; les lecteurs entiers lisent les lignes (témoin)", () => {
    for (const M_ of [M.kernAus, M.kernAn]) {
      for (const w of OHNE_MENU) expect(M_[w], w).toMatchObject({ value: null, da: false, grund: "verweigert" });
      for (const w of GANZ) {
        expect(M_[w], w).toMatchObject({ da: true, quelle: "zeilen", grund: null });
        expect(JSON.parse(M_[w].value).bewertungEreignisse[0], w).toMatchObject({ maName: "Anna Arndt", delta: -5 });
      }
    }
    expect(M.kernAn).toEqual(M.kernAus);
  });
  it("fonctions et table fermées (classe system) : ni anon ni authenticated ; anon → 42501", async () => {
    const r = (await db.query(`select has_function_privilege('anon', 'public.e7_notation_dispo_schalten(boolean)', 'execute') a,
      has_function_privilege('authenticated', 'public.e7_notation_dispo_schalten(boolean)', 'execute') b,
      has_function_privilege('authenticated', 'public.e7_notation_dispo_schalter_folgen()', 'execute') c,
      has_table_privilege('authenticated', 'public.e7_432970_zusatz', 'select') d`)).rows[0];
    expect(r).toEqual({ a: false, b: false, c: false, d: false });
    expect((await essai("anon", "select public.e7_notation_dispo_schalten(true)")).code).toBe("42501");
    expect((await essai("material", "select * from public.e7_432970_zusatz")).code).toBe("42501");
    expect((await db.query("select klasse from public.tabellen_klassen where tabelle = 'e7_432970_zusatz'")).rows).toEqual([{ klasse: "system" }]);   // v2 (…0km4 a)
  });

  it("v3 SANS DELETE (M4 13:20Z) : AUS marque les chemins (aufgehoben_am, journal), ne supprime aucune ligne ; une marque levée est ignorée ; aucune autre table touchée", async () => {
    const zeilen = async () => (await db.query("select count(*)::int n, count(*) filter (where aufgehoben_am is null)::int offen from public.e7_432970_zusatz")).rows[0];
    const tabellen = async () => {
      const t = (await db.query(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
         where n.nspname = 'public' and c.relkind = 'r'
           and c.relname not in ('e7_432970_zusatz', 'app_state_eigen_spec', 'app_config') and c.relname not like 'event\\_log%' order by 1`)).rows.map((r) => r.relname);   // event_log et ses partitions : le journal, attendu
      const o = {};
      for (const x of t) o[x] = (await db.query(`select count(*)::int n from public."${x}"`)).rows[0].n;
      return o;
    };
    const spec = async () => JSON.stringify((await db.query("select spec from public.app_state_eigen_spec where grundschluessel = 'state:notation'")).rows[0].spec);
    await schalter(false);
    const vor = await zeilen(); const t0 = await tabellen(); const s0 = await spec();
    const j0 = (await db.query("select count(*)::int n from public.event_log where typ = 'e7.notation_dispo.aufgehoben'")).rows[0].n;
    await schalter(true);
    const an1 = await zeilen();
    const k = an1.offen;                                               // chemins AJOUTÉS (un chemin déjà présent avant n'en fait pas partie)
    expect(k).toBeGreaterThan(0);
    expect(an1.n).toBe(vor.n + k);
    await schalter(false);
    const aus1 = await zeilen();
    expect(aus1).toEqual({ n: an1.n, offen: 0 });                       // rien supprimé, tout marqué
    expect(await spec()).toBe(s0);                                      // la marque levée est ignorée : spec de départ
    expect((await db.query("select count(*)::int n from public.event_log where typ = 'e7.notation_dispo.aufgehoben'")).rows[0].n).toBe(j0 + 1);
    await schalter(true);
    expect(await zeilen()).toEqual({ n: an1.n + k, offen: k });         // un nouvel AN : lignes neuves, l'historique reste
    await schalter(false);
    expect(await zeilen()).toEqual({ n: an1.n + k, offen: 0 });
    expect(await spec()).toBe(s0);
    expect(await tabellen()).toEqual(t0);                               // aucune autre table touchée
    expect(fs.readFileSync(MIG, "utf8").replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\b/i);
  });
});
