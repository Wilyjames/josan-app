// ============================================================
//  V2-RECETTE · AUDIT-R01-R60 M12 (19.12.2026) — R33 (concept §18.3) rejoué en PGlite pour les domaines que
//  r33-recette-pglite.test.js ne rejouait pas : plan, terrain, ln, geld, res (verw et komm y sont déjà).
//  Même environnement de recette : base entière (arbre complet des migrations, monde m2-s-droits/_welt.js),
//  `app_config.read_from` simulé. Pour chaque domaine, sa porte serveur réelle :
//    plan    : autopilot_planung_melden (trace « automatisch » du Tausch, bureau Disposition) → autopilot_planung_spur ;
//    terrain : autopilot_terrain_1214_takt (les laufs du domaine, service_role) → autopilot_terrain_1214_journal ;
//    geld    : geld_autopilot_vormerken (Zuordnung automatique) → geld_autopilot_vormerkung ;
//    res     : tagesbericht_netz_ereignisse_psa (fait D2 « psa:unter_mindest » du Netz, lecture seule) ;
//    ln      : AUCUN exécuteur serveur (20261218160000) — on prouve qu'aucune fonction ne lit sa clé ni n'appelle
//              le lecteur d'AUTO pour « ln », et que le lecteur lui-même dit non quand la clé est indisponible.
//   ① exercice, V2 et domaines AN : chaque porte agit ;
//   ② V2 coupé (toutes les clés concept:v2_* AUS : celles de l'app et toutes celles que nomme une migration) : même parcours, mêmes réponses ;
//   ③ clés de domaine indisponibles (absentes, AUS, maîtresse seule, domaines seuls, illisibles, sans carte) :
//      aucun geste automatique nouveau, rien écrit ;
//   ④ ce qui est déjà parti reste en base, intact (les lignes ne sont ni effacées ni modifiées par la coupure).
//  DONNÉES INVENTÉES (comptes de banc). À lancer en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MASTER = "zwilling:autopilot_1214", ZU = "zwilling:ein_zustand_1213", NETZ = "tagesbericht:netz";
const D = { plan: "autopilot:plan_1214", terrain: "autopilot:terrain_1214", ln: "autopilot:ln_1214", geld: "autopilot:geld_1214", res: "autopilot:res_1214" };
const MIG = path.join(process.cwd(), "supabase/migrations");
// les clés V2 de l'app (liste de r33-recette-pglite.test.js) ET toutes celles que nomme une migration
const V2_APP = ["concept:v2_ausfuehrung_1216", "concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216",
  "concept:v2_propagation_1216", "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216",
  "concept:v2_ziel_1216", "concept:v2_ecran_lage_1217", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
  "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_ecran_selbst_1217"];
const V2_SERVER = [...new Set(fs.readdirSync(MIG).filter((f) => f.endsWith(".sql"))
  .flatMap((f) => fs.readFileSync(path.join(MIG, f), "utf8").match(/concept:v2_[a-z0-9_]+/g) || []))];
const V2 = [...new Set([...V2_APP, ...V2_SERVER])].sort();
const alle = (wert) => Object.fromEntries(V2.map((k) => [k, wert]));
const domaenen = (wert) => Object.fromEntries(Object.values(D).map((k) => [k, wert]));
const PSA = { psaArtikel: [{ id: "psa-r33", name: "Test Helm", bestand: 0, mindest: 2 }], psaBestellungen: [] };
let W, H;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const karte = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(o)]);
  const stand = async () => ({
    plan: await q("select art, objekt, profil, grund from public.autopilot_planung_spur order by id"),
    terrain: await q("select * from public.autopilot_terrain_1214_journal order by 1"),
    geld: await q("select art, ref, von, erledigt_am from public.geld_autopilot_vormerkung order by art, ref"),
  });
  // les gestes de chaque domaine (réponse brute)
  const plan = (o) => als("einsatzleiter", "select public.autopilot_planung_melden('tausch_umgesetzt', $1) r", [o]);
  const terrain = () => als("service", "select public.autopilot_terrain_1214_takt() r");
  const geld = (ref) => als("chefin", "select public.geld_autopilot_vormerken('zuordnung_tankbeleg', array[$1]) r", [ref]);
  const res = () => als("service", "select public.tagesbericht_netz_ereignisse_psa() r");
  const darf = (d) => als("service", "select public.autopilot_darf($1, 1) r", [d]);
  return { q, als, karte, stand, plan, terrain, geld, res, darf };
};

beforeAll(async () => {
  W = await weltAufbauen(); H = helfer(W);
  await H.q("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value", [J(PSA)]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

const AN = { [ZU]: "an", [MASTER]: "an", [NETZ]: "an", ...domaenen("an") };

describe("R33 · M12 · domaines plan, terrain, ln, geld, res (base entière, read_from simulé)", () => {
  let vorher;
  it("R33 · M12 ① exercice en cours, V2 et domaines AN : chaque porte de domaine agit", async () => {
    expect(V2_SERVER.length).toBeGreaterThan(0);
    expect(V2.length).toBe(V2_APP.length + V2_SERVER.filter((k) => !V2_APP.includes(k)).length);
    await H.karte({ ...AN, ...alle("an") });
    expect(await H.plan("antrag-r33-a")).toEqual({ an: true, neu: true });
    const t = await H.terrain();
    expect(t.lauf).not.toEqual({ aus: true });
    expect(typeof t.lauf).toBe("object");
    expect(t.lauf_b).not.toEqual({ aus: true });
    expect(typeof t.lauf_b).toBe("object");
    expect(await H.geld("tb-r33-a")).toEqual(["tb-r33-a"]);
    expect(await H.res()).toEqual([{ typ: "psa:unter_mindest", objekt: "psa-r33" }]);
    for (const d of ["plan", "terrain", "ln", "geld", "res"]) expect(await H.darf(d), d).toBe(true);
    vorher = await H.stand();
    expect(vorher.plan).toEqual([{ art: "tausch_umgesetzt", objekt: "antrag-r33-a", profil: "dispo:einsatzleiter", grund: "Schichttausch genehmigt — automatisch im Plan eingetragen" }]);
    expect(vorher.geld.map((z) => [z.art, z.ref, z.von, z.erledigt_am])).toEqual([["zuordnung_tankbeleg", "tb-r33-a", KONTEN.chefin.sub, null]]);
  });

  it("R33 · M12 ① ln : aucune fonction serveur ne lit autopilot:ln_1214 ni n'appelle le lecteur d'AUTO pour « ln »", async () => {
    const procs = await H.q("select p.proname, p.prosrc from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'");
    expect(procs.filter((p) => /ln_1214/.test(p.prosrc)).map((p) => p.proname)).toEqual([]);
    expect(procs.filter((p) => /autopilot_(?:darf|an|tx|stufe)\s*\(\s*'ln'/.test(p.prosrc)).map((p) => p.proname)).toEqual([]);
    // contre-épreuve : le même filtre voit un lecteur « ln » s'il existait
    expect([{ proname: "x", prosrc: "if public.autopilot_darf('ln', 4) then" }].filter((p) => /autopilot_(?:darf|an|tx|stufe)\s*\(\s*'ln'/.test(p.prosrc))).toHaveLength(1);
    // et les autres domaines ont bien leur lecteur au serveur (sinon le banc ne prouverait rien)
    for (const d of ["plan", "terrain", "geld", "res"]) expect(procs.some((p) => new RegExp(`autopilot_darf\\s*\\(\\s*'${d}'|'autopilot:${d}_1214'|\\$1, \\$2\\)' into v using '${d}'`).test(p.prosrc)), d).toBe(true);
  });

  it("R33 · M12 ② V2 coupé pendant l'exercice : chaque domaine suit le même parcours", async () => {
    await H.karte({ ...AN, ...alle("aus") });
    expect(await H.plan("antrag-r33-b")).toEqual({ an: true, neu: true });
    const t = await H.terrain();
    expect(t.lauf).not.toEqual({ aus: true });
    expect(t.lauf_b).not.toEqual({ aus: true });
    expect(await H.geld("tb-r33-b")).toEqual(["tb-r33-b"]);
    expect(await H.res()).toEqual([{ typ: "psa:unter_mindest", objekt: "psa-r33" }]);
    for (const d of ["plan", "terrain", "ln", "geld", "res"]) expect(await H.darf(d), d).toBe(true);
    vorher = await H.stand();
    expect(vorher.plan.map((z) => z.objekt)).toEqual(["antrag-r33-a", "antrag-r33-b"]);
    expect(vorher.geld.map((z) => z.ref)).toEqual(["tb-r33-a", "tb-r33-b"]);
  });

  it("R33 · M12 ③ clés de domaine indisponibles : aucun nouveau geste automatique, rien n'est écrit", async () => {
    const karten = [
      { [ZU]: "an", [NETZ]: "an", ...alle("aus") },                                    // clés de domaine absentes
      { [ZU]: "an", [NETZ]: "an", [MASTER]: "an", ...domaenen("aus"), ...alle("an") },  // domaines AUS, V2 AN
      { [ZU]: "an", [NETZ]: "an", [MASTER]: "an" },                                    // maîtresse seule
      { [ZU]: "an", [NETZ]: "an", ...domaenen("an"), [MASTER]: "aus" },                // domaines seuls, maîtresse AUS
      { [ZU]: "an", [NETZ]: "an", [MASTER]: "AN", ...domaenen(true) },                 // valeurs illisibles : jamais « an »
      { [ZU]: "an", [NETZ]: "an", [MASTER]: "an", ...domaenen("nicht verfügbar") },
    ];
    for (const k of karten) {
      await H.karte(k);
      expect(await H.plan("antrag-r33-c"), J(k)).toEqual({ an: false });
      expect(await H.terrain(), J(k)).toEqual({ lauf: { aus: true }, lauf_b: { aus: true } });
      expect(await H.geld("tb-r33-c"), J(k)).toEqual([]);
      expect(await H.res(), J(k)).toEqual([]);
      for (const d of ["plan", "terrain", "ln", "geld", "res"]) expect(await H.darf(d), `${d} ${J(k)}`).toBe(false);
    }
    await H.q("delete from public.app_config where key = 'read_from'");               // aucune carte du tout
    expect(await H.plan("antrag-r33-c")).toEqual({ an: false });
    expect(await H.terrain()).toEqual({ lauf: { aus: true }, lauf_b: { aus: true } });
    expect(await H.geld("tb-r33-c")).toEqual([]);
    expect(await H.res()).toEqual({ aus: true });                                     // sans carte, même le Netz est AUS : rien lu
    for (const d of ["plan", "terrain", "ln", "geld", "res"]) expect(await H.darf(d), d).toBe(false);
    expect(await H.stand()).toEqual(vorher);
  });

  it("R33 · M12 ④ ce qui est déjà parti reste en base, intact, clés éteintes", async () => {
    await H.karte({ [ZU]: "an", ...alle("aus") });                                    // V2 coupé, domaines indisponibles
    const jetzt = await H.stand();
    expect(jetzt).toEqual(vorher);
    expect(jetzt.plan.every((z) => z.profil === "dispo:einsatzleiter" && /automatisch/.test(z.grund))).toBe(true);
    expect(jetzt.geld.every((z) => z.von === KONTEN.chefin.sub)).toBe(true);
  });
});
