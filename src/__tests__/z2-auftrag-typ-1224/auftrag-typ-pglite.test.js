// 20261224008100 (24.12.2026) — les 11 ordres « Dokumenttyp in den Papierkorb » : retirés par le système, les vrais reviennent seuls, la main d'une personne reste.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";
const N = "20261224008100_auftrag_typ_mit_regel_1224", HIN = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), HER = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const G = "vw.dokumentTypen.dokumentTypLoeschen";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const neu = async (k, geste, status, stufe = 3) => (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ($1,$2,'D4.verwaltung.dokumentTypen',$3,$4) returning id", [k, geste, stufe, status]))[0].id;
const stand = async () => Object.fromEntries((await q("select schluessel, status from public.zwilling_auftraege order by 1")).map((r) => [r.schluessel, r.status]));
beforeAll(async () => {
  W = await weltAufbauen(); await q("delete from public.zwilling_auftraege");
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an" })]);
  await neu(`${G}:falsch`, G, "wartet_ja"); await neu(`${G}:echt`, G, "wartet_ja"); await neu(`${G}:zwei`, G, "vorschlag", 2); await neu(`${G}:getan`, G, "ausgefuehrt"); await neu("dok.archivieren:x", "dok.archivieren", "wartet_ja");
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });
describe("ordres « Dokumenttyp in den Papierkorb »", () => {
  it("les ouverts de ce geste sont retirés ; l'exécuté et les autres gestes restent ; rejouer ne change rien", async () => {
    const soll = { [`${G}:falsch`]: "verworfen", [`${G}:echt`]: "verworfen", [`${G}:zwei`]: "verworfen", [`${G}:getan`]: "ausgefuehrt", "dok.archivieren:x": "wartet_ja" };
    await W.exec(HIN); expect(await stand()).toEqual(soll); await W.exec(HIN); expect(await stand()).toEqual(soll);
  });
  it("le passage de l'app rouvre celui qui est encore vrai, pas les autres ; l'inverse rend le reste", async () => {
    await als(W, "chefin", () => W.query("select public.zwilling_auftraege_gesehen($1::text[])", [[`${G}:echt`]]));
    expect(await stand()).toMatchObject({ [`${G}:echt`]: "wartet_ja", [`${G}:falsch`]: "verworfen" });
    await W.exec(HER); expect(await stand()).toMatchObject({ [`${G}:falsch`]: "wartet_ja", [`${G}:zwei`]: "vorschlag", [`${G}:getan`]: "ausgefuehrt" });
  });
});
