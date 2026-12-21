// ============================================================
//  M1.ba-02 · 12.11.2026 — S-CHANTIER dat-05, LE VERT D'APRÈS de
//  supabase/migrations/20261112418600_s_chantier_datei_segment_zeilen.sql
//  (plan OUI d'A.mig, bus …bh3g : diff, segmente gardé, create or replace des 3 fonctions).
//  Monde COMPLET, données INVENTÉES. Aucun verdict ne change :
//   PARITÉ  app_state_datei_kommt_vor et _kommt_vor_wert rendent EXACTEMENT la même valeur (true,
//           false, null) qu'avec les corps de 421970, pour chaque quelle (12 clés + une absente) et
//           chaque id (tous les segments, des absents, guillemet, barre, contrôle, > 200, vide, null),
//           échappements et JSON invalide compris ; après écriture, après écriture sans déclencheur
//           (stand périmé → null), après effacement (null → cascade).
//   TENUE   la table enfant = unnest(segmente), clé par clé ; le DIFF ne réécrit pas les lignes qui
//           restent (xmin inchangé) ; insert des nouveaux, delete des disparus.
//   FERMÉE  RLS on, aucune policy, aucun droit pour anon ; authenticated (droits Supabase par défaut
//           compris) ne lit ni n'écrit rien ; tabellen_klassen 'system'.
//   CORPS   les 3 fonctions = 421970 + les seules lignes changées ; 421980 appelle toujours les mêmes.
//   REJEU   deux fois : 0 diff (fonctions, table enfant).
//  ROUGE sans le fichier de migration, VERT avec.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261112418600_s_chantier_datei_segment_zeilen.sql";
const ALT = "20261111421970_s_chantier_datei_segmente.sql";
const QUELLEN = ["state:lohn", "state:dokumentationen", "state:antraege", "state:personalakte", "state:ln", "state:qualis"];
const ALLE_Q = [...QUELLEN, ...QUELLEN.map((k) => "demo:" + k), "state:fehlt"];
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
const roh = async (sql, p) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const setzen = (k, v) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, v]);

const BLOBS = {
  "state:lohn": JSON.stringify([{ id: "l1", maId: "anna-a", fileId: "lf1" }, { id: "l2", fileId: "lf10" }, { id: "l3", fileId: "lf 2" }, { notiz: 'zitat \\"lf5\\" im Text' }]),
  "state:dokumentationen": JSON.stringify({ eintraege: [{ id: "e1", dateiId: "df1" }, { id: "e2", dateiId: "df2", text: "aéb" }] }),
  "state:antraege": '[{"id":"a1","fileId":"af1"},{"id":"a2","fileId":"af\\u0032"}]',                  // échappement \u
  "state:personalakte": '{"dokumente":{"pd1":{"dateiId":"pf1"},"pd2":{"dateiId":"pf\\/2"}}}',         // échappement \/
  "state:ln": '{"ln":[{"id":"n1","dateiId":"nf1"}',                                                     // JSON INVALIDE
  "state:qualis": JSON.stringify({ q: [{ id: "q1", dateiId: "qf1" }, { id: "x".repeat(201) }, { id: "" }] }),
};
const FEST_IDS = ["lf1", "lf10", "lf", "lf 2", "lf5", "df1", "df2", "af1", "af2", "pf1", "pf/2", "pf\\/2", "nf1", "qf1", "zz9",
  'q"x', "a\\b", "ctl\u0001x", "x".repeat(200), "x".repeat(201), "", null, "eintraege", "id", ":"];

/** Les ids sondés : les fixes, plus tous les segments en place. */
const sonden = async () => [...new Set([...FEST_IDS.filter((x) => x !== null),
  ...(await q("select distinct u.seg from public.app_state_datei_segmente s, unnest(s.segmente) u(seg)")).map((r) => r.seg)])];
/** Les valeurs de kommt_vor et kommt_vor_wert pour chaque (quelle, id), triées. */
async function werte(ids) {
  const rows = await q(`select k, i, public.app_state_datei_kommt_vor(k, i) v, public.app_state_datei_kommt_vor_wert(k, i) vw
                          from unnest($1::text[]) k, unnest($2::text[]) i order by 1, 2`, [ALLE_Q, ids]);
  const nul = await q("select k, public.app_state_datei_kommt_vor(k, null) v, public.app_state_datei_kommt_vor_wert(k, null) vw from unnest($1::text[]) k order by 1", [ALLE_Q]);
  return { n: ids.length, rows, nul };
}
/** Les TROIS corps de 421970, tirés du fichier (pas recopiés) : sans le remplissage, qui rafraîchirait le stand. */
const ALT_FN = [...fs.readFileSync(path.join(process.cwd(), "supabase/migrations", ALT), "utf8")
  .matchAll(/create or replace function public\.app_state_datei_(?:vorkommen_bauen|kommt_vor|kommt_vor_wert)\([\s\S]*?\n\$\$;/g)].map((m) => m[0]);
/** Le monde SANS 418600 : les corps de 421970 posés dans une transaction ANNULÉE. */
const ohne418600 = async (fn) => { await db.exec("begin"); try { await db.exec(ALT_FN.join("\n")); return await fn(); } finally { await db.exec("rollback"); } };
const tenue = () => q(`select s.quelle from public.app_state_datei_segmente s
                        where (select coalesce(array_agg(z.segment order by z.segment), '{}') from public.app_state_datei_segment z where z.quelle = s.quelle)
                              is distinct from (select coalesce(array_agg(u.seg order by u.seg), '{}') from unnest(s.segmente) u(seg))`);
const melden = (t) => { if (process.env.DAT_MESSUNG) fs.appendFileSync(process.env.DAT_MESSUNG, t + "\n"); };
const koerper = (sig) => w("select pg_get_functiondef($1::regprocedure)", [sig]);

beforeAll(async () => {
  db = await basisAufbauen();
  for (const [k, v] of Object.entries(BLOBS)) { await setzen(k, v); await setzen("demo:" + k, v); }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("dat-05 · parité clé par clé", () => {
  it("kommt_vor et _wert = ceux de 421970, pour chaque quelle et chaque id (après écriture par le déclencheur)", async () => {
    expect(ALT_FN.length).toBe(3);
    const ids = await sonden();
    const neu = await werte(ids);
    const alt = await ohne418600(() => werte(ids));
    expect(neu.n).toBeGreaterThan(40);
    expect(neu.rows.length).toBe(alt.rows.length);
    expect(neu.rows).toEqual(alt.rows);
    expect(neu.nul).toEqual(alt.nul);
    // la parité a du sens : les trois valeurs sont présentes
    const v = new Set(neu.rows.map((r) => String(r.v))); const vw = new Set(neu.rows.map((r) => String(r.vw)));
    expect([...v].sort()).toEqual(["false", "null", "true"]);
    expect([...vw].sort()).toEqual(["false", "null", "true"]);
  });
  it("même parité après une écriture SANS déclencheur (stand périmé : null) et après effacement (value null)", async () => {
    await db.exec("begin");
    try {
      await roh("update public.app_state set value = $1, version = version + 1 where key = 'state:lohn'", [JSON.stringify([{ fileId: "neu1" }])]);
      await db.query("update public.app_state set value = null where key = 'demo:state:lohn'");
      expect(await w("select count(*)::int from public.app_state_datei_segment where quelle = 'demo:state:lohn'")).toBe(0);   // cascade
      const ids = await sonden();
      const neu = await werte(ids);
      await db.exec(ALT_FN.join("\n"));
      expect(neu).toEqual(await werte(ids));
      expect(neu.rows.find((r) => r.k === "state:lohn" && r.i === "lf1").v).toBe(null);          // stand périmé : le juge relira le blob
      expect(neu.rows.find((r) => r.k === "demo:state:lohn" && r.i === "lf1").v).toBe(false);    // effacé : comme aujourd'hui
    } finally { await db.exec("rollback"); }
  });
});

describe("dat-05 · la table enfant est tenue, par diff", () => {
  it("= unnest(segmente) pour chaque quelle ; une ligne par segment", async () => {
    expect(await tenue()).toEqual([]);
    expect(await w("select count(*)::int from public.app_state_datei_segment")).toBe(
      await w("select coalesce(sum(cardinality(segmente)), 0)::int from public.app_state_datei_segmente"));
  });
  it("une écriture : les segments qui restent ne sont pas réécrits (xmin), les nouveaux entrent, les disparus sortent", async () => {
    await db.exec("begin");
    try {
      const vor = new Map((await q("select segment, xmin::text x from public.app_state_datei_segment where quelle = 'state:lohn'")).map((r) => [r.segment, r.x]));
      await setzen("state:lohn", JSON.stringify([{ id: "l1", maId: "anna-a", fileId: "lf1" }, { id: "l9", fileId: "lf99" }]));
      const nach = new Map((await q("select segment, xmin::text x from public.app_state_datei_segment where quelle = 'state:lohn'")).map((r) => [r.segment, r.x]));
      expect(nach.get("lf1")).toBe(vor.get("lf1"));
      expect(nach.get("fileId")).toBe(vor.get("fileId"));
      expect(nach.has("lf99")).toBe(true);
      expect(nach.has("lf10")).toBe(false);
      expect(vor.has("lf10")).toBe(true);
      expect(await tenue()).toEqual([]);
      expect(await w("select public.app_state_datei_kommt_vor('state:lohn', 'lf99')")).toBe(true);
      expect(await w("select public.app_state_datei_kommt_vor('state:lohn', 'lf10')")).toBe(false);
    } finally { await db.exec("rollback"); }
  });
});

describe("dat-05 · coût d'écriture de state:lohn (blocs lus, déterministe ; pas d'interrupteur : vaut pour tous)", () => {
  // 3 000 entrées (2,7 Mo à l'échelle du banc de coût). Compteurs de la transaction (pg_stat_get_xact_*).
  const blob = (s) => `(select jsonb_agg(jsonb_build_object('id', 'l' || g, 'fileId', 'lf' || (g + ${s}), 'notiz', repeat('x', 120)))::text from generate_series(1, 3000) g)`;
  const zaehl = async () => (await q(`select coalesce(sum(pg_stat_get_xact_blocks_fetched(oid)), 0)::int b,
    coalesce(sum(pg_stat_get_xact_tuples_inserted(oid)) filter (where oid = 'public.app_state_datei_segment'::regclass), 0)::int i,
    coalesce(sum(pg_stat_get_xact_tuples_deleted(oid)) filter (where oid = 'public.app_state_datei_segment'::regclass), 0)::int d from pg_class`))[0];
  const schreiben = async (s) => { const a = await zaehl(); await db.query(`update public.app_state set value = ${blob(s)} where key = 'state:lohn'`); const z = await zaehl(); return { b: z.b - a.b, i: z.i - a.i, d: z.d - a.d }; };
  const ANDERE = (s) => `(select jsonb_agg(jsonb_build_object('id', 'w' || g, 'text', repeat('w', 120) || ${s}))::text from generate_series(1, 3000) g)`;
  const andereSchreiben = async (s) => { const a = await zaehl(); await db.query(`insert into public.app_state (key, value) values ('state:witness', ${ANDERE(s)}) on conflict (key) do update set value = excluded.value`); const z = await zaehl(); return { b: z.b - a.b, i: z.i - a.i, d: z.d - a.d }; };
  /** Les trois écritures, dans un monde donné (blob de départ remis à l'identique avant chacune). */
  const reihe = async () => {
    await db.query(`update public.app_state set value = ${blob(0)} where key = 'state:lohn'`);
    const gleich = await schreiben(0);
    const prozent = await schreiben(30);
    await andereSchreiben(1);
    const andere = await andereSchreiben(2);
    return { gleich, prozent, andere };
  };
  it("GARDE : la réécriture identique (cas le plus fréquent) coûte au plus 1,2 × le monde sans 418600, sans toucher la table enfant ; 1 % d'ids changés : au plus 3 ×, exactement le diff", async () => {
    await db.exec("begin");
    try {
      const mit = await reihe();
      await db.exec(ALT_FN.join("\n"));
      const ohne = await reihe();
      expect({ i: mit.gleich.i, d: mit.gleich.d }).toEqual({ i: 0, d: 0 });            // identique : aucune ligne enfant touchée
      expect(mit.gleich.b).toBeLessThanOrEqual(1.2 * ohne.gleich.b);
      expect({ i: mit.prozent.i, d: mit.prozent.d }).toEqual({ i: 30, d: 30 });         // 30 ids nouveaux, 30 disparus
      expect(mit.prozent.b).toBeLessThanOrEqual(3 * ohne.prozent.b);
    } finally { await db.exec("rollback"); }
  });
  it("TÉMOIN : une autre clé (hors des 12 du déclencheur) ne bouge pas — aucune ligne de segments, même coût que sans 418600", async () => {
    await db.exec("begin");
    try {
      const mit = await reihe();
      expect(await w("select count(*)::int from public.app_state_datei_segmente where quelle = 'state:witness'")).toBe(0);
      expect(mit.andere.i + mit.andere.d).toBe(0);                                        // aucune ligne de la table enfant
      await db.exec(ALT_FN.join("\n"));
      const ohne = await reihe();
      expect(mit.andere.b).toBeLessThanOrEqual(1.2 * ohne.andere.b);
      melden(`dat-05 · écriture, blocs (avec / sans 418600) : state:lohn identique ${mit.gleich.b} / ${ohne.gleich.b} · 1 % ${mit.prozent.b} / ${ohne.prozent.b} · autre clé ${mit.andere.b} / ${ohne.andere.b}`);
    } finally { await db.exec("rollback"); }
  });
  it("la garde ne saute pas le remplissage : une quelle dont la table enfant est vide est remplie même si segmente n'a pas changé", async () => {
    await db.exec("begin");
    try {
      await db.query("delete from public.app_state_datei_segment where quelle = 'state:antraege'");   // table DÉRIVÉE, dans une transaction annulée
      await db.query("select public.app_state_datei_vorkommen_bauen('state:antraege')");
      expect(await tenue()).toEqual([]);
      expect(await w("select count(*)::int from public.app_state_datei_segment where quelle = 'state:antraege'")).toBeGreaterThan(0);
    } finally { await db.exec("rollback"); }
  });
});

describe("dat-05 · fermée", () => {
  it("RLS on, aucune policy, classe 'system' ; anon n'a aucun droit ; authenticated (droits Supabase par défaut compris) ne lit ni n'écrit", async () => {
    expect(await w("select relrowsecurity from pg_class where oid = 'public.app_state_datei_segment'::regclass")).toBe(true);
    expect(await w("select count(*)::int from pg_policies where schemaname = 'public' and tablename = 'app_state_datei_segment'")).toBe(0);
    expect(await w("select klasse from public.tabellen_klassen where tabelle = 'app_state_datei_segment'")).toBe("system");
    for (const pr of ["select", "insert", "update", "delete"]) expect(await w("select has_table_privilege('anon', 'public.app_state_datei_segment', $1)", [pr]), pr).toBe(false);
    const r = await als(db, "teamleiter", async () => {
      const n = await w("select count(*)::int from public.app_state_datei_segment");
      let ins = "ok"; await db.exec("begin");
      try { await db.query("insert into public.app_state_datei_segment (quelle, segment) values ('state:lohn', 'x')"); } catch (e) { ins = e.code; } finally { await db.exec("rollback"); }
      return { n, ins };
    });
    expect(r).toEqual({ n: 0, ins: "42501" });
    for (const r2 of ["anon", "authenticated"]) for (const f of ["app_state_datei_kommt_vor(text, text)", "app_state_datei_kommt_vor_wert(text, text)", "app_state_datei_vorkommen_bauen(text)"])
      expect(await w("select has_function_privilege($1, $2, 'execute')", [r2, "public." + f]), r2 + " " + f).toBe(false);
  });
});

describe("dat-05 · les corps", () => {
  it("kommt_vor / _wert : le texte de 421970 où « p_id = any(s.segmente) » devient la recherche de PK — rien d'autre", async () => {
    const neu = { kv: await koerper("public.app_state_datei_kommt_vor(text, text)"), kw: await koerper("public.app_state_datei_kommt_vor_wert(text, text)"), vb: await koerper("public.app_state_datei_vorkommen_bauen(text)") };
    const alt = await ohne418600(async () => ({ kv: await koerper("public.app_state_datei_kommt_vor(text, text)"), kw: await koerper("public.app_state_datei_kommt_vor_wert(text, text)"), vb: await koerper("public.app_state_datei_vorkommen_bauen(text)") }));
    const PK = "exists (select 1 from public.app_state_datei_segment z where z.quelle = p_quelle and z.segment = p_id)";
    for (const k of ["kv", "kw"]) {
      expect(alt[k].split("p_id = any(s.segmente)").length - 1, k).toBe(1);
      expect(neu[k], k).not.toContain("segmente)");
      expect(neu[k], k).toBe(alt[k].replace("p_id = any(s.segmente)", PK));
    }
    const zeilen = (t) => t.split("\n");
    const plus = zeilen(neu.vb).filter((z) => !zeilen(alt.vb).includes(z));
    const minus = zeilen(alt.vb).filter((z) => !zeilen(neu.vb).includes(z));
    expect(minus).toEqual(["declare r record; v_ok boolean;"]);
    expect(plus[0]).toBe("declare r record; v_ok boolean; v_seg text[]; v_alt text[];");
    expect(plus.join("\n")).not.toMatch(/app_state\b(?!_datei)/);   // le diff ne touche que les tables dérivées
  });
  it("421980 : les juges greffés appellent toujours kommt_vor(text, text) et kommt_vor_wert(text, text)", async () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql"), "utf8");
    expect(quelle).toContain("'app_state_datei_kommt_vor'");
    expect(quelle).toContain("'app_state_datei_kommt_vor_wert'");
    expect(await w("select count(*)::int from pg_proc where proname in ('app_state_datei_kommt_vor', 'app_state_datei_kommt_vor_wert')")).toBe(2);
    const n = await w(`select count(*)::int from pg_proc p join pg_namespace s on s.oid = p.pronamespace
                        where s.nspname = 'public' and p.prosrc like '%app_state_datei_kommt_vor%' and p.proname not like 'app_state_datei_kommt_vor%'`);
    expect(n).toBeGreaterThanOrEqual(2);
  });
});

describe("dat-05 · rejeu", () => {
  it("rejouée deux fois : fonctions et table enfant identiques (0 ligne réécrite)", async () => {
    const sigs = ["public.app_state_datei_kommt_vor(text, text)", "public.app_state_datei_kommt_vor_wert(text, text)", "public.app_state_datei_vorkommen_bauen(text)"];
    const f = async () => Promise.all(sigs.map(koerper));
    const z = () => q("select quelle, segment, xmin::text x from public.app_state_datei_segment order by 1, 2");
    const vorF = await f(); const vorZ = await z();
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect(await f()).toEqual(vorF);
    expect(await z()).toEqual(vorZ);
    expect(await tenue()).toEqual([]);
  });
});
