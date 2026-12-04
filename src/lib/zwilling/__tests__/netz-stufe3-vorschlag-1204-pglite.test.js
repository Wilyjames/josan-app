// ============================================================
//  M10-A3 (04.12) — lot T14 : 20261204200320 LA PROPOSITION « ALLES AUF STUFE 3 AUSSER LOHN UND GELD »
//  (clé netz:stufe3_vorschlag_1204, AUS). Décision de la propriétaire (04.12) : « Tout au niveau 3, sauf la paie ;
//  l'argent ≤ 1 » ; appliquée par « Übernehmen » de la Leitung, versionnée, annulable. Le jumeau n'écrit jamais.
//  Monde : toutes les migrations + le modèle prod (fixture du 28.11 ; ids, noms, titres — aucune personne, aucune donnée
//  de paie) + des lignes de niveau INVENTÉES dans netz_motor_stufen ; les décisions du 02.12 appliquées.
//   ① AUS : 55000 avant toute lecture ; aucune fonction existante redéfinie
//   ② droits : 42501 hors Leitung ; 55000 sans la décision « tous les Abläufe »
//   ③ la lecture : la liste blanche (frei → 3), « bleibt » avec son motif (lohn, geld, neu, aus, kennung), le comptage,
//      la paie par étape (clé 200300) qui libère une étape non Lohn d'un Ablauf paie
//   ④ Übernehmen : 22023 motif, PT409 version / proposition, 55000 sans simulation ; avec simulation : UNE version,
//      les lignes à 3, la Lohn, l'argent, le 0 et la grundeinstellung intacts, la décision du 02.12 toujours en vigueur
//   ⑤ Zurücksetzen (chemin existant) : une version neuve, les lignes d'avant, sans simulation (descente), décision intacte
//   ⑥ objets et droits ; ⑦ inverse
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:stufe3_vorschlag_1204";
const PCLE = "netz:paie_schritt_1204";
const GCLE = "netz:geld_stufe1_1204";   // la paie par étape ne joue que sous la clé T0 (l'argent ≤ 1)
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200320_netz_stufe3_vorschlag.sql");
const INV = lies("supabase/rollback/20261204200320_netz_stufe3_vorschlag_inverse.sql");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const KENNUNG = "regel:0123abcd-4567";
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const lesen = () => als("chefin", "select public.netz_stufe3_vorschlag() r");
const zeilen = async () => (await q("select art, element, aktion, stufe from public.netz_motor_stufen order by art, element, aktion")).map((x) => `${x.art}|${x.element}|${x.aktion}|${x.stufe}`);
const grund = async () => (await eins(`select jsonb_build_object('w', public.netz_motor_werte() -> 'stufen_standard', 'm', public.netz_motor_werte() -> 'stufe_max',
  't', public.netz_motor_werte() -> 'testmodus', 'alles', public.netz_echt_alles_tx()) r`)).r;
const melden = async (p) => {
  const stand = (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s;
  return als("chefin", "select public.netz_steuerung_simulation_melden('{}'::jsonb, $1::jsonb, $2, $3::jsonb) r",
    [J(p.stufen), p.version, J({ verlauf_stand: stand, verlauf_tage: 28, banc: "T14" })]);
};
const ueber = (p, g, sim) => als("chefin", "select public.netz_stufe3_vorschlag_uebernehmen($1, $2, $3, $4) r", [p.stand, g, p.version, sim]);
let GELD = null;
const S = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(KEYS);
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PSCHRITTE(a))]);
  }
  await schalter({ [CLE]: "an" });
  S.vorEntscheidung = await lesen();
  await ohne(CLE);
  S.echt = (await eins("select public.netz_echt_anwenden() r")).r;
  await schalter({ "netz:echt_alles_1202": "an" });
  S.alles = (await eins("select public.netz_echt_alles_anwenden() r")).r;
  // un modele ajoute APRES l'Einstufung : jamais classe, donc neu
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('banc_t14_neu', 'Banc T14', 1,
    '[{"nr": 1, "funktion_id": "verwaltung", "titel": "Banc T14 Schritt"}]'::jsonb)`);
  const g = await eins(`select a.id || '#' || (s ->> 'nr') e from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
    where a.archiviert_am is null and public.netz_motor_schutz_element('schritt', a.id || '#' || (s ->> 'nr')) = 'geld' order by 1 limit 1`);
  GELD = g ? g.e : null;
  await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values
    ('schritt', 'abwesenheit_ersatz#2', 'alle', 1), ('schritt', 'abwesenheit_ersatz#1', 'alle', 1), ('ablauf', 'problem_baustelle', 'alle', 2),
    ('ablauf', 'vorschuss', 'erinnern', 0), ('signal', $1, 'alle', 1), ('ablauf', 'banc_t14_neu', 'alle', 1)
    ${GELD ? ", ('schritt', $2, 'weitergeben', 1)" : ""}`, GELD ? [KENNUNG, GELD] : [KENNUNG]);
  S.zeilen0 = await zeilen();
  S.grund0 = await grund();
  notiere(`[stufe3-vorschlag] étape d'argent du banc : ${GELD} ; lignes : ${S.zeilen0.join(" ; ")}`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS", () => {
  it("les deux RPC : 55000 avant toute lecture ; Übernehmen AUS n'écrit rien", async () => {
    expect(await lesen()).toMatch(/^55000 .*netz:stufe3_vorschlag_1204/);
    expect(await als("chefin", "select public.netz_stufe3_vorschlag_uebernehmen('x', 'Banc', 1, null) r")).toMatch(/^55000 .*netz:stufe3_vorschlag_1204/);
    expect(await als("ma", "select public.netz_stufe3_vorschlag() r")).toMatch(/^55000 /);
    expect(await zeilen()).toEqual(S.zeilen0);
  });
  it("aucune fonction existante n'est redéfinie par 20261204200320", async () => {
    const namen = [...MIG.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1]);
    expect(namen.sort()).toEqual(["netz_stufe3_grund", "netz_stufe3_vorschlag", "netz_stufe3_vorschlag_an", "netz_stufe3_vorschlag_plan", "netz_stufe3_vorschlag_uebernehmen"]);
    const base = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f < "20261204200320" && f.endsWith(".sql"))
      .map((f) => lies(`supabase/migrations/${f}`)).join("\n");
    for (const n of namen) expect(base.includes(`function public.${n}(`), n).toBe(false);
  });
});

describe("② droits", () => {
  it("42501 hors Leitung ; 55000 avant la décision « tous les Abläufe »", async () => {
    expect(S.vorEntscheidung).toMatch(/^55000 .*Entscheidung/);
    await schalter({ [CLE]: "an" });
    for (const k of ["ma", "ma2"]) expect(await als(k, "select public.netz_stufe3_vorschlag() r"), k).toMatch(/^42501 /);
    expect(await als("ma", "select public.netz_stufe3_vorschlag_uebernehmen('x', 'Banc', 1, null) r")).toMatch(/^42501 /);
    await ohne(CLE);
  });
});

describe("③ la lecture", () => {
  it("liste blanche, motifs, comptage ; la paie par étape libère abwesenheit_ersatz#2, jamais #1", async () => {
    await schalter({ [CLE]: "an" });
    const aus = await lesen();
    await schalter({ [PCLE]: "an", [GCLE]: "an" });
    const an = await lesen();
    await ohne(PCLE); await ohne(GCLE);
    await ohne(CLE);
    expect(typeof aus, String(aus)).toBe("object");
    expect(typeof an, String(an)).toBe("object");
    const key = (z) => `${z.art}|${z.element}|${z.aktion}`;
    const grundVon = (p, k) => (p.bleibt.find((z) => key(z) === k) || {}).grund;
    expect(aus.stufen.map(key)).toEqual(["ablauf|problem_baustelle|alle"]);
    expect(aus.stufen.every((z) => z.stufe === 3)).toBe(true);
    expect(aus.aenderungen).toEqual([{ art: "ablauf", element: "problem_baustelle", aktion: "alle", von: 2, auf: 3 }]);
    expect(grundVon(aus, "schritt|abwesenheit_ersatz#2|alle")).toBe("lohn");
    expect(grundVon(an, "schritt|abwesenheit_ersatz#1|alle")).toBe("lohn");
    expect(an.stufen.map(key).sort()).toEqual(["ablauf|problem_baustelle|alle", "schritt|abwesenheit_ersatz#2|alle"]);
    expect(grundVon(an, "ablauf|vorschuss|erinnern")).toBe("aus");
    expect(grundVon(an, "ablauf|banc_t14_neu|alle")).toBe("neu");
    expect(an.bleibt.find((z) => z.grund === "kennung")).toMatchObject({ art: "signal", element: null, stufe: 1 });
    if (GELD) expect(grundVon(an, `schritt|${GELD}|weitergeben`)).toBe("geld");
    expect(J(an).includes(KENNUNG)).toBe(false);
    expect(an.stand).toMatch(/^[0-9a-f]{32}$/);
    expect(an.stand).not.toBe(aus.stand);
    expect(an).toMatchObject({ an: true, schalter: { paie_schritt: true } });
    expect(an.zaehlung.schritte).toBeGreaterThan(200);
    expect(an.zaehlung.lohn).toBeLessThan(aus.zaehlung.lohn);
    expect(an.letzte).toBe(null);
    S.an = an;
    notiere(`[stufe3-vorschlag] ③ comptage AUS ${J(aus.zaehlung)} ; AN (paie par étape) ${J(an.zaehlung)}`);
    expect(await zeilen()).toEqual(S.zeilen0);   // la lecture n'écrit rien
  }, 300_000);
});

describe("④ Übernehmen", () => {
  it("22023 / PT409 / 55000 sans simulation ; puis UNE version, les lignes à 3, le reste intact", async () => {
    await schalter({ [CLE]: "an", [PCLE]: "an", [GCLE]: "an" });
    const p = await lesen();
    expect(await ueber(p, "  x ", null)).toMatch(/^22023 Grund/);
    expect(await ueber({ ...p, version: p.version - 1 }, "Banc T14", null)).toMatch(/^PT409 /);
    expect(await ueber({ ...p, stand: "0".repeat(32) }, "Banc T14", null)).toMatch(/^PT409 .*Vorschlag/);
    expect(await ueber(p, "Banc T14", null)).toMatch(/^55000 /);
    expect(await zeilen()).toEqual(S.zeilen0);
    const vAnzahl = (await eins("select count(*)::int n from public.netz_steuerung_versionen")).n;
    const m = await melden(p);
    expect(typeof m, String(m)).toBe("object");
    const r = await ueber(p, "Banc T14", m.simulation_id);
    expect(typeof r, String(r)).toBe("object");
    expect(r).toMatchObject({ version: p.version + 1, vorher: p.version, angehoben: 2 });
    expect((await eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(vAnzahl + 1 + (vAnzahl === 0 ? 1 : 0));
    const v = await eins("select art, grund, simulation_id from public.netz_steuerung_versionen where version = $1", [r.version]);
    expect(v).toMatchObject({ art: "anwenden", grund: "Stufe-3-Vorschlag: Banc T14", simulation_id: m.simulation_id });
    const z = await zeilen();
    expect(z).toContain("ablauf|problem_baustelle|alle|3");
    expect(z).toContain("schritt|abwesenheit_ersatz#2|alle|3");
    expect(z).toContain("schritt|abwesenheit_ersatz#1|alle|1");
    expect(z).toContain("ablauf|vorschuss|erinnern|0");
    expect(z).toContain(`signal|${KENNUNG}|alle|1`);
    expect(z).toContain("ablauf|banc_t14_neu|alle|1");
    if (GELD) expect(z).toContain(`schritt|${GELD}|weitergeben|1`);
    expect(await grund()).toEqual(S.grund0);
    expect(S.grund0.alles).toBe(true);
    const nach = await lesen();
    expect(nach.stufen).toEqual([]);
    expect(nach.letzte).toMatchObject({ version: r.version, vorher: p.version, gilt: true });
    expect(await ueber(nach, "Banc T14", m.simulation_id)).toMatch(/^22023 Keine Änderung/);
    S.r = r; S.p = p;
    await ohne(PCLE); await ohne(GCLE); await ohne(CLE);
  }, 300_000);
});

describe("⑤ Zurücksetzen : le chemin existant de la Steuerung", () => {
  it("une version neuve, les lignes d'avant, sans simulation ; décision du 02.12 et grundeinstellung intactes", async () => {
    await schalter({ [CLE]: "an", [PCLE]: "an", [GCLE]: "an" });
    const r = await als("chefin", "select public.netz_steuerung_zurueck($1, 'Stufe-3-Vorschlag: Zurücksetzen — Banc T14', null) r", [S.r.vorher]);
    expect(typeof r, String(r)).toBe("object");
    expect(r).toMatchObject({ version: S.r.version + 1, zurueck_auf: S.r.vorher, mit_simulation: false });
    expect(await zeilen()).toEqual(S.zeilen0);
    expect(await grund()).toEqual(S.grund0);
    const p = await lesen();
    expect(p.letzte).toMatchObject({ version: S.r.version, gilt: false });
    expect(p.stufen.length).toBe(2);
    await ohne(PCLE); await ohne(GCLE); await ohne(CLE);
  }, 300_000);
});

describe("⑥ objets et droits", () => {
  it("SECURITY DEFINER, search_path '' ; les deux RPC : authenticated ; les trois aides : service_role seul ; 0 DELETE", async () => {
    const d = async (f) => eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') au,
      has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
    for (const f of ["netz_stufe3_vorschlag()", "netz_stufe3_vorschlag_uebernehmen(text,text,integer,uuid)"]) expect(await d(f), f).toEqual({ d: true, c: ['search_path=""'], au: true, an: false, sr: true });
    for (const f of ["netz_stufe3_vorschlag_an()", "netz_stufe3_grund(text,text)", "netz_stufe3_vorschlag_plan()"]) expect(await d(f), f).toEqual({ d: true, c: ['search_path=""'], au: false, an: false, sr: true });
    for (const t of [MIG, INV]) {
      expect(t).not.toMatch(/\bdelete\s+from\b/i);
      expect(t).not.toMatch(/\b(truncate|drop\s+table)\b/i);
    }
    expect(MIG).not.toMatch(/public\.(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)[a-z_]*\b/i);
  });
});

describe("⑦ l'inverse", () => {
  it("55000 sous la clé ; AUS : les 5 fonctions tombent ; re-aller", async () => {
    await schalter({ [CLE]: "an" });
    let refus;
    await db.exec("begin");
    try { await db.exec(INV); } catch (e) { refus = `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
    await ohne(CLE);
    expect(refus).toMatch(/^55000 .*netz:stufe3_vorschlag_1204/);
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect((await eins("select count(*)::int n from pg_proc where proname like 'netz_stufe3%'")).n).toBe(0);
      await db.exec(MIG);
      expect((await eins("select count(*)::int n from pg_proc where proname like 'netz_stufe3%'")).n).toBe(5);
    } finally { await db.exec("rollback"); }
  });
});
