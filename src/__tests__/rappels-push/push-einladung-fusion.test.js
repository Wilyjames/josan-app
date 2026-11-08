// ============================================================
//  LAUF 4 · rappels-push · L'UNION DE PushEinladung.jsx AU TRAIN
//  (rappels-p2 × ma-erreichbarkeit D5 × dispoteam-modern « fenêtre Team »),
//  telle que RAPPELS-PUSH/PLAN.md §9 la donne (fichier final :
//  RAPPELS-PUSH/PushEinladung.union.jsx.txt).
//  ROUGE sur rappels-p2 seul (pas de props Team) ; VERT sur l'union.
//   ① sans argument : le rythme (lendemain, 7 j, 30 j) et D5 (montrée = tue le jour) ;
//   ② ruheTage > 0 : durée fixe sur SA clé (Team : 7 jours) ;
//   ③ les deux clés ne se taisent pas l'une l'autre ;
//   ④ le composant : props Team gardées ; Team prend le jour sous le nom
//      « team » ; son « Später » écrit SA clé ; l'épingle D5 tient ; Team ne
//      note jamais le jour de l'accueil (Relecture P2 M1).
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

describe("union ① défaut : rythme et D5", () => {
  it("EINLADUNG_RUHE_TAGE vaut 0 (le rythme) ; einladungMerken est exporté", () => {
    expect(M.EINLADUNG_RUHE_TAGE).toBe(0);
    expect(typeof einladungMerken).toBe("function");
  });
  it("montrée aujourd'hui → tait le reste du jour, revient à 00:30 Berlin", () => {
    einladungMerken(T("2026-11-06T07:00:00Z"));
    expect(einladungRuht(T("2026-11-06T21:00:00Z"))).toBe(true);
    expect(einladungRuht(T("2026-11-06T23:30:00Z"))).toBe(false);
  });
});

describe("union ② Team : 7 jours sur sa clé", () => {
  it("6 jours : se tait ; 8 jours : revient", () => {
    window.localStorage.setItem(TEAM, String(T("2026-11-06T07:00:00Z")));
    expect(einladungRuht(T("2026-11-12T07:00:00Z"), TEAM, 7)).toBe(true);
    expect(einladungRuht(T("2026-11-14T07:00:00Z"), TEAM, 7)).toBe(false);
  });
});

describe("union ③ les clés sont indépendantes", () => {
  it("Team ne tait pas l'accueil, l'accueil ne tait pas Team", () => {
    window.localStorage.setItem(TEAM, String(T("2026-11-06T07:00:00Z")));
    expect(speicher.has(EINLADUNG_RUHE_KEY)).toBe(false);
    expect(einladungRuht(T("2026-11-06T08:00:00Z"))).toBe(false);
    speicher.clear();
    einladungMerken(T("2026-11-06T07:00:00Z"));
    expect(einladungRuht(T("2026-11-06T08:00:00Z"), TEAM, 7)).toBe(false);
  });
});

describe("union ④ le composant", () => {
  it("aucun marqueur de conflit", () => {
    expect(KOMP).not.toMatch(/^(<<<<<<<|=======|>>>>>>>)/m);
  });
  it("props Team gardées, ruhe initiale par la clé de l'instance", () => {
    expect(KOMP).toMatch(/export default function PushEinladung\(\{ toast = null, ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE,/);
    expect(KOMP).toMatch(/useState\(\(\) => einladungRuht\(Date\.now\(\), ruheKey, ruheTage\)\)/);
    expect(KOMP).toMatch(/data-anker=\{anker\}/);
  });
  it("Team prend le jour sous « team », l'accueil sous « einladung »", () => {
    expect(KOMP).toMatch(/const wer = ruheTage > 0 \? "team" : "einladung";/);
  });
  it("le « Später » de Team écrit SA clé ; celui de l'accueil compte dans le rythme", () => {
    expect(KOMP).toMatch(/if \(ruheTage > 0\) \{ try \{ window\.localStorage\.setItem\(ruheKey, String\(Date\.now\(\)\)\); \}/);
    expect(KOMP).toMatch(/else spaeterMerken\(\);/);
  });
  it("Relecture P2 M1 : la fenêtre Team ne note pas le jour de l'accueil (banc vivant : push-einladung-team-m1)", () => {
    expect(KOMP).toMatch(/const sichtbar = !\(ruheTage > 0\) && \(ios \|\| art === "einladung"\);/);
  });
  it("une seule fois le calcul de « sichtbar » (pas la ligne D5 en double)", () => {
    expect(KOMP.match(/const sichtbar = /g)).toHaveLength(1);
    expect(KOMP.match(/useEffect\(\(\) => \{ if \(sichtbar\) einladungMerken\(\); \}, \[sichtbar\]\);/g)).toHaveLength(1);
  });
});
