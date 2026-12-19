// C2-ALLUMAGE-N-FINAL (lot I93, compte 2, 19.12.2026) — les clés c2 nées depuis 4131c4860a (et celles que l'outil trouve)
// dans ALLUMAGE-POSE-N-C2.md, pose n essai e19e77461b. Les clés de paie et de projets ne sont JAMAIS dans l'ordre, et l'outil
// les refuse si quelqu'un les y met (« Lohn/Projekte : manuell, auf Wunsch des Chefs »).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { tableLesen, ausschlussLesen, dansNLesen, prereqLesen } from "./pruefen.mjs";

const DOC = path.resolve("docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md");
const SKRIPT = path.resolve("scripts/c2-allumage/pruefen.mjs");
const text = fs.readFileSync(DOC, "utf8");
const rows = tableLesen(text);
const ordre = rows.flatMap((r) => r.keys);
const aus = new Map(ausschlussLesen(text).map((a) => [a.cle, a]));
const lauf = (datei) => {
  try { return { code: 0, out: execFileSync("node", [SKRIPT, "--pose=n", "--check", datei], { stdio: "pipe" }).toString() }; }
  catch (e) { return { code: e.status, out: `${e.stdout}${e.stderr}` }; }
};

describe("C2-ALLUMAGE-N-FINAL · clés nées depuis 4131c4860a", () => {
  it("① alarm_vorrang (n° 53) vient après audit_12 (n° 4), « Dans n » = non ; pilot_p3 (n° 54) après pilot_1218 (liste de C)", () => {
    const n = dansNLesen(text);
    expect(ordre.indexOf("concept:v2_alarm_vorrang_1219")).toBeGreaterThan(ordre.indexOf("concept:v2_audit_12_1219"));
    expect(ordre.indexOf("concept:v2_audit_12_1219")).toBeGreaterThanOrEqual(0);
    const r53 = rows.find((r) => r.keys.includes("concept:v2_alarm_vorrang_1219"));
    expect(prereqLesen(r53, rows).alle.flat()).toContain("concept:v2_audit_12_1219");
    expect([n.get("concept:v2_alarm_vorrang_1219"), n.get("concept:v2_pilot_p3_1219")]).toEqual(["non", "non"]);
    expect(rows.find((r) => r.keys.includes("concept:v2_pilot_p3_1219")).prereqText).toMatch(/concept:v2_pilot_1218/);
  });

  it("② chat_ereignis (43) et audit_14_15 (5) restent dans l'ordre, une fois chacune, « Dans n » = oui ; neuberechnen est entrée dans n", () => {
    const n = dansNLesen(text);
    for (const k of ["zwilling:chat_ereignis_1219", "concept:v2_audit_14_15_1219", "concept:v2_neuberechnen_1219"]) {
      expect(ordre.filter((x) => x === k).length, k).toBe(1);
      expect(n.get(k), k).toBe("oui");
    }
  });

  it("③ projets et paie hors de l'ordre : auftrag_ein_fakt, projekte_deckel, events_factures « à ne pas allumer » avec Lohn/Projekte : manuell", () => {
    for (const k of ["concept:v2_auftrag_ein_fakt_1219", "concept:v2_projekte_deckel_1219", "concept:v2_events_factures_1219"]) {
      expect(ordre, k).not.toContain(k);
      expect(aus.get(k)?.etat, k).toBe("à ne pas allumer");
      expect(aus.get(k).raison, k).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
    }
    for (const k of ordre) expect(k).not.toMatch(/lohn|projekt|auftrag|rechnung|factur/i);
  });

  it("④ les 3 clés du compte 1 vues dans le code sont classées « compte 1 » ou « à ne pas allumer », jamais dans l'ordre c2", () => {
    expect(aus.get("concept:v2_entscheidung_anlegen_1219")?.etat).toBe("compte 1");
    expect(aus.get("concept:v2_glossar_1219")?.etat).toBe("compte 1");
    for (const k of ["concept:v2_entscheidung_anlegen_1219", "concept:v2_glossar_1219"]) expect(ordre).not.toContain(k);
  });

  it("⑤ pose-n.json lit la branche de alarm_vorrang ; l'outil sort 0 sur le document ; il REFUSE (c) une clé de projets mise dans l'ordre", () => {
    const cfg = JSON.parse(fs.readFileSync(path.resolve("scripts/c2-allumage/pose-n.json"), "utf8"));
    expect(cfg.refs[0]).toBe("origin/reprise/pose-1218-n-essai");
    expect(cfg.refs).toContain("origin/reprise/c2-corrige-delta-n-1219");
    const ok = lauf(DOC);
    expect([ok.code, ok.out.split("\n").filter((z) => /^\s+\([a-z]\) /.test(z))]).toEqual([0, []]);
    // contre-épreuve : events_factures et auftrag_ein_fakt glissées dans l'ordre (lignes 55, 56), retirées de « Pas à poser »
    const ligne = (nr, k) => `| ${nr} | \`${k}\` | Büro | — | an | octet | oui | essai |`;
    const faux = text
      .replace(/^\| `concept:v2_events_factures_1219` \|.*\n/m, "")
      .replace(/^\| `concept:v2_auftrag_ein_fakt_1219` \|.*\n/m, "")
      .replace(/^(\| 54 \| `concept:v2_pilot_p3_1219` \|.*\n)/m, `$1${ligne(55, "concept:v2_events_factures_1219")}\n${ligne(56, "concept:v2_auftrag_ein_fakt_1219")}\n`);
    expect(faux).not.toBe(text);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "c2-n-final-"));
    const datei = path.join(tmp, "faux.md");
    fs.writeFileSync(datei, faux);
    const ko = lauf(datei);
    fs.rmSync(tmp, { recursive: true, force: true });
    expect(ko.code).toBe(1);
    expect(ko.out).toMatch(/\(c\) concept:v2_events_factures_1219 — clé de paie ou de projets/);
    expect(ko.out).toMatch(/\(c\) concept:v2_auftrag_ein_fakt_1219 — clé de paie ou de projets/);
  }, 180000);
});
