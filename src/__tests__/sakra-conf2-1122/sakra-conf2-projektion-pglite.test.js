// ============================================================
//  n°81 (M8, 22.11.2026) — 20261122080000_n81_sakra_conf2_filtre.sql : la part du Sakra (app_state_ma_wkarte_sicht,
//  branche équipe, projecteur « wkarte_team » : state:conf2 ET state:durchfuehrung) ne porte plus la Schicht ENTIÈRE
//  des collègues de sa Schicht, sous read_from["sakra:conf2_team_projektion_1122"] = "an".
//  Monde : TOUTES les migrations de la branche SAUF 20261122080000 (= la fonction de la prod 3208db2310), matrice RLS
//  de PRODUCTION (m2-s-droits/_welt.js), lecture par le chemin réel du client (app_state_eigen_lesen, session
//  Mitarbeiter). PGlite en mémoire, DONNÉES INVENTÉES (monde commun : ./_sakra-conf2-welt.js).
//   ① AVANT (fonction prod) : la part du Sakra porte la Schicht entière (grund, notiz, stellvertretend,
//      erfasst_von, quelle… ; notiz, akteur, zugeordnetVon…) — clé AUS comme clé AN (personne ne la lit) : le défaut ;
//   ② APRÈS, clé AN : chaque Schicht de collègue réduite aux champs lus (TEIL_AN) ; rien de GEHEIM — ni par
//      app_state_eigen_lesen, ni par kv_tabellen_lesen (② bis) ;
//   ③ APRÈS, clé AUS (absente, « aus », autre valeur) : la sortie d'AVANT, octet pour octet ;
//   ④ APRÈS, clé AN : un MA qui n'est pas Sakra, la branche non-équipe (state:conf, state:wa) et la Dispo : inchangés ;
//   ⑤ APRÈS, clé AN : le Sakra écrit SA confirmation par sa part réduite — les Schichten des collègues gardent leur
//      valeur ENTIÈRE dans la ligne ;
//   ⑥ APRÈS, clé AN et A22 AN (433735, entrée « <tag>_<maId> ») : le chemin récursif filtre aussi ;
//   ⑦ droits : signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL inchangés ; seul le corps change,
//      et il est la définition prod + les trois retouches (greffe) ; marqueurs 433730 / 433735 une fois ; rejouable ;
//   ⑧ inverse (supabase/rollback/…_inverse.sql) : md5(pg_get_functiondef) et ACL = AVANT, et la clé AN ne filtre plus.
//  N81_ROT=1 : la migration n'est PAS jouée — ② ⑤ ⑥ ⑦ sont rouges (le banc ROUGE AVANT).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { SCHALTER, TAG, WOCHE_ROH, STAMMDATEN, CONF2, DURCH, TEIL_AUS, TEIL_AN, GEHEIM, BERND } from "./_sakra-conf2-welt.js";

const DATEI = "20261122080000_n81_sakra_conf2_filtre.sql";
const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const INVERSE = () => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", "20261122080000_n81_sakra_conf2_filtre_inverse.sql"), "utf8");
const ROT = process.env.N81_ROT === "1";
const F = "public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)";
const KEYS = ["state:conf2", "state:durchfuehrung"];
const anna = KONTEN.ma, bernd = KONTEN.ma2;   // Anna Arndt (anna-a) = le Sakra ; Bernd Baum (bernd-b) = son collègue
let db;
const A = {}, B = {}, C = {};

const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (wert) => (wert == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER])
  : db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [SCHALTER, wert]));
const homonym = (wert) => (wert == null
  ? db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'")
  : db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ma:homonym_kein_namensrueckfall', $1::text))
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert]));
async function setzen(key, value) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(value)]);
}
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** La part que le client lit (kvEigen → app_state_eigen_lesen), session Mitarbeiter. */
async function teil(k, key) {
  return als(k, async () => {
    const r = json((await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r);
    return r ? { value: json(r.value), version: Number(r.version) } : null;
  });
}
async function teile(k, keys = KEYS) { const o = {}; for (const key of keys) o[key] = (await teil(k, key))?.value ?? null; return o; }
const voll = async (key) => json((await q("select value from public.app_state where key = $1", [key]))[0].value);
const kollegen = (t) => JSON.stringify(Object.values(t).flatMap((karte) => Object.entries(karte || {}).filter(([k]) => !k.endsWith("_anna arndt"))));
async function rechte() {
  return (await q(`select md5(pg_get_functiondef(p.oid)) md5, p.proacl::text acl, p.prosecdef secdef, p.provolatile vol,
      p.proconfig::text cfg, pg_get_userbyid(p.proowner) owner, pg_get_function_identity_arguments(p.oid) args, p.prorettype::regtype::text ret,
      (select bool_or(has_function_privilege(r, p.oid, 'EXECUTE')) from unnest(array['anon','authenticated']) r) exec_rest
    from pg_proc p where p.oid = to_regprocedure($1)`, [F]))[0];
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI, "20261129960100_hf_b6bis_wkarte_maid_schluessel.sql"] });   // la fonction de la PROD (3208db2310) : 20261122060000 ne la touche pas   // M9 B6bis (29.11) : sans 960100 non plus, qui repose la définition ENTIÈRE (n°81 compris) (hier : DATEI seul, rien après ne redéfinissait la fonction)
  await setzen("app:stammdaten", STAMMDATEN);
  await setzen(`plan:week:${TAG}`, WOCHE_ROH);
  await setzen("plan:index", [TAG]);
  await setzen("state:conf2", CONF2);
  await setzen("state:durchfuehrung", DURCH);
  await setzen("state:conf", { [`${TAG}_anna arndt`]: "2026-11-21T10:00:00.000Z|app", [`${TAG}_bernd baum`]: "2026-11-21T10:00:00.000Z|whatsapp" });
  // AVANT : la fonction prod, clé absente puis clé AN (qu'elle ne lit pas)
  A.rechte = await rechte();
  A.def = (await q("select pg_get_functiondef(to_regprocedure($1)) d", [F]))[0].d;
  A.aus = await teile(anna);
  A.bernd = await teile(bernd, [...KEYS, "state:conf"]);
  A.annaConf = await teile(anna, ["state:conf"]);
  await schalter("an"); A.an = await teile(anna); await schalter(null);
  if (!ROT) await db.exec(MIG());
  B.rechte = await rechte();
}, 600000);
afterAll(async () => { await db?.close(); });

describe("n°81 · ① AVANT — la fonction prod rend au Sakra la Schicht entière de ses collègues", () => {
  it("clé absente : la part du Sakra = TEIL_AUS (grund, notiz, stellvertretend, erfasst_von, quelle… y sont)", () => {
    expect(A.aus).toEqual(TEIL_AUS);
    expect(kollegen(A.aus)).toMatch(GEHEIM);
  });
  it("clé AN sur la fonction prod : rien ne change, les champs fuient (le trou que ② ferme)", () => {
    expect(A.an).toEqual(TEIL_AUS);
  });
});

describe("n°81 · ② APRÈS, clé AN — les champs lus seulement", () => {
  it("state:conf2 → {st, ts, v, snap} ; state:durchfuehrung → {st, ts, grundId, maId} ; ses entrées entières", async () => {
    await schalter("an");
    try {
      const t = await teile(anna);
      expect(t).toEqual(TEIL_AN);
      expect(kollegen(t)).not.toMatch(GEHEIM);
      expect(t["state:conf2"][`${TAG}_dora dorn`].schichten["b0:t1:p9"], "valeur non-objet : fail-closed").toEqual({});
    } finally { await schalter(null); }
  });
});

describe("n°81 · ② bis — l'autre porte de lecture du client (kv_tabellen_lesen) suit la même part", () => {
  it("clé AUS : les champs y sont (comme la part) ; clé AN : plus rien de GEHEIM", async () => {
    const lies = () => als(anna, async () => kollegen(Object.fromEntries((await q("select * from public.kv_tabellen_lesen($1::text[])", [KEYS]))
      .map((r) => [r.key, json(r.value)]))));
    expect(await lies()).toMatch(GEHEIM);
    await schalter("an");
    try { expect(await lies()).not.toMatch(GEHEIM); } finally { await schalter(null); }
  });
});

describe("n°81 · ③ APRÈS, clé AUS — la sortie d'aujourd'hui, octet pour octet", () => {
  for (const wert of [null, "aus", "ein", "AN"]) {
    it(`clé ${wert == null ? "absente" : `« ${wert} »`} : part du Sakra identique à AVANT`, async () => {
      await schalter(wert);
      try { expect(JSON.stringify(await teile(anna))).toBe(JSON.stringify(A.aus)); } finally { await schalter(null); }
    });
  }
});

describe("n°81 · ④ APRÈS, clé AN — le reste ne bouge pas", () => {
  it("Bernd (MA, pas Sakra) : ses entrées seulement, comme AVANT (conf2, durchfuehrung, conf)", async () => {
    await schalter("an");
    try {
      const t = await teiles();
      expect(JSON.stringify(t)).toBe(JSON.stringify(A.bernd));
      expect(Object.keys(t["state:conf2"])).toEqual([`${TAG}_bernd baum`]);
      expect(t["state:conf2"][`${TAG}_bernd baum`]).toEqual(CONF2[`${TAG}_bernd baum`]);   // la sienne : entière
    } finally { await schalter(null); }
    async function teiles() { return teile(bernd, [...KEYS, "state:conf"]); }
  });
  it("le Sakra, branche non-équipe (state:conf) : comme AVANT", async () => {
    await schalter("an");
    try { expect(JSON.stringify(await teile(anna, ["state:conf"]))).toBe(JSON.stringify(A.annaConf)); } finally { await schalter(null); }
  });
  it("la ligne entière (Dispo, service) : intacte", async () => {
    await schalter("an");
    try {
      expect(await voll("state:conf2")).toEqual(CONF2);
      expect(await voll("state:durchfuehrung")).toEqual(DURCH);
    } finally { await schalter(null); }
  });
});

describe("n°81 · ⑤ APRÈS, clé AN — le Sakra écrit par sa part réduite", () => {
  it("sa confirmation passe ; les Schichten des collègues gardent leur valeur ENTIÈRE", async () => {
    await schalter("an");
    try {
      const vor = await teil(anna, "state:conf2");
      expect(vor.value).toEqual(TEIL_AN["state:conf2"]);
      const neu = structuredClone(vor.value);
      neu[`${TAG}_anna arndt`].schichten["b0:t1:p0"] = { ...neu[`${TAG}_anna arndt`].schichten["b0:t1:p0"], ts: "2026-11-22T07:00:00.000Z", quelle: "app" };
      await als(anna, () => q("select public.app_state_eigen_schreiben($1, $2, $3)", ["state:conf2", JSON.stringify(neu), vor.version]));
      const v = await voll("state:conf2");
      expect(v[`${TAG}_anna arndt`].schichten["b0:t1:p0"].ts).toBe("2026-11-22T07:00:00.000Z");
      for (const k of [`${TAG}_bernd baum`, `${TAG}_dora dorn`, `${TAG}_emil ernst`, `${TAG}_carl cohn`]) expect(v[k], k).toEqual(CONF2[k]);
      expect((await teil(anna, "state:conf2")).value[`${TAG}_bernd baum`]).toEqual(TEIL_AN["state:conf2"][`${TAG}_bernd baum`]);
    } finally { await schalter(null); await setzen("state:conf2", CONF2); }
  });
});

describe("n°81 · ⑥ APRÈS, clé AN et A22 AN — le chemin « <tag>_<maId> » (433735) filtre aussi", () => {
  it("entrée du Sakra sous sa maId : la sienne entière, les collègues réduits", async () => {
    const mitMaId = { ...CONF2, [`${TAG}_anna-a`]: CONF2[`${TAG}_anna arndt`] };
    delete mitMaId[`${TAG}_anna arndt`];
    await setzen("state:conf2", mitMaId);
    await homonym("an"); await schalter("an");
    try {
      const t = (await teil(anna, "state:conf2")).value;
      expect(t[`${TAG}_anna-a`]).toEqual(CONF2[`${TAG}_anna arndt`]);
      expect(t[`${TAG}_bernd baum`]).toEqual(TEIL_AN["state:conf2"][`${TAG}_bernd baum`]);
      expect(kollegen({ x: Object.fromEntries(Object.entries(t).filter(([k]) => k !== `${TAG}_anna-a`)) })).not.toMatch(GEHEIM);
    } finally { await schalter(null); await homonym(null); await setzen("state:conf2", CONF2); }
  });
});

describe("n°81 · ⑦ droits et forme de la fonction", () => {
  it("signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL : inchangés ; seul le corps change", () => {
    const { md5: m1, ...r1 } = A.rechte; const { md5: m2, ...r2 } = B.rechte;
    expect(r2).toEqual(r1);
    expect(r1).toMatchObject({ secdef: true, vol: "s", exec_rest: false, cfg: "{\"search_path=public, pg_temp\"}" });
    expect(m2).not.toBe(m1);
  });
  it("marqueurs 433730 / 433735 : une fois chacun ; la migration se rejoue (même corps)", async () => {
    const d = (await q("select pg_get_functiondef(to_regprocedure($1)) d", [F]))[0].d;
    expect(d.split("433730 A22").length - 1).toBe(1);
    expect(d.split("433735 A22").length - 1).toBe(1);
    expect(d).toContain(SCHALTER);
    await db.exec(MIG());
    expect((await rechte()).md5).toBe(B.rechte.md5);
  });
  it("le corps APRÈS est la définition prod + les trois retouches, rien d'autre", async () => {
    let k = (await q("select pg_get_functiondef(to_regprocedure($1)) d", [F]))[0].d;
    const weg = (re) => { const n = (k.match(re) || []).length; k = k.replace(re, ""); return n; };
    expect(weg(/\n  v_proj boolean := false;[^\n]*/g), "① déclaration").toBe(1);
    expect(weg(/\n  -- n°81 \(22\.11\.2026\) : l'interrupteur[^\n]*\n  v_proj := [^\n]*/g), "② lecture").toBe(1);
    const agg = /jsonb_object_agg\(s\.k,\n(?:[^\n]*\n){7}[^\n]*else '\{\}'::jsonb end\)\) end/g;
    expect((k.match(agg) || []).length, "③ la Schicht du collègue").toBe(1);
    k = k.replace(agg, "jsonb_object_agg(s.k, s.v)) end");
    expect(k).toBe(A.def);
  });
});

describe("n°81 · ⑧ l'inverse rend la fonction de la prod", () => {
  it("md5(pg_get_functiondef) et ACL = AVANT ; la clé AN ne filtre plus", async () => {
    await db.exec(INVERSE());
    C.rechte = await rechte();
    expect(C.rechte).toEqual(A.rechte);
    await schalter("an");
    try { expect(await teile(anna)).toEqual(TEIL_AUS); } finally { await schalter(null); }
    await db.exec(MIG());   // retour à l'état APRÈS (le banc se termine comme la branche)
    expect((await rechte()).md5).toBe(B.rechte.md5);
  });
});
