// ============================================================
//  V-12 / V-13 (vidéo MA, routées par M1.r17b, 11.11) — banc.
//  V-12 : l'adresse de départ du profil n'est pré-remplie QUE si la même
//  fiche l'accepte (adresseGenau) ; sinon champ vide (et l'indice dit quoi).
//  V-13 : la saisie d'adresse n'appelle aucun service extérieur quand le
//  réseau est fermé (monde de démo, banc) — comme geo.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { startVorschlag } from "../startVorschlag.js";

const quelle = readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");

describe("V-12 · le départ pré-rempli n'est jamais une adresse que la fiche refuse", () => {
  it("adresse vague (« Depot Nord, Halle 2 ») : rien n'est pré-rempli", () => {
    expect(startVorschlag({ start: "Depot Nord, Halle 2" })).toBe("");
    expect(startVorschlag({ start: "Mannheim" })).toBe("");
  });
  it("adresse exacte : pré-remplie", () => {
    expect(startVorschlag({ start: "Hauptstr. 1, 67346 Speyer" })).toBe("Hauptstr. 1, 67346 Speyer");
  });
  it("pas de profil : vide", () => {
    expect(startVorschlag(null)).toBe("");
  });
  it("l'écran passe par ce juge aux trois endroits (nouveau brouillon, premier passage, bouton profil)", () => {
    expect(quelle).not.toMatch(/startAdresse: \(me && me\.start\) \|\| ""/);
    expect(quelle).not.toMatch(/\{ \.\.\.e, startAdresse: me\.start \}/);
    expect(quelle).not.toMatch(/patch\(\{ startAdresse: me\.start \}\)/);
    expect((quelle.match(/startVorschlag\(me\)/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe("V-13 · aucune requête photon quand le réseau est fermé", () => {
  it("la frappe d'adresse est gardée par netzGesperrt() avant le fetch", () => {
    const i = quelle.indexOf('karteHolen("https://photon.komoot.io');
    expect(i).toBeGreaterThan(0);
    const avant = quelle.slice(Math.max(0, i - 400), i);
    expect(avant).toMatch(/if \(netzGesperrt\(\)\) return;/);
  });
});
