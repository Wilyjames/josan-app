// ============================================================
//  M2.t-serveur · T12 (12.11.2026) — ÉTAT CIBLE des interrupteurs serveur + alarme de dérive.
//  Monde = toutes les migrations + seed (comme un staging neuf, droits de prod, schalter MA/matrice armés).
//    ① le fichier docs/schalter/ETAT-CIBLE.json existe et couvre CHAQUE garde lue par une migration
//      (portes c15, read_from[...] lus par le serveur, schreib_zeile/lies_zeile, kv_spiegel) ;
//    ② la sonde en lecture seule (docs/schalter/sonde-etat-cible.sql) ne change rien et rend 0 écart sur
//      le monde neuf ;
//    ③ un écart VOLONTAIRE (porte e42_43 EIN, read_from["datei_kopf"]="ein", porte inconnue) est trouvé, et lui seul.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const ROOT = process.cwd();
const CIBLE = path.join(ROOT, "docs/schalter/ETAT-CIBLE.json");
const SONDE = path.join(ROOT, "docs/schalter/sonde-etat-cible.sql");
const MODUL = path.join(ROOT, "src/data/schalterEtatCible.js");
let db, M = {}, ist0, istV, istZ;

/** Les gardes que les migrations LISENT (même règle que la fiche ETAT-CIBLE.md). */
export function inventar() {
  const d = path.join(ROOT, "supabase/migrations");
  const out = { c15: new Set(), schreib_zeile: new Set(), lies_zeile: new Set(), kv_spiegel: new Set(), read_from: new Set() };
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".sql")).sort()) {
    const s = fs.readFileSync(path.join(d, f), "utf8").replace(/--[^\n]*/g, "");
    for (const m of s.matchAll(/c15_tuer_zu\(\s*'{1,2}([a-z0-9_]+)'/g)) out.c15.add(m[1]);
    for (const m of s.matchAll(/app_state_c15_schalter\s*\(\s*tuer[^)]*\)\s*values([\s\S]*?);/g)) for (const v of m[1].matchAll(/\(\s*'([a-z0-9_]+)'\s*,\s*(true|false)/g)) out.c15.add(v[1]);
    for (const m of s.matchAll(/schreib_zeile_an\(\s*'{1,2}([a-z0-9_]+)'/g)) out.schreib_zeile.add(m[1]);
    for (const m of s.matchAll(/lies_zeile_an\(\s*'{1,2}([a-z0-9_]+)'/g)) out.lies_zeile.add(m[1]);
    for (const m of s.matchAll(/kv_spiegel_an\(\s*'{1,2}([a-z0-9_]+)'/g)) out.kv_spiegel.add(m[1]);
    for (const m of s.matchAll(/key\s*=\s*'read_from'[^;]{0,200}?\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'/g)) out.read_from.add(m[1]);
    for (const m of s.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)) out.read_from.add(m[1]);
    // Forme en DEUX temps (14.11) : « select value into v_rf ... where key = 'read_from' ; » puis « v_rf ->> 'cle' ».
    // Sans elle, la garde est lue par la migration et l'alarme ne la voit pas (zeit:ist_person_zuordnen, chat:nach_abschluss, smart.ki_knopf).
    const vrf = new Set();
    for (const m of s.matchAll(/\bvalue\s+into\s+([a-z_][a-z0-9_]*)\b[^;]{0,200}?key\s*=\s*'read_from'/gi)) vrf.add(m[1]);
    for (const v of vrf) for (const m of s.matchAll(new RegExp(`\\b${v}\\s*(?:->>|->|\\?)\\s*'([a-z0-9_.:]+)'`, "g"))) out.read_from.add(m[1]);
    // Règle d'écriture MA « forme schalter » (20261111429300 C1) : app_state_ma_pruefen lit
    // read_from[regel ->> 'schalter'] = 'ein'. Le nom de la garde est POSÉ par la migration dans la
    // règle, jamais écrit en toutes lettres dans celle qui la lit. Les deux écritures de la règle :
    for (const m of s.matchAll(/'form'\s*,\s*'schalter'\s*,\s*'schalter'\s*,\s*'([a-z0-9_.:]+)'/g)) out.read_from.add(m[1]);
    for (const m of s.matchAll(/"form"\s*:\s*"schalter"\s*,\s*"schalter"\s*:\s*"([a-z0-9_.:]+)"/g)) out.read_from.add(m[1]);
  }
  return Object.entries(out).flatMap(([q, s]) => [...s].map((k) => `${q}|${k}`)).sort();
}

const sonde = async () => (await db.query(fs.readFileSync(SONDE, "utf8"))).rows[0].ist;
const stand = async () => JSON.stringify((await db.query(`select (select jsonb_agg(s order by tuer) from public.app_state_c15_schalter s) a,
  (select jsonb_agg(c order by key) from public.app_config c) b`)).rows[0]);

beforeAll(async () => {
  M.da = { cible: fs.existsSync(CIBLE), sonde: fs.existsSync(SONDE), modul: fs.existsSync(MODUL) };
  if (!M.da.sonde) return;
  db = await weltAufbauen();
  const vor = await stand();
  ist0 = await sonde();
  M.unveraendert = (await stand()) === vor;
  console.log("T12 ist monde neuf :", JSON.stringify(ist0));
  await db.exec(`update public.app_state_c15_schalter set scharf = true where tuer = 'e42_43';
    update public.app_config set value = value || '{"datei_kopf":"ein"}'::jsonb where key = 'read_from';`);
  istV = await sonde();
  await db.exec("insert into public.app_state_c15_schalter (tuer, scharf, notiz) values ('e99_99', false, 'banc T12')");
  istZ = await sonde();
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T12 · fichier ETAT-CIBLE et sonde", () => {
  it("ETAT-CIBLE.json, la sonde SQL et le module de comparaison existent", () => {
    expect(M.da).toEqual({ cible: true, sonde: true, modul: true });
  });
  it("ETAT-CIBLE.json couvre exactement chaque garde lue par une migration (alarme de dérive du dépôt)", () => {
    expect(M.da.cible && M.da.sonde && M.da.modul, "fichiers T12").toBe(true);
    const cible = JSON.parse(fs.readFileSync(CIBLE, "utf8"));
    const imFichier = cible.eintraege.filter((e) => e.quelle !== "ma_schalter" && e.quelle !== "matrix_schalter").map((e) => `${e.quelle}|${e.cle}`).sort();
    expect(imFichier).toEqual(inventar());
    for (const e of cible.eintraege) {
      expect("prod" in e && "staging" in e, `${e.quelle}|${e.cle}`).toBe(true);
      if (e.fiche) expect(fs.existsSync(path.join(ROOT, e.fiche)), e.fiche).toBe(true);
    }
  });
  it("la sonde est en lecture seule (un SELECT, l'état ne bouge pas)", () => {
    expect(M.da.cible && M.da.sonde && M.da.modul, "fichiers T12").toBe(true);
    expect(/\b(insert|update|delete|truncate|alter|drop|create|grant|revoke)\b/i.test(fs.readFileSync(SONDE, "utf8").replace(/--[^\n]*/g, ""))).toBe(false);
    expect(M.unveraendert).toBe(true);
  });
});

describe("T12 · la sonde trouve l'écart volontaire, et lui seul", () => {
  it("monde neuf (= staging à jour, rien basculé) : 0 écart pour staging", async () => {
    expect(M.da.cible && M.da.sonde && M.da.modul, "fichiers T12").toBe(true);
    const { abweichungen } = await import("../../data/schalterEtatCible.js");
    expect(abweichungen(JSON.parse(fs.readFileSync(CIBLE, "utf8")), ist0, "staging")).toEqual([]);
  });
  it("écart volontaire : e42_43 EIN et read_from.datei_kopf=ein → exactement ces deux écarts", async () => {
    expect(M.da.cible && M.da.sonde && M.da.modul, "fichiers T12").toBe(true);
    const { abweichungen } = await import("../../data/schalterEtatCible.js");
    const a = abweichungen(JSON.parse(fs.readFileSync(CIBLE, "utf8")), istV, "staging").map((x) => `${x.quelle}|${x.cle}|${JSON.stringify(x.voulu)}→${JSON.stringify(x.lu)}`);
    expect(a).toEqual(["c15|e42_43|false→true", "read_from|datei_kopf|null→\"ein\""]);
  });
  it("une porte c15 inconnue du fichier est signalée", async () => {
    expect(M.da.cible && M.da.sonde && M.da.modul, "fichiers T12").toBe(true);
    const { abweichungen } = await import("../../data/schalterEtatCible.js");
    const a = abweichungen(JSON.parse(fs.readFileSync(CIBLE, "utf8")), istZ, "staging").map((x) => `${x.quelle}|${x.cle}`);
    expect(a).toContain("c15|e99_99");
  });
});
