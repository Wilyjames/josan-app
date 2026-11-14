// ============================================================
//  TRAIN 42 · P2 A24 (décision D16, lecture (a), M4 14.11.2026 21:15Z) — banc de la requête de LECTURE
//  scripts/lecture/a24-cles-parasites.sql : les cellules du Wochenplan qui portent des clés hors du schéma.
//   ① la requête n'est QUE lecture : chaque énoncé (découpé comme le kit outils/m4/kit-lecture-sql.mjs)
//     commence par SELECT/WITH et se joue dans une transaction READ ONLY ;
//   ② le schéma de la requête = les clés que packWeek (src/lib/woche.js) écrit — un ajout dans packWeek
//     sans la requête rougit ici ;
//   ③ TÉMOIN ROUGE : une semaine stockée avec des clés parasites (semaine, Kasten, cellule-jour en objet,
//     cellule-personne trop longue) est comptée, clé par clé ;
//   ④ TÉMOIN VERT : une semaine écrite par le VRAI packWeek ne compte rien ;
//   ⑤ la sortie ne porte que des comptes et des noms de clés (aucune valeur de cellule ; clé non technique masquée).
//  BANC SEUL : aucun code de production. DONNÉES INVENTÉES (TEST-…). M6 la lance en prod, en READ ONLY.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const DATEI = "scripts/lecture/a24-cles-parasites.sql";
let db;
const text = () => fs.readFileSync(DATEI, "utf8");
//  Le découpage du kit, à l'identique.
const enonces = () => text().split("\n").filter((l) => !/^\s*--/.test(l)).join("\n")
  .split(/;\s*\n/).map((s) => s.trim()).filter((s) => /^select\b|^with\b/i.test(s));
const lireSeul = async (sql) => {
  await db.exec("begin; set transaction read only;");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const toutLire = async () => { const out = []; for (const s of enonces()) out.push(await lireSeul(s)); return out; };
const poser = (tag, wert) => db.query(
  "insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
  [`plan:week:${tag}`, typeof wert === "string" ? wert : JSON.stringify(wert)]);
const vider = () => db.query("delete from public.app_state where key like 'plan:week:%'");
const n = (rows, niveau, cle) => Number((rows.find((r) => r.niveau === niveau && r.cle === cle) || {}).nombre || 0);

//  Une semaine PROPRE : le vrai packWeek, un Kasten avec une personne (maId, Zweitfunktion) et du matériel.
const semainePropre = () => {
  const b = emptyBlock();
  b.addr = "TEST-Strasse 1"; b.titles[0] = "TEST-Baustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "TEST-Kunde", anr: "A-TEST-1" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0
    ? { funktion: "SAKRA", gemeldet: "TEST-Person", abgerechnet: "", auto: "", maId: "ma-test-1", abMaId: "", zweitfunktion: "HFE" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.mat = [{ tag: 0, name: "TEST-Artikel", menge: "1", status: "", standort: "" }];
  return packWeek({ tag: "TEST-KW01", monday: "05.01.2026", blocks: [b] });
};

beforeAll(async () => { db = await basisAufbauen(); }, 900000);
afterAll(async () => { await db?.close(); });

describe("A24 · lecture D16 : cellules du Wochenplan aux clés hors schéma", () => {
  it("① 4 énoncés, tous SELECT/WITH ; aucun mot d'écriture ; chacun passe en READ ONLY", async () => {
    const e = enonces();
    expect(e.length).toBe(4);
    for (const s of e) expect(s).not.toMatch(/\b(insert|update|delete|truncate|alter|create|drop|grant|revoke|call|do|copy)\b/i);
    await vider();
    for (const s of e) await lireSeul(s);
  });
  it("② le schéma de la requête est celui de packWeek (semaine + Kasten)", () => {
    const src = fs.readFileSync("src/lib/woche.js", "utf8");
    const a = src.indexOf("export function packWeek"), z = src.indexOf("function reihenfolgeNormalisieren", a);
    const t = src.slice(a, z).replace(/\/\/.*$/gm, "").replace(/"[^"\n]*"/g, "\"\"");
    const cles = [...new Set([...t.matchAll(/[{,]\s*([A-Za-z]{1,8}):(?!\/)/g)].map((m) => m[1]))].sort();
    expect(cles).toEqual(["a", "blocks", "d", "e", "m", "monday", "n", "p", "rf", "rn", "sl", "sp", "t", "tag", "zl"]);
    const sql = text();
    for (const k of cles) expect(sql, k).toContain(`'${k}'`);
  });
  it("③ TÉMOIN ROUGE : les clés parasites sont comptées, clé par clé", async () => {
    await vider();
    const w = semainePropre();
    w.fremd = 1;                                                        // semaine
    w.blocks[0].xx = "TEST";                                            // Kasten
    w.blocks[0].d[1] = { uhrzeit: "08:00", notiz_alt: "TEST" };          // cellule-jour en OBJET, une clé hors schéma
    w.blocks[0].p[0][1] = ["", "", "", "", "", "", "", "", "TEST"];       // cellule-personne : 9 positions (> 8)
    w.blocks[0]["Clé avec espace"] = 1;                                 // forme non technique → masquée
    await poser("TEST-KW01", w);
    await poser("TEST-KW02", "pas du json");
    const [inv, haut, cell, obj] = await toutLire();
    expect(Number(inv[0].semaines)).toBe(2);
    expect(Number(inv[0].pas_un_objet)).toBe(1);
    expect(n(haut, "semaine", "fremd")).toBe(1);
    expect(n(haut, "kasten", "xx")).toBe(1);
    expect(n(haut, "kasten", "<forme-non-technique>")).toBe(1);
    const jour = cell.find((r) => r.niveau === "jour"), pers = cell.find((r) => r.niveau === "personne");
    expect(Number(jour.objets)).toBe(1);
    expect(Number(pers.tableaux_trop_longs)).toBe(1);
    expect(n(obj, "jour", "notiz_alt")).toBe(1);
    expect(n(obj, "jour", "uhrzeit")).toBe(0);
  });
  it("④ TÉMOIN VERT : une semaine du vrai packWeek ne compte rien", async () => {
    await vider();
    await poser("TEST-KW01", semainePropre());
    const [inv, haut, cell, obj] = await toutLire();
    expect(Number(inv[0].semaines)).toBe(1);
    expect(Number(inv[0].pas_un_objet)).toBe(0);
    expect(haut).toEqual([]);
    expect(obj).toEqual([]);
    for (const r of cell) {
      expect(Number(r.objets), r.niveau).toBe(0);
      expect(Number(r.autres), r.niveau).toBe(0);
      expect(Number(r.tableaux_trop_longs), r.niveau).toBe(0);
      expect(Number(r.cellules), r.niveau).toBeGreaterThan(0);
    }
  });
  it("⑤ la sortie : des comptes et des noms de clés, jamais une valeur de cellule", async () => {
    await vider();
    const w = semainePropre(); w.blocks[0].d[1] = { kunde: "TEST-GEHEIM", geheim: "TEST-GEHEIM" };
    await poser("TEST-KW01", w);
    const tout = JSON.stringify(await toutLire());
    expect(tout).not.toContain("TEST-GEHEIM");
    expect(tout).not.toContain("TEST-Baustelle");
    expect(tout).toContain("geheim");
  });
});
