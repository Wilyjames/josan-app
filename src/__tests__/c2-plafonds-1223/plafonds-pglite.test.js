// ============================================================
//  C2-PLAFONDS (23.12.2026) — 20261223158000 dans le monde PGlite (toutes les migrations) : relever ce qui attend, rendre ce qui ne part pas,
//  droits, clé AUS, niveau réglé, paie, inverse puis re-aller. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";

const N = "20261223158000_zwilling_plafonds_1223", lies = (p) => fs.readFileSync(p, "utf8");
const K = "zwilling:plafonds_1223", FOTO = "dateien.fotoLoeschen";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const rufe = async (wer, sql, p) => (await als(W, wer, () => W.query(`select ${sql} r`, p))).rows[0].r;
const auftrag = async (schluessel, { geste = FOTO, stufe = 3, status = "wartet_ja", ablauf = "D9.probe", bis = null } = {}) =>
  (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, einspruch_bis) values ($1, $2, $3, $4, $5, $6) returning id", [schluessel, geste, ablauf, stufe, status, bis]))[0].id;
const stand = async (id) => (await q("select status, stufe, grund, ergebnis, entschieden_von, einspruch_bis > now() + interval '23 hours' as frist from public.zwilling_auftraege where id = $1", [id]))[0];
const heben = (wer, k) => rufe(wer, "public.zwilling_auftraege_heben($1::text[])", [k]);
const halt = (wer, id, grund) => rufe(wer, "public.zwilling_auftrag_hebung_halt($1, $2)", [id, grund]);
const regler = (ablauf, stufe) => q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', $1, 'alle', $2) on conflict do nothing", [ablauf, stufe]);

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an", "zwilling:ein_zustand_1213": "an", "fix:nur_hauptprofil_1213": "an" });
  await regler("D9.probe", 2);   // le Regler du Netz : 2 → niveau 4
  await regler("D9.drei", 1);    // 1 → niveau 2
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223158000", () => {
  it("clé AUS : refusé ; AN : seuls les gestes relevés, au niveau 3, sans décision, réglés sur 4, hors paie, reçoivent 24 h", async () => {
    const ja = await auftrag("p1"), fremd = await auftrag("p2", { geste: "nk.bewerten" }), nein = await auftrag("p3", { status: "abgelehnt" }), tief = await auftrag("p4", { ablauf: "D9.drei" }), lohn = await auftrag("p5", { ablauf: "D1.lohn.probe" });
    const alle = ["p1", "p2", "p3", "p4", "p5"];
    expect(await code(heben("chefin", alle))).toBe("55000"); expect((await stand(ja)).status).toBe("wartet_ja");
    await schalter({ [K]: "an" }); await regler("D1.lohn.probe", 2);
    expect(await heben("verwaltung", alle)).toEqual({ gehoben: 1 });
    expect(await stand(ja)).toMatchObject({ status: "einspruch_frist", stufe: 4, frist: true, entschieden_von: null });
    for (const [x, s] of [[fremd, "wartet_ja"], [nein, "abgelehnt"], [tief, "wartet_ja"], [lohn, "wartet_ja"]]) expect((await stand(x)).status).toBe(s);
    expect(await heben("verwaltung", alle)).toEqual({ gehoben: 0 });
  });
  it("« fakt_weg » : noté d'abord, retiré avec sa raison 24 h plus tard ; le fait revenu, l'ordre attend de nouveau", async () => {
    const a = await auftrag("w1", { stufe: 4, status: "faellig" });
    await halt("chefin", a, "fakt_weg"); expect(await stand(a)).toMatchObject({ status: "faellig", ergebnis: { fakt_fehlt_seit: expect.any(String) } });
    await halt("chefin", a, "fakt_weg"); expect((await stand(a)).status).toBe("faellig");
    await q("update public.zwilling_auftraege set ergebnis = jsonb_build_object('fakt_fehlt_seit', now() - interval '25 hours') where id = $1", [a]);
    await halt("chefin", a, "fakt_weg");
    expect(await stand(a)).toMatchObject({ status: "verworfen", ergebnis: { selbst_zu: "fakt_weg" }, entschieden_von: null, grund: expect.stringMatching(/^Automatisch zurückgezogen/) });
    expect(await rufe("chefin", "public.zwilling_auftraege_gesehen($1::text[])", [["w1"]])).toMatchObject({ zurueck: 1 }); expect((await stand(a)).status).toBe("wartet_ja");
  });
  it("« plafond_aus » : une question de nouveau, seulement clé AUS ; autre geste, autre état, autre raison : refusés", async () => {
    const a = await auftrag("x1", { stufe: 4, status: "faellig" }), b = await auftrag("x2", { geste: "nk.schliessen", stufe: 4, status: "faellig" }), c = await auftrag("x3", { stufe: 4, status: "einspruch_frist" });
    expect(await code(halt("chefin", a, "plafond_aus"))).toBe("22023");
    for (const [i, g] of [[b, "fakt_weg"], [c, "fakt_weg"], [a, "sonst"]]) expect(await code(halt("chefin", i, g))).toBe("22023");
    await schalter({ [K]: "aus" }); await halt("chefin", a, "plafond_aus"); expect(await stand(a)).toMatchObject({ status: "wartet_ja", stufe: 3 });
  });
  it("droits : ni un salarié, ni un visiteur ; inverse : ce qui n'est pas parti redevient une question, puis re-aller", async () => {
    await schalter({ [K]: "an" }); expect(await code(heben("ma", ["p1"]))).toBe("42501");
    const r = await q("select has_function_privilege('anon', 'public.zwilling_auftraege_heben(text[])', 'execute') a, has_function_privilege('anon', 'public.zwilling_auftrag_hebung_halt(uuid, text)', 'execute') b"); expect(r[0]).toEqual({ a: false, b: false });
    const a = await auftrag("r1", { stufe: 4, status: "faellig" }), fertig = await auftrag("r2", { stufe: 4, status: "ausgefuehrt" }), n = (await q("select count(*)::int n from public.zwilling_auftraege"))[0].n;
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/rollback/${N}_inverse.sql`));
    expect(await stand(a)).toMatchObject({ status: "wartet_ja", stufe: 3 }); expect((await stand(fertig)).status).toBe("ausgefuehrt");
    expect((await q("select to_regprocedure('public.zwilling_auftraege_heben(text[])') f"))[0].f).toBe(null);
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(n);
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${N}.sql`)); expect(await heben("chefin", ["r1"])).toEqual({ gehoben: 1 });
  });
});
