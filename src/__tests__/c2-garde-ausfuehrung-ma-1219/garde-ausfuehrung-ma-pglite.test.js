// ============================================================
//  I172 C2-GARDE-AUSFUEHRUNG-MA (19.12.2026) — la garde SERVEUR de l'écran Ausführung (V2Ausfuehrung.jsx) pour un Mitarbeiter.
//  L'écran lit, par RPC seulement : zwilling_entscheidungen_lesen (dossierLesen), zwilling_entscheidung_messungen_lesen
//  (messungenLesen, G3), zwilling_auftraege_lesen (auftragLesen, « Rückgängig »), zwilling_buero_offen_lesen (V2Zweiter, A32).
//  Monde PGlite complet (_welt.js : toutes les migrations, 2 Mitarbeiter ma = A, ma2 = B). Toutes les clés AN.
//   ① le bureau lit (témoin : le banc n'est pas vide)
//   ② MA A et MA B : chaque chemin → 42501, aussi avec p_id de « son » dossier ; anon → 42501 ; tables : aucune lecture directe
//   ③ balayage pg_proc : toute fonction exécutable par authenticated qui lit ces tables appelle une garde du bureau
//  Données inventées. Lecture seule des migrations ; rien n'est appliqué hors PGlite.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, w]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const DA = "ent-0000000000000a01"; const DB = "ent-0000000000000b02";   // un dossier « de » chaque MA (objekt = son nom)
const OPT = J([{ id: "var-a", geste: "zeuge.erinnern", ablauf: "D9.i172.zeuge" }]);
const WEGE = [
  ["zwilling_entscheidungen_lesen (alle)", "select public.zwilling_entscheidungen_lesen(null) r", []],
  ["zwilling_entscheidungen_lesen (DA)", "select public.zwilling_entscheidungen_lesen($1) r", [DA]],
  ["zwilling_entscheidungen_lesen (DB)", "select public.zwilling_entscheidungen_lesen($1) r", [DB]],
  ["zwilling_entscheidung_messungen_lesen", "select public.zwilling_entscheidung_messungen_lesen($1::text[]) r", [[DA, DB]]],
  ["zwilling_auftraege_lesen", "select public.zwilling_auftraege_lesen(null) r", []],
  ["zwilling_auftraege_lesen (ausgefuehrt)", "select public.zwilling_auftraege_lesen(array['ausgefuehrt']) r", []],
  ["zwilling_buero_offen_lesen", "select public.zwilling_buero_offen_lesen() r", []],
  ["table zwilling_entscheidungen", "select count(*)::int r from public.zwilling_entscheidungen", []],
  ["table zwilling_entscheidung_messungen", "select count(*)::int r from public.zwilling_entscheidung_messungen", []],
  ["table zwilling_auftraege", "select count(*)::int r from public.zwilling_auftraege", []],
];

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.i172.zeuge', 'alle', 2)");
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217",
    "v2audit:g3_messung_1218", "concept:v2_zwilling_echt_1218", "zwilling:verteilung_1213"]) await schalter(k, "an");
  await als("chefin", "select public.zwilling_entscheidung_speichern($1, $2, '{}'::jsonb, '{}'::jsonb, $3::jsonb) r", [DA, `Einsatz ${KONTEN.ma.name}`, OPT]);
  await als("chefin", "select public.zwilling_entscheidung_speichern($1, $2, '{}'::jsonb, '{}'::jsonb, $3::jsonb) r", [DB, `Einsatz ${KONTEN.ma2.name}`, OPT]);
  const auf = await als("chefin", "select public.zwilling_auftrag_anlegen('zeuge.erinnern', 'D9.i172.zeuge', null, '{}'::jsonb, 3, $1) r", [`v2dossier:${DB}:var-a`]);
  await als("chefin", "select public.zwilling_entscheidung_entscheiden($1, 'var-a', 'wartet_ja', $2::uuid) r", [DB, auf.id]);
  await als("chefin", "select public.zwilling_auftrag_ja($1) r", [auf.id]);
  await als("chefin", "select public.zwilling_auftrag_erledigt($1, true) r", [auf.id]);
  await als("chefin", "select public.zwilling_entscheidung_messen($1, 'Team B', 'KW 52', 'voll besetzt', 'Wochenplan') r", [DB]);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("I172 · garde serveur Ausführung · Mitarbeiter", () => {
  it("① témoin : le bureau (chefin) lit les deux dossiers, l'ordre exécuté et la mesure", async () => {
    const l = await als("chefin", WEGE[0][1], WEGE[0][2]);
    expect(Array.isArray(l) ? l.map((d) => d.id).sort() : l).toEqual([DA, DB]);
    const m = await als("chefin", WEGE[3][1], WEGE[3][2]);
    expect(Array.isArray(m) ? m.length : m).toBe(1);
    const a = await als("chefin", WEGE[5][1], WEGE[5][2]);
    expect(Array.isArray(a) ? a.length : a).toBe(1);
  });
  for (const wer of ["ma", "ma2", "anon"]) {
    it(`② ${wer} : chaque chemin de l'écran → 42501 (aucune ligne d'aucun MA)`, async () => {
      const r = {};
      for (const [n, sql, p] of WEGE) r[n] = await als(wer, sql, p);
      expect(r).toEqual(Object.fromEntries(WEGE.map(([n]) => [n, "42501"])));
    });
  }
  it("③ balayage : toute fonction exécutable par authenticated qui lit ces tables appelle une garde du bureau", async () => {
    const f = await q(`select p.oid::regprocedure::text sig, p.prosrc src from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                        where n.nspname = 'public' and p.prosrc ~ 'zwilling_(entscheidungen|entscheidung_messungen|auftraege)\\M'
                          and has_function_privilege('authenticated', p.oid, 'execute') order by 1`);
    const ohne = f.filter((x) => !/zwilling_(regler|buero)_garde\(\)/.test(x.src)).map((x) => x.sig);
    expect(f.length).toBeGreaterThan(5);
    // une seule exception : « Nein » lit le statut AVANT la garde, mais le garde est dans vernetzung_auftrag_schritt (appelé
    // ensuite, non exécutable par authenticated) : l'exception 42501 annule tout, rien n'est rendu (④ le prouve)
    // Les chiffres du Planspiel ont leur propre garde, en premier : zwilling_darf_regeln, ou planspiel_alles_lesen (149100) ; sinon 42501.
    const planspiel = ["planspiel_gedaechtnis_zahlen(date)", "planspiel_regler_zahlen()"];
    expect(ohne).toEqual([...planspiel, "zwilling_auftrag_nein(uuid,text)"]);
    for (const x of f.filter((y) => planspiel.includes(y.sig))) {
      expect(x.src, x.sig).toMatch(/begin\s+if ich is null or not \(public\.zwilling_darf_regeln\(ich\) or public\.planspiel_alles_lesen\(\)\)[^\n]*then\s+raise exception '[^']*' using errcode = '42501'/);
      for (const wer of ["ma", "ma2", "anon"]) expect(await als(wer, `select public.${x.sig.replace("date", "null")} r`), `${wer} ${x.sig}`).toBe("42501");
    }
    const h = (await q("select prosrc s from pg_proc where proname = 'vernetzung_auftrag_schritt'"))[0].s;
    expect(h).toMatch(/zwilling_regler_garde\(\)[\s\S]*from public\.zwilling_auftraege/);
    expect((await q("select has_function_privilege('authenticated', 'public.vernetzung_auftrag_schritt(uuid,text[],text,text,jsonb)', 'execute') r"))[0].r).toBe(false);
  });
  it("④ « Nein » par un MA : 42501 pour un ordre existant comme inconnu (aucun oracle), rien changé", async () => {
    const vorher = await q("select id, status from public.zwilling_auftraege order by id");
    for (const wer of ["ma", "ma2"]) {
      expect(await als(wer, "select public.zwilling_auftrag_nein($1, 'x') r", [vorher[0].id])).toBe("42501");
      expect(await als(wer, "select public.zwilling_auftrag_nein($1, 'x') r", ["00000000-0000-4000-8000-0000000000ff"])).toBe("42501");
    }
    expect(await q("select id, status from public.zwilling_auftraege order by id")).toEqual(vorher);
  });
  it("⑤ « Ja » par un MA : 42501 pour un ordre existant, inconnu ou dont le Ja est tombé (20261224001700), rien changé ; le bureau reçoit la même réponse qu'avant", async () => {
    const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8")), N = "20261224001700_ja_recht_zuerst_1224", vorher = await q("select * from public.zwilling_auftraege order by id"), id = vorher[0].id, JA = "select public.zwilling_auftrag_ja($1) r", FREMD = "00000000-0000-4000-8000-0000000000ff";
    const def = async () => (await q("select md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where proname = 'zwilling_auftrag_ja'"))[0];
    const runde = async () => { const o = {}; for (const wer of ["chefin", "ma", "ma2", "anon"]) o[wer] = [await als(wer, JA, [id]), await als(wer, JA, [FREMD])]; return o; };
    const nein = { ma: ["42501", "42501"], ma2: ["42501", "42501"], anon: ["42501", "42501"] };
    const neu = await def(); expect(await runde()).toEqual({ chefin: ["22023", "22023"], ...nein });
    await schalter("fix:v2_ja_veraltet_1220", "an"); await q("update public.zwilling_auftraege set ja_ungueltig_am = now() where id = $1", [id]);
    expect(await runde()).toEqual({ chefin: ["PT409", "22023"], ...nein });
    // ROUGE avant : un compte sans droit apprenait que le Ja était tombé
    await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); const alt = await def(); expect(alt.d).not.toBe(neu.d); expect(alt.a).toBe(neu.a);
    expect(await runde()).toEqual({ chefin: ["PT409", "22023"], ma: ["PT409", "42501"], ma2: ["PT409", "42501"], anon: ["42501", "42501"] });
    for (let i = 0; i < 2; i++) { await db.exec(lies(`supabase/migrations/${N}.sql`)); expect(await def()).toEqual(neu); }
    await q("update public.zwilling_auftraege set ja_ungueltig_am = null where id = $1", [id]); await schalter("fix:v2_ja_veraltet_1220", "aus");
    expect(await q("select * from public.zwilling_auftraege order by id")).toEqual(vorher);
  });
});
