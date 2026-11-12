// ============================================================
//  11.11.2026 · M1.ba-01 (audit métier, application Mitarbeiter) — Vidéo V-14 (MAJEUR, aussi en prod) et V-17,
//  routées à M1.c-ma1 le 11.11 09:01Z (bus 20261111T090107Z), jamais traitées.
//  V-14 : un tap sur un article de l'aperçu Material affichait « Dieser QR-Code wurde ersetzt » au lieu de l'ouvrir,
//         pour tout article qui porte une Kennung. Attendu : la carte s'ouvre ; le contrôle reste pour les vrais scans.
//  V-17 : après « Ja, alles erhalten » la page sautait tout en haut. Attendu : l'hôte est prévenu (onFertig) et
//         ramène la page à l'endroit utile.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { Children, isValidElement } from "react";
import { matDeepZiel } from "../../material/logic.js";
import { artOeffnenId } from "../materialZiel.js";

let STATE = [];
vi.mock("react", async (orig) => {
  const R = await orig(); let i = 0; const refs = [];
  return { ...R, __reset: () => { i = 0; }, useState: (init) => { const k = i++; return [k in STATE ? STATE[k] : init, () => {}]; },
    useRef: (v) => { const k = i++; return refs[k] || (refs[k] = { current: v }); } };
});
vi.mock("../../../lib/files.js", () => ({ prepFile: async (f) => f, saveFile: async () => {} }));
import * as React from "react";
import MaterialBlattUebergabe from "../MaterialBlattUebergabe.jsx";

const alle = (el, out = []) => { if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out; out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out; };

describe("V-14 · un tap dans l'aperçu ouvre l'article, sans « QR-Code ersetzt »", () => {
  const inventar = [{ id: "a-kegel", name: "Warnkegel", qrKennung: "AB12CD" }, { id: "a-ohne", name: "Bake" }];
  it("article à Kennung : l'openId du tap est son QR en vigueur → matDeepZiel l'ouvre", () => {
    expect(matDeepZiel("a-kegel", inventar)).toEqual({ artikel: null, ersetzt: true });   // le défaut : l'id nu = QR caduc
    const id = artOeffnenId("a-kegel", inventar[0]);
    expect(id).toBe("a-kegel~AB12CD");
    expect(matDeepZiel(id, inventar).artikel).toBe(inventar[0]);
  });
  it("article sans Kennung, article inconnu : l'id nu, comme avant", () => {
    expect(artOeffnenId("a-ohne", inventar[1])).toBe("a-ohne");
    expect(matDeepZiel("a-ohne", inventar).artikel).toBe(inventar[1]);
    expect(artOeffnenId("x", null)).toBe("x");
  });
  it("un ancien QR scanné reste refusé (le contrôle des vrais scans ne bouge pas)", () => {
    expect(matDeepZiel("a-kegel~ZZ99ZZ", inventar)).toEqual({ artikel: null, ersetzt: true });
  });
  it("MaterialMa : tous les taps d'aperçu passent par artOeffnenId ; le scanner garde son id", () => {
    const src = readFileSync(new URL("../MaterialMa.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/setAlt\(\{ id: (m|x)\.artikelId \}\)/);
    expect(src).not.toMatch(/onArt=\{\(id\) => \{ setBlatt\(null\); setAlt\(\{ id \}\); \}\}/);
    expect((src.match(/artOeffnenId\(/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(src).toMatch(/onErkannt=\{\(id, einheit\) => \{ setScan\(false\); setAlt\(\{ id, einheit \}\); \}\}/);
  });
});

describe("V-17 · après « Ja, alles erhalten » l'hôte replace la page", () => {
  const rendu = (onBestaetigen, onFertig) => { React.__reset(); STATE = ["", "", "einsatzbereit", "", null, false];
    return MaterialBlattUebergabe({ art: "voll", b: { id: "u1", menge: 2, artikelId: "x" }, draussen: 2, maName: "MA", onBestaetigen, toast: () => {}, onClose: () => {}, onFertig }); };
  const senden = (baum) => alle(baum).find((e) => e.props["data-a"] === "uebSenden").props.onClick();
  it("succès → onFertig(art) ; échec → pas d'appel", async () => {
    const fertig = vi.fn();
    await senden(rendu(async () => {}, fertig));
    expect(fertig).toHaveBeenCalledWith("voll");
    fertig.mockReset();
    await senden(rendu(async () => { throw new Error("offline"); }, fertig));
    expect(fertig).not.toHaveBeenCalled();
  });
  it("MaterialMa branche onFertig vers « bei mir » (ou la carte Übergabe s'il en reste)", () => {
    const src = readFileSync(new URL("../MaterialMa.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/onFertig=\{\(\) => setTimeout\(\(\) => springe\(uebergaben\.length > 1 \? "mt-ueb" : "mt-bei"\), 60\)\}/);
  });
});
