// AUDIT 22.12 — zwilling_frist « kunde » (20261222181000) et zwilling_faelle_vier_wochen (20261222181100) dans l'arbre entier des
//  migrations : droits, clés, bornes, lecture seule, inverses rejouées. Cas inventés ; rien ne sort du banc.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { weltAufbauen, KONTEN } from "../../../../../../__tests__/m2-s-droits/_welt.js";

let W;
const J = JSON.stringify, K = "fix:frist_kunde_1222";
const an = (k, v) => W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J({ [k]: v })]);
async function als(wer, sql, p = [], behalten = false) {
  await W.exec("begin"); let gut = false;
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J(wer ? { sub: KONTEN[wer].sub, role: "authenticated" } : { role: "anon" })]);
    await W.exec(`set local role ${wer ? "authenticated" : "anon"}`);
    const r = (await W.query(sql, p)).rows[0].r; gut = behalten; return r;
  } finally { await W.exec(gut ? "commit" : "rollback"); }
}
const setzen = (portee, ref, wert, wer = "chefin") => als(wer, "select public.zwilling_frist_setzen('objektiv', 'ln_3t', $1, $2, $3, 'werktage', 'Banc') r", [portee, ref, wert], true);
const faelle = (wer = "chefin") => als(wer, "select public.zwilling_faelle_vier_wochen() r");
const code = (p) => p.then(() => "durch", (e) => e.code);
const lies = (d) => readFileSync(new URL(`../../../../../../../supabase/${d}`, import.meta.url), "utf8");
const zeilen = async () => (await W.query("select portee, portee_ref, wert::float w, aktiv from public.zwilling_frist where element = 'ln_3t' order by portee")).rows;
let nr = 0;
const fall = (regel, inhaber, vor, zuNach = null) => W.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, inhaber, offen, erste_am, geschlossen_am)
  values ($1, 'kompass', 'banc', $2, 'Geheimer Titel', $3::text[], $5::numeric is null, now() - make_interval(days => $4), case when $5::numeric is null then null else now() - make_interval(days => $4) + make_interval(hours => $5::int) end)`, [`kompass:audit_${nr += 1}`, regel, inhaber, vor, zuNach]);

beforeAll(async () => {
  W = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:fristen_wirken_1213", "planspiel:plan_konzept_1222"]) await an(k, "an");
  await W.exec("delete from public.zwilling_fakten");
  await fall("ln_fehlt", ["lnb", "qm"], 3); await fall("ln_fehlt", ["lnb"], 60); await fall("ln_fehlt", ["lnb"], 10, 4); await fall("ln_fehlt", ["lnb"], 9, 8); await fall("beleg_fehlt", ["kraftstoff"], 50, 5);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("zwilling_frist_setzen : la portée « kunde »", () => {
  it("clé AUS : refusée comme hier ; les trois portées d'hier passent", async () => {
    expect(await code(setzen("kunde", "Kunde X", 4))).toBe("22023");
    expect(await setzen("firma", "", 5)).toMatchObject({ wert: 5, portee: "firma" }); expect(await setzen("projekt", "Baustelle B", 2)).toMatchObject({ wert: 2, portee: "projekt" });
  });
  it("clé AN : posée, rendue telle quelle, écrite au Verlauf, lue par l'app ; l'enlever marche même clé AUS", async () => {
    await an(K, "an");
    expect(await setzen("kunde", "Kunde X", 4)).toMatchObject({ wert: 4, einheit: "werktage", portee: "kunde", portee_ref: "Kunde X" });
    expect((await W.query("select ziel, nachher from public.zwilling_regler_verlauf order by am desc limit 1")).rows[0]).toEqual({ ziel: "objektiv:ln_3t@kunde:Kunde X", nachher: { wert: 4, einheit: "werktage" } });
    expect((await als("chefin", "select public.zwilling_fristen_wirksam() r")).fristen.filter((f) => f.portee === "kunde")).toHaveLength(1);
    await an(K, "aus"); await setzen("kunde", "Kunde X", null); expect((await zeilen()).find((z) => z.portee === "kunde").aktiv).toBe(false);
    await an(K, "an");
  });
  it("droits et bornes inchangés", async () => {
    expect(await code(setzen("kunde", "Kunde X", 4, "lnb"))).toBe("42501"); expect(await code(setzen("kunde", "", 4))).toBe("22023"); expect(await code(setzen("kunde", "x".repeat(201), 4))).toBe("22023"); expect(await code(setzen("stadt", "Kunde X", 4))).toBe("22023");
  });
  it("inverse deux fois : le corps d'hier à l'octet, les lignes de client gardées et inactives ; la migration se repose", async () => {
    const koerper = async () => (await W.query("select prosrc p from pg_proc where proname = 'zwilling_frist_setzen'")).rows.map((x) => x.p), neu = await koerper();
    await setzen("kunde", "Kunde X", 4);
    for (let i = 0; i < 2; i += 1) await W.exec(lies("rollback/20261222181000_frist_kunde_1222_inverse.sql"));
    const alt = await koerper(); expect(alt).toHaveLength(1); expect(lies("migrations/20261213090000_zwilling_regler.sql")).toContain(alt[0]);
    expect((await zeilen()).find((z) => z.portee === "kunde")).toMatchObject({ w: 4, aktiv: false }); expect(await code(setzen("kunde", "Kunde X", 4))).toBe("22023"); expect(await setzen("firma", "", 6)).toMatchObject({ wert: 6 });
    await W.exec(lies("migrations/20261222181000_frist_kunde_1222.sql")); expect(await koerper()).toEqual(neu); expect(await setzen("kunde", "Kunde X", 3)).toMatchObject({ wert: 3 });
  });
});
describe("zwilling_faelle_vier_wochen", () => {
  it("ouverts, nés en quatre semaines, durée médiane ; rien de nominatif", async () => {
    const r = await faelle(); expect(r.profil.lnb).toEqual({ offen: 2, neu: 3, median_h: 6 }); expect(r.profil.qm).toEqual({ offen: 1, neu: 1, median_h: null }); expect(r.regel).toEqual({ ln_fehlt: { offen: 2, neu: 3, median_h: 6 } });
    expect(Object.keys(r).sort()).toEqual(["gemessen_am", "profil", "regel", "seit", "tage"]); expect(J(r)).not.toMatch(/Geheim|audit_/);
  });
  it("droits, clé", async () => {
    expect(await code(faelle("lnb"))).toBe("42501"); expect(await code(faelle(null))).toBe("42501");
    await an("planspiel:plan_konzept_1222", "aus"); expect(await code(faelle())).toBe("55000"); await an("planspiel:plan_konzept_1222", "an");
  });
  it("inverse deux fois, puis la migration de nouveau", async () => {
    const da = async () => (await W.query("select count(*)::int n from pg_proc where proname = 'zwilling_faelle_vier_wochen'")).rows[0].n;
    for (let i = 0; i < 2; i += 1) await W.exec(lies("rollback/20261222181100_plan_regler_faelle_1222_inverse.sql")); expect(await da()).toBe(0);
    await W.exec(lies("migrations/20261222181100_plan_regler_faelle_1222.sql")); expect(await da()).toBe(1);
  });
});
