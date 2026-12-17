// ============================================================
//  VERNETZUNG V3 (17.12.2026) — 20261217120200_vernetzung_schutz_regler.sql dans le monde PGlite (toutes les migrations) :
//   ① le seed : 388 lignes d'inventaire + 6 plafonds lus, standard = wert = valeur d'aujourd'hui (VERNETZUNG-ZUORDNUNG.json)
//   ② clé AUS : zwilling_autonomie_grenze et vernetzung_stufe = leurs corps d'avant V3 (inverse rejoué, migration reposée),
//      même avec des plafonds montés dans la table
//   ③ le setter : 55000 clé AUS · 42501 hors Geschäftsführung · 22023 sans Grund · 0A000 pour une Grenze · Verlauf écrit
//   ④ un plafond monté change le plafond lu et `wirksam` (Katalogzeile de paie ; pas Netz de paie)
//   ⑤ droits, gardes lues (t12), fichier généré à jour
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261217120200_vernetzung_schutz_regler.sql";
const INV = "supabase/rollback/20261217120200_vernetzung_schutz_regler_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
// [id, domaene, modul, art]
const ZEILEN = [["c00000f001", "planung", "wochenplan", "aktion"], ["c00000f002", "geld", "lohn", "aktion"], ["c00000f003", "geld", "statistik", "aktion"],
  ["c00000f004", "terrain", "zeitbefund", "meldung"], ["c00000f005", "planung", "wochenplan", "entscheidung"]];
const ANKER = "c00000f005";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "service") await db.exec("set local role service_role");
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const setzen = (k, id, w, g = "Banc V3 Grund") => als(k, "select public.zwilling_schutz_regler_setzen($1, $2, $3) r", [id, w, g]);
async function matrix() {
  const g = []; const s = [];
  for (const [id] of ZEILEN) g.push((await q("select public.zwilling_autonomie_grenze($1) r", [id]))[0].r);
  for (const [schritt, ablauf] of [["monatsabschluss_lohn#1", null], ["v3:s2", null], [null, "nachtrag"], [null, null]]) {
    s.push((await q("select public.vernetzung_stufe($1, $2, null, 'lohn', null, 0) r", [ablauf, schritt]))[0].r);
  }
  return { g, s };
}
const auf = async (id, w) => q("update public.zwilling_schutz_regler set wert = $2 where id = $1", [id, String(w)]);

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [id, domaene, modul, art] of ZEILEN) {
    await q(`insert into public.zwilling_katalog (id, domaene, modul, eintrag, art, profile, profile_vorschlag, herkunft)
             values ($1, $2, $3, 'Banc V3 (erfunden)', $4, '{chefin}', '{chefin}', 'vorschlag')`, [id, domaene, modul, art]);
  }
  await q("insert into public.zwilling_anker (katalog_id, art, element) values ($1, 'regel', 'lohn_ist_abweichung') on conflict (art, element) do update set katalog_id = excluded.katalog_id", [ANKER]);
  for (const [art, element, stufe] of [["schritt", "monatsabschluss_lohn#1", 0], ["schritt", "v3:s2", 1], ["ablauf", "nachtrag", 1]]) {
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ($1, $2, 'alle', $3) on conflict (art, element, aktion) do update set stufe = excluded.stufe", [art, element, stufe]);
  }
  await schalter("zwilling:regler_1213", "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V3 · migration 20261217120200", () => {
  it("① seed : 388 + 6 lignes, standard = wert = aujourd'hui", async () => {
    const z = JSON.parse(lies("docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json")).schutz;
    const rows = await q("select id, art, standard, wert, quelle, paie, leser from public.zwilling_schutz_regler");
    expect(rows.length).toBe(394);
    expect(rows.filter((r) => r.quelle !== "vernetzung").length).toBe(388);
    const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
    for (const s of z) {
      const r = byId[s.id];
      expect(r, s.id).toBeTruthy();
      expect(r.art).toBe(s.art); expect(r.paie).toBe(!!s.paie); expect(r.wert).toBe(r.standard);
      expect(r.standard).toBe(s.art === "stufe" ? String(Number.parseInt(s.standard, 10)) : "heute");
    }
    const lus = rows.filter((r) => r.leser);
    expect(Object.fromEntries(lus.map((r) => [r.id, r.wert]))).toEqual({ "V3.netz.paie": "0", "V3.netz.schutz": "2", "V3.katalog.schutz": "2", "V3.zeile.lohn": "1", "V3.zeile.lohn_anker": "2", "V3.zeile.geld": "3" });
  });

  it("② clé AUS : mêmes réponses que les corps d'avant V3, même avec des plafonds montés dans la table", async () => {
    expect((await q("select public.vernetzung_schutz_an() a"))[0].a).toBe(false);
    for (const id of ["V3.netz.paie", "V3.netz.schutz", "V3.zeile.lohn", "V3.zeile.lohn_anker", "V3.zeile.geld"]) await auf(id, 5);
    const neu = await matrix();
    await db.exec(lies(INV));
    const alt = await matrix();
    await db.exec(lies(MIG));   // la table reste ; « on conflict do nothing » garde les valeurs montées
    expect(neu).toEqual(alt);
    expect(neu.g).toEqual([4, 1, 3, 4, 2]);
    expect((await q("select wert from public.zwilling_schutz_regler where id = 'V3.zeile.lohn'"))[0].wert).toBe("5");
    for (const [id, w] of [["V3.netz.paie", 0], ["V3.netz.schutz", 2], ["V3.zeile.lohn", 1], ["V3.zeile.lohn_anker", 2], ["V3.zeile.geld", 3]]) await auf(id, w);
  });

  it("③ le setter : clé, Geschäftsführung, Grund, Grenze, Verlauf", async () => {
    expect(await setzen("chefin", "V3.zeile.lohn", 3)).toBe("55000");
    expect(await als("chefin", "select public.zwilling_schutz_regler_lesen() r")).toBe("55000");
    await schalter("vernetzung:schutz_regler_1217", "an");
    expect(await setzen("chefin", "V3.zeile.lohn", 3)).toBe("55000");   // la maîtresse manque
    await schalter("concept:vernetzung_1217", "an");
    expect(await setzen("master", "V3.zeile.lohn", 3)).toBe("42501");
    expect(await setzen("chefin", "V3.zeile.lohn", 3, " x ")).toBe("22023");
    expect(await setzen("chefin", "V3.zeile.lohn", 3, "x".repeat(301))).toBe("22023");
    expect(await setzen("chefin", "V3.zeile.lohn", 6)).toBe("22023");
    expect(await setzen("chefin", "gibt.es.nicht", 1)).toBe("22023");
    expect(await setzen("chefin", "D2.anschlaege1.1", 1)).toBe("0A000");   // une Grenze : seulement affichée
    const l = await als("chefin", "select public.zwilling_schutz_regler_lesen() r");
    expect(l.darf).toBe(true); expect(l.zeilen.length).toBe(394);
    expect((await als("master", "select public.zwilling_schutz_regler_lesen() r")).darf).toBe(false);
    expect(await setzen("chefin", "V3.zeile.lohn", 3)).toMatchObject({ id: "V3.zeile.lohn", wert: 3, vorher: "1", standard: "1", paie: true });
    const v = await q("select art, ziel, vorher, nachher, grund, von_profil from public.zwilling_regler_verlauf where ziel = 'schutz:V3.zeile.lohn'");
    expect(v).toEqual([{ art: "autonomie", ziel: "schutz:V3.zeile.lohn", vorher: { wert: "1" }, nachher: { wert: "3" }, grund: "Banc V3 Grund", von_profil: "chefin" }]);
  });

  it("④ clé AN : un plafond monté change le plafond lu et wirksam (paie comprise)", async () => {
    expect((await q("select public.vernetzung_schutz_an() a"))[0].a).toBe(true);
    expect((await q("select public.zwilling_autonomie_grenze('c00000f002') r"))[0].r).toBe(3);   // lohn : 1 → 3 (réglé en ③)
    const avant = (await q("select public.vernetzung_stufe(null, 'monatsabschluss_lohn#1', null, null, null, 0) r"))[0].r;
    expect(avant).toMatchObject({ deckel: 0, wirksam: 0, deckel_quelle: "schritt" });
    expect(await setzen("chefin", "V3.netz.paie", 2)).toMatchObject({ wert: 2 });
    const nach = (await q("select public.vernetzung_stufe(null, 'monatsabschluss_lohn#1', null, null, null, 0) r"))[0].r;
    expect(nach.deckel).toBe(2);   // le niveau du pas reste 0 (le serveur ramène l'écriture de paie à 0 : V11)
    expect(await setzen("chefin", "V3.zeile.geld", 4)).toMatchObject({ wert: 4 });
    expect((await q("select public.zwilling_autonomie_grenze('c00000f003') r"))[0].r).toBe(4);
    expect(await setzen("chefin", "V3.zeile.lohn_anker", 1)).toMatchObject({ wert: 1 });
    expect((await q("select public.zwilling_autonomie_grenze($1) r", [ANKER]))[0].r).toBe(1);
    await schalter("vernetzung:schutz_regler_1217", null);
    expect((await q("select public.zwilling_autonomie_grenze('c00000f002') r"))[0].r).toBe(1);   // clé AUS : la constante revient
    await schalter("concept:vernetzung_1217", null);
  });

  it("⑤ droits, gardes t12, fichier généré à jour", async () => {
    for (const r of ["anon", "authenticated"]) {
      expect((await q("select has_table_privilege($1, 'public.zwilling_schutz_regler', 'select') h", [r]))[0].h).toBe(false);
      for (const f of ["vernetzung_schutz_an()", "vernetzung_schutz_wert(text, int)"]) expect((await q(`select has_function_privilege($1, 'public.${f}', 'execute') h`, [r]))[0].h).toBe(false);
    }
    expect((await q("select has_function_privilege('anon', 'public.zwilling_schutz_regler_setzen(text, int, text)', 'execute') h"))[0].h).toBe(false);
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus].sort()).toEqual(["concept:vernetzung_1217", "vernetzung:schutz_regler_1217"]);
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    for (const k of lus) expect(etat.some((e) => e.cle === k && e.prod == null), k).toBe(true);
    expect(/\bdelete\s+from\b|\bdrop\s+table\b/i.test(t.replace(/--.*$/gm, ""))).toBe(false);
    expect(/\bdrop\s+table\b/i.test(lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    expect(() => execFileSync("node", ["scripts/vernetzung/schutz-regler-bauen.mjs", "--check"], { cwd: process.cwd(), encoding: "utf8" })).not.toThrow();
  });
});
