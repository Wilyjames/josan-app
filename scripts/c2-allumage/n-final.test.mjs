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
  it("① décisions COORD 2 : alarm_vorrang hors de l'ordre (« à ne pas allumer », doublon de I94) ; audit_12 (n° 4) seulement avec I94 ; pilot_p3 (n° 53) après pilot_1218", () => {
    const n = dansNLesen(text);
    expect(ordre).not.toContain("concept:v2_alarm_vorrang_1219");
    expect(aus.get("concept:v2_alarm_vorrang_1219")?.etat).toBe("à ne pas allumer");
    expect(aus.get("concept:v2_alarm_vorrang_1219").raison).toMatch(/Doublon de I94/);
    expect(text).toMatch(/^\| 4 \| `concept:v2_audit_12_1219` \|.*allumable SEULEMENT avec I94.*9430a45e28.*\*\*AUS\*\* \|$/m);
    expect(n.get("concept:v2_pilot_p3_1219")).toBe("non");
    expect(rows.find((r) => r.keys.includes("concept:v2_pilot_p3_1219")).prereqText).toMatch(/concept:v2_pilot_1218/);
  });

  it("①bis le correctif C1 RACCORD (keine-paie, I100 arrêté) est la condition préalable de g7_vorpruefung et k1_zweiter (dossier_1218), dans la table et dans les conditions du bloc", () => {
    for (const k of ["v2audit:g7_vorpruefung_1218", "v2audit:k1_zweiter_1218"]) {
      const re = new RegExp(`^\\| 5[12] \\| \`${k.replace(/[.:]/g, "\\$&")}\` \\|.*correctif C1 RACCORD \\(zweiterStand \\+ HeuteZuerst, keine-paie \\.jsx vert\\) posé.*keine-paie`, "m");
      expect(text, k).toMatch(re);
      expect(prereqLesen(rows.find((r) => r.keys.includes(k)), rows).alle.flat(), k).toContain("concept:v2_dossier_1218");
    }
    expect(text).toMatch(/seulement après le correctif C1 RACCORD \(zweiterStand \+ HeuteZuerst, keine-paie \.jsx vert\) posé/);
    expect(text).not.toMatch(/lot I100 posé|après le lot I100/);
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

  it("⑤ pose-n.json lit la branche de pilot_p3 et alarm_vorrang ; l'outil sort 0 sur le document ; il REFUSE (c) une clé de projets mise dans l'ordre", () => {
    const cfg = JSON.parse(fs.readFileSync(path.resolve("scripts/c2-allumage/pose-n.json"), "utf8"));
    expect(cfg.refs[0]).toBe("origin/reprise/pose-1218-n-essai");
    expect(cfg.refs).toContain("origin/reprise/c2-corrige-delta-n-1219");
    const ok = lauf(DOC);
    expect([ok.code, ok.out.split("\n").filter((z) => /^\s+\([a-z]\) /.test(z))]).toEqual([0, []]);
    // contre-épreuve : events_factures et auftrag_ein_fakt glissées dans l'ordre (lignes 54, 55), retirées de « Pas à poser »
    const ligne = (nr, k) => `| ${nr} | \`${k}\` | Büro | — | an | octet | oui | essai |`;
    const faux = text
      .replace(/^\| `concept:v2_events_factures_1219` \|.*\n/m, "")
      .replace(/^\| `concept:v2_auftrag_ein_fakt_1219` \|.*\n/m, "")
      .replace(/^(\| 53 \| `concept:v2_pilot_p3_1219` \|.*\n)/m, `$1${ligne(54, "concept:v2_events_factures_1219")}\n${ligne(55, "concept:v2_auftrag_ein_fakt_1219")}\n`);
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

  it("⑥ I93-bis : zugang n° 48 = version clé de I95 (c269a4e2a3 avec zugang-c1-motif d3cc25dafe), lue en 2e ; I100 condition globale ; corrige-delta-n n'est plus une condition", () => {
    const cfg = JSON.parse(fs.readFileSync(path.resolve("scripts/c2-allumage/pose-n.json"), "utf8"));
    expect(cfg.refs.slice(0, 2)).toEqual(["origin/reprise/pose-1218-n-essai", "origin/reprise/c2-zugang-cle-n-1219"]);
    expect(text).toMatch(/^\| 48 \| `concept:v2_zugang_1219` \|.*c2-zugang-cle-n-1219` @ c269a4e2a3.*zugang-c1-motif-1219` @ d3cc25dafe/m);
    expect(text).toMatch(/Condition préalable \*\*globale\*\* : aucune clé qui monte l'écran « zweiter »[\s\S]{0,120}avant le correctif C1 RACCORD[^\n]*posé \(I100 `reprise\/c2-paie-zweiter-1219` arrêté\)/);
    expect(text).not.toMatch(/fusionner[^\n]*corrige-delta-n[^\n]*avant/i);
  });
});
