// ============================================================
//  C14 (17.12.2026) · SÉCURITÉ ① — 20261217410000_c14_f2b_nur_service sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
//   ① le fichier : additif, RLS, aucune paie ; l'inverse n'efface aucune ligne ;
//   ② clé AUS : les gestes f2b rendent, pour chaque appelant, ce que rend le corps de 20261213700000 (inverse) ; journal vide ;
//   ③ clé AN : Geschäftsführung et tout compte → { fehler: "42501" }, aucun corps touché, refus journalisé ; service_role :
//      les greffes posées puis retirées, chaque geste tracé « erlaubt » ;
//   ④ inverse : corps de 700000 à l'octet, fonctions c14_f2b_* retirées, journal conservé.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DATEI = "20261217410000_c14_f2b_nur_service.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const CLE = "sicherheit:f2b_nur_service_1217";
const AN_F2B = { "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_1213": "an" };
const GESTEN = ["public.zwilling_f2b_anwenden()", "public.zwilling_f2b_zurueck()"];
const GEGREFFT = ["public.netz_motor_ticken()", "public.zwilling_szenario_rechnen(text,jsonb)", "public._fz_tuev_soll(jsonb,timestamp with time zone,boolean)"];
let W;
const HIER = {};
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const def = async (fn) => (await q("select pg_get_functiondef(to_regprocedure($1)) d", [fn]))[0].d;
const journal = async () => q("select punkt, geste, wer, rolle, ergebnis, detail from public.sicherheit_journal_1217 order by id");
async function als(k, sql) {
  await W.exec("begin");
  try {
    if (k === "service") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "service_role" })]); await W.exec("set local role service_role"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); }
    const r = (await q(sql))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
/** La même suite de gestes, chaque fois : clés f2b éteintes puis allumées, appelants chefin, ma, service. */
async function suite() {
  const out = [];
  await q("update public.app_config set value = value - 'zwilling:leitstand_voll_1213' - 'zwilling:fristen_wirken_1213' where key = 'read_from'");
  out.push(await als("chefin", "select public.zwilling_f2b_anwenden() r"));
  await schalter(AN_F2B);
  for (const k of ["ma", "chefin", "service"]) {
    out.push(await als(k, "select public.zwilling_f2b_anwenden() r"));
    out.push(await als(k, "select public.zwilling_f2b_zurueck() r"));
  }
  for (const fn of GEGREFFT) out.push(await def(fn));
  return out;
}

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [DATEI] });
  for (const fn of [...GESTEN, ...GEGREFFT]) HIER[fn] = await def(fn);
  await W.close();
  W = await weltAufbauen();
}, 1200000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS sur le journal, aucune paie ; l'inverse n'efface aucune ligne", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|truncate)\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|policy|column)\b/i);
    expect(code).toContain("alter table public.sicherheit_journal_1217 enable row level security");
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect(INV).not.toMatch(/\b(delete\s+from|truncate|drop\s+table)\b/i);
  });
});

describe("sicherheit:f2b_nur_service_1217", () => {
  let hier;
  it("② clé AUS : chaque appelant reçoit ce que rend le corps de 700000 ; journal vide", async () => {
    await ohne(CLE);
    hier = await suite();
    expect(hier[0]).toBe("55000");
    expect(hier[1]).toBe("42501");                        // ma
    expect(hier[3].gesetzt).toHaveLength(12);             // chefin, comme hier
    expect(hier[5].gesetzt).toHaveLength(12);             // service, après le retour de chefin
    expect(await journal()).toEqual([]);
    await W.exec(INV);
    expect(await suite()).toEqual(hier);
    await W.exec(MIG);
    expect(await suite()).toEqual(hier);
    expect(await journal()).toEqual([]);
    for (const fn of GEGREFFT) expect(await def(fn), fn).toBe(HIER[fn]);
  });

  it("③ clé AN : seule la voie service_role réécrit ; tout autre appelant refusé et journalisé, aucun corps touché", async () => {
    await schalter({ ...AN_F2B, [CLE]: "an" });
    for (const k of ["chefin", "ma"]) for (const g of ["anwenden", "zurueck"]) {
      const r = await als(k, `select public.zwilling_f2b_${g}() r`);
      expect(r.fehler, `${k}/${g}`).toBe("42501");
      expect(r.text).toMatch(/service_role/);
    }
    for (const fn of GEGREFFT) expect(await def(fn), fn).toBe(HIER[fn]);
    let j = await journal();
    expect(j).toHaveLength(4);
    expect(j.every((x) => x.punkt === "f2b" && x.ergebnis === "abgelehnt" && x.rolle === "authenticated")).toBe(true);
    expect(j.map((x) => x.wer)).toEqual([KONTEN.chefin.sub, KONTEN.chefin.sub, KONTEN.ma.sub, KONTEN.ma.sub]);
    const a = await als("service", "select public.zwilling_f2b_anwenden() r");
    expect(a.gesetzt).toHaveLength(12);
    expect(await def(GEGREFFT[0])).not.toBe(HIER[GEGREFFT[0]]);
    expect((await als("chefin", "select public.zwilling_f2b_zurueck() r")).fehler).toBe("42501");
    expect(await def(GEGREFFT[0])).not.toBe(HIER[GEGREFFT[0]]);   // la GF ne retire pas non plus
    const z = await als("service", "select public.zwilling_f2b_zurueck() r");
    expect(z.entfernt).toHaveLength(12);
    for (const fn of GEGREFFT) expect(await def(fn), fn).toBe(HIER[fn]);
    j = await journal();
    expect(j).toHaveLength(7);
    expect(j[4]).toMatchObject({ geste: "anwenden", ergebnis: "erlaubt", rolle: "service_role", wer: null });
    expect(j[4].detail.marken).toEqual(a.gesetzt);
    expect(j[5]).toMatchObject({ geste: "zurueck", ergebnis: "abgelehnt", wer: KONTEN.chefin.sub });
    expect(j[6]).toMatchObject({ geste: "zurueck", ergebnis: "erlaubt" });
    expect(j[6].detail.marken).toEqual(z.entfernt);
    // le client ne lit pas le journal
    expect(await als("chefin", "select count(*)::int r from public.sicherheit_journal_1217")).toBe("42501");
  });

  it("④ inverse : corps de 700000 à l'octet, fonctions c14_f2b_* retirées, journal conservé", async () => {
    await W.exec(INV);
    for (const fn of GESTEN) expect(await def(fn), fn).toBe(HIER[fn]);
    for (const f of ["c14_f2b_garde(text)", "c14_f2b_abgelehnt()", "c14_f2b_spur(text,jsonb)", "c14_f2b_nur_service_an()"]) {
      expect((await q("select to_regprocedure($1) is null x", [`public.${f}`]))[0].x, f).toBe(true);
    }
    expect(await journal()).toHaveLength(7);
    // clé encore AN, mais le corps d'hier : la GF repasse
    expect((await als("chefin", "select public.zwilling_f2b_anwenden() r")).gesetzt).toHaveLength(12);
    expect((await als("chefin", "select public.zwilling_f2b_zurueck() r")).entfernt).toHaveLength(12);
    await W.exec(MIG);
    expect(await journal()).toHaveLength(7);
  });
});
