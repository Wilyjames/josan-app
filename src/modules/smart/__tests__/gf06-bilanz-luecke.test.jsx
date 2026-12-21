// ============================================================
//  GF-06 · part smart — LA WOCHENBILANZ NOMME LES SEMAINES SANS PHOTO.
//
//  Source : fix/luecken-statistik e897795485, lignes reçues de M4.r-paie-39 par M5
//  (travail/M4/lignes/T41/GF-06-smart-pour-C4.txt). La source n'avait PAS d'interrupteur :
//  M5 en a demandé un, AUS — smart:bilanz_luecke.
//
//  AUS (défaut) : rien ne s'affiche, comme aujourd'hui. Le calcul, lui, tourne dans les
//  deux états : `luecken` est toujours rendu par bilanzZeitraeume, seul l'affichage est gardé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { bilanzZeitraeume } from "../../../lib/smart/bilanzWoche.js";
import { setSmartSchalterLeser, SMART_SCHALTER, smartSchalterAn } from "../schalter.js";

afterEach(() => { setSmartSchalterLeser(null); });

// Deux photos à cinq semaines d'écart : il manque quatre semaines entre les deux.
// `file` DOIT être un tableau : wochenLesen écarte toute entrée dont `file` n'en est pas un.
const ALT = [
  { woche: "2026-W07", montag: "2026-02-09", zeit: "2026-02-09T12:00:00.000Z", file: [] },
  { woche: "2026-W12", montag: "2026-03-16", zeit: "2026-03-16T12:00:00.000Z", file: [] },
];

describe("GF-06 · les semaines sans photo", () => {
  it("le calcul nomme les semaines manquantes entre deux photos", () => {
    const z = bilanzZeitraeume(ALT, { jetzt: new Date("2026-03-20T12:00:00Z") });
    const erste = Array.isArray(z) ? z.find((x) => x && Array.isArray(x.luecken) && x.luecken.length) : null;
    expect(erste, "au moins un zeitraum porte des luecken").toBeTruthy();
    expect(erste.luecken.every((l) => l && typeof l.kw === "number")).toBe(true);
  });
  it("le calcul tourne dans les DEUX états : il ne dépend pas de l'interrupteur", () => {
    setSmartSchalterLeser(() => ({}));
    const aus = bilanzZeitraeume(ALT, { jetzt: new Date("2026-03-20T12:00:00Z") });
    setSmartSchalterLeser(() => ({ [SMART_SCHALTER.BILANZ_LUECKE]: "ein" }));
    const an = bilanzZeitraeume(ALT, { jetzt: new Date("2026-03-20T12:00:00Z") });
    expect(JSON.stringify(aus)).toBe(JSON.stringify(an));
  });
  it("l'interrupteur est AUS par défaut et AN sur « ein »", () => {
    setSmartSchalterLeser(() => ({}));
    expect(smartSchalterAn(SMART_SCHALTER.BILANZ_LUECKE)).toBe(false);
    setSmartSchalterLeser(() => ({ [SMART_SCHALTER.BILANZ_LUECKE]: "ein" }));
    expect(smartSchalterAn(SMART_SCHALTER.BILANZ_LUECKE)).toBe(true);
  });
  it("la clé porte bien deux-points, comme M5 l'a demandée", () => {
    expect(SMART_SCHALTER.BILANZ_LUECKE).toBe("smart:bilanz_luecke");
  });
});
