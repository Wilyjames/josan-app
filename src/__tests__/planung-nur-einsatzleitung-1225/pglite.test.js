// COORD (25.12.2026) · 20261224019800 (PGlite, données inventées) : la planification ne part jamais seule, l'Einsatzleitung dit Ja ; le reste comme hier ; l'inverse rend les niveaux.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../m2-s-droits/_welt.js";

const F = "20261224019800_planung_nur_einsatzleitung_1225", lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8"), HIN = lies(`migrations/${F}.sql`), ZURUECK = lies(`rollback/${F}_inverse.sql`);
const PLAN = "unterkunft.ablauf.zuordnung", ANDER = "D4.dateien.dokumentArchiv", LOHN = "DL.lohn.vorschussAbziehen", URLAUB = "D1.abwesenheit.entscheiden", F2 = "20261224019900_planung_lohn_nebenan_1225", HIN2 = lies(`migrations/${F2}.sql`), ZURUECK2 = lies(`rollback/${F2}_inverse.sql`), K = "planung:nur_einsatzleitung_1225";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const wirksam = async (a, k = null, d = null) => (await q("select public.vernetzung_stufe($1, null, $2, $3, null, 0) r", [a, k, d]))[0].r;
const garde = async (wer, ablauf) => (await q("select public.zwilling_ja_darf_fuer($1, $2, null, 'x') d, public.zwilling_ja_satz($2, null, 'x') s", [KONTEN[wer].sub, ablauf]))[0];
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec(lies("rollback/20261224020800_ja_beim_fach_1225_inverse.sql")); await W.exec(lies("rollback/20261224020700_auto_nur_wenn_gewollt_1225_inverse.sql"));   // 020700 (3 ist der Standard, keine Decke mehr) hat ihren eigenen Versuch
  await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "zwilling:regler_1213": "an", "fix:autonomie_ohne_deckel_1221": "an" });
  await q("insert into public.zwilling_katalog (id, domaene, modul, bildschirm, eintrag, art, profile, profile_vorschlag, herkunft) values ('aaaa000001','ressourcen','fuhrpark','x','x','aktion','{}','{}','vorschlag'), ('aaaa000003','ressourcen','fuhrpark','x','x','meldung','{}','{}','vorschlag'), ('aaaa000002','zentral','legacy/App.jsx (Lohn)','x','x','aktion','{}','{}','vorschlag'), ('aaaa000004','personal','verwaltung','x','x','aktion','{}','{}','vorschlag')");
  await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ('aaaa000001',4), ('aaaa000003',4), ('aaaa000002',4), ('aaaa000004',4)");
  for (const a of [PLAN, ANDER, LOHN, URLAUB]) await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 4, 'eigen') on conflict (ablauf_id) do update set stufe = 4", [a]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224019800 · Planung nur als Vorschlag, nur die Einsatzleitung", () => {
  it("Schlüssel aus : wie gestern", async () => { expect((await wirksam(PLAN)).wirksam).toBe(4); expect((await garde("fuhrpark", PLAN)).d).toBe(true); });
  it("Schlüssel an : Planung höchstens 3, auch mit alter Zeile 4 ; anderes bleibt", async () => {
    await schalter({ [K]: "an" });
    expect(await wirksam(PLAN)).toMatchObject({ wirksam: 3, deckel_quelle: "nur_vorschlag", ohne_einspruch: false }); expect((await wirksam(null, "aaaa000001")).wirksam).toBe(3);
    expect((await wirksam(LOHN, null, "lohn")).wirksam).toBeLessThanOrEqual(3); expect((await wirksam(LOHN)).wirksam).toBeLessThanOrEqual(3); expect((await wirksam(null, "aaaa000002")).wirksam).toBeLessThanOrEqual(3);
    expect((await wirksam(URLAUB)).wirksam).toBe(3); expect((await garde("verwaltung", URLAUB)).d).toBe(true);   // 019900 : Vorschlag, das Ja bleibt bei der Verwaltung
    expect((await wirksam(ANDER)).wirksam).toBe(4); expect((await wirksam(null, "aaaa000004")).wirksam).toBe(4); expect((await wirksam(null, "aaaa000003")).wirksam).toBe(4);
    expect(await q("select public.zwilling_autonomie_grenze('aaaa000001') a, public.zwilling_autonomie_grenze('aaaa000004') b")).toEqual([{ a: 3, b: 4 }]);
  });
  it("Ja zur Planung : Einsatzleitung und Administrator ; alle anderen lesen, wer entscheidet", async () => {
    for (const w of ["einsatzleiter", "master"]) expect((await garde(w, PLAN)).d, w).toBe(true);
    for (const w of ["chefin", "teamleiter", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "verwaltung", "lnb"]) expect(await garde(w, PLAN), w).toEqual({ d: false, s: "Das entscheidet: Einsatzleitung." });
    for (const w of ["chefin", "fuhrpark", "lnb"]) expect((await garde(w, ANDER)).d, w).toBe(true);
    for (const w of ["chefin", "lohn"]) expect((await garde(w, LOHN)).d, w).toBe(true);   // die Lohn-Regel von gestern
  });
  it("020300 : ausgeben, was schon geplant ist, sagt das Fach ; nie allein", async () => {
    expect((await garde("material", "material.ablauf.ausgabe")).d).toBe(true); expect((await garde("material", "D1.app.materialPlanen")).d).toBe(false);
    const alle = (await q("select ablauf_id a from public.zwilling_ablauf_domaene where ablauf_id in ('material.ablauf.ausgabe','material.ablauf.miete','unterkunft.ablauf.haus')")).map((z) => z.a); expect(alle).toHaveLength(3);
    expect(await q("select bool_and(public.zwilling_nur_vorschlag(x, null, null)) b from unnest($1::text[]) x", [alle])).toEqual([{ b: true }]);
  });
  it("der Server weist das Ja ab, nicht nur der Schirm", async () => {
    const id = (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status) values ('t:1','x',$1,null,'{}'::jsonb,3,'wartet_ja') returning id", [PLAN]))[0].id;
    const ja = (w) => als(W, w, async () => { await W.query("reset role"); return W.query("select public.vernetzung_auftrag_schritt($1, array['wartet_ja'], 'faellig', null, null)", [id]); }).then(() => "ok", (e) => e.message);
    for (const w of ["fuhrpark", "chefin"]) expect(await ja(w), w).toBe("Das entscheidet: Einsatzleitung."); expect(await ja("einsatzleiter")).toBe("ok");   // die innere Tür, durch die jedes Ja geht
  });
  it("noch einmal gespielt : die Zeilen 4 gehen auf 3, der Wert davor ist notiert ; zurück : wieder 4 ; und wieder hin", async () => {
    const st = async () => [(await q("select katalog_id, stufe from public.zwilling_autonomie where katalog_id like 'aaaa00000%' order by 1")).map((z) => z.stufe), (await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [PLAN]))[0].stufe];
    await W.exec(HIN2); expect(await st()).toEqual([[3, 3, 4, 4], 3]); expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [URLAUB]))[0].stufe).toBe(3);
    await W.exec(ZURUECK2); await W.exec(ZURUECK2); expect(await st()).toEqual([[4, 4, 4, 4], 4]); expect((await wirksam(URLAUB)).wirksam).toBe(4); await W.exec(HIN); expect(await st()).toEqual([[3, 3, 4, 4], 3]);
    await W.exec(ZURUECK); expect(await st()).toEqual([[4, 4, 4, 4], 4]); expect((await wirksam(PLAN)).wirksam).toBe(4);
    await W.exec(ZURUECK); await W.exec(HIN); await W.exec(HIN2); expect(await st()).toEqual([[3, 3, 4, 4], 3]);
  });
});
