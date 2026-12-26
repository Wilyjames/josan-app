// 26.12.2026 (Z4) · 20261226011600 : die zwei Tabellen von « Wer ist da? » haben eine Klasse und stehen in der Foto. Erfundene Daten.
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import { weltAufbauen } from "../../__tests__/m2-s-droits/_welt.js";

const N = "20261226011600_verfuegbarkeit_woche_klasse_1226", ZWEI = ["verfuegbarkeit_woche", "verfuegbarkeit_woche_geprueft"];
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
let W;
const q = async (s, p) => (await W.query(s, p)).rows, hin = () => W.exec(lies(`supabase/migrations/${N}.sql`)), her = () => W.exec(lies(`supabase/rollback/${N}_inverse.sql`));
const klassen = () => q("select tabelle, klasse::text k from public.tabellen_klassen where tabelle = any ($1) order by 1", [ZWEI]);
const rest = async () => (await q("select md5(string_agg(k::text, '' order by tabelle)) m from public.tabellen_klassen k where not (tabelle = any ($1))", [ZWEI]))[0].m;
const inFoto = async (tag) => { await q("select public.sicherung_taeglich($1::date)", [tag]); return q("select t.tabelle, t.anzahl from public.sicherung_tabellen t join public.sicherungen s on s.id = t.sicherung_id where s.source_key = 'taeglich|' || $1 and t.tabelle = any ($2) order by 1", [tag, ZWEI]); };
beforeAll(async () => {
  W = await weltAufbauen(); await her();   // der Stand von heute im Betrieb : die Tabellen sind da, ihre Klasse fehlt
  await q("insert into public.verfuegbarkeit_woche (ma_id, woche, stand) values ('erfunden-1', '2026-12-28', 'da')");
}, 900000);
afterAll(async () => { await W?.close?.(); });

it("vorher in keiner Foto, nachher schon ; der Rest der Liste bleibt ; zweimal ausführbar ; die Inverse lässt, was eine Foto nennt", async () => {
  const vor = await rest(); expect(await klassen()).toEqual([]); expect(await inFoto("2026-12-01")).toEqual([]);
  await hin(); const da = await klassen(); expect(da).toEqual(ZWEI.map((tabelle) => ({ tabelle, k: "betrieb" })));
  await hin(); expect(await klassen()).toEqual(da); expect(await rest()).toBe(vor);
  await her(); expect(await klassen()).toEqual([]); await hin();
  expect(await inFoto("2026-12-02")).toEqual([{ tabelle: "verfuegbarkeit_woche", anzahl: 1 }]);
  await her(); expect((await klassen()).map((x) => x.tabelle)).toEqual(["verfuegbarkeit_woche"]);
  await hin(); expect(await klassen()).toEqual(da); expect(await rest()).toBe(vor);
});
it("keine öffentliche Tabelle ohne Klasse", async () => {
  expect(await q("select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition and not exists (select 1 from public.tabellen_klassen t where t.tabelle = c.relname)")).toEqual([]);
});
