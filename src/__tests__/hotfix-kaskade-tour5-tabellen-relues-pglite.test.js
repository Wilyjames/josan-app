// ============================================================
//  HOTFIX KASKADE · 06.11.2026, TOUR 5 — LES TABLES RELUES, EN VRAI (pglite,
//  toutes les migrations du dépôt, aucun serveur réel).
//
//  La relecture indépendante 4 (R4-14, R4-05) : le tour 4 arrêtait la cascade
//  avant `speicher` sur TOUTE chute de `baustelle_tabellen_loeschen`, et disait
//  « Der Server hat die Tabellen nicht gelöscht … Planwochen und Speicher
//  blieben unverändert ». Faux dans deux cas, et c'est la classe de décalage de
//  l'incident du staging : la planification se lit des tables (plan_bloecke),
//  C03 y passe en position 1 quand B02 est supprimé, et ses heures restaient en
//  position 2.
//   · R4-14 : la fonction a SUPPRIMÉ, puis la réponse s'est perdue ;
//   · R4-05 : plusieurs noms, B02 supprimé, puis X09 refusé.
//  Ce banc branche la cascade du client sur les VRAIES fonctions serveur
//  (`baustelle_tabellen_loeschen`, `baustelle_loeschen_vorschau`,
//  `baustelle_lohnmonate_gesperrt`, le passage) jouées en pglite :
//   ① réponse perdue après la suppression : l'état RELU dit « supprimé »
//     (plus de ligne baustellen, plus de Kasten, 0 ligne), la cascade finit,
//     les heures de C03 suivent C03 en position 1 ;
//   ② X09 ambigu (deux Baustellen de ce nom, à la casse près) : la passe à
//     blanc refuse AVANT toute suppression réelle — B02 reste dans plan_bloecke,
//     rien n'est décalé, le refus dit vrai.
//  Le magasin KV est la mémoire du client (MEM). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const SUB = "00000000-0000-4000-8000-00000000f405";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {}); }
}

// Le client Supabase du banc : les RPC de la cascade vont à pglite, appel nommé ;
//  le reste rend la réponse neutre du vrai serveur. Un thenable NU (leçon du n°447).
const ECHT = new Set(["baustelle_tabellen_loeschen", "baustelle_loeschen_vorschau", "baustelle_lohnmonate_gesperrt",
  "baustellen_loeschlauf_oeffnen", "baustellen_loeschlauf_schliessen"]);
let ANTWORT_VERLOREN = null;   // nom dont la suppression RÉELLE passe en base, puis la réponse se perd
const RPC = [];
async function ausfuehren(nom, args) {
  RPC.push({ nom, args });
  if (!ECHT.has(nom)) return nom === "app_state_probe" ? { data: "ok", error: null } : { data: null, error: null };
  const keys = Object.keys(args || {});
  const sql = `select public.${nom}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`;
  let antwort;
  try { antwort = { data: (await als(() => q(sql, keys.map((k) => args[k]))))[0].r, error: null }; }
  catch (e) { antwort = { data: null, error: { code: e.code, message: e.message } }; }
  if (nom === "baustelle_tabellen_loeschen" && args.p_trocken === false && args.p_baustelle === ANTWORT_VERLOREN)
    throw new Error("Netzabbruch (Bank): die Antwort ging verloren");
  return antwort;
}
vi.mock("../supabase.js", () => ({
  supabase: {
    rpc: (nom, args) => ({ then: (ok, nein) => ausfuehren(nom, args).then(ok, nein) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, sGet, sSet, setDemo, setGlobalDemo } = await import("../lib/storage.js");
const K = await import("../lib/baustelleCascade.js");
const { setVerlaufAkteur } = await import("../lib/verlauf.js");

const TAG = "05.10-11.10.26";
const A = "WIL-T5-A01", B = "WIL-T5-B02", C = "WIL-T5-C03", X = "WIL-T5-X09";
const block = (t) => ({ titles: [t, "", "", "", "", "", ""],
  days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })), pers: [], mat: [] });
const woche = () => ({ tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: [A, B, C].map(block) });
let wocheId;
/** La semaine telle que la planification la relit des tables : les Kästen par `block_index`. */
const ausDenTabellen = async () => (await q(`select b.name from public.plan_bloecke pb join public.baustellen b on b.id = pb.baustelle_id
  where pb.woche_id = $1 order by pb.block_index`, [wocheId])).map((r) => r.name);
const geste = (plan) => K.baustelleSidecarsLoeschen(plan, { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (e) => e);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { await db?.close(); });

beforeEach(async () => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  RPC.length = 0; ANTWORT_VERLOREN = null;
  setVerlaufAkteur({ name: "Sarah Kim", drole: "master" });
  await q("delete from public.plan_bloecke where woche_id in (select id from public.plan_wochen where tag = $1)", [TAG]);
  await q("delete from public.baustellen where name ilike 'wil-t5-%'");
  let [w] = await q("select id from public.plan_wochen where tag = $1", [TAG]);
  if (!w) [w] = await q("insert into public.plan_wochen (tag, monday) values ($1, '2026-10-05') returning id", [TAG]);
  wocheId = w.id;
  for (const [i, n] of [A, B, C].entries()) {
    const [b] = await q("insert into public.baustellen (name) values ($1) returning id", [n]);
    await q("insert into public.plan_bloecke (woche_id, block_index, baustelle_id) values ($1, $2, $3)", [wocheId, i, b.id]);
  }
  await sSet("state:ist", { [`${TAG}_2_0`]: { stunden: 8, wer: "m3" } });   // les heures de C03, en position 2
  await sSet("state:anwesen", { [`${TAG}_2_0`]: { da: true } });
});

describe("tour 5 — la cascade contre les vraies fonctions serveur", () => {
  it("① R4-14 : B02 supprimé en base, la réponse se perd — l'état relu dit « supprimé » ; la cascade finit ; C03 et ses heures en position 1", async () => {
    ANTWORT_VERLOREN = B;
    const e = await geste(K.baustellenLoeschplan([woche()], { weekTag: TAG, bi: 1, baustelle: B }));
    const relu = await ausDenTabellen();
    expect(relu, "la base a bien supprimé B02 (plan_bloecke compris)").toEqual([A, C]);
    expect(e && e.message, "aucun faux « nicht gelöscht »").toBeFalsy();
    expect(RPC.map((r) => r.nom), "l'état a été relu").toContain("baustelle_loeschen_vorschau");
    expect(Object.keys(await sGet("state:ist", {})), "les heures de C03 suivent C03 dans la semaine relue")
      .toEqual([`${TAG}_${relu.indexOf(C)}_0`]);
    expect(Object.keys(await sGet("state:anwesen", {}))).toEqual([`${TAG}_${relu.indexOf(C)}_0`]);
  });
  it("① témoin : la vraie vue après suppression — plus de ligne Baustelle, plus de Kasten, 0 ligne ; avant — la ligne et son Kasten", async () => {
    const [vor] = await als(() => q("select public.baustelle_loeschen_vorschau($1) as j", [B]));
    expect(vor.j.baustelle_id).toBeTruthy();
    expect(vor.j.kasten).toEqual([`${TAG}|1`]);
    await als(() => q("select public.baustelle_tabellen_loeschen($1, null, false)", [B]));
    const [nach] = await als(() => q("select public.baustelle_loeschen_vorschau($1) as j", [B]));
    expect({ id: nach.j.baustelle_id, kasten: nach.j.kasten, zeilen: nach.j.zeilen }).toEqual({ id: null, kasten: [], zeilen: 0 });
  });
  it("② R4-05 : plan [B02, X09], X09 ambigu — la passe à blanc refuse AVANT toute suppression réelle ; B02 reste, rien n'est décalé", async () => {
    await q("insert into public.baustellen (name) values ($1), ($2)", [X, X.toLowerCase()]);
    const e = await geste(K.baustellenLoeschplan([woche()], { baustellen: [B, X] }));
    expect(await ausDenTabellen(), "B02 est encore dans les tables").toEqual([A, B, C]);
    expect(RPC.filter((r) => r.nom === "baustelle_tabellen_loeschen" && r.args.p_trocken === false), "aucune suppression réelle").toEqual([]);
    expect(String(e && e.message), "le refus dit vrai").toContain(K.KASKADE_TABELLEN_ABGEBROCHEN);
    expect(String(e && e.message)).toContain("Mehrere Baustellen");
    expect(Object.keys(await sGet("state:ist", {})), "les heures de C03 restent avec C03, en position 2").toEqual([`${TAG}_2_0`]);
  });
});
