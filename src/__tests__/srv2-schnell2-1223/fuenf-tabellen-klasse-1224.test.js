// SRV2 (24.12.2026) · 20261224004200 : cinq tables sans classe, absentes de la photo de nuit. Données inventées.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const N = "20261224004200_fuenf_tabellen_mit_klasse_1224";
const FUENF = ["v2_praeferenzen", "v2_sicht_audit", "zwilling_entscheidung_bezuege", "zwilling_entscheidung_operationen", "zwilling_entscheidung_phasen"];
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
const hin = () => W.exec(lies(`supabase/migrations/${N}.sql`)), her = () => W.exec(lies(`supabase/rollback/${N}_inverse.sql`));
let W;
const q = async (s, p) => (await W.query(s, p)).rows;
const klassen = async () => (await q("select tabelle, klasse::text k from public.tabellen_klassen where tabelle = any ($1) order by 1", [FUENF]));
const inFoto = async (tag) => { await q("select public.sicherung_taeglich($1::date)", [tag]); return (await q("select t.tabelle, t.anzahl from public.sicherung_tabellen t join public.sicherungen s on s.id = t.sicherung_id where s.source_key = 'taeglich|' || $1 and t.tabelle = any ($2) order by 1", [tag, FUENF])); };
const rest = async () => (await q("select md5(string_agg(k::text, '' order by tabelle)) m from public.tabellen_klassen k where not (tabelle = any ($1))", [FUENF]))[0].m;
beforeAll(async () => {
  W = await weltAufbauen();
  await q("delete from public.tabellen_klassen where tabelle = any ($1)", [FUENF]);   // l'état de la production : les tables sont là, leur classe manque
  await q("insert into public.v2_praeferenzen (art, ressource_id) values ('fahrzeug', 'erfunden-1')");
}, 900000);
afterAll(async () => { await W?.close?.(); });

it("avant : une ligne saisie n'est dans aucune photo ; après : elle y est ; le reste de la liste ne bouge pas ; rejouable", async () => {
  const vor = await rest(); expect(await klassen()).toEqual([]);
  expect(await inFoto("2026-12-01")).toEqual([]);
  await hin(); const da = await klassen(); expect(da).toEqual(FUENF.map((tabelle) => ({ tabelle, k: "betrieb" })));
  await hin(); expect(await klassen()).toEqual(da); expect(await rest()).toBe(vor);
  await her(); expect(await klassen()).toEqual([]); await hin();
  expect(await inFoto("2026-12-02")).toEqual([{ tabelle: "v2_praeferenzen", anzahl: 1 }]);
  await her(); expect((await klassen()).map((x) => x.tabelle)).toEqual(["v2_praeferenzen"]);   // citée par une photo : sa classe reste
  await hin(); expect(await klassen()).toEqual(da); expect(await rest()).toBe(vor);
});

it("plus aucune table publique sans classe", async () => {
  expect(await q("select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition and not exists (select 1 from public.tabellen_klassen t where t.tabelle = c.relname)")).toEqual([]);
});
