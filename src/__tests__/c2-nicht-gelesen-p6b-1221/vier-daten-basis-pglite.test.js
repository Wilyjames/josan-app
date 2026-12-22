// ============================================================
//  C2-NICHT-GELESEN P6b (22.12, compte 2) : le banc du compte 3 (src/modules/v2/zeit/__tests__/vier-daten-basis-1220-pglite.test.js, hors
//  suite) rejoué sur la migration mise en forme supabase/migrations/20261222130100_vier_daten_basis_1220.sql et son inverse (monde sans elle, puis aller).
//  n°105 · LOT 16 · concept:v2_vier_daten_basis_1220 (compte 3, 20.12.2026) — LA MIGRATION ÉCRITE (jamais posée par le lot),
//  jouée sous un vrai Postgres (PGlite, toutes les migrations du dépôt, puis le fichier du besoin) :
//   ① le fichier : aucun DELETE, aucun DROP à l'aller ; l'inverse rend zwilling_fakten_lesen de 20261219540000 au caractère près ;
//   ② après l'aller : chaque fait servi = celui d'avant + letzte_am, wirkung_am, gemeldet_am ; mêmes faits, même ordre ;
//      une ligne existante n'a ni wirkung_am ni gemeldet_am (rien d'inventé) ;
//   ③ le déclencheur : daten.wirkung_am / daten.gemeldet_am recopiés ; valeur illisible → colonne vide, écriture acceptée ;
//   ④ les droits : Mitarbeiter et anonyme refusés comme avant ; la table reste fermée au client ;
//   ⑤ inverse → la lecture d'avant à l'octet (champs retirés, colonnes retirées) ; re-aller passe.
//  Données INVENTÉES. Aucun nom de salarié, aucun montant.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";

const NAME = "20261222130100_vier_daten_basis_1220.sql";
const ALLER = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", NAME), "utf8");
const INVERSE = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261222130100_vier_daten_basis_1220_inverse.sql"), "utf8");
const ALT = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261219540000_zwilling_fakt_fuer_mich.sql"), "utf8");
const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const korpus = (s) => { const i = s.indexOf("create or replace function public.zwilling_fakten_lesen()"); const j = s.indexOf("grant execute on function public.zwilling_fakten_lesen()", i); return s.slice(i, s.indexOf("\n", j)); };

let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const lesen = async (wer = "chefin") => als(W, wer, async () => {
  const r = (await W.query("select public.zwilling_fakten_lesen() - 'gelesen_am' r")).rows[0].r;
  return { ...r, fakten: r.fakten.map(({ neu, ...f }) => f) };   // la sonnette « neu » change à la 1re lecture
});
const fakt = (id, daten = {}) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, objekt_art, titel, daten, schwere, inhaber, erste_am, letzte_am)
  values ($1, 'ereignis', 'banc_vier_daten', 'schicht', 'Schicht ohne Besetzung', $2::jsonb, 'orange', '{chefin}', '2026-12-14T07:00:00Z', '2026-12-15T09:30:00Z')`, [id, JSON.stringify(daten)]);
let VORHER;

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [NAME] });   // P6b : le monde SANS cette migration, puis l'aller ci-dessous
  await q(`insert into public.app_config (key, value) values ('read_from', '{"zwilling:ein_zustand_1213":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await fakt("banc:vier:1"); await fakt("banc:vier:2", { wirkung_am: "2026-12-13T23:00:00Z" });
  await lesen(); VORHER = await lesen();
  await W.exec(ALLER);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("aller : ni DELETE, ni DROP, ni TRUNCATE ; seule zwilling_fakten est modifiée ; aucune garde re-posée", () => {
    const c = ohneKommentar(ALLER);
    expect(c).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    expect([...c.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1])).toEqual(["public.zwilling_fakten", "public.zwilling_fakten"]);
    for (const g of ["zwilling_zustand_garde", "zwilling_verteil_profile", "zwilling_vertreten_von", "zwilling_fakten_melden"]) expect(c).not.toContain(`function public.${g}(`);
  });
  it("aller = le corps de 20261219540000 + trois champs, rien d'autre ; inverse = ce corps au caractère près", () => {
    const neu = korpus(ALLER).replace("'letzte_am', m.letzte_am, 'wirkung_am', m.wirkung_am, 'gemeldet_am', m.gemeldet_am, ", "");
    expect(neu).toBe(korpus(ALT));
    expect(korpus(INVERSE)).toBe(korpus(ALT));
  });
});

describe("② après l'aller : trois dates de plus, rien d'autre", () => {
  it("mêmes faits, même ordre, mêmes champs + letzte_am, wirkung_am, gemeldet_am", async () => {
    const n = await lesen();
    expect(n.fakten.map((f) => f.id)).toEqual(VORHER.fakten.map((f) => f.id));
    expect(n.fakten.map(({ letzte_am, wirkung_am, gemeldet_am, ...f }) => f)).toEqual(VORHER.fakten);
    expect({ ...n, fakten: null }).toEqual({ ...VORHER, fakten: null });
    const f1 = n.fakten.find((f) => f.id === "banc:vier:1");
    expect(Date.parse(f1.letzte_am)).toBe(Date.parse("2026-12-15T09:30:00Z"));
    expect(Date.parse(f1.erste_am)).toBe(Date.parse("2026-12-14T07:00:00Z"));
  });
  it("une ligne d'avant garde null (même si daten portait une date : rien de rejoué, rien d'inventé)", async () => {
    const n = await lesen();
    for (const f of n.fakten.filter((x) => x.id.startsWith("banc:vier:"))) { expect(f.wirkung_am).toBe(null); expect(f.gemeldet_am).toBe(null); }
  });
});

describe("③ le déclencheur", () => {
  it("daten.wirkung_am / gemeldet_am recopiés ; illisible → vide ; l'écriture passe", async () => {
    await fakt("banc:vier:3", { wirkung_am: "2026-12-13T23:00:00Z", gemeldet_am: "2026-12-14T06:15:00+01:00" });
    await fakt("banc:vier:4", { wirkung_am: "gestern", gemeldet_am: "" });
    const [a] = await q("select wirkung_am, gemeldet_am from public.zwilling_fakten where id = 'banc:vier:3'");
    expect(a.wirkung_am.toISOString()).toBe("2026-12-13T23:00:00.000Z");
    expect(a.gemeldet_am.toISOString()).toBe("2026-12-14T05:15:00.000Z");
    const [b] = await q("select wirkung_am, gemeldet_am from public.zwilling_fakten where id = 'banc:vier:4'");
    expect(b).toEqual({ wirkung_am: null, gemeldet_am: null });
    await q("update public.zwilling_fakten set daten = '{\"wirkung_am\":\"2026-12-10T08:00:00Z\"}'::jsonb where id = 'banc:vier:4'");
    const [c] = await q("select wirkung_am from public.zwilling_fakten where id = 'banc:vier:4'");
    expect(c.wirkung_am.toISOString()).toBe("2026-12-10T08:00:00.000Z");
    const n = await lesen();
    expect(Date.parse(n.fakten.find((f) => f.id === "banc:vier:3").wirkung_am)).toBe(Date.parse("2026-12-13T23:00:00Z"));
  });
  it("Berlin : le changement d'heure ne déplace pas l'instant", async () => {
    await fakt("banc:vier:5", { wirkung_am: "2026-10-25T02:30:00+01:00" });
    const [a] = await q("select wirkung_am from public.zwilling_fakten where id = 'banc:vier:5'");
    expect(a.wirkung_am.toISOString()).toBe("2026-10-25T01:30:00.000Z");
  });
});

describe("④ les droits ne bougent pas", () => {
  it("Mitarbeiter et anonyme : refusés ; la table et la fonction du déclencheur fermées au client", async () => {
    expect(await code(als(W, "ma", () => W.query("select public.zwilling_fakten_lesen()")))).toBe("42501");
    expect(await code(als(W, "anon", () => W.query("select public.zwilling_fakten_lesen()")))).toBe("42501");
    expect(await code(als(W, "chefin", () => W.query("select wirkung_am from public.zwilling_fakten")))).toBe("42501");
    expect(await code(als(W, "chefin", () => W.query("select public.zwilling_fakt_vier_daten_1220()")))).toBe("42501");
  });
});

describe("⑤ inverse puis re-aller", () => {
  it("inverse : la lecture d'avant (sans les trois champs), colonnes et déclencheur retirés ; re-aller passe", async () => {
    const mit = await lesen();
    await W.exec(INVERSE);
    const ohne = await lesen();
    expect(ohne.fakten).toEqual(mit.fakten.map(({ letzte_am, wirkung_am, gemeldet_am, ...f }) => f));
    expect(ohne.fakten.filter((f) => VORHER.fakten.some((v) => v.id === f.id))).toEqual(VORHER.fakten);
    expect(await q("select column_name from information_schema.columns where table_name = 'zwilling_fakten' and column_name in ('wirkung_am', 'gemeldet_am')")).toEqual([]);
    expect(await q("select tgname from pg_trigger where tgname = 'zwilling_fakt_vier_daten_1220'")).toEqual([]);
    await W.exec(ALLER);
    const wieder = await lesen();
    expect(wieder.fakten.map((f) => f.id)).toEqual(mit.fakten.map((f) => f.id));
    expect(wieder.fakten.every((f) => "wirkung_am" in f && f.wirkung_am === null)).toBe(true);   // les valeurs écrites avant l'inverse sont parties avec la colonne
  });
});
