// ============================================================
//  C2-SQL-EING P2 (21.12.2026) — supabase/nur-produktion/20261221_draehte_ja_23.sql (+ inverse) sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; aucun nom, aucune base réelle).
//   ① le fichier : aucune écriture directe dans tagesbericht_draht_entscheidungen, aucun DELETE ; la RPC à chaque Draht ;
//   ② gardes : clés Tagesbericht/Ablauf AUS → 42501, RIEN n'est écrit ; aucun compte Leitung → 42501 ;
//   ③ la pose = l'écran : chaque ligne posée = celle que rend la RPC appelée par la Leitung (monde jumeau), « nein » et
//      « ja » d'avant gardés, une ligne « offen » d'avant passe à « ja » avec sa version + 1 ; trace pour l'inverse ;
//   ④ rejouable ; ⑤ l'inverse rend « offen » (stufe d'avant) par la même RPC, garde une décision prise depuis ; rejouable.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const POSE = fs.readFileSync("supabase/nur-produktion/20261221_draehte_ja_23.sql", "utf8");
const INV = fs.readFileSync("supabase/nur-produktion/20261221_draehte_ja_23_inverse.sql", "utf8");
const IDS = [...Array.from({ length: 17 }, (_, i) => `S${96 + i}`), "F22", "F23", "F24", "R39", "R40", "R41"];
const AN = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
let W; let Z;   // W : la pose ; Z : le jumeau où la Leitung décide par l'écran (la RPC)
const q = (db, sql, p) => db.query(sql, p).then((r) => r.rows);
const schalter = (db, o) => q(db, `insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const aus = (db) => q(db, "update public.app_config set value = value - 'tagesbericht:modul' - 'tagesbericht:ablauf' where key = 'read_from'");
const zeilen = (db) => q(db, "select draht_id, entscheidung, stufe, version, geaendert_von from public.tagesbericht_draht_entscheidungen order by draht_id");
const spur = async (db) => (await q(db, "select value from public.app_config where key = 'pose:c2_draehte_ja_1221'"))[0]?.value ?? null;
let GF;
async function rpc(db, args) {   // l'écran : la Leitung connectée appelle la RPC (rôle authenticated)
  await db.exec("begin");
  try {
    await q(db, "select set_config('request.jwt.claims', $1, true)", [J({ sub: GF, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(db, "select public.tagesbericht_draht_entscheiden($1, $2, $3, $4) r", args))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return e.code; }
}
const code = async (db, sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code; } };
/** L'état d'avant, le même dans les deux mondes : S97 « offen » (version 2, stufe 0), S100 « nein », F23 « ja », A01 hors liste. */
async function vorher(db) {
  await rpc(db, ["S97", "ja", 1, null]); await rpc(db, ["S97", "offen", 0, 1]);
  await rpc(db, ["S100", "nein", 0, null]);
  await rpc(db, ["F23", "ja", 1, null]);
  await rpc(db, ["S01", "offen", 1, null]);
}

beforeAll(async () => {
  [W, Z] = await Promise.all([weltAufbauen(), weltAufbauen()]);
  GF = (await q(W, `select p.id from public.profiles p where coalesce(p.aktiv, true)
    and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false) order by p.id limit 1`))[0].id;
  for (const db of [W, Z]) { await schalter(db, AN); await vorher(db); }
}, 1800000);
afterAll(async () => { await W?.close(); await Z?.close(); });

describe("① le fichier", () => {
  it("la RPC à chaque Draht, aucune écriture directe, aucun DELETE, aucun nom", () => {
    for (const s of [POSE, INV]) {
      const code = s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      expect(code).not.toMatch(/\b(delete\s+from|truncate|drop)\b/i);
      expect(code).not.toMatch(/(insert\s+into|update)\s+public\.tagesbericht_draht_entscheidungen/i);
      expect(code).toContain("public.tagesbericht_draht_entscheiden(");
      expect(code).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    }
    expect(POSE.match(/'[SFR]\d{2,3}'/g)).toEqual(IDS.map((i) => `'${i}'`));
    expect(KONTEN.master.sub).toBeTruthy();
  });
});

describe("pose des 23 Drähte", () => {
  it("② gardes : clés AUS → 42501, rien d'écrit ; aucun compte Leitung → 42501", async () => {
    const vor = await zeilen(W);
    await aus(W);
    expect(await code(W, POSE)).toBe("42501");
    expect(await zeilen(W)).toEqual(vor);
    expect(await spur(W)).toBeNull();
    await schalter(W, AN);
    await W.exec("begin");
    try {
      await q(W, "set local c2.draehte_gf = '00000000-0000-4000-8000-000000000000'");
      expect(await code(W, POSE)).toBe("42501");
    } finally { await W.exec("rollback"); }
    expect(await zeilen(W)).toEqual(vor);
  });

  it("③ la pose = la Leitung à l'écran ; nein et ja d'avant gardés ; trace", async () => {
    await W.exec(POSE);
    for (const id of IDS) {   // le jumeau : l'écran, geste « ja » (verbindungArgs : ja, 1, version lue) sur chaque Draht ouvert
      const z = (await zeilen(Z)).find((x) => x.draht_id === id);
      if (!z || z.entscheidung === "offen") expect((await rpc(Z, [id, "ja", 1, z ? z.version : null])).entscheidung).toBe("ja");
    }
    const w = await zeilen(W);
    expect(w).toEqual(await zeilen(Z));
    const by = Object.fromEntries(w.map((x) => [x.draht_id, x]));
    expect(by.S100.entscheidung).toBe("nein");
    expect(by.F23).toMatchObject({ entscheidung: "ja", version: 1 });
    expect(by.S97).toMatchObject({ entscheidung: "ja", stufe: 1, version: 3, geaendert_von: GF });
    expect(by.S01).toMatchObject({ entscheidung: "offen", version: 1 });
    expect(IDS.filter((i) => by[i]?.entscheidung === "ja")).toHaveLength(22);
    expect(IDS.filter((i) => by[i]?.stufe === 1 && by[i]?.entscheidung === "ja")).toHaveLength(22);
    const s = await spur(W);
    expect(Object.keys(s).sort()).toEqual(IDS.filter((i) => !["S100", "F23"].includes(i)).sort());
    expect(s.S97).toEqual({ vorher: { stufe: 0 }, version: 3 });
    expect(s.S96).toEqual({ vorher: null, version: 1 });
    expect((await q(W, "select current_setting('request.jwt.claims', true) c"))[0].c || "").toBe("");
  });

  it("④ rejouable : rien ne bouge", async () => {
    const vor = await zeilen(W); const s = await spur(W);
    await W.exec(POSE);
    expect(await zeilen(W)).toEqual(vor);
    expect(await spur(W)).toEqual(s);
  });

  it("⑤ l'inverse rend « offen » par la RPC, garde une décision prise depuis ; rejouable ; repose possible", async () => {
    expect((await rpc(W, ["S98", "nein", 0, 1])).entscheidung).toBe("nein");   // la GF change d'avis après la pose
    await W.exec(INV);
    const by = Object.fromEntries((await zeilen(W)).map((x) => [x.draht_id, x]));
    expect(by.S98.entscheidung).toBe("nein");
    expect(by.S100.entscheidung).toBe("nein");
    expect(by.F23.entscheidung).toBe("ja");
    expect(by.S97).toMatchObject({ entscheidung: "offen", stufe: 0, version: 4 });
    expect(by.S96).toMatchObject({ entscheidung: "offen", stufe: 0, version: 2 });
    expect(IDS.filter((i) => by[i]?.entscheidung === "ja")).toEqual(["F23"]);
    expect((await spur(W)).zurueck).toBeTruthy();
    const vor = await zeilen(W);
    await W.exec(INV);
    expect(await zeilen(W)).toEqual(vor);
    await W.exec(POSE);   // reposer après l'inverse : les ouverts repassent à « ja »
    const n = (await zeilen(W)).filter((x) => IDS.includes(x.draht_id) && x.entscheidung === "ja").length;
    expect(n).toBe(21);   // 23 − S100 (nein) − S98 (nein, décidé depuis) ; F23 compté
  });
});
