// COORD (25.12.2026) · 20261224020700 (PGlite, données inventées) : planification et paie, 3 est le STANDARD ; un 4 choisi exprès vaut, un 4 hérité non ; la paie se règle comme le reste.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

const F = "20261224020700_auto_nur_wenn_gewollt_1225", lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8"), HIN = lies(`migrations/${F}.sql`), ZURUECK = lies(`rollback/${F}_inverse.sql`), K = "planung:nur_einsatzleitung_1225";
const PLAN = "D1.app.schichttausch", RES = "unterkunft.ablauf.zuordnung", NEBEN = "D1.abwesenheit.entscheiden", LOHN = "DL.lohn.vorschussAbziehen";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const wirksam = async (a, d = null, k = null) => (await q("select (public.vernetzung_stufe($1, null, $2, $3, null, 0) ->> 'wirksam')::int w", [a, k, d]))[0].w;
const eigen = (a, s) => q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = excluded.stufe", [a, s]);
const bereich = (b, s) => q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) select $1, $2, coalesce(max(version), 0) + 1, 'Probe' from public.zwilling_selbststaendigkeit where bereich = $1", [b, s]);
const tuer = (sql, p) => als(W, "chefin", () => W.query(sql, p)).then((r) => r.rows[0].r, (e) => e.message);
let n = 0; const auftrag = async (ablauf, status = "einspruch_frist") => { n += 1; return (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, entwurf, stufe, status, einspruch_bis) values ($1, 'x', $2, '{}'::jsonb, 4, $3, now() - interval '1 minute') returning status, stufe", [`g:${n}`, ablauf, status]))[0]; };
beforeAll(async () => {
  W = await weltAufbauen(); await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "vernetzung:wirkung_lohn_1217": "an", "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", "fix:autonomie_ohne_deckel_1221": "an", [K]: "an" });
  await q("delete from public.zwilling_ablauf_stufe where ablauf_id = any ($1::text[])", [[PLAN, RES, NEBEN, LOHN]]); await bereich("global", 4);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224020700 · Planung und Lohn : Standard 3, Automatik nur, wenn jemand sie einstellt", () => {
  it("Standard : was nur vom globalen Wert kommt, bleibt eine Frage ; ein Auftrag davon wartet auf ein Ja", async () => {
    expect([await wirksam(PLAN, "plan"), await wirksam(RES, "res"), await wirksam(NEBEN, "plan"), await wirksam(LOHN, "lohn")].every((x) => x <= 3)).toBe(true);
    for (const a of [PLAN, RES, NEBEN, LOHN]) expect(await auftrag(a), a).toEqual({ status: "wartet_ja", stufe: 3 });
  });
  it("eingestellt : Ablauf, Lohn und Zeile des Katalogs gehen auf 4, durch die Türen des Reglers, und dann läuft der Auftrag seine Frist", async () => {
    for (const a of [PLAN, LOHN]) { const r = await tuer("select public.zwilling_ablauf_stufe_setzen($1, 4, 'Probe Automatik') r", [a]); expect(r, JSON.stringify(r)).toMatchObject({ stufe: 4 }); expect(await wirksam(a)).toBe(4); expect(await auftrag(a)).toEqual({ status: "einspruch_frist", stufe: 4 }); }
    await q("insert into public.zwilling_katalog (id, domaene, modul, bildschirm, eintrag, art, profile, profile_vorschlag, herkunft) values ('bbbb000001','ressourcen','fuhrpark','x','x','aktion','{}','{}','vorschlag')");
    expect(await wirksam(null, null, "bbbb000001")).toBe(3); expect(await tuer("select public.zwilling_autonomie_setzen('bbbb000001', 4, 'Probe') r", [])).toMatchObject({ stufe: 4 }); expect(await wirksam(null, null, "bbbb000001")).toBe(4);
    await q("delete from public.zwilling_autonomie where katalog_id = 'bbbb000001'"); expect(await q("select stufe from public.zwilling_autonomie where katalog_id = 'bbbb000001'")).toEqual([{ stufe: 3 }]);   // gelöst : zurück auf den Standard
    await q("select public.vernetzung_tick()"); expect((await q("select count(*)::int n from public.zwilling_auftraege where status = 'faellig' and stufe = 4 and ablauf = any ($1::text[])", [[PLAN, LOHN]]))[0].n).toBe(2);
    expect((await q("select bool_or(public.zwilling_stopp_haelt(a)) h from public.zwilling_auftraege a where a.status = 'faellig' and a.stufe = 4"))[0].h).toBe(false);
  });
  it("der Bereich Ressourcen mit eigenem Wert gilt ; die Urlaubsfrage folgt ihm nicht ; zurück auf 3 : die offenen Ankündigungen werden wieder Fragen", async () => {
    await bereich("ressourcen", 4); expect(await wirksam(RES, "res")).toBe(4); expect(await wirksam(NEBEN, "verw")).toBeLessThanOrEqual(3);
    expect((await tuer("select public.autopilot_stufen_lesen() r", [])).gewollt).toEqual(["res"]);
    await bereich("ressourcen", 3); expect(await wirksam(RES, "res")).toBe(3); await eigen(PLAN, 3); await q("select public.vernetzung_tick()");
    expect((await q("select status, stufe from public.zwilling_auftraege where ablauf = $1", [PLAN])).every((z) => z.status === "wartet_ja" && z.stufe === 3)).toBe(true);
  });
  it("zurück : 3 ist wieder die Decke ; zweimal, und wieder hin", async () => {
    await eigen(PLAN, 4); await W.exec(ZURUECK); await W.exec(ZURUECK); expect(await wirksam(PLAN)).toBe(3); await W.exec(HIN); await W.exec(HIN); expect(await wirksam(PLAN)).toBe(4);
  });
});
