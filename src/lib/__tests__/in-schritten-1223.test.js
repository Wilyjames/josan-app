// 23.12 (C2) · un calcul en étapes rend la même valeur que d'un bloc, laisse la main, s'arrête quand l'écran est parti.
import { describe, it, expect } from "vitest";
import { durchziehen, inSchritten } from "../inSchritten1223.js";
import { zeilenLauf, neuerZeilenLauf, jeLauf } from "../../modules/lohn/zeilenLauf1223.js";

function* summe(n, spur = []) { let s = 0; for (let i = 1; i <= n; i++) { s += i; spur.push(i); yield; } return s; }
describe("inSchritten", () => {
  it("même valeur que d'un bloc, la main rendue entre les tranches", async () => {
    let t = 0, pausen = 0; const o = { uhr: () => t++, ms: 5, pause: async () => { pausen += 1; } };
    expect(await inSchritten(summe(100), o)).toBe(durchziehen(summe(100))); expect(pausen).toBeGreaterThan(10);
  });
  it("écran parti : arrêt, rien rendu ; une erreur sort telle quelle", async () => {
    const spur = []; let n = 0; expect(await inSchritten(summe(100, spur), { ms: 0, lebt: () => ++n < 4 })).toBeUndefined(); expect(spur.length).toBeLessThan(5);
    await expect(inSchritten((function* () { yield; throw new Error("x"); })())).rejects.toThrow("x");
  });
  it("deux calculs entremêlés gardent chacun leurs lignes ; hors étape, aucune mémoire ne reste", () => {
    const a = neuerZeilenLauf(), b = neuerZeilenLauf(), k = {}; let n = 0; const r = () => ++n;
    expect(zeilenLauf(() => jeLauf(k, r), a)).toBe(1); expect(zeilenLauf(() => jeLauf(k, r), b)).toBe(2);
    expect(zeilenLauf(() => jeLauf(k, r), a)).toBe(1); expect(jeLauf(k, r)).toBe(3);
  });
});
