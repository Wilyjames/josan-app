// ============================================================
//  LAUF 4 · rappels-push · 06.11.2026 — LA FUSION DE PushEinladung.jsx
//  (ma-erreichbarkeit D5 × dispoteam-modern « fenêtre Team »), résolue AU
//  TRAIN 22 par K3 (décision du coordinateur), les deux gardés.
//  ROUGE sur 0da52d588 et sur chacun des deux lots seul ; VERT sur la fusion
//  résolue telle que RAPPELS-PUSH/PLAN.md §3 la donne.
//   ① sans argument : la règle D5 — « jusqu'au lendemain (Berlin) » ;
//   ② ruheTage > 0 : une durée fixe sur SA clé (Team : 7 jours) ;
//   ③ les deux clés ne se taisent pas l'une l'autre ;
//   ④ seul le mode « jour » note le jour à l'affichage ; « Später » note SA clé.
// ============================================================
import process from "node:process";
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: async () => "inaktiv", subscribeToPush: async () => ({ ok: true }) }));
const speicher = new Map();
globalThis.window = globalThis.window || {};
window.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k), clear: () => speicher.clear() };
const M = await import("../../modules/notifications/components/PushEinladung.jsx");
const { EINLADUNG_RUHE_KEY, einladungRuht, einladungMerken } = M;
const KOMP = readFileSync(resolve(process.cwd(), "src/modules/notifications/components/PushEinladung.jsx"), "utf8");
const TEAM = "josan.push.dispoteam.spaeter";
const T = (iso) => new Date(iso).getTime();

beforeEach(() => speicher.clear());

describe("fusion PushEinladung ① règle D5 par défaut", () => {
  it("einladungMerken existe et le défaut de ruheTage est 0 (jour de Berlin)", () => {
    expect(typeof einladungMerken).toBe("function");
    expect(M.EINLADUNG_RUHE_TAGE).toBe(0);
  });
  it("montrée aujourd'hui → tue le reste du jour, revient à 00:30 Berlin", () => {
    einladungMerken(T("2026-11-06T07:00:00Z"));
    expect(einladungRuht(T("2026-11-06T21:00:00Z"))).toBe(true);
    expect(einladungRuht(T("2026-11-06T23:30:00Z"))).toBe(false);
  });
});

describe("fusion PushEinladung ② durée fixe sur sa clé (Team, 7 jours)", () => {
  it("6 jours : se tait ; 8 jours : revient", () => {
    einladungMerken(T("2026-11-06T07:00:00Z"), TEAM);
    expect(einladungRuht(T("2026-11-12T07:00:00Z"), TEAM, 7)).toBe(true);
    expect(einladungRuht(T("2026-11-14T07:00:00Z"), TEAM, 7)).toBe(false);
  });
});

describe("fusion PushEinladung ③ les deux clés sont indépendantes", () => {
  it("« Später » dans Team ne tait pas l'invite de l'écran d'arrivée, et inversement", () => {
    einladungMerken(T("2026-11-06T07:00:00Z"), TEAM);
    expect(speicher.has(EINLADUNG_RUHE_KEY)).toBe(false);
    expect(einladungRuht(T("2026-11-06T08:00:00Z"))).toBe(false);
    speicher.clear();
    einladungMerken(T("2026-11-06T07:00:00Z"));
    expect(speicher.has(TEAM)).toBe(false);
    expect(einladungRuht(T("2026-11-06T08:00:00Z"), TEAM, 7)).toBe(false);
  });
});

describe("fusion PushEinladung ④ le composant", () => {
  it("aucun marqueur de conflit", () => {
    expect(KOMP).not.toMatch(/^(<<<<<<<|=======|>>>>>>>)/m);
  });
  it("le jour se note à l'affichage SEULEMENT en mode jour (épingle D5 intacte)", () => {
    expect(KOMP).toMatch(/const sichtbar = !ruheTage && !weg && /);
    expect(KOMP).toMatch(/useEffect\(\(\) => \{ if \(sichtbar\) einladungMerken\(\); \}, \[sichtbar\]\);/);
  });
  it("les deux « Später » (iPhone et activer) notent la clé de l'instance", () => {
    expect(KOMP.match(/einladungMerken\(Date\.now\(\), ruheKey\); setWeg\(true\);/g)).toHaveLength(2);
    expect(KOMP).not.toMatch(/localStorage\.setItem\(ruheKey, String\(Date\.now\(\)\)\)/);
  });
  it("les props de la fenêtre Team restent (ruheKey, ruheTage, anker, titel, satz, klasse)", () => {
    expect(KOMP).toMatch(/export default function PushEinladung\(\{ toast = null, ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE,/);
    expect(KOMP).toMatch(/useState\(\(\) => einladungRuht\(Date\.now\(\), ruheKey, ruheTage\)\)/);
  });
});
