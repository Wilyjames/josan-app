// QUELLEN · LOT H (version VUE) — concept 10.2 « Umfang ▾ » : alle Baustellen / diese Baustellen, mémorisé par profil ;
// filtre d'affichage, jamais un droit ; clé concept:v2_lage_umfang_1218 AUS = octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { perimeterListe } from "../../lage/modell.js";
import { umfangErlaubt, umfangSchluessel, umfangLesen, umfangSchreiben, umfangWirksam, umfangQuelle, umfangText, umfangUmschalten } from "../modell.js";
import { umfangWahlDazu, umfangQuelleDazu, umfangTextDazu } from "../LageUmfang.jsx";
import { V2_LAGE_UMFANG_SCHALTER } from "../schalter.js";

const KARTE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const QUELLE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} });
const ansicht = (profil) => r(h(LageVollAnsicht, { quelle: QUELLE(), kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", ...(profil === undefined ? {} : { profil }) }));
const speicher = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
const ORTE = perimeterListe(kopieVerdikte());
afterEach(() => { schalterLeserSetzen(null); delete globalThis.window; });

describe("H · le modèle", () => {
  it("par profil ; Mitarbeiter et profil inconnu : rien", () => {
    expect(umfangErlaubt("einsatzleiter")).toBe(true);
    for (const p of ["mitarbeiter", "ma", "", null, undefined]) expect(umfangErlaubt(p)).toBe(false);
    expect(umfangSchluessel("chefin")).toBe("v2:lage_umfang_1218:chefin");
    const s = speicher();
    expect(umfangSchreiben(s, "mitarbeiter", ["A"])).toBe(false);
    expect(s.m.size).toBe(0);
    expect(umfangSchreiben(s, "chefin", ["B", "A", "A"])).toBe(true);
    expect(umfangLesen(s, "chefin")).toEqual(["A", "B"]);
    expect(umfangLesen(s, "einsatzleiter")).toEqual([]);
    expect(umfangSchreiben(s, "chefin", [])).toBe(true);
    expect(s.m.size).toBe(0);
  });
  it("stockage illisible ou bloqué : alle, aucune erreur", () => {
    expect(umfangLesen(speicher({ "v2:lage_umfang_1218:chefin": "{kaputt" }), "chefin")).toEqual([]);
    const zu = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } };
    expect(umfangLesen(zu, "chefin")).toEqual([]);
    expect(umfangSchreiben(zu, "chefin", ["A"])).toBe(false);
  });
  it("jamais plus qu'aujourd'hui : un chantier non visible est ignoré ; le filtre ne fait que retirer", () => {
    expect(umfangWirksam(["X", ORTE[0]], ORTE)).toEqual({ alle: false, orte: [ORTE[0]], ignoriert: 1 });
    expect(umfangWirksam(["X"], ORTE)).toEqual({ alle: true, orte: [], ignoriert: 1 });
    const q = QUELLE();
    const f = umfangQuelle(q, umfangWirksam([ORTE[0]], ORTE));
    expect(f.verdikte.length).toBeGreaterThan(0);
    expect(f.verdikte.length).toBeLessThan(q.verdikte.length);
    expect(f.verdikte.every((v) => q.verdikte.includes(v) && v.baustelle === ORTE[0])).toBe(true);
    expect(umfangQuelle(q, umfangWirksam([], ORTE))).toBe(q);
    expect(umfangText(umfangWirksam([], ORTE))).toBe("alle Baustellen");
    expect(umfangText(umfangWirksam(ORTE.slice(0, 2), ORTE))).toBe("diese Baustellen (2)");
    expect(umfangUmschalten(["A"], "B")).toEqual(["A", "B"]);
    expect(umfangUmschalten(["A", "B"], "A")).toEqual(["B"]);
  });
  it("les gestes du sélecteur écrivent le choix", () => {
    const setzen = vi.fn();
    const u = { an: true, setzen, sichtbar: ORTE, wirksam: umfangWirksam([ORTE[0]], ORTE) };
    const el = umfangWahlDazu(u, "alt");
    const [alle, ...orte] = el.props.children[1].props.children.flat();
    alle.props.onClick(); expect(setzen).toHaveBeenLastCalledWith([]);
    orte[1].props.onClick(); expect(setzen).toHaveBeenLastCalledWith([ORTE[0], ORTE[1]].sort());
    orte[0].props.onClick(); expect(setzen).toHaveBeenLastCalledWith([]);
    expect(umfangWahlDazu({ an: false }, "alt")).toBe("alt");
    expect(umfangQuelleDazu("q", { an: false })).toBe("q");
    expect(umfangTextDazu({ an: false }, "Unternehmen")).toBe("Unternehmen");
  });
});

describe("clé concept:v2_lage_umfang_1218 dans la Lage", () => {
  it("AUS : la Lage d'aujourd'hui, à l'octet (avec ou sans profil, même avec un choix mémorisé)", () => {
    schalterLeserSetzen(() => KARTE);
    const vorher = ansicht(undefined);
    globalThis.window = { localStorage: speicher({ "v2:lage_umfang_1218:chefin": JSON.stringify({ orte: [ORTE[0]] }) }) };
    expect(ansicht("chefin")).toBe(vorher);
    expect(vorher).not.toMatch(/data-v2-umfang/);
  });
  it("AN : le choix mémorisé du profil filtre l'affichage ; un autre profil voit tout", () => {
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_UMFANG_SCHALTER]: "an" }));
    globalThis.window = { localStorage: speicher({ "v2:lage_umfang_1218:chefin": JSON.stringify({ orte: [ORTE[0]] }) }) };
    const chefin = ansicht("chefin"), el = ansicht("einsatzleiter");
    expect(chefin).toMatch(/data-v2-umfang="diese"/);
    expect(chefin).toMatch(/diese Baustellen \(1\)/);
    expect(el).toMatch(/data-v2-umfang="alle"/);
    const zeilen = (html) => [...html.matchAll(/data-geste="v2l-einsatz"/g)].length;
    expect(zeilen(chefin)).toBe(kopieVerdikte().filter((v) => v.baustelle === ORTE[0]).length);
    expect(zeilen(el)).toBe(kopieVerdikte().length);
    // les chantiers proposés : ceux que le profil voit déjà, pas un de plus
    expect([...chefin.matchAll(/data-geste="v2-umfang-ort"/g)].length).toBe(ORTE.length);
  });
  it("AN, Mitarbeiter ou profil inconnu : aucun sélecteur, la Lage d'aujourd'hui", () => {
    schalterLeserSetzen(() => KARTE);
    const aus = ansicht(undefined);
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_UMFANG_SCHALTER]: "an" }));
    for (const p of ["mitarbeiter", "ma", ""]) expect(ansicht(p)).toBe(aus);
  });
  it("fiche, pas de <select> ni px, module pur", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-lage-umfang-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
    expect(f).toMatch(/décision du Chef/);
    for (const x of ["../LageUmfang.jsx", "../modell.js", "../schalter.js"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/lohn|supabase|anschluss\//i);
    }
    expect(fs.readFileSync(path.resolve(__dirname, "../modell.js"), "utf8")).not.toMatch(/^import /m);
  });
});
