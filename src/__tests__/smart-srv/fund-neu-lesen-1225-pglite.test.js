// CONCEPT 1 N° 6 (25.12.2026) — 20261224018000 in der PGlite-Welt (alle Migrationen) : « LN anfordern », dessen Grund weg ist, schließt sich selbst ; Rechte ; Inverse und noch einmal. Erfundene Daten.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";
import { FUND_NEU_LESEN } from "../../lib/vernetzung/plafonds1223.js";

const N = "20261224018000_zwilling_fund_neu_lesen_1225", LN = "ln.ln.anfordern.lnAnfordern"; let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const auftrag = async (schluessel, geste, status = "faellig", stufe = 4) => (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ($1, $2, 'D2.ln.anfordern', $3, $4) returning id", [schluessel, geste, stufe, status]))[0].id;
const stand = async (id) => (await q("select status, stufe, grund, ergebnis from public.zwilling_auftraege where id = $1", [id]))[0];
const halt = async (wer, id, grund) => (await als(W, wer, () => W.query("select public.zwilling_auftrag_hebung_halt($1, $2) r", [id, grund]))).rows[0].r;
const vorEinemTag = (id) => q("update public.zwilling_auftraege set ergebnis = jsonb_build_object('fakt_fehlt_seit', now() - interval '25 hours') where id = $1", [id]);
beforeAll(async () => { W = await weltAufbauen(); await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an", "zwilling:ein_zustand_1213": "an", "fix:nur_hauptprofil_1213": "an" })]); }, 1_800_000);
const DANACH = "20261224018100_zwilling_fund_neu_konflikt_1225", liste = async () => (await q("select public.zwilling_fund_neu_gesten() l"))[0].l;
afterAll(async () => { if (W) await W.close(); });

describe(N, () => {
  it("die Liste des Servers ist die der App", async () => { expect((await q("select public.zwilling_fund_neu_gesten() l"))[0].l).toEqual(Object.keys(FUND_NEU_LESEN)); });
  it("20261224018100 : der zweite Schritt gilt ; seine Inverse lässt den ersten stehen ; noch einmal hin", async () => {
    const F = "pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen", a = await auftrag("k1", F); await halt("chefin", a, "fakt_weg"); expect((await stand(a)).ergebnis.fakt_fehlt_seit).toBeTruthy();
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${DANACH}_inverse.sql`, "utf8")); expect(await liste()).toEqual([LN]); expect(await code(halt("chefin", a, "fakt_weg"))).toBe("22023");
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${DANACH}.sql`, "utf8")); expect(await liste()).toEqual([LN, F]);
  });
  it("ein Gerät hatte den Auftrag genommen und schweigt : nie « nichts geschrieben », sondern « unklar » für eine Person ; hält es ihn noch : nichts notiert", async () => {
    const a = await auftrag("u1", LN), nimm = (id, bis) => q("update public.zwilling_auftraege set reserviert_mal = 1, reserviert_marke = gen_random_uuid(), reserviert_bis = now() + $2::interval where id = $1", [id, bis]);
    await nimm(a, "1 minute"); await halt("chefin", a, "fakt_weg"); expect(await stand(a)).toMatchObject({ status: "faellig" }); expect(((await stand(a)).ergebnis || {}).fakt_fehlt_seit).toBeUndefined();
    await nimm(a, "-1 minute"); await halt("chefin", a, "fakt_weg"); expect(await stand(a)).toMatchObject({ status: "fehler", ergebnis: { fehler: "unklar" } });
    const l = (await als(W, "chefin", () => W.query("select public.zwilling_auftrag_unklar_lesen() r"))).rows[0].r; expect(JSON.stringify(l)).toContain(a);
  });
  it("Grund weg : erst notiert, nach 24 Stunden mit Begründung zurückgezogen", async () => {
    const a = await auftrag("n1", LN); await halt("chefin", a, "fakt_weg"); expect(await stand(a)).toMatchObject({ status: "faellig", ergebnis: { fakt_fehlt_seit: expect.any(String) } });
    await vorEinemTag(a); await halt("chefin", a, "fakt_weg"); expect(await stand(a)).toMatchObject({ status: "verworfen", grund: expect.stringMatching(/^Automatisch zurückgezogen/) });
  });
  it("« plafond_aus », keine Angabe, ein anderer Schritt, ein anderer Stand, ein Mitarbeiter : abgelehnt ; die sieben wie bisher", async () => {
    const a = await auftrag("n2", LN), b = await auftrag("n3", "nk.schliessen"), c = await auftrag("n4", LN, "einspruch_frist"), s = await auftrag("n5", "dateien.fotoLoeschen");
    for (const [i, g] of [[a, "plafond_aus"], [a, null], [b, "fakt_weg"], [c, "fakt_weg"]]) expect(await code(halt("chefin", i, g))).toBe("22023"); expect(await code(halt("ma", a, "fakt_weg"))).toBe("42501"); expect((await stand(a)).status).toBe("faellig");
    await halt("chefin", s, "fakt_weg"); expect((await stand(s)).ergebnis.fakt_fehlt_seit).toBeTruthy();
    expect((await q("select has_function_privilege('anon', 'public.zwilling_auftrag_hebung_halt(uuid, text)', 'execute') a, has_function_privilege('authenticated', 'public.zwilling_fund_neu_gesten()', 'execute') b"))[0]).toEqual({ a: false, b: false });
  });
  it("die Beweisdatei für das TEST-Projekt : jeder Block sagt nur « ja » und lässt nichts stehen", async () => {
    const sql = fs.readFileSync("scripts/zwilling-loest-1224/ln-anfordern-test.sql", "utf8"), bloecke = sql.match(/^do \$b\$[\s\S]*?^end \$b\$;$/gm); expect(bloecke).toHaveLength(5);
    const vorher = (await q("select value from public.app_config where key = 'read_from'"))[0].value, n = (await q("select count(*)::int n from public.zwilling_auftraege"))[0].n;
    for (const [i, b] of bloecke.entries()) { const e = await W.exec(b).then(() => null, (x) => x); expect(String(e && e.message)).toMatch(new RegExp(`^BEWEIS ${i + 1} .*: ja`)); expect(e.message).not.toMatch(/NEIN|nicht geprüft/); }
    expect((await q("select value from public.app_config where key = 'read_from'"))[0].value).toEqual(vorher); expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(n);
  });
  it("Inverse zweimal : wie vorher, nichts gelöscht ; noch einmal hin : es geht wieder", async () => {
    const a = await auftrag("n6", LN), n = (await q("select count(*)::int n from public.zwilling_auftraege"))[0].n;
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8")); expect(await code(halt("chefin", a, "fakt_weg"))).toBe("22023");
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); await halt("chefin", a, "fakt_weg"); expect((await stand(a)).ergebnis.fakt_fehlt_seit).toBeTruthy(); expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(n);
  });
});
