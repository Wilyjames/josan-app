// ============================================================
//  C6 (17.12.2026) · 20261217100000_zwilling_einheitlich_ensemble (PGlite, arbre entier, carte de clés de la prod).
//   ① clé AN = clé AUS (avec ou sans regler_schnell_1216) : zwilling_autonomie_einheitlich rend EXACTEMENT la même chose,
//      sans Stufe, puis avec des Stufen du Netz et une Stufe posée par la Leitung ;
//   ② clé AN : moins de temps (médiane de 5 ; chiffres dans C6_MESSUNG si posée) ;
//   ③ l'inverse remet le corps de 20261216100200 (au caractère) et retire la fonction de clé.
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const J = (x) => JSON.stringify(x);
const NEU = "zwilling:einheitlich_ensemble_1217";
const S16 = "zwilling:regler_schnell_1216";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const einheitlich = async () => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q("select public.zwilling_autonomie_einheitlich() r"))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r, ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const VARIANTEN = { aus: { [NEU]: "aus", [S16]: "aus" }, s16: { [NEU]: "aus", [S16]: "an" }, neu: { [NEU]: "an", [S16]: "aus" }, beide: { [NEU]: "an", [S16]: "an" } };
const alle = async () => { const o = {}; for (const [k, v] of Object.entries(VARIANTEN)) { await karte(v); o[k] = J((await einheitlich()).r); } return o; };

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("einheitlich ensembliste", () => {
  it("① même sortie, sans Stufe puis avec Stufen du Netz et une Stufe posée", async () => {
    let o = await alle();
    expect(o.aus).not.toMatch(/fehler/);
    expect(JSON.parse(o.aus).zeilen.length).toBe(1535);
    for (const k of ["s16", "neu", "beide"]) expect(o[k], k).toBe(o.aus);
    const modelle = await q("select a.element, a.katalog_id from public.zwilling_anker a where a.art = 'modell' order by a.element limit 4");
    for (const [i, m] of modelle.entries()) await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', $1, 'alle', $2) on conflict do nothing", [m.element, i % 4]);
    await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, 2) on conflict do nothing", [modelle[0].katalog_id]).catch(() => null);
    o = await alle();
    const z = JSON.parse(o.aus).zeilen;
    expect(z.some((x) => x.quelle === "netz")).toBe(true);
    for (const k of ["s16", "neu", "beide"]) expect(o[k], k).toBe(o.aus);
  }, 900000);
  it("② clé AN plus rapide (médiane de 5)", async () => {
    const zeit = async (v) => { await karte(v); const t = []; for (let i = 0; i < 5; i++) t.push((await einheitlich()).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = { aus: await zeit(VARIANTEN.aus), s16: await zeit(VARIANTEN.s16), neu: await zeit(VARIANTEN.neu) };
    if (process.env.C6_MESSUNG) fs.writeFileSync(process.env.C6_MESSUNG, J(m));
    expect(m.neu).toBeLessThan(m.aus);
    expect(m.neu).toBeLessThan(m.s16);
  }, 900000);
  it("③ l'inverse : corps de 20261216100200, fonction de clé retirée", async () => {
    const src = fs.readFileSync("supabase/migrations/20261216100200_zwilling_regler_schnell.sql", "utf8");
    const i = src.indexOf("create or replace function public.zwilling_autonomie_einheitlich()");
    const a = src.indexOf("$$", i) + 2; const korpus = src.slice(a, src.indexOf("$$", a));
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261217100000_zwilling_einheitlich_ensemble_inverse.sql", "utf8")));
    const p = (await q("select prosrc from pg_proc where proname = 'zwilling_autonomie_einheitlich'"))[0].prosrc;
    expect(p).toBe(korpus);
    expect((await q("select count(*)::int n from pg_proc where proname = 'zwilling_einheitlich_ensemble_an'"))[0].n).toBe(0);
  });
});
