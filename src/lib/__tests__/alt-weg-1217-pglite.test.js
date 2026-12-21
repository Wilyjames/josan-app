// ============================================================
//  C8 K8 (REPRISE, 17.12.2026) — 20261217201900_alt_ablaeufe_weg : les traces du moteur v1 sur les anciens « Modelle »
//  (hors catalogue) sont sauvées puis effacées, clé hotfix:alt_weg_1217. Arbre ENTIER. DONNÉES INVENTÉES.
//   ① clé AUS : la migration n'efface rien ; la porte laisse tout passer ;
//   ② clé AN : ancien Modell → sauvé (jsonb) puis effacé dans les 3 tables ; pas du catalogue et monatsabschluss_lohn (paie) gardés ;
//   ③ la porte : une ligne neuve sur un ancien Modell n'est pas écrite ; une ligne du catalogue l'est ;
//   ④ rejouée : rien de plus ; l'inverse remet chaque ligne à l'identique ; re-aller = après.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../__tests__/m2-s-droits/_welt.js";
import { zeilen } from "../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";
import ALT from "../altWeg1217.gen.json";

const DATEI = "20261217201900_alt_ablaeufe_weg.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217201900_alt_ablaeufe_weg_inverse.sql", "utf8");
const NEU = zeilen()[0].ablauf_id;
const ALTE = ["tankbeleg", "audit_probe", "wochenplan_bestaetigung"];
const IDS = [...ALTE, NEU, "monatsabschluss_lohn"];
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (v) => W.exec(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('hotfix:alt_weg_1217', ${v === null ? "null" : `'${v}'`}))
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('hotfix:alt_weg_1217', ${v === null ? "null" : `'${v}'`})`);
const einfuegen = async (id, k) => {
  await W.query("insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle) values ('starten', $1, 1, $2, 'glocke:test')", [id, `a:${k}`]);
  await W.query("insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft) values ($1, 1, $2, 'motor')", [id, `a:${k}`]);
  await W.query("insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand) values ($1, 'erinnern', $2, 1, $3, 1, 'vorgeschlagen')", [`s:${k}:${id}`, id, `a:${k}`]);
};
const TABS = ["netz_motor_aktionen", "netz_motor_vorgaenge", "tagesbericht_netz_vorschlaege"];
const bild = async () => Object.fromEntries(await Promise.all(TABS.map(async (t) => [t, await q(`select to_jsonb(x) - 'erstellt_am' - 'eroeffnet_am' as z from public.${t} x order by id`)])));
const ids = async (t) => (await q(`select distinct ablauf_id from public.${t} order by 1`)).map((r) => r.ablauf_id);

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [DATEI] });
  for (const t of TABS) await W.exec(`delete from public.${t}`);   // banc : un état connu
  for (const id of IDS) await einfuegen(id, "x");
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("201900 : les anciens Modelle v1 sont effacés (clé hotfix:alt_weg_1217), sauvés, rendus par l'inverse", () => {
  let vorher, nach;
  it("la liste générée : les anciens Modelle, sans aucun id du catalogue ; monatsabschluss_lohn masqué, pas effacé", async () => {
    expect(ALT.alt.length).toBe(53);
    expect(ALT.im_katalog).toEqual([]);
    expect(ALT.paie_maskiert).toEqual(["monatsabschluss_lohn"]);
    expect(MIG).not.toContain("'monatsabschluss_lohn'");
  });
  it("① clé AUS : rien effacé ; la porte laisse passer", async () => {
    vorher = await bild();
    await W.exec(MIG);
    expect(await bild()).toEqual(vorher);
    await einfuegen("tankbeleg", "aus");
    for (const t of TABS) expect((await q(`select count(*)::int n from public.${t} where anlass = 'a:aus'`))[0].n).toBe(1);
    for (const t of TABS) await W.exec(`delete from public.${t} where anlass = 'a:aus'`);
    expect(await bild()).toEqual(vorher);
  });
  it("② clé AN : anciens Modelle sauvés puis effacés ; catalogue et paie gardés", async () => {
    await schalter("an");
    await W.exec(MIG);
    nach = await bild();
    for (const t of TABS) expect(await ids(t)).toEqual([NEU, "monatsabschluss_lohn"].sort());
    const s = await q("select tabelle, count(*)::int n from public.alt_ablaeufe_weg_sicherung group by 1 order by 1");
    expect(s).toEqual(TABS.map((t) => ({ tabelle: t, n: ALTE.length })));
  });
  it("③ la porte : ancien Modell refusé en silence, pas du catalogue écrit", async () => {
    await einfuegen("audit_probe", "neu");
    await einfuegen(NEU, "neu");
    for (const t of TABS) expect((await q(`select ablauf_id from public.${t} where anlass = 'a:neu'`)).map((r) => r.ablauf_id)).toEqual([NEU]);
    for (const t of TABS) await W.exec(`delete from public.${t} where anlass = 'a:neu'`);
  });
  it("④ rejouée : rien de plus ; l'inverse rend l'état d'avant ; re-aller = après", async () => {
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
    await W.exec(INV);
    expect(await bild()).toEqual(vorher);
    await einfuegen("tankbeleg", "inv");   // porte retirée
    expect((await q("select count(*)::int n from public.netz_motor_vorgaenge where anlass = 'a:inv'"))[0].n).toBe(1);
    for (const t of TABS) await W.exec(`delete from public.${t} where anlass = 'a:inv'`);
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
  });
});
