// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D5 — PRESQUE PERSONNE N'A LE PUSH.
//
//  Mesure de prod (14 jours) : 2 068 notifications « ohne_abo » contre 34
//  « gesendet » ; 5 comptes MA sur 81 ont un abonnement.
//  L'invite existe depuis le 03.11 (PushEinladung.jsx), mais elle n'est montée
//  que sur « Heute » — et depuis le 03.11 (Inhaber) l'app de la MA s'ouvre sur
//  « Plan » (MA_START_REITER). À la connexion, la MA ne la voit donc pas ; et
//  « Später » la taisait 14 jours.
//  Règle (06.11, Proprietaire) : à la connexion d'une MA sans abonnement, une invite
//  claire en allemand, AU PLUS une fois par jour. Donc : montée sur l'écran
//  d'arrivée (MaPlan), le jour où elle s'est montrée est noté, et « Später »
//  la tait jusqu'au lendemain (jour de Berlin), pas 14 jours.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: async () => "inaktiv", subscribeToPush: async () => ({ ok: true }) }));
const speicher = new Map();
globalThis.window = globalThis.window || {};
window.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
const { EINLADUNG_RUHE_KEY, einladungRuht, einladungMerken } = await import("../../modules/notifications/components/PushEinladung.jsx");

const APP = readFileSync(resolve(__dirname, "../../legacy/App.jsx"), "utf8");
const KOMP = readFileSync(resolve(__dirname, "../../modules/notifications/components/PushEinladung.jsx"), "utf8");
const LAGE_MA = readFileSync(resolve(__dirname, "../../modules/smart/components/LageMitarbeiter.jsx"), "utf8");   // D5 (39) : l invite du 38 vit sur « Heute » (LageMitarbeiter)
const T = (iso) => new Date(iso).getTime();

describe("D5 ① au plus une fois par jour (jour de Berlin)", () => {
  beforeEach(() => window.localStorage.removeItem(EINLADUNG_RUHE_KEY));
  it("montrée aujourd'hui → elle se tait le reste du jour, et revient le lendemain", () => {
    expect(einladungRuht(T("2026-11-06T07:00:00Z"))).toBe(false);
    einladungMerken(T("2026-11-06T07:00:00Z"));
    expect(einladungRuht(T("2026-11-06T21:00:00Z"))).toBe(true);
    expect(einladungRuht(T("2026-11-06T23:30:00Z")), "00:30 à Berlin = le lendemain").toBe(false);
  });
  it("une ancienne marque « Später » (14 jours) ne tait plus au-delà de son jour", () => {
    window.localStorage.setItem(EINLADUNG_RUHE_KEY, String(T("2026-11-04T10:00:00Z")));
    expect(einladungRuht(T("2026-11-06T07:00:00Z"))).toBe(false);
  });
  it("le composant note le jour dès qu'il se montre", () => {
    expect(KOMP).toMatch(/useEffect\(\(\) => \{ if \(sichtbar\) einladungMerken\(\); \}, \[sichtbar\]\);/);
  });
});

describe("D5 ② l'écran d'arrivée de la MA monte l'invite", () => {
  it("MaPlan rend <PushEinladung toast={toast}/> (sous viewAs : non)", () => {
    expect(LAGE_MA).toMatch(/\{gruss\}<PushEinladung \/>/);   // D5 (39) : la forme du 38 (PushEinladung déjà monté sur l écran d arrivée « Heute », rien repris dans MaPlan)
  });
  it("App.jsx garde exactement 22520 lignes", () => {
    expect(APP.split("\n").length - (APP.endsWith("\n") ? 1 : 0)).toBe(22520);
  });
});
