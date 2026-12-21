// ============================================================
//  M10-A8 (04.12) — 20261204200900 : DIE HÖCHSTLAST EINER FUNKTION (lot T7 ; clé zwilling:funktion_regler_1204, AUS).
//  Monde : toutes les migrations de l'arbre (_welt.js), seed. DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
//   ① AUS : les 3 RPC 55000 avant toute lecture (Leitung ET Mitarbeiter), RIEN n'écrit ; netz_funktion_last_wert = 0 ;
//      la migration ne redéfinit AUCUNE fonction existante (moteur, Leitstand, verlauf, D1 = hier)
//   ② droits (clé AN) : Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, inactif, sans profil : 42501 — rien n'écrit
//   ③ Übernehmen : sans simulation / simulation d'un AUTRE brouillon 55000 ; forme fermée 22023 (champ inconnu, art, fonction,
//      valeur hors 0–50 ou non entière, fonction inconnue ou archivée, inchangée, motif) ; version lue changée PT409 ;
//      versions (qui jamais rendu, « von_ich », « gilt ») ; netz_funktion_last_wert suit
//   ④ Zurücksetzen : la valeur d'avant revient (version NEUVE) ; deux fois : PT409 ; version inconnue 22023
//   ⑤ objets (definer, search_path '', droits, RLS, classe system) ; inverse : refus sous la clé, aller → retour → re-aller ;
//      0 DELETE ; tables gardées
//   ⑥ temps : chaque RPC < 1 s (mesuré)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:funktion_regler_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200900_netz_funktion_last.sql");
const INV = lies("supabase/rollback/20261204200900_netz_funktion_last_inverse.sql");
const FUNKTIONEN = ["netz_funktion_last_an()", "netz_funktion_last_leitung()", "netz_funktion_last_wert(text)",
  "netz_funktion_last_anwenden(jsonb,text,integer,jsonb)", "netz_funktion_last_zurueck(integer,text)", "netz_funktion_last_lesen()"];

let db; let FA; let FB;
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
async function imTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function zeit(fn, n = 3) {
  let best = Infinity;
  for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); }
  return Math.round(best * 10) / 10;
}
const erg = (funktion, wert, mehr = {}) => ({ art: "funktion_last", funktion, wert, alt: 0, von: "2026-12-07", stichtag: "2026-12-07", offen: 4, spaeter: 2, ...mehr });
const anwenden = (k, entwurf, { grund = "Spitzen glätten", stand = 0, ergebnis } = {}) =>
  als(k, "select public.netz_funktion_last_anwenden($1::jsonb, $2, $3, $4::jsonb) r",
    [J(entwurf), grund, stand, ergebnis === undefined ? J(erg(entwurf.funktion, entwurf.wert)) : ergebnis === null ? null : J(ergebnis)]);
const zurueck = (k, v, grund = "zurück bitte") => als(k, "select public.netz_funktion_last_zurueck($1, $2) r", [v, grund]);
const lesen = (k) => als(k, "select public.netz_funktion_last_lesen() r");
const stand = async () => eins(`select (select count(*) from public.netz_funktion_last_versionen)::int v,
  (select md5(coalesce(string_agg(funktion_id || ':' || max_pro_tag || ':' || version, '|' order by funktion_id), '')) from public.netz_funktion_last) s`);

beforeAll(async () => {
  db = await weltAufbauen();
  // le module et les Abläufe allumés (sinon tagesbericht_ablauf_konto() répond 42501 « ausgeschaltet » pour tous) ;
  // deux fonctions INVENTÉES vivantes et une archivée
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  await q(`insert into public.tagesbericht_funktionen (id, name, position, archiviert_am) values ('banc_einsatz', 'Banc Einsatz', 90, null),
    ('banc_fuhrpark', 'Banc Fuhrpark', 91, null), ('banc_archiviert', 'Banc archiviert', 92, now()) on conflict (id) do nothing`);
  [FA, FB] = ["banc_einsatz", "banc_fuhrpark"];
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : hier à l'octet", () => {
  it("le monde a des fonctions", () => { expect(FA).toBeTruthy(); expect(FB).toBeTruthy(); });
  it("clé absente / « aus » / « AN » / « true » : 55000 avant toute lecture pour les 3 RPC (Leitung ET Mitarbeiter) ; RIEN n'écrit ; wert = 0", async () => {
    await schalter({ [CLE]: "an" });
    expect(await anwenden("chefin", { art: "funktion_last", funktion: FA, wert: 3 })).toMatchObject({ version: 1, funktion: FA, wert: 3 });
    const vor = await stand();
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await anwenden("chefin", { art: "funktion_last", funktion: FA, wert: 4 }, { stand: 1 }), String(w)).toMatch(/^55000 /);
      expect(await zurueck("chefin", 1), String(w)).toMatch(/^55000 /);
      expect(await lesen("chefin"), String(w)).toMatch(/^55000 /);
      expect(await lesen("ma"), String(w)).toMatch(/^55000 /);   // la clé AVANT le droit
      expect(await anwenden("ohne", { art: "funktion_last", funktion: FA, wert: 4 }), String(w)).toMatch(/^55000 /);
      expect((await eins("select public.netz_funktion_last_wert($1) w", [FA])).w, String(w)).toBe(0);   // la valeur posée n'a AUCUN effet sous AUS
    }
    expect(await stand()).toEqual(vor);
    // remise à zéro du banc (dans le respect de la règle : une version neuve, jamais de DELETE)
    await schalter({ [CLE]: "an" });
    expect(await zurueck("chefin", 1)).toMatchObject({ version: 2, wert: 0 });
    await ohne(CLE);
  });
  it("aucune fonction EXISTANTE n'est redéfinie : chaque « create or replace function » de la migration est neuve (aucune autre migration ne la définit)", () => {
    const namen = [...MIG.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1]);
    expect(namen.sort()).toEqual(FUNKTIONEN.map((f) => f.split("(")[0]).sort());
    const dir = path.join(process.cwd(), "supabase/migrations");
    for (const f of fs.readdirSync(dir)) {
      if (f.startsWith("20261204200900")) continue;
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      for (const n of namen) expect(s.includes(`public.${n}(`), `${f} : ${n}`).toBe(false);
    }
    expect(MIG.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    // rien de la paie : ni table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel
    expect(MIG.replace(/^--.*$/gm, "")).not.toMatch(/lohn|urlaub|abwesen|zeitbefund|stundenzettel|gehalt/i);
  });
});

describe("② droits (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, inactif, sans profil : 42501 — rien n'écrit", async () => {
    expect(await lesen("chefin")).toMatchObject({ max_wert: 50 });
    const vor = await stand();
    for (const k of ["verwaltung", "einsatzleiter", "lohn", "teamleiter", "fuhrpark", "ma", "ohne", "inaktiv"]) {
      expect(await anwenden(k, { art: "funktion_last", funktion: FA, wert: 4 }), k).toMatch(/^42501 /);
      expect(await zurueck(k, 1), k).toMatch(/^42501 /);
      expect(await lesen(k), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
  });
});

describe("③ Übernehmen", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("sans simulation, ou la simulation d'un AUTRE brouillon : 55000 — rien écrit", async () => {
    const vor = await stand();
    const e = { art: "funktion_last", funktion: FB, wert: 5 };
    for (const ergebnis of [null, {}, { ...erg(FB, 5), art: "frist" }, { ...erg(FB, 5), von: "gestern" }, { ...erg(FB, 5), stichtag: undefined },
      erg(FB, 6), erg(FA, 5), { ...erg(FB, 5), wert: "5" }, { ...erg(FB, 5), pad: "x".repeat(4100) }]) {
      expect(await anwenden("chefin", e, { ergebnis }), J(ergebnis).slice(0, 60)).toMatch(/^55000 /);
    }
    expect(await als("chefin", "select public.netz_funktion_last_anwenden($1::jsonb, 'Probe', 0, '[1]'::jsonb) r", [J(e)])).toMatch(/^55000 /);
    expect(await stand()).toEqual(vor);
  });
  it("forme fermée : 22023 pour tout écart — rien écrit", async () => {
    const vor = await stand();
    const falsch = [
      [{ art: "funktion_last", funktion: FB, wert: 5, quelle: "hand" }, {}],
      [{ art: "frist", funktion: FB, wert: 5 }, {}],
      [{ art: "funktion_last", funktion: "Groß Buchstaben", wert: 5 }, {}],
      [{ art: "funktion_last", funktion: 7, wert: 5 }, {}],
      [{ art: "funktion_last", funktion: FB, wert: 51 }, {}],
      [{ art: "funktion_last", funktion: FB, wert: -1 }, {}],
      [{ art: "funktion_last", funktion: FB, wert: 2.5 }, {}],
      [{ art: "funktion_last", funktion: FB, wert: "5" }, {}],
      [{ art: "funktion_last", funktion: FB, wert: 1e30 }, {}],
      [{ art: "funktion_last", funktion: "gibt_es_nicht", wert: 5 }, {}],
      [{ art: "funktion_last", funktion: "banc_archiviert", wert: 5 }, {}],
      [{ art: "funktion_last", funktion: FB, wert: 0 }, {}],   // inchangée (jamais réglée = 0)
      [{ art: "funktion_last", funktion: FB, wert: 5 }, { grund: "x" }],
      [{ art: "funktion_last", funktion: FB, wert: 5 }, { grund: "y".repeat(301) }],
      [{ art: "funktion_last", funktion: FB, wert: 5 }, { grund: null }],
    ];
    for (const [e, o] of falsch) {
      const r = await anwenden("chefin", e, { ...o, ergebnis: { ...erg(e.funktion, typeof e.wert === "number" ? e.wert : 5) } });
      expect(r, J(e) + J(o)).toMatch(/^22023 /);
    }
    expect(await als("chefin", "select public.netz_funktion_last_anwenden('[]'::jsonb, 'Probe', 0, $1::jsonb) r", [J(erg(FB, 5))])).toMatch(/^22023 /);
    expect(await stand()).toEqual(vor);
  });
  it("écrit : une version (qui jamais rendu ; « von_ich », « gilt ») ; version lue changée : PT409 ; wert suit", async () => {
    const v0 = (await stand()).v;
    const a = await anwenden("chefin", { art: "funktion_last", funktion: FB, wert: 5 });
    expect(a).toEqual({ version: v0 + 1, funktion: FB, wert: 5 });
    expect((await eins("select public.netz_funktion_last_wert($1) w", [FB])).w).toBe(5);
    // un second Übernehmen avec la version lue AVANT (0) : PT409, rien écrit
    const vor = await stand();
    expect(await anwenden("chefin", { art: "funktion_last", funktion: FB, wert: 7 }, { stand: 0 })).toMatch(/^PT409 /);
    expect(await stand()).toEqual(vor);
    // avec la version lue : écrit
    expect(await anwenden("chefin", { art: "funktion_last", funktion: FB, wert: 7 }, { stand: v0 + 1 })).toEqual({ version: v0 + 2, funktion: FB, wert: 7 });
    const l = await lesen("chefin");
    expect(l.last.find((x) => x.funktion === FB)).toEqual({ funktion: FB, wert: 7, version: v0 + 2 });
    const top = l.liste[0];
    expect(top).toMatchObject({ version: v0 + 2, art: "anwenden", funktion: FB, alt: 5, neu: 7, zurueck_auf: null, grund: "Spitzen glätten", von_ich: true, gilt: true });
    expect(top.ergebnis).toMatchObject({ art: "funktion_last", funktion: FB, wert: 7 });
    expect(l.liste[1]).toMatchObject({ version: v0 + 1, gilt: false });
    expect(J(l)).not.toMatch(/geaendert_von|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/);   // aucun identifiant de personne
    // un autre compte Leitung (master) voit « von_ich » faux
    const lm = await lesen("master");
    if (typeof lm === "object") expect(lm.liste[0].von_ich).toBe(false);
    // 0 = « keine Grenze » est une valeur valide
    expect(await anwenden("chefin", { art: "funktion_last", funktion: FB, wert: 0 }, { stand: v0 + 2 })).toEqual({ version: v0 + 3, funktion: FB, wert: 0 });
    expect((await eins("select public.netz_funktion_last_wert($1) w", [FB])).w).toBe(0);
  });
});

describe("④ Zurücksetzen", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("la valeur d'avant revient en version NEUVE ; deux fois : PT409 ; une version qui ne vaut plus : PT409 ; inconnue : 22023", async () => {
    const s = (await lesen("chefin")).last.find((x) => x.funktion === FA);
    const a = await anwenden("chefin", { art: "funktion_last", funktion: FA, wert: 9 }, { stand: s ? s.version : 0 });
    expect(a.wert).toBe(9);
    const z = await zurueck("chefin", a.version, "zu streng");
    expect(z).toEqual({ version: a.version + 1, funktion: FA, wert: 0 });
    expect((await eins("select public.netz_funktion_last_wert($1) w", [FA])).w).toBe(0);
    const l = await lesen("chefin");
    expect(l.liste[0]).toMatchObject({ version: a.version + 1, art: "zurueck", funktion: FA, alt: 9, neu: 0, zurueck_auf: a.version, ergebnis: null, grund: "zu streng", gilt: true });
    const vor = await stand();
    expect(await zurueck("chefin", a.version)).toMatch(/^PT409 /);
    expect(await zurueck("chefin", 999999)).toMatch(/^22023 /);
    expect(await zurueck("chefin", a.version + 1, "x")).toMatch(/^22023 /);   // motif trop court
    expect(await stand()).toEqual(vor);
    // le retour d'un retour : la valeur 9 revient
    expect(await zurueck("chefin", a.version + 1, "doch wieder")).toEqual({ version: a.version + 2, funktion: FA, wert: 9 });
  });
  it("aucune ligne de version n'est jamais modifiée ni effacée (0 UPDATE, 0 DELETE sur les versions)", async () => {
    const r = await eins(`select has_table_privilege('service_role', 'public.netz_funktion_last_versionen', 'update') u,
      has_table_privilege('service_role', 'public.netz_funktion_last_versionen', 'delete') d`);
    expect(r).toEqual({ u: false, d: false });
  });
});

describe("⑤ objets et inverse", () => {
  it("definer, search_path vide ; RPC : authenticated + service_role, jamais anon ; internes : service_role seul ; RLS, tables fermées, classe system", async () => {
    for (const f of FUNKTIONEN) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(["search_path=\"\""]);
      expect(r.an, f).toBe(false);
      expect(r.sr, f).toBe(true);
      expect(r.au, f).toBe(/anwenden\(jsonb|zurueck|lesen/.test(f));
    }
    for (const t of ["netz_funktion_last", "netz_funktion_last_versionen"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') an, has_table_privilege('authenticated', c.oid, 'select') au,
        has_table_privilege('service_role', c.oid, 'delete') del, (select klasse from public.tabellen_klassen where tabelle = $1) k
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, an: false, au: false, del: false, k: "system" });
    }
  });
  it("inverse : refus 55000 sous la clé ; aller → retour (fonctions parties, tables restées, lignes gardées) → re-aller (rejouable)", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    const vor = await stand();
    await imTx(async () => {
      await db.exec(INV);
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).toBe(null);
      expect(await eins("select to_regclass('public.netz_funktion_last') a, to_regclass('public.netz_funktion_last_versionen') b"))
        .toEqual({ a: "netz_funktion_last", b: "netz_funktion_last_versionen" });
      expect(await stand()).toEqual(vor);   // rien effacé
      await db.exec(MIG);   // re-aller
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).not.toBe(null);
      expect(await stand()).toEqual(vor);
      await db.exec(MIG);   // rejouée encore : sans erreur
    });
    expect(INV.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
  }, 300_000);
});

describe("⑥ temps", () => {
  it("chaque RPC < 1 s", async () => {
    await schalter({ [CLE]: "an" });
    const s = (await lesen("chefin")).last.find((x) => x.funktion === FB);
    const rpc = {
      lesen: await zeit(() => lesen("chefin")),
      anwenden: await zeit(async () => imTx(async () => {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
        await q("set local role authenticated");
        await q("select public.netz_funktion_last_anwenden($1::jsonb, 'Messung', $2, $3::jsonb)", [J({ art: "funktion_last", funktion: FB, wert: 11 }), s ? s.version : 0, J(erg(FB, 11))]);
      })),
      wert: await zeit(() => q("select public.netz_funktion_last_wert($1)", [FB])),
    };
    await ohne(CLE);
    console.log(`[funktion-last] RPC (ms, meilleur de 3) ${J(rpc)}`);
    for (const [k, ms] of Object.entries(rpc)) expect(ms, k).toBeLessThan(1000);
  });
});
