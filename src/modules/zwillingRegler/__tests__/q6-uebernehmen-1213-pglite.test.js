// ============================================================
//  Z1 · Q6 ligne 166 (13.12.2026) — 20261213640700_q6_szenario_uebernehmen : « annehmen » d'un Personal- ou
//  Baustelle-Ausfall par le MÊME mécanisme que la simulation, sur l'arbre ENTIER des migrations.
//   ① le fichier : rechnen / speichern reposées sur 153000 mot pour mot, annehmen sur 090000 ; l'inverse rend ces textes ;
//      rien n'est effacé ; aucune paie
//   ② AUS (clé q6) : 55000, rien d'enregistré
//   ③ enregistrer : chaque case vérifiée sur le plan RÉEL ; une case vide ou absente : refusée ; aucun nom en sortie
//   ④ übernehmen : Rückfrage d'abord (rien ne change) ; puis la décision, le Verlauf et les MÊMES Aktionen ; plan changé
//      depuis la simulation → « plan_geaendert » ; Übung → jamais ; hors Leitung → 42501 ; annehmen d'hier refuse ces sortes
//   ⑤ angewendet : une seule fois, borné par le nombre de cases, dans le Verlauf
//   ⑥ l'inverse : plus d'übernehmen ; les scénarios et le Verlauf restent
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; personnes du plan : rôles).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640700_q6_szenario_uebernehmen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const M153 = lies("supabase/migrations/20261213153000_josan_voll_messung_baustelle.sql");
const M090 = lies("supabase/migrations/20261213090000_zwilling_regler.sql");
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
const TAG = "q6-166-woche";
const fn = (src, name) => { const i = src.indexOf(`create or replace function public.${name}(`); return src.slice(i, src.indexOf("$$;", i) + 3); };
let W;

const zelle = (wer) => ["100 SI", wer, "", "", "", ""];
const WOCHE = { tag: TAG, monday: "2026-12-14T00:00:00.000Z", blocks: [
  { t: ["Baustelle Nord", "Baustelle Nord", "", "", "", "", ""], p: [[zelle("MA Rolle 1"), zelle("MA Rolle 1"), null, null, null, null, null], [zelle("MA Rolle 2"), null, null, null, null, null, null]] },
] };

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  const woche = (w) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [`plan:week:${TAG}`, J(w)]);
  return { q, als, schalter, ohne, woche };
};
const EIN = { woche: TAG, funktion: "100 SI", anzahl: 1, aktionen: [{ b: 0, t: 0, p: 0 }, { b: 0, t: 1, p: 0 }], zeilen: [{ key: "schichten", heute: 3, simuliert: 1 }] };
const speichern = (H, k, modus = "entwurf", e = EIN, art = "ausfall_personal") =>
  H.als(k, "select public.zwilling_szenario_speichern('Ausfall Test', $1, $2, $3::jsonb) r", [art, modus, J(e)]);
const ueber = (H, k, id, ok) => H.als(k, "select public.zwilling_szenario_uebernehmen($1::uuid, $2) r", [id, ok]);

beforeAll(async () => { W = await weltAufbauen(); await helfer(W).woche(WOCHE); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("Q6 l.166 ① le fichier", () => {
  it("les corps d'hier mot pour mot, plus les branches ; l'inverse rend ces textes ; rien n'est effacé", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+(table|function)|truncate|update\s+public\.app_state|insert\s+into\s+public\.app_state)\b/i);
    expect(code).not.toMatch(/lohn_\w+\s*\(/i);
    for (const [src, name] of [[M153, "zwilling_szenario_rechnen"], [M153, "zwilling_szenario_speichern"], [M090, "zwilling_szenario_annehmen"]]) {
      for (const l of fn(src, name).split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("--"))) expect(fn(MIG, name), `${name}: ${l}`).toContain(l);
      expect(INV).toContain(fn(src, name));
    }
    expect(INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n")).not.toMatch(/\b(delete\s+from|drop\s+(table|function|column)|truncate)\b/i);   // seule la contrainte est reposée (NOT VALID)
  });
});

describe("Q6 l.166 ② AUS", () => {
  it("clé q6 éteinte : 55000, rien d'enregistré", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an" });
    await H.ohne(Q6);
    expect(await speichern(H, "chefin")).toBe("55000");
    expect((await H.q("select count(*)::int n from public.zwilling_szenario where art = 'ausfall_personal'"))[0].n).toBe(0);
  });
});

describe("Q6 l.166 ③ enregistrer", () => {
  it("cases vérifiées sur le plan réel ; une case vide refusée ; aucun nom en sortie ; hors Leitung : 42501", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const r = await speichern(H, "chefin");
    expect(r.ergebnis).toMatchObject({ art: "ausfall_personal", woche: TAG, zellen: 2 });
    expect(r.ergebnis.stand).toMatch(/^[0-9a-f]{32}$/);
    expect(J(r)).not.toContain("MA Rolle");
    expect(await speichern(H, "chefin", "entwurf", { ...EIN, aktionen: [{ b: 0, t: 2, p: 0 }] })).toBe("22023");   // case vide
    expect(await speichern(H, "chefin", "entwurf", { ...EIN, aktionen: [{ b: 3, t: 0, p: 0 }] })).toBe("22023");   // bloc absent
    expect(await speichern(H, "chefin", "entwurf", { ...EIN, aktionen: [{ b: 0, t: 0, p: 0 }, { b: 0, t: 0, p: 0 }] })).toBe("22023");   // doublon
    expect(await speichern(H, "chefin", "entwurf", { ...EIN, woche: "inconnue" })).toBe("22023");
    const bau = await speichern(H, "chefin", "entwurf", { woche: TAG, baustelle: "Baustelle Nord", aktionen: [{ b: 0, t: 0, p: 1 }] }, "plan_baustelle");
    expect(bau.ergebnis.zellen).toBe(1);
    const el = await speichern(H, "einsatzleiter");
    expect(["42501", "55000"]).toContain(el);
  });
});

describe("Q6 l.166 ④ übernehmen", () => {
  it("Rückfrage, puis décision + Verlauf + les mêmes Aktionen ; une fois", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const { id } = await speichern(H, "chefin");
    const rf = await ueber(H, "chefin", id, false);
    expect(rf).toMatchObject({ rueckfrage: true, art: "ausfall_personal", zellen: 2, woche: TAG });
    expect((await H.q("select angenommen_am from public.zwilling_szenario where id = $1", [id]))[0].angenommen_am).toBeNull();
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [id])).toBe("22023");   // le chemin d'hier refuse
    const ja = await ueber(H, "chefin", id, true);
    expect(ja).toMatchObject({ angenommen: true, woche: TAG, aktionen: EIN.aktionen });
    expect((await H.q("select count(*)::int n from public.zwilling_regler_verlauf where art = 'szenario' and ziel = $1", [id]))[0].n).toBe(1);
    expect(await ueber(H, "chefin", id, true)).toBe("22023");
    // le plan lui-même n'a pas été touché par le serveur
    expect(JSON.parse((await H.q("select value from public.app_state where key = $1", [`plan:week:${TAG}`]))[0].value)).toEqual(WOCHE);
  });
  it("plan changé depuis la simulation : « plan_geaendert », rien n'est accepté ; Übung : 0A000", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const { id } = await speichern(H, "chefin");
    await H.woche({ ...WOCHE, blocks: [{ ...WOCHE.blocks[0], t: ["Baustelle Nord", "Baustelle Nord", "Neu", "", "", "", ""] }] });
    expect(await ueber(H, "chefin", id, true)).toMatchObject({ angenommen: false, grund: "plan_geaendert" });
    expect((await H.q("select angenommen_am from public.zwilling_szenario where id = $1", [id]))[0].angenommen_am).toBeNull();
    await H.woche(WOCHE);
    const ub = await speichern(H, "chefin", "training");
    expect(await ueber(H, "chefin", ub.id, true)).toBe("0A000");
  });
});

describe("Q6 l.166 ⑤ angewendet", () => {
  it("une seule fois, borné, dans le Verlauf", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const { id } = await speichern(H, "chefin");
    const ang = (ok, f) => H.als("chefin", "select public.zwilling_szenario_angewendet($1::uuid, $2, $3) r", [id, ok, f]);
    expect(await ang(2, 0)).toBe("22023");   // pas encore übernommen
    await ueber(H, "chefin", id, true);
    expect(await ang(3, 0)).toBe("22023");   // plus que de cases
    expect(await ang(1, 1)).toMatchObject({ angewendet: 1, abgelehnt: 1 });
    expect(await ang(1, 1)).toBe("22023");
    const v = await H.q("select nachher from public.zwilling_regler_verlauf where ziel = $1", [`${id}:angewendet`]);
    expect(v[0].nachher).toMatchObject({ angewendet: 1, abgelehnt: 1, zellen: 2 });
  });
});

describe("Q6 l.166 ⑥ l'inverse", () => {
  it("plus d'übernehmen pour le bureau ; les scénarios restent", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const { id } = await speichern(H, "chefin");
    const vorher = (await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n;
    await W.exec(INV);
    expect(await ueber(H, "chefin", id, false)).toBe("42501");
    expect((await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n).toBe(vorher);
    expect(await speichern(H, "chefin")).toBe("22023");   // « Unbekannte Szenario-Art »
  });
});
