// ============================================================
//  G31 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « dernière
//  activité gardée sur l'appareil ; au-delà de 25 min, déconnexion même après
//  rechargement ».
//
//  ① la règle pure (lib/sitzungsStempel.js) : tampon par compte, lu au montage ;
//  ② la chaîne : SitzungsWache lit le tampon AVANT le premier geste, l'écrit à
//    chaque geste honoré, le retire à la déconnexion et au démontage.
//  Mutants : faire rendre « neu » à un tampon expiré, ou supprimer la lecture
//  au montage dans SitzungsWache → ROUGE.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import {
  STEMPEL_KEY, STEMPEL_TAKT_MS, startNachStempel, stempelLesen, stempelLoeschen, stempelSchreiben,
} from "../sitzungsStempel.js";
import { SITZUNG_FRIST_MS } from "../sitzungsablauf.js";

function magazin() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}
const T0 = Date.parse("2026-11-09T06:00:00.000Z");
const MIN = 60 * 1000;

describe("G31 ① · le tampon de la dernière activité", () => {
  it("garde le geste par compte, et ne rend rien à un autre compte", () => {
    const s = magazin();
    expect(stempelSchreiben(s, "konto-muster-a", T0)).toBe(true);
    expect(stempelLesen(s, "konto-muster-a")).toBe(T0);
    expect(stempelLesen(s, "konto-muster-b")).toBe(null);
    expect(stempelLesen(s, null)).toBe(null);
  });
  it("sans compte, rien n'est écrit (ancien comportement)", () => {
    const s = magazin();
    expect(stempelSchreiben(s, null, T0)).toBe(false);
    expect(s.m.size).toBe(0);
  });
  it("un magasin refusé ou un contenu illisible ne casse rien", () => {
    const boom = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); } };
    expect(stempelLesen(boom, "k")).toBe(null);
    expect(stempelSchreiben(boom, "k", T0)).toBe(false);
    expect(stempelLoeschen(boom)).toBe(false);
    const s = magazin(); s.setItem(STEMPEL_KEY, "{pas du json");
    expect(stempelLesen(s, "k")).toBe(null);
  });
  it("le retrait vide le tampon", () => {
    const s = magazin(); stempelSchreiben(s, "k", T0); stempelLoeschen(s);
    expect(stempelLesen(s, "k")).toBe(null);
  });
  it("après rechargement : au-delà de 25 min, on ferme", () => {
    expect(SITZUNG_FRIST_MS).toBe(25 * MIN);
    expect(startNachStempel(T0, T0 + 25 * MIN).tun).toBe("abmelden");
    expect(startNachStempel(T0, T0 + 8 * 60 * MIN).tun).toBe("abmelden");   // la nuit
  });
  it("après rechargement : encore vif, le compteur REPREND au tampon (pas à zéro)", () => {
    const r = startNachStempel(T0, T0 + 10 * MIN);
    expect(r.tun).toBe("fortsetzen");
    expect(r.letzte).toBe(T0);
    expect(r.lage.restMs).toBe(15 * MIN);
  });
  it("sans tampon : le compteur part du montage", () => {
    expect(startNachStempel(null, T0).tun).toBe("neu");
  });
  it("une horloge qui recule ne ferme pas et ne place pas le geste dans le futur", () => {
    const r = startNachStempel(T0 + 5 * MIN, T0);
    expect(r.tun).toBe("fortsetzen");
    expect(r.letzte).toBe(T0);
  });
  it("on n'écrit pas à chaque roulette, mais bien sous le délai", () => {
    expect(STEMPEL_TAKT_MS).toBeGreaterThan(0);
    expect(STEMPEL_TAKT_MS * 60).toBeLessThanOrEqual(SITZUNG_FRIST_MS);
  });
});

describe("G31 ② · la chaîne dans SitzungsWache", () => {
  const src = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../components/SitzungsWache.jsx"), "utf8");
  it("lit le tampon du compte AVANT le premier geste, et ferme s'il est expiré", () => {
    const lecture = src.indexOf("startNachStempel(stempelLesen(magazin, konto), jetztMs(), { fristMs, warnungMs })");
    const premier = src.indexOf("else merken();");
    expect(lecture).toBeGreaterThan(0);
    expect(premier).toBeGreaterThan(lecture);
    expect(src).toContain('if (start.tun === "abmelden") { setLage(start.lage); abmelden(); return undefined; }');
    expect(src).toContain('if (start.tun === "fortsetzen") letzte.current = start.letzte;');
  });
  it("écrit le tampon à chaque geste honoré", () => {
    expect(src).toMatch(/letzte\.current = jetztDa;\s*stempeln\(jetztDa\);/);
  });
  it("retire le tampon à la déconnexion pour inactivité et au démontage", () => {
    expect(src).toMatch(/abgemeldet\.current = true;\s*stempelLoeschen\(magazin\);/);
    expect(src).toMatch(/removeEventListener\(e, merken\);[\s\S]{0,200}stempelLoeschen\(magazin\);\s*\};/);
  });
});
