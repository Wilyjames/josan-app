// Audit 05.12 (M11, D4, décision M3) — la Rentabilität d'un profil sans `material.miete_geld` (Projektmanager…) perdait
// en silence les coûts de location sous geld_sicht.material = "ein". Affichage seulement : l'écran le DIT
// (« Mietmaterial nicht gemessen »), sur le modèle de l'avertissement Lohn. Aucun montant n'est calculé ni lu.
// Rouge sur afd5b1e51c (ni module ni avertissement), vert avec.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const EIN = { "geld_sicht.material": "ein" };
// une ligne de location telle que la part RÉDUITE la livre : sans prix. Tout accès à un champ d'argent fait échouer le banc.
const zeile = () => new Proxy({ id: "m1", artikel: "Gerät (erfunden)", beginn: "2026-12-01" }, { get(t, k) { if (["preis", "nebenkosten", "endkosten", "kaution"].includes(k)) throw new Error("champ d'argent lu : " + String(k)); return t[k]; } });

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("D4 · Mietmaterial nicht gemessen", () => {
  it("EIN + Projektmanager + lignes de location → l'écran avertit, sans lire un seul montant", async () => {
    const { mieteNichtGemessen } = await import("../mieteNichtGemessen.js");
    _readFromFuerBank(EIN);
    expect(mieteNichtGemessen("projektmanager", { miete: [zeile()] })).toBe(true);
    expect(mieteNichtGemessen("statistiker", { miete: [zeile()] })).toBe(true);
  });
  it("les profils qui ont le droit (chefin, einsatzleiter, material, lohn, master) : pas d'avertissement", async () => {
    const { mieteNichtGemessen } = await import("../mieteNichtGemessen.js");
    _readFromFuerBank(EIN);
    for (const d of ["chefin", "einsatzleiter", "material", "lohn", "master"]) expect(mieteNichtGemessen(d, { miete: [zeile()] }), d).toBe(false);
  });
  it("interrupteur AUS, ou aucune location : rien ne change", async () => {
    const { mieteNichtGemessen } = await import("../mieteNichtGemessen.js");
    expect(mieteNichtGemessen("projektmanager", { miete: [zeile()] })).toBe(false);
    _readFromFuerBank(EIN);
    for (const m of [{ miete: [] }, {}, null, undefined]) expect(mieteNichtGemessen("projektmanager", m)).toBe(false);
  });
  it("le cache est lu sous la clé [material, inventar] ; un client sans getQueryData ne fait pas tomber l'écran", async () => {
    const { materialAusCache } = await import("../mieteNichtGemessen.js");
    const gelesen = [];
    const m = { miete: [zeile()] };
    expect(materialAusCache({ getQueryData: (k) => { gelesen.push(k); return m; } })).toBe(m);
    expect(gelesen).toEqual([["material", "inventar"]]);
    for (const qc of [{}, null, undefined]) expect(materialAusCache(qc)).toBeUndefined();
  });
  it("la Rentabilität affiche l'avertissement, à côté de celui du Lohn, sans toucher au calcul", () => {
    const src = fs.readFileSync(path.join(HIER, "../components/StatistikBereich.jsx"), "utf8");
    expect(src).toMatch(/mieteNichtGemessen\(ctx\.drole, materialAusCache\(queryClient\)\) && <div className="warn-gross" role="alert" data-testid="renta-ohne-miete">/);
    const sammler = fs.readFileSync(path.join(HIER, "../sammler.js"), "utf8");
    expect(sammler).not.toMatch(/mieteNichtGemessen/);
  });
});
