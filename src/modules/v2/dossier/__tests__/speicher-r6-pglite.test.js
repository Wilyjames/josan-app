// ============================================================
//  V2 · DOSSIER R6 (18.12.2026) — 20261218490000_v2_entscheidungsdossier.sql dans le monde PGlite (toutes les migrations) :
//   ① clé AUS (concept:v2_dossier_1218) : chaque RPC 55000, rien écrit
//   ② stocker : diagnostic et options une fois (même id → neu false) ; paie refusée ; formes invalides 22023
//   ③ UN SEUL EXÉCUTEUR : decider exige l'ordre EXISTANT de la Vernetzung (zwilling_auftrag_anlegen) portant la clé
//      v2dossier:<id>:<option> ; un autre ordre → 22023 ; qui / quand posés par le serveur ; l'état de l'ordre se lit à la source
//      (Ja → faellig → ausgefuehrt, vu dans le dossier sans copie) ; idempotent ; second choix refusé ; verwerfen sans effet
//   ② + paie / motif d'absence : une clé interdite à toute profondeur → 22023
//   ④ droits (Mitarbeiter et anon refusés sur chaque RPC et sur la table) ; classe de table ; inverse (table gardée, fonctions retirées)
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const INV = "supabase/rollback/20261218490000_v2_entscheidungsdossier_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const ID = "ent-00112233aabbccdd";
const OPT = [{ id: "var-erinnern", name: "Erinnern", geste: "zeuge.erinnern", ablauf: "D9.r6.zeuge" }, { id: "var-abwarten", name: "Abwarten" }];
const DIAG = { stichtag: 29000000, quellen: { wochenplan: "gelesen", fuhrpark: "nicht gelesen" }, fehlendeLesung: ["fuhrpark"] };
const speichern = (id = ID, opt = OPT, wer = "chefin") => als(wer, "select public.zwilling_entscheidung_speichern($1, 'Baustelle B-7', $2::jsonb, '{}'::jsonb, $3::jsonb) r", [id, J(DIAG), J(opt)]);
const entscheiden = (opt, effekt, auftrag, id = ID) => als("chefin", "select public.zwilling_entscheidung_entscheiden($1, $2, $3, $4::uuid) r", [id, opt, effekt, auftrag]);
const anlegen = (schluessel, stufe = 3) => als("chefin", "select public.zwilling_auftrag_anlegen('zeuge.erinnern', 'D9.r6.zeuge', null, '{\"tage\": 3}'::jsonb, $1, $2) r", [stufe, schluessel]);
const lesen = (id = ID) => als("chefin", "select public.zwilling_entscheidungen_lesen($1) r", [id]);

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.r6.zeuge', 'alle', 2)");
  await schalter("zwilling:regler_1213", "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("R6 · migration 20261218490000", () => {
  it("① clé AUS : 55000 partout, rien écrit", async () => {
    expect(await speichern()).toBe("55000");
    expect(await entscheiden("var-erinnern", "signal", null)).toBe("55000");
    expect(await als("chefin", "select public.zwilling_entscheidung_verwerfen($1) r", [ID])).toBe("55000");
    expect(await lesen(null)).toBe("55000");
    expect((await q("select count(*)::int n from public.zwilling_entscheidungen"))[0].n).toBe(0);
  });

  it("② stocker une fois ; paie et formes invalides refusées", async () => {
    await schalter("concept:v2_dossier_1218", "an");
    const a = await speichern();
    expect(a).toMatchObject({ id: ID, phase: "gespeichert", neu: true, diagnose: { quellen: { fuhrpark: "nicht gelesen" } }, auftrag: null, entschieden_von: null });
    expect(a.erstellt_von).toBe(KONTEN.chefin.sub);
    expect(await speichern(ID, [{ id: "var-anders" }])).toMatchObject({ neu: false, optionen: OPT });   // rien n'est réécrit
    expect(await speichern("ent-1", OPT)).toBe("22023");
    expect(await speichern("ent-0000000000000001", [])).toBe("22023");
    expect(await speichern("ent-0000000000000002", [{ id: "a1x" }, { id: "a1x" }])).toBe("22023");
    expect(await speichern("ent-0000000000000003", [{ id: "lohn1", geste: "lohn.korrektur" }])).toBe("22023");
    expect(await speichern("ent-0000000000000004", [{ id: "p1x", ablauf: "D2.paie.setzen" }])).toBe("22023");
    // ni paie ni motif d'absence : une clé qui les nomme, à toute profondeur (diagnostic, mandat, options)
    const mit = (sql, p) => als("chefin", sql, p);
    expect(await mit("select public.zwilling_entscheidung_speichern('ent-0000000000000005', 'B', '{\"quellen\": {\"x\": {\"Stundensatz\": 14}}}'::jsonb, '{}'::jsonb, $1::jsonb) r", [J(OPT)])).toBe("22023");
    expect(await mit("select public.zwilling_entscheidung_speichern('ent-0000000000000006', 'B', '{}'::jsonb, '{\"lohn\": 1}'::jsonb, $1::jsonb) r", [J(OPT)])).toBe("22023");
    expect(await mit("select public.zwilling_entscheidung_speichern('ent-0000000000000007', 'B', '{}'::jsonb, '{}'::jsonb, $1::jsonb) r", [J([{ id: "var-a", ergebnis: [{ abwesenheitsgrund: "x" }] }])])).toBe("22023");
    expect(await mit("select public.zwilling_entscheidung_speichern('ent-0000000000000008', 'B', '{}'::jsonb, '{}'::jsonb, $1::jsonb) r", [J([{ id: "var-a", hypothesen: [{ krankmeldung: true }] }])])).toBe("22023");
    // un compte Mitarbeiter ne stocke rien (bureau seulement)
    expect(await speichern("ent-0000000000000009", OPT, "ma")).toBe("42501");
    expect((await q("select count(*)::int n from public.zwilling_entscheidungen"))[0].n).toBe(1);
  });

  it("③ un seul exécuteur : l'ordre de la Vernetzung, à la clé du dossier ; état lu à la source", async () => {
    expect(await entscheiden("var-erinnern", "wartet_ja", null)).toBe("22023");                    // ordre manquant
    expect(await entscheiden("var-erinnern", "signal", "00000000-0000-0000-0000-000000000001")).toBe("22023");
    expect(await entscheiden("var-x", "signal", null)).toBe("22023");
    expect(await entscheiden("var-erinnern", "gemacht", null)).toBe("22023");
    // un ordre de la Vernetzung avec une AUTRE clé : refusé
    await schalter("concept:vernetzung_1217", "an"); await schalter("vernetzung:ausfuehrer_1217", "an");
    const fremd = await anlegen("anderer:fakt");
    expect(fremd).toMatchObject({ status: "wartet_ja" });
    expect(await entscheiden("var-erinnern", "wartet_ja", fremd.id)).toBe("22023");
    // l'ordre au bon nom, créé par la porte de la Vernetzung
    const auftrag = await anlegen(`v2dossier:${ID}:var-erinnern`);
    const e = await entscheiden("var-erinnern", "wartet_ja", auftrag.id);
    expect(e).toMatchObject({ phase: "entschieden", gewaehlt: "var-erinnern", effekt: "wartet_ja", neu: true,
      auftrag_schluessel: `v2dossier:${ID}:var-erinnern`, entschieden_von: KONTEN.chefin.sub, auftrag: { id: auftrag.id, status: "wartet_ja" } });
    expect(e.entschieden_am).toBeTruthy();
    expect(await entscheiden("var-erinnern", "wartet_ja", auftrag.id)).toMatchObject({ neu: false });   // idempotent
    expect(await entscheiden("var-abwarten", "signal", null)).toBe("22023");                            // second choix
    expect(await als("chefin", "select public.zwilling_entscheidung_verwerfen($1) r", [ID])).toBe("22023");
    // l'exécuteur commun avance l'ordre ; le dossier le lit, sans copie
    await als("chefin", "select public.zwilling_auftrag_ja($1) r", [auftrag.id]);
    expect((await lesen())[0].auftrag.status).toBe("faellig");
    await als("chefin", "select public.zwilling_auftrag_erledigt($1, true) r", [auftrag.id]);
    const l = (await lesen())[0];
    expect(l.auftrag.status).toBe("ausgefuehrt");
    expect(l.auftrag.ausgefuehrt_am).toBeTruthy();
    expect(l.verlauf.map((v) => v.nach)).toEqual(["gespeichert", "entschieden"]);
    // aucune écriture du dossier dans les ordres : toujours deux ordres seulement
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(2);
  });

  it("③ niveau 1 (signal) sans ordre ; verwerfen sans effet", async () => {
    const id2 = "ent-0000000000000aaa"; const id3 = "ent-0000000000000bbb";
    await speichern(id2); await speichern(id3);
    expect(await entscheiden("var-erinnern", "signal", null, id2)).toMatchObject({ phase: "entschieden", effekt: "signal", auftrag: null });
    expect(await als("chefin", "select public.zwilling_entscheidung_verwerfen($1, 'nicht nötig') r", [id3])).toMatchObject({ phase: "verworfen", grund: "nicht nötig" });
    expect(await entscheiden("var-erinnern", "signal", null, id3)).toBe("22023");
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(2);
  });

  it("④ droits, classe, inverse", async () => {
    expect(await als("anon", "select public.zwilling_entscheidungen_lesen() r")).toBe("42501");
    expect(await als("chefin", "select count(*)::int r from public.zwilling_entscheidungen")).toBe("42501");
    for (const f of ["select public.zwilling_entscheidungen_lesen() r", "select public.zwilling_entscheidung_verwerfen('ent-0000000000000aaa') r",
      "select public.zwilling_entscheidung_entscheiden('ent-0000000000000aaa', 'var-erinnern', 'signal', null) r"]) {
      expect(await als("ma", f)).toBe("42501");                 // Mitarbeiter : refusé (bureau seulement)
      expect(await als("anon", f)).toBe("42501");               // anonyme : aucun droit d'exécution
    }
    expect(await als("ma", "select count(*)::int r from public.zwilling_entscheidungen")).toBe("42501");
    expect(await als("anon", "select count(*)::int r from public.zwilling_entscheidungen")).toBe("42501");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'zwilling_entscheidungen'"))[0].klasse).toBe("betrieb");
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from public.zwilling_entscheidungen"))[0].n).toBe(3);
    expect((await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = any(array['zwilling_entscheidung_speichern', 'zwilling_entscheidung_entscheiden', 'zwilling_entscheidung_verwerfen', 'zwilling_entscheidungen_lesen', 'v2_dossier_an', 'v2_dossier_paie', 'v2_dossier_zeile', 'v2_dossier_verbotene_schluessel'])"))[0].n).toBe(0);   // les fonctions de R6 seulement (G3 a les siennes)
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(2);
  });
});
