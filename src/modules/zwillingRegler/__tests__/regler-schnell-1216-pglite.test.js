// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, A4) — 20261216100200_zwilling_regler_schnell (PGlite, arbre entier).
//   ① clé AUS ou AN : zwilling_autonomie_einheitlich rend EXACTEMENT la même chose (sans Stufen, avec des Stufen du Netz
//      et une Stufe posée par la Leitung), autopilote éteint puis allumé ; zwilling_netz_stufe idem
//   ② clé AN : moins de temps (mesuré, chiffres dans la sortie du banc) ; l'inverse remet les corps de 20261213140000
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:regler_schnell_1216";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const einheitlich = () => als("chefin", "select public.zwilling_autonomie_einheitlich() r");
const netzAlle = async () => (await q("select jsonb_agg(public.zwilling_netz_stufe(k.id) order by k.id) r from public.zwilling_katalog k"))[0].r;
const vergleich = async () => {
  await ohne(CLE);
  const aus = await einheitlich(); const naus = await netzAlle();
  await schalter({ [CLE]: "an" });
  const an = await einheitlich(); const nan = await netzAlle();
  await ohne(CLE);
  return { aus, an, naus, nan };
};

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "zwilling:leitstand_voll_1213": "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① même sortie", () => {
  it("sans Stufe, puis avec des Stufen du Netz et une Stufe posée, autopilote éteint puis allumé", async () => {
    let v = await vergleich();
    expect(Array.isArray(v.aus.zeilen) && v.aus.zeilen.length).toBeGreaterThan(1000);
    expect(v.an).toEqual(v.aus);
    expect(v.nan).toEqual(v.naus);
    const modelle = (await q("select a.element, a.katalog_id from public.zwilling_anker a where a.art = 'modell' order by a.element limit 3"));
    expect(modelle.length).toBeGreaterThan(0);
    for (const [i, m] of modelle.entries()) {
      await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', $1, $2, $3) on conflict do nothing", [m.element, "alle", i % 4]);
    }
    if (await q("select to_regclass('public.zwilling_autonomie') r").then((r) => r[0].r)) {
      const cols = (await q("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'zwilling_autonomie'")).map((r) => r.column_name);
      if (cols.includes("katalog_id") && cols.includes("stufe")) {
        await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, 1) on conflict do nothing", [modelle[0].katalog_id]).catch(() => null);
      }
    }
    v = await vergleich();
    expect(v.an).toEqual(v.aus);
    expect(v.nan).toEqual(v.naus);
    expect(v.an.zeilen.some((z) => z.quelle === "netz")).toBe(true);
    await schalter({ "zwilling:autopilot_1214": "an", "autopilot:selbst_1214": "an" });
    v = await vergleich();
    expect(v.an).toEqual(v.aus);
  });
});

describe("② moins de temps ; l'inverse", () => {
  it("clé AN plus rapide que clé AUS (même monde, 3 passages)", async () => {
    const zeit = async () => { const ms = []; for (let i = 0; i < 3; i++) { const t = performance.now(); await einheitlich(); ms.push(performance.now() - t); } return Math.min(...ms); };
    await ohne(CLE); const aus = await zeit();
    await schalter({ [CLE]: "an" }); const an = await zeit();
    await ohne(CLE);
    console.log(`MESS zwilling_autonomie_einheitlich : AUS ${Math.round(aus)} ms, AN ${Math.round(an)} ms`);
    expect(an).toBeLessThan(aus);
  });
  it("l'inverse remet les corps d'hier", async () => {
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261216100200_zwilling_regler_schnell_inverse.sql", "utf8")));
    for (const f of ["zwilling_netz_stufe", "zwilling_autonomie_einheitlich"]) {
      expect((await q("select pg_get_functiondef(p.oid) d from pg_proc p where p.proname = $1", [f]))[0].d).not.toContain("regler_schnell");
    }
    expect((await q("select count(*)::int n from pg_proc where proname = 'zwilling_regler_schnell_an'"))[0].n).toBe(0);
  });
});
