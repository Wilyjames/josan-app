// ============================================================
//  LENTEUR 06.11 · MINEUR « rejeu à 10 s sans recul » (audit 3-lenteur §4.2).
//  La file hors ligne repartait toutes les 10 s par onglet, même quand le
//  serveur ne répondait plus (5xx, délai) : N onglets × 6/min sur un serveur
//  qui rame. Maintenant : après un rejeu qui n'a rien envoyé alors qu'il restait
//  des saisies, l'attente double (20 s, 40 s, puis 60 s au plus,
//  ±20 % pour désynchroniser les onglets) ; un envoi réussi ou une file vide
//  remet à zéro. Le geste de la personne (« Erneut versuchen », online) n'est
//  pas freiné : seul le rejeu AUTOMATIQUE passe par ce recul.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { rejeuRecul, REJEU_BASIS_MS, REJEU_MAX_MS } from "../../lib/rejeuRecul.js";

const ROOT = path.resolve(import.meta.dirname, "../../..");

function uhr() { const u = { t: 1_000_000 }; u.jetzt = () => u.t; return u; }

describe("lenteur · rejeu automatique avec recul", () => {
  it("sans échec : chaque tic de 10 s peut partir", () => {
    const u = uhr(); const r = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 0.5 });
    for (let i = 0; i < 5; i++) { expect(r.darf()).toBe(true); r.ergebnis({ gesendet: 1, offen: 0 }); u.t += 10_000; }
  });
  it("échecs répétés : 20 s, 40 s, puis plafond 60 s (relecture T2 : le serveur peut revenir sans événement online)", () => {
    const u = uhr(); const r = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 0.5 });
    const attentes = [];
    for (let i = 0; i < 7; i++) { r.ergebnis({ gesendet: 0, offen: 3 }); attentes.push(r.naechsteAb() - u.t); u.t = r.naechsteAb(); }
    expect(attentes).toEqual([20_000, 40_000, 60_000, 60_000, 60_000, 60_000, 60_000]);
    expect(REJEU_BASIS_MS).toBe(10_000); expect(REJEU_MAX_MS).toBe(60_000);
  });
  it("serveur revenu SANS événement online (fin de 5xx, navigator.onLine resté vrai) : le rejeu repart sous 72 s, même après une longue panne", () => {
    const u = uhr(); const r = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 1 });   // pire tirage : +20 %
    for (let i = 0; i < 30; i++) { r.ergebnis(new Error("503")); u.t = r.naechsteAb(); }   // longue panne
    const depuis = u.t; r.ergebnis(new Error("503"));          // dernier échec, le serveur revient juste après
    expect(r.naechsteAb() - depuis).toBeLessThanOrEqual(72_000);
  });
  it("pendant l'attente : darf() = false ; après : true", () => {
    const u = uhr(); const r = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 0.5 });
    r.ergebnis(new Error("503"));
    expect(r.darf()).toBe(false); u.t += 19_999; expect(r.darf()).toBe(false); u.t += 1; expect(r.darf()).toBe(true);
  });
  it("un envoi réussi ou une file vide remet à zéro", () => {
    const u = uhr(); const r = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 0.5 });
    r.ergebnis({ gesendet: 0, offen: 2 }); r.ergebnis({ gesendet: 0, offen: 2 });
    r.ergebnis({ gesendet: 1, offen: 1 }); expect(r.darf()).toBe(true);
    r.ergebnis({ gesendet: 0, offen: 2 }); expect(r.naechsteAb() - u.t).toBe(20_000);
    r.ergebnis({ gesendet: 0, offen: 0 }); expect(r.darf()).toBe(true);
  });
  it("un rejeu déjà en route (schonUnterwegs) ne compte pas comme échec", () => {
    const u = uhr(); const r = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 0.5 });
    r.ergebnis({ gesendet: 0, offen: 2, schonUnterwegs: true }); expect(r.darf()).toBe(true);
  });
  it("±20 % : les onglets ne repartent pas ensemble", () => {
    const u = uhr();
    const a = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 0 }); a.ergebnis(null);
    const b = rejeuRecul({ jetztMs: u.jetzt, zufall: () => 1 }); b.ergebnis(null);
    expect(a.naechsteAb() - u.t).toBe(16_000); expect(b.naechsteAb() - u.t).toBe(24_000);
  });
  it("OfflineLeiste : le rejeu automatique passe par le recul", () => {
    const src = fs.readFileSync(path.join(ROOT, "src/components/OfflineLeiste.jsx"), "utf8");
    expect(src).toMatch(/import \{ rejeuRecul \} from "\.\.\/lib\/rejeuRecul\.js";/);
    const auto = src.slice(src.indexOf("const automatischSenden"), src.indexOf("const autoTimer"));
    expect(auto).toMatch(/if \(!recul\.darf\(\)\) return;/);
    expect(auto).toMatch(/\{ recul\.ergebnis\(\{ offen: 0 \}\); return; \}/);   // file vidée par un geste ou online → recul à zéro
    expect(auto).toMatch(/recul\.ergebnis\(r\);/);
    expect(auto).toMatch(/catch \(e\) \{ recul\.ergebnis\(e\);/);
  });
});
