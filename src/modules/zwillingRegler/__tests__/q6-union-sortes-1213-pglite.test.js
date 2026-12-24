// ============================================================
//  Z1 · HF3 (13.12.2026) — arbitrage Z1 sur le conflit F2B 20261213700000 ↔ Q6 (640800, 730400). Banc RÉEL (pglite).
//   ① la contrainte zwilling_szenario_art_check = l'UNION de toutes les sortes de la journée, dans 700000 puis 730400 ;
//      chaque sorte s'enregistre après toute la chaîne ;
//   ② une pose sur des lignes existantes (plan_baustelle, ereignis de 640800) ne casse pas : 700000, 730300, 730400 se posent ;
//   ③ les greffes F2B posées : « plan » reste une Übung (0A000 en Entwurf) ; les sortes de Q6 s'enregistrent en Entwurf et
//      se calculent par Q6 ;
//   ④ zwilling_prognose_woche a sa classe (betrieb), comme zwilling_kette_woche ;
//   ⑤ l'inverse de 730400 revient à l'union de 700000, sans effacer.
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const F2B = "20261213700000_zwilling_f2b_leitstand.sql";
const T7 = "20261213730300_q6_annehmen_t7.sql";
const WEI = "20261213730400_q6_weitere_uebernehmen.sql";
const ALLE = ["frist", "vertretung", "baustelle_stopp", "ausfall_personal", "plan_baustelle", "ereignis", "plan", "ablauf_ausfall", "fahrgemeinschaft", "neue_baustelle"];
const RG = "zwilling:regler_1213";
const LS = "zwilling:leitstand_voll_1213";
const Q6 = "zwilling:q6_konzept_1213";
const TAG = "q6-union-woche";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "service_role" })]); await db.exec("set local role service_role"); }
      else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const einfuegen = (art) => q(`insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis) values ('Banc', $1, 'training', '{}'::jsonb, '{}'::jsonb) returning id`, [art]);
  return { q, als, schalter, einfuegen };
};
const artListe = (def) => (String(def).match(/'([a-z_]+)'/g) || []).map((x) => x.slice(1, -1)).sort();

beforeAll(async () => {
  W = await weltAufbauen();
  await helfer(W).q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    [`plan:week:${TAG}`, J({ tag: TAG, monday: "2026-12-14T00:00:00.000Z", blocks: [{ t: ["Baustelle Ost (erfunden)", "", "", "", "", "", ""], p: [[["100 SI", "MA Rolle 1", "", "", "", ""], null, null, null, null, null, null]] }] })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① l'union", () => {
  it("700000 et 730400 posent l'union (730400 : + neue_baustelle) ; l'arbre posé l'a", async () => {
    const mig = (f) => lies(`supabase/migrations/${f}`).match(/add constraint zwilling_szenario_art_check\s+check \(art in \(([^)]*)\)\)/)[1];
    expect(artListe(mig(F2B))).toEqual(ALLE.filter((a) => a !== "neue_baustelle").sort());
    expect(artListe(mig(WEI))).toEqual([...ALLE].sort());
    const d = (await helfer(W).q("select pg_get_constraintdef(oid) d from pg_constraint where conname = 'zwilling_szenario_art_check'"))[0].d;
    expect(artListe(d)).toEqual([...ALLE].sort());
  });
  it("chaque sorte de la journée s'enregistre après toute la chaîne ; une autre non", async () => {
    const H = helfer(W);
    await W.exec("begin");
    try {
      for (const a of ALLE) expect((await H.einfuegen(a))[0].id, a).toBeTruthy();
    } finally { await W.exec("rollback"); }
    await W.exec("begin");
    await expect(H.einfuegen("erfunden")).rejects.toMatchObject({ code: "23514" });
    await W.exec("rollback");
  });
});

describe("② la pose sur des lignes existantes", () => {
  it("des scénarios plan_baustelle et ereignis existent : 700000, 730300, 730400 se posent sans casser", async () => {
    const db = await weltAufbauen({ ohne: [F2B, T7, WEI, "20261221900000_planspiel_eingestellt_real.sql"] });   // 20261221900000 greffe sur F2B, elle sort avec elle
    try {
      const H = helfer(db);
      for (const a of ["frist", "vertretung", "baustelle_stopp", "ausfall_personal", "plan_baustelle", "ereignis"]) await H.einfuegen(a);
      for (const f of [F2B, T7, WEI]) await db.exec(lies(`supabase/migrations/${f}`));
      const n = (await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n;
      expect(n).toBe(6);
      const d = (await H.q("select convalidated v from pg_constraint where conname = 'zwilling_szenario_art_check'"))[0];
      expect(d.v).toBe(true);
    } finally { await db.close(); }
  }, 600000);
});

describe("③ F2B et Q6 côte à côte", () => {
  it("greffes posées : « plan » reste une Übung ; fahrgemeinschaft s'enregistre en Entwurf par Q6", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [LS]: "an", [Q6]: "an" });
    const g = await H.als("service", "select public.zwilling_f2b_anwenden() r");
    expect(g.gesetzt.some((m) => m.includes("f2b:10"))).toBe(true);
    const P = { baustelle: "BS Nord", zeilen: [{ key: "glied:1", heute: 80, simuliert: 40 }] };
    expect(await H.als("chefin", "select public.zwilling_szenario_speichern('Banc', 'plan', 'entwurf', $1::jsonb) r", [J(P)])).toBe("0A000");
    expect((await H.als("chefin", "select public.zwilling_szenario_speichern('Banc', 'plan', 'training', $1::jsonb) r", [J(P)])).id).toBeTruthy();
    const FG = { woche: TAG, datum: "2026-12-14", baustelle: "Baustelle Ost (erfunden)", szenario: "B", stufe: "standard",
      signatur: "0123456789abcdef0123456789abcdef", gruppen: 2, zeilen: [{ key: "sz:b", heute: null, simuliert: 2 }] };
    const s = await H.als("chefin", "select public.zwilling_szenario_speichern('Banc', 'fahrgemeinschaft', 'entwurf', $1::jsonb) r", [J(FG)]);
    expect(s.id, J(s)).toBeTruthy();
    const e = (await H.q("select ergebnis from public.zwilling_szenario where id = $1", [s.id]))[0].ergebnis;
    expect(e.profile).toBeUndefined();   // pas le calcul de F2B
    expect(e.stand).toMatch(/^[0-9a-f]{32}$/);   // celui de Q6 (730400)
    expect((await H.als("service", "select public.zwilling_f2b_zurueck() r")).entfernt.some((m) => m.includes("f2b:10"))).toBe(true);
  });
});

describe("④ la classe de la table neuve", () => {
  it("zwilling_prognose_woche : betrieb, comme zwilling_kette_woche", async () => {
    const r = await helfer(W).q("select tabelle, klasse from public.tabellen_klassen where tabelle in ('zwilling_prognose_woche', 'zwilling_kette_woche') order by tabelle");
    expect(r).toEqual([{ tabelle: "zwilling_kette_woche", klasse: "betrieb" }, { tabelle: "zwilling_prognose_woche", klasse: "betrieb" }]);
  });
});

describe("⑤ l'inverse de 730400", () => {
  it("revient à l'union de 700000 en NOT VALID ; rien n'est effacé", () => {
    const inv = lies(`supabase/rollback/${WEI.replace(".sql", "_inverse.sql")}`);
    const m = inv.match(/add constraint zwilling_szenario_art_check\s+check \(art in \(([^)]*)\)\) not valid;/);
    expect(artListe(m[1])).toEqual(ALLE.filter((a) => a !== "neue_baustelle").sort());
    const code = inv.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop table\b/i);
  });
});
