// ============================================================
//  Migration 20261222188300 : la table des prévisions datées dit sa classe. L'arbre ENTIER des migrations, DONNÉES INVENTÉES.
//   ① sans elle, la sortie d'usine refuse tout en nommant la table (23514) ; ② avec, montée deux fois : une ligne, « system » ;
//   ③ la sortie d'usine passe, vide la saisie et garde la prévision ; ④ « betrieb » l'aurait fait échouer (55000) ; ⑤ l'inverse.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, BUERO } from "../../../../__tests__/lot-f-lesen-1111/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261222188300_planspiel_prognose_datiert_klasse_1223.sql"), INV = lies("supabase/rollback/20261222188300_planspiel_prognose_datiert_klasse_1223_inverse.sql");
const TAB = "planspiel_prognose_datiert";
let W; const q = (s, p) => W.q(s, p), n = async (t) => Number((await q(`select count(*) n from public.${t}`))[0].n);
const klasse = () => q("select klasse from public.tabellen_klassen where tabelle = $1", [TAB]);
const werk = (trocken = false) => W.als(BUERO, async () => (await q("select public.werksreset_tabellen('Banc C4', 'Banc C4 : sortie d''usine', $1) r", [trocken]))[0].r);

beforeAll(async () => {
  W = await welt();
  await q(`insert into public.${TAB} (woche, genommen_am, glied, horizont_tage, wochen, von, bis, stunden, annahmen, regel_version) values ('2026-12-21', '2026-12-22', 1, 7, 1, '2026-12-28', '2027-01-03', 625, '{}', 'banc')`);
  await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'banc_c4', gen_random_uuid(), now(), 1, 'teamleiter')");
}, 900000);
afterAll(async () => { await W?.db.close(); });

describe("20261222188300 · la classe de planspiel_prognose_datiert", () => {
  it("① sans elle : la sortie d'usine refuse et nomme la table, rien n'est vidé", async () => {
    await W.db.exec(INV); expect(await klasse()).toEqual([]);
    const vor = await n("erinnerungen"), r = await werk();
    expect(r.code, r.fehler).toBe("23514"); expect(r.fehler).toContain(TAB); expect(await n("erinnerungen")).toBe(vor);
  });
  it("② montée, puis montée deux fois : une seule ligne, « system »", async () => {
    await W.db.exec(MIG); expect(await klasse()).toEqual([{ klasse: "system" }]);
    await W.db.exec(MIG); expect(await klasse()).toEqual([{ klasse: "system" }]);
  });
  it("④ contre-épreuve : en « betrieb », la sortie d'usine tombe sur la garde de la table", async () => {
    await q("update public.tabellen_klassen set klasse = 'betrieb' where tabelle = $1", [TAB]);
    const r = await werk(); expect(r.code, r.fehler).toBe("55000"); expect(await n(TAB)).toBe(1);
    await q("update public.tabellen_klassen set klasse = 'system' where tabelle = $1", [TAB]);
  });
  it("③ la sortie d'usine passe : la saisie part, la prévision reste", async () => {
    expect(await n("erinnerungen")).toBeGreaterThan(0);
    const r = await werk(); expect(r.fehler, r.fehler).toBeUndefined(); expect(r.simulation).toBe(false);
    expect(await n("erinnerungen")).toBe(0); expect(await n(TAB)).toBe(1);
  });
  it("⑤ l'inverse : la seule ligne part, la table et la prévision restent ; remontée : de nouveau « system »", async () => {
    const vor = await n("tabellen_klassen"); await W.db.exec(INV);
    expect(await n("tabellen_klassen")).toBe(vor - 1); expect(await klasse()).toEqual([]); expect(await n(TAB)).toBe(1);
    await W.db.exec(MIG); expect(await klasse()).toEqual([{ klasse: "system" }]);
  });
});
