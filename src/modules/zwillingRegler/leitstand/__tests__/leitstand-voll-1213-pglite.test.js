// ============================================================
//  Z1 · corrections après l'audit (13.12.2026) — 20261213140000_zwilling_leitstand_voll, sur l'arbre ENTIER des migrations.
//   ① additif (ni DELETE, ni DROP, ALTER sur ses tables seules), RLS sur les deux tables, aucune paie ; inverse sans effacement
//   ② clés AUS : 55000 ; hors bureau : 42501 ; aucune lecture directe, aucune aide interne
//   ③ historique hebdomadaire : semaine close seulement, écrite une fois
//   ④ garde du Soll : maillon non mesuré refusé (23514), mesuré accepté ; Gesamt-Soll sans chaîne refusé ; droits
//   ⑤ autonomie : l'historique s'écrit, une pièce par fait ; dix mesures permettent le niveau 3 ; échelle du Netz reprise
//   ⑥ Fristen qui agissent : lisibles par le bureau sous leur clé ; ⑦ inverse : portes fermées, lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../../__tests__/m2-s-droits/_welt.js";
import { KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213140000_zwilling_leitstand_voll.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const LS = "zwilling:leitstand_voll_1213";
const FR = "zwilling:fristen_wirken_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const montagHeute = async (H) => String((await H.q("select public.zwilling_montag_heute()::text m"))[0].m);
const minus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, aucune paie, inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)?/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => ["public.zwilling_kette_woche", "public.zwilling_autonomie_beleg"].includes(t))).toBe(true);
    for (const t of ["zwilling_kette_woche", "zwilling_autonomie_beleg"]) expect(code).toContain(`alter table public.${t} enable row level security`);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    // aucune fonction existante n'est remplacée
    for (const f of ["zwilling_soll_setzen", "zwilling_szenario_rechnen", "zwilling_autonomie_setzen", "zwilling_frist_wert"]) expect(code).not.toMatch(new RegExp(`function public\\.${f}\\(`));
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clés et droits", () => {
  it("clés AUS : 55000 ; hors bureau : 42501 ; aucune lecture directe", async () => {
    const H = helfer(W);
    await H.ohne(LS, FR);
    const mo = await montagHeute(H);
    for (const f of ["zwilling_kette_woche_lesen()", "zwilling_autonomie_einheitlich()", "zwilling_fristen_wirksam()",
      `zwilling_kette_woche_schreiben('${minus(mo, 7)}', '{"1": 10}'::jsonb)`, "zwilling_leitstand_soll_setzen('glied:3', 'ersetzen', 0.9, 'anteil', null)",
      "zwilling_autonomie_melden('75626bf8d8', 'banc:1', 'ausgefuehrt')"]) {
      expect(await H.als("chefin", `select public.${f} r`), f).toBe("55000");
    }
    await H.schalter({ [LS]: "an", [FR]: "an" });
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await H.als(k, "select public.zwilling_kette_woche_lesen() r"), k).toBe("42501");
    for (const t of ["zwilling_kette_woche", "zwilling_autonomie_beleg"]) expect(await H.als("chefin", `select count(*) r from public.${t}`)).toBe("42501");
    for (const f of ["zwilling_leitstand_garde(false)", "zwilling_netz_stufe('75626bf8d8')", "zwilling_montag_heute()"]) expect(await H.als("chefin", `select public.${f} r`), f).toBe("42501");
  });
});

describe("③ historique hebdomadaire", () => {
  it("semaine close seulement, écrite une fois", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an" });
    const mo = await montagHeute(H);
    // Z1 Q7b-2 (650100) : l'historique s'écrit par la Leitung ou le serveur ; einsatzleiter (bureau, hors Leitung) : 42501
    expect(await H.als("einsatzleiter", "select public.zwilling_kette_woche_schreiben($1::date, $2::jsonb) r", [minus(mo, 7), J({ 1: 10 })])).toBe("42501");
    const schreib = (m, g) => H.als("chefin", "select public.zwilling_kette_woche_schreiben($1::date, $2::jsonb) r", [m, J(g)]);
    expect(await schreib(mo, { 1: 10 })).toBe("22023");                 // semaine en cours : pas close
    expect(await schreib(minus(mo, 3), { 1: 10 })).toBe("22023");       // pas un lundi
    expect(await schreib(minus(mo, 7), { 9: 10 })).toBe("22023");       // maillon inconnu
    expect(await schreib(minus(mo, 7), { 1: 100, 2: 96, 3: 90, 4: 88, 5: 80, 6: null, 7: null })).toMatchObject({ neu: 7 });
    expect(await schreib(minus(mo, 7), { 1: 1, 2: 1 })).toMatchObject({ neu: 0 });   // jamais réécrite
    const l = await H.als("lohn", "select public.zwilling_kette_woche_lesen() r");
    const w1 = l.zeilen.find((z) => z.glied === 1 && z.montag === minus(mo, 7));
    expect(Number(w1.stunden)).toBe(100);
    expect(l.zeilen.find((z) => z.glied === 6).stunden).toBeNull();
  });
});

describe("④ garde du Soll", () => {
  it("maillon non mesuré refusé, mesuré accepté ; droits", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", "zwilling:stundenkette_1213": "an" });
    const s = (k, ziel, wert) => H.als(k, "select public.zwilling_leitstand_soll_setzen($1, 'ersetzen', $2, 'anteil', null) r", [ziel, wert]);
    expect(await s("chefin", "glied:6", 0.9)).toBe("23514");     // maillon 6 jamais mesuré
    expect(await s("chefin", "glied:3", 0.92)).toMatchObject({ ziel: "glied:3", wert: 0.92 });
    expect(await s("chefin", "gesamt", 0.9)).toMatchObject({ ziel: "gesamt" });   // maillon 1 et 5 mesurés
    expect(await s("chefin", "glied:1", 0.9)).toBe("22023");     // le maillon 1 vient du contrat
    expect(await s("lohn", "glied:3", 0.9)).toBe("42501");
    expect(await s("chefin", "glied:3", 1.5)).toBe("22023");     // la garde d'hier tient
    expect(await H.als("chefin", "select public.zwilling_leitstand_soll_setzen('glied:6', 'zuruecksetzen', null, null, null) r")).toMatchObject({ geste: "zuruecksetzen" });
  });
});

describe("⑤ autonomie", () => {
  it("l'historique s'écrit, une pièce par fait, et permet le niveau 3", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", "zwilling:regler_1213": "an" });
    const id = (await H.q(`select id from public.zwilling_katalog where art = 'aktion' and modul <> 'lohn' and domaene <> 'geld'
      and id not in (select katalog_id from public.zwilling_anker) and id not in (select katalog_id from public.zwilling_autonomie_messung) limit 1`))[0].id;
    // Z1 Q7b-2 (650100) : la pièce d'autonomie s'écrit par la Leitung ou le serveur ; einsatzleiter : 42501
    expect(await H.als("einsatzleiter", "select public.zwilling_autonomie_melden($1, 'fall:0', 'ausgefuehrt') r", [id])).toBe("42501");
    const melden = (ref, e = "ausgefuehrt", k = "chefin") => H.als(k, "select public.zwilling_autonomie_melden($1, $2, $3) r", [id, ref, e]);
    expect(await melden("x", "gut")).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_autonomie_setzen($1, 3, 'Banc') r", [id])).toBe("23P01");
    const r1 = await melden("fall:1");
    expect(r1.neu).toBe(true);
    expect((await melden("fall:1")).neu).toBe(false);   // le même fait ne compte pas deux fois
    for (let i = 2; i <= 10; i++) await melden(`fall:${i}`);
    const r = await melden("fall:10");
    expect(r.verlauf).toMatchObject({ ausgefuehrt: 10, erlaubt: 3 });
    expect(await H.als("chefin", "select public.zwilling_autonomie_setzen($1, 3, 'Banc') r", [id])).toMatchObject({ stufe: 3 });
  });
  it("l'échelle du Netz (0–3) reprise dans les niveaux", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an" });
    const a = (await H.q("select a.element, a.katalog_id from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'modell' and k.modul <> 'lohn' and k.domaene <> 'geld' and not exists (select 1 from public.zwilling_autonomie z where z.katalog_id = a.katalog_id) and public.netz_motor_schutz_element('ablauf', a.element) is null limit 1"))[0];
    expect(a).toBeTruthy();
    const vorher = (await H.als("lohn", "select public.zwilling_autonomie_einheitlich() r")).zeilen.find((z) => z.id === a.katalog_id);
    expect(["start", "netz"]).toContain(vorher.quelle);
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', $1, 'alle', 2) on conflict (art, element, aktion) do update set stufe = 2", [a.element]);
    await H.q("update public.netz_motor_stufen set stufe = least(stufe, 2) where art = 'ablauf' and element = $1", [a.element]);
    const nach = (await H.als("lohn", "select public.zwilling_autonomie_einheitlich() r")).zeilen.find((z) => z.id === a.katalog_id);
    expect(nach).toMatchObject({ netz: 2, quelle: "netz" });
    const grenze = Number((await H.q("select public.zwilling_autonomie_grenze($1) g", [a.katalog_id]))[0].g);
    expect(nach.stufe).toBe(Math.min(4, grenze));   // Netz 2 « Auto mit Einspruch » = niveau 4, sous le plafond
  });
});

describe("⑥ Fristen qui agissent", () => {
  it("lisibles par le bureau sous leur clé", async () => {
    const H = helfer(W);
    await H.schalter({ "zwilling:regler_1213": "an", [FR]: "an" });
    expect(typeof (await H.als("chefin", "select public.zwilling_frist_setzen('objektiv', 'entscheidung_2t', 'firma', '', 3, 'werktage', 'Banc') r"))).toBe("object");
    const f = await H.als("qm", "select public.zwilling_fristen_wirksam() r");
    expect(f.fristen.find((x) => x.element === "entscheidung_2t")).toMatchObject({ art: "objektiv", portee: "firma", einheit: "werktage" });
    await H.ohne(FR);
    expect(await H.als("qm", "select public.zwilling_fristen_wirksam() r")).toBe("55000");
  });
});

describe("⑦ inverse", () => {
  it("portes fermées, lignes intactes", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", [FR]: "an" });
    const n = Number((await H.q("select count(*) n from public.zwilling_kette_woche"))[0].n);
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_kette_woche_lesen() r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_fristen_wirksam() r")).toBe("42501");
    expect(Number((await H.q("select count(*) n from public.zwilling_kette_woche"))[0].n)).toBe(n);
  });
});
