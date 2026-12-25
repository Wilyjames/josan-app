// FONCTIONS-1 (25.12.2026) · 20261224020400 (PGlite, données inventées) : un ordre de planification ou de paie ne part jamais seul, même annoncé avant ; les autres suivent leur délai.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const N = "20261224020400_nur_vorschlag_haelt_1225", lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8"), HIN = lies(`migrations/${N}.sql`), ZURUECK = lies(`rollback/${N}_inverse.sql`);
const PLAN = "D5.fuhrpark.fahrzeugVorschlagUebernehmen", NEBEN = "D5.ketten.erneuerungTuev", LOHN = "DL.lohn.vorschussAbziehen", ANDER = "D5.koordination.anfrageAlsAufgabe", K = "planung:nur_einsatzleitung_1225";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const neu = (k, ablauf, stufe = 4, status = "einspruch_frist") => q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, entwurf, stufe, status, einspruch_bis) values ($1, 'x', $2, '{}'::jsonb, $3, $4, now() - interval '1 minute')", [k, ablauf, stufe, status]);
const stand = async (k) => { const [a] = await q("select status, stufe, einspruch_bis is null frei from public.zwilling_auftraege where schluessel = $1", [k]); return `${a.status} ${a.stufe}${a.frei ? "" : " bis"}`; };
beforeAll(async () => { W = await weltAufbauen(); await W.exec(lies("rollback/20261224020700_auto_nur_wenn_gewollt_1225_inverse.sql")); await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", [K]: "aus" }); await W.exec(ZURUECK); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224020400 · Planung und Lohn bleiben eine Frage", () => {
  it("vor der Migration ginge ein alter Auftrag los ; mit ihr wird jeder schon angekündigte zur Frage", async () => {
    await schalter({ [K]: "an" }); for (const [k, a] of [["p", PLAN], ["n", NEBEN], ["l", LOHN], ["a", ANDER]]) await neu(k, a); await neu("pf", PLAN, 4, "faellig");
    await W.exec(HIN); expect([await stand("p"), await stand("n"), await stand("l"), await stand("pf"), await stand("a")]).toEqual(["wartet_ja 3", "wartet_ja 3", "wartet_ja 3", "wartet_ja 3", "einspruch_frist 4 bis"]);
  });
  it("die Minute danach : nur der andere wird fällig", async () => {
    await q("select public.vernetzung_tick()"); expect([await stand("p"), await stand("pf"), await stand("a")]).toEqual(["wartet_ja 3", "wartet_ja 3", "faellig 4 bis"]);
  });
  it("auf keinem Weg : neu eingefügt oder wieder angehoben ; ein Ja einer Person läuft", async () => {
    await neu("p2", PLAN); expect(await stand("p2")).toBe("wartet_ja 3"); await q("update public.zwilling_auftraege set stufe = 4, status = 'einspruch_frist', einspruch_bis = now() where schluessel = 'p'"); expect(await stand("p")).toBe("wartet_ja 3");
    await q("update public.zwilling_auftraege set status = 'faellig' where schluessel = 'p'"); expect(await stand("p")).toBe("faellig 3");
  });
  it("Schlüssel aus : wie gestern ; zurück und noch einmal hin", async () => {
    await schalter({ [K]: "aus" }); await neu("aus", PLAN); expect(await stand("aus")).toBe("einspruch_frist 4 bis"); await W.exec(HIN); expect(await stand("aus")).toBe("einspruch_frist 4 bis");
    await schalter({ [K]: "an" }); await W.exec(ZURUECK); await W.exec(ZURUECK); await neu("ohne", PLAN); expect(await stand("ohne")).toBe("einspruch_frist 4 bis"); await W.exec(HIN); expect([await stand("aus"), await stand("ohne")]).toEqual(["wartet_ja 3", "wartet_ja 3"]);
  });
});
