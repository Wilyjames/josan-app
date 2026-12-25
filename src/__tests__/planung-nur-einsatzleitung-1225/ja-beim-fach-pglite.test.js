// COORD (25.12.2026) · 20261224020800 (PGlite, données inventées) : le Ja d'une proposition de planification reste au métier, comme avant 019800 ; rien ne part seul pour autant.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const F = "20261224020800_ja_beim_fach_1225", lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8"), HIN = lies(`migrations/${F}.sql`), ZURUECK = lies(`rollback/${F}_inverse.sql`);
const SACHEN = ["unterkunft.ablauf.zuordnung", "fuhrpark.ablauf.flotte", "fahrgemeinschaft.ablauf.fahrten", "D1.app.materialPlanen", "D1.app.schichttausch"], WER = ["einsatzleiter", "master", "chefin", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "verwaltung", "lnb"];
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const alle = async () => { const l = []; for (const w of WER) for (const s of SACHEN) l.push((await q("select public.zwilling_ja_darf_fuer($1, $2, null, 'x') d", [KONTEN[w].sub, s]))[0].d); return l; };
beforeAll(async () => { W = await weltAufbauen(); await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an", "planung:nur_einsatzleitung_1225": "an" }); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224020800 · das Ja bleibt beim Fach", () => {
  it("mit dem Planungs-Schlüssel genau wie ohne ihn, und jedes Fach darf", async () => {
    const an = await alle(); expect(an.every(Boolean)).toBe(true); await schalter({ "planung:nur_einsatzleitung_1225": "aus" }); expect(await alle()).toEqual(an); await schalter({ "planung:nur_einsatzleitung_1225": "an" });
  });
  it("allein geht trotzdem nichts : ein geerbtes 4 bleibt eine Frage", async () => {
    await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, entwurf, stufe, status, einspruch_bis) values ('j:1', 'x', $1, '{}'::jsonb, 4, 'einspruch_frist', now())", [SACHEN[0]]);
    expect(await q("select status, stufe from public.zwilling_auftraege where schluessel = 'j:1'")).toEqual([{ status: "wartet_ja", stufe: 3 }]);
  });
  it("zurück und wieder hin", async () => { await W.exec(ZURUECK); await W.exec(ZURUECK); expect((await alle()).every(Boolean)).toBe(false); await W.exec(HIN); await W.exec(HIN); expect((await alle()).every(Boolean)).toBe(true); });
});
