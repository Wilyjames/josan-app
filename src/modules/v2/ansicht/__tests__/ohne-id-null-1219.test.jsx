// ============================================================
//  K-OHNE-ID-NULL (ORDRE N°12, 19.12.2026) — clé concept:v2_ohne_id_null_1219, livrée AUS.
//  ① AUS (clé absente, « aus », « AN », « true », « », « ein ») : chaque fonction de ohneIdNull.js rend la valeur
//    d'avant (même référence) ; les modèles écrivent les textes d'avant (« Posten offen: 0 »,
//    « 0 % », « v2·a1b2 · Nord ») ; chaque ligne changée garde l'expression du head de l'essai (95f36ee9b1) en argument.
//    Preuve d'écran entière : r2-kreuz-chromium KREUZ_VOLL=1, clé absente = essai, 170 scènes, 0 bloc différent.
//  ② AN : plus de Kennung ni de title d'id ; « nicht gelesen », « kein Posten offen ». « nicht geprüft » : déjà dans
//    l'essai (R2 R-2), rien sous la clé ; le 0 JUGÉ « 0 von 2 Schichten geprüft » reste AUS comme AN (K-REVUE-2 R3).
//  ③ contre-épreuve : un nombre LU reste écrit (3 Posten, 1 von 2 bestimmbar) ; la clé AUS rend le 0.
//  ⑤ câblage V2LageVoll l.43 : kennzahlen reçoit { ungelesen: !lageGelesen } (source) + contre-épreuve.
//  ④ gardes : ohneIdNull.js n'importe que schalterKarte ; aucune paie, aucune écriture.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_OHNE_ID_NULL, ohneIdNullAn, kennungText, kennungTitel, ortStattKennung, dokumentUngelesen, postenOffenText, eigeneOhneProfil } from "../ohneIdNull.js";
import { nichtGeprueftText } from "../../anschluss/echt.js";
import { kette7, kennzahlen, experte } from "../lage/modell.js";
import { modulTitel } from "../mz/modulWeg.js";
import { VerdiktBlock } from "../Teile.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const AN = { [V2_OHNE_ID_NULL]: "an" };

const seg = (von) => ({ von, bis: von + 480 });
const V = [
  { id: "v2-a1b2c3", kurz: "v2·a1b2", baustelle: "Nord", tag: "Mo 14.12.", zustand: "fragil", segment: seg(600), fehlend: [], quellen: { wochenplan: "gelesen", fahrzeuge: "nicht gelesen" } },
  { id: "v2-d4e5f6", kurz: "v2·d4e5", baustelle: "Süd", tag: "Di 15.12.", zustand: "bereit", segment: seg(2040), fehlend: [], quellen: { wochenplan: "gelesen", fahrzeuge: "nicht gelesen" } },
];
const LAUF = {
  woche: ["s1", "s2"],
  pruef: {
    s1: { fahrzeug: { geprueft: false, grund: "Fahrzeug nicht zugeordnet" }, bett: { geprueft: true }, material: { geprueft: true } },
    s2: { fahrzeug: { geprueft: false, grund: "Fahrzeug nicht zugeordnet" }, bett: { geprueft: true }, material: { geprueft: false, grund: "Material nicht gelesen" } },
  },
  buero: { gelesen: true },
};
const KETTE = { glieder: [{ nr: 2, gemessen: true, wirksam: 16 }] };
const ID = /\bv2[·.:][\w.-]+/;

describe("① AUS — la valeur d'avant", () => {
  for (const w of AUS_WERTE) {
    it(`read_from = ${JSON.stringify(w)}`, () => {
      karte(w === undefined ? {} : { [V2_OHNE_ID_NULL]: w });
      expect(ohneIdNullAn()).toBe(false);
      const alt = { wert: "0 %", basis: "0 von 2 Einsätzen bestimmbar" }, n0 = {};
      expect(kennungText("v2·a1b2")).toBe("v2·a1b2");
      expect(kennungTitel("v2-a1b2c3")).toBe("v2-a1b2c3");
      expect(ortStattKennung(V[0], "v2·a1b2")).toBe("v2·a1b2");
      expect(dokumentUngelesen(true, alt)).toBe(alt);
      expect(kennzahlen([], { ungelesen: true }).find((k) => k.key === "dokument")).toMatchObject({ wert: "nicht gemessen", basis: "" });
      expect(postenOffenText(0, "Posten offen: 0")).toBe("Posten offen: 0");
      expect(eigeneOhneProfil(n0, { meine: [], aufgaben: 0 })).toBe(n0);
      expect(nichtGeprueftText(LAUF)).toBe("Fahrzeug: 0 von 2 Schichten geprüft (Fahrzeug nicht zugeordnet) · Material: 1 von 2 Schichten geprüft (Material nicht gelesen) · Katalog: in den Verdikten nicht geprüft.");
      expect(kette7(KETTE, V).find((g) => g.nr === 2).zusatz).toBe("Posten offen: 0 · Teams vollständig: 2 von 2");
      expect(kennzahlen(V).find((k) => k.key === "dokument")).toMatchObject({ wert: "0 %", basis: "0 von 2 Einsätzen bestimmbar" });
      expect(experte({ verdikte: V }).objekte).toEqual(["v2·a1b2 · Nord · Mo 14.12.", "v2·d4e5 · Süd · Di 15.12."]);
      expect(modulTitel(V[0], { name: "Fahrzeuge" })).toContain("· v2·a1b2");
      const html = r(h(VerdiktBlock, { v: { ...V[0], gruende: [] } }));
      expect(html).toContain('title="v2-a1b2c3">v2·a1b2</span>');
    });
  }
  it("source : chaque ligne changée passe l'expression d'avant en argument (AUS = elle)", () => {
    const m = lies("src/modules/v2/ansicht/lage/modell.js");
    expect(m).toContain("postenOffenText(offen, `Posten offen: ${offen}`)");
    expect(m).toContain("dokumentUngelesen(ungelesen, { wert: \"nicht gemessen\", basis: \"\" })");
    const lus = m.split("\n").filter((l) => l.includes('{ key: "dokument", name: "Dokumentdeckung", wert:'));   // ordre n°20 : la ligne des Einsätze lus reste celle de l'essai (aucun appel de la clé)
    expect(lus).toHaveLength(1);
    expect(lus[0]).not.toMatch(/ohneIdNull|dokumentUngelesen|postenOffenText|ortStattKennung/);
    expect(m).toContain("ortStattKennung(v, `${v.kurz || v.id} · ${v.baustelle} · ${v.tag || \"\"}`.trim())");
    expect(lies("src/modules/v2/anschluss/echt.js")).not.toMatch(/ohneIdNull|geprueftZahl|K-OHNE-ID-NULL/);   // R3 : echt.js = essai
    expect(lies("src/modules/v2/ansicht/mz/modell.js")).toContain("nullStatt0({ gelesen, meine, geteilt: imBlick.length }, () => v2Audit104An() || ohneIdNullAn())");
  });
});

describe("② AN — aucune Kennung, « nicht gelesen » au lieu de 0", () => {
  it("textes", () => {
    karte(AN);
    expect(ohneIdNullAn()).toBe(true);
    expect(kennungText("v2·a1b2")).toBe("");
    expect(kennungTitel("v2-a1b2c3")).toBeUndefined();
    expect(nichtGeprueftText(LAUF)).toBe("Fahrzeug: 0 von 2 Schichten geprüft (Fahrzeug nicht zugeordnet) · Material: 1 von 2 Schichten geprüft (Material nicht gelesen) · Katalog: in den Verdikten nicht geprüft.");
    expect(kette7(KETTE, V).find((g) => g.nr === 2).zusatz).toBe("kein Posten offen · Teams vollständig: 2 von 2");
    expect(kennzahlen([], { ungelesen: true }).find((k) => k.key === "dokument")).toMatchObject({ wert: "nicht gelesen", basis: "Einsätze nicht gelesen" });   // lecture échouée
    expect(experte({ verdikte: V }).objekte).toEqual(["Baustelle Nord · Mo 14.12.", "Baustelle Süd · Di 15.12."]);
    expect(modulTitel(V[0], { name: "Fahrzeuge" })).not.toMatch(ID);
    expect(eigeneOhneProfil({}, { meine: [], aufgaben: 0 })).toEqual({ eigeneText: "nicht gelesen" });
    const html = r(h(VerdiktBlock, { v: { ...V[0], gruende: [] } }));
    expect(html).not.toMatch(ID);
    expect(html).not.toContain('title="v2-a1b2c3"');   // data-* (gestes, non visibles) gardent l'id
  });
});

describe("③ contre-épreuve — un nombre lu reste écrit", () => {
  it("AN : 2 von 2, 3 Posten, 1 von 2 bestimmbar, profil lu", () => {
    karte(AN);
    expect(postenOffenText(3, "Posten offen: 3")).toBe("Posten offen: 3");
    const alt = { wert: "50 %" };
    expect(dokumentUngelesen(false, alt)).toBe(alt);
    // ordre n°20 (COORD2) : Einsätze LUS, aucun bestimmbar → vrai compte, gardé sous la clé AN
    expect(kennzahlen(V).find((k) => k.key === "dokument")).toMatchObject({ wert: "0 %", basis: "0 von 2 Einsätzen bestimmbar" });
    expect(kennzahlen(V, { ungelesen: false }).find((k) => k.key === "dokument").basis).toBe("0 von 2 Einsätzen bestimmbar");
    // lus, 0 Einsatz dans la semaine : pas de dénominateur → « nicht gemessen » (pas « nicht gelesen »)
    expect(kennzahlen([]).find((k) => k.key === "dokument").wert).toBe("nicht gemessen");
    const n0 = {};
    expect(eigeneOhneProfil(n0, { meine: ["chefin"], aufgaben: 0 })).toBe(n0);
    expect(eigeneOhneProfil(n0, { meine: [], aufgaben: 2 })).toBe(n0);
    const gelesen = [{ ...V[0], quellen: { wochenplan: "gelesen" } }, V[1]];
    expect(kennzahlen(gelesen).find((k) => k.key === "dokument").basis).toBe("1 von 2 Einsätzen bestimmbar");
  });
  it("la même entrée, clé AUS : le 0 d'avant revient", () => {
    karte({});
    expect(kennzahlen([], { ungelesen: true }).find((k) => k.key === "dokument").wert).toBe("nicht gemessen");
    expect(nichtGeprueftText(LAUF)).toMatch(/Fahrzeug: 0 von 2/);
    expect(kette7(KETTE, V).find((g) => g.nr === 2).zusatz).toMatch(/Posten offen: 0/);
  });
});

describe("④ gardes", () => {
  it("épinglé V2MeinZwilling.jsx intouché : la Kennung MZ est filtrée dans mz/modell.js (kurz), hors épinglé", () => {
    const pin = lies("src/modules/v2/ansicht/mz/V2MeinZwilling.jsx");
    expect(pin).not.toMatch(/ohneIdNull|kennungText|kennungTitel|K-OHNE-ID-NULL/);
    const m = lies("src/modules/v2/ansicht/mz/modell.js");
    expect(m.match(/verdiktId: v\.id, kurz: kennungText\(v\.kurz\),/g)).toHaveLength(2);
  });
  it("ohneIdNull.js : un seul import (schalterKarte), aucune paie, aucune écriture", () => {
    const s = lies("src/modules/v2/ansicht/ohneIdNull.js");
    expect(s.match(/^import .*$/gm)).toEqual(['import { schalterAn } from "../../../lib/schalterKarte.js";']);
    expect(s).not.toMatch(/lohn|supabase|localStorage|fetch\(/i);
  });
  it("fiche présente, avec Empfehlung, Rückweg, Profil", () => {
    const f = lies("docs/schalter/concept-v2-ohne-id-null-1219.md");
    for (const x of ["**Profil**", "**Rückweg**", "**Empfehlung: an**", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Valeurs par défaut"]) expect(f).toContain(x);
  });
});

describe("⑤ câblage V2LageVoll l.43 — kennzahlen reçoit { ungelesen: !lageGelesen }", () => {
  const ZEILE = "const kz = useMemo(() => kennzahlen(q.verdikte, { ungelesen: !lageGelesen }), [q, lageGelesen]);";
  it("source : la ligne 43 passe l'état de lecture de la Lage", () => {
    const zeilen = lies("src/modules/v2/ansicht/lage/V2LageVoll.jsx").split("\n");
    expect(zeilen.map((l) => l.trim())).toContain(ZEILE);   // 22.12 (C2-GARDES-RETRAIT-4, point 4) : la ligne, où qu'elle soit
    expect(zeilen.filter((l) => l.includes("kennzahlen(")).map((l) => l.trim())).toEqual([ZEILE]);
  });
  it("contre-épreuve : sans ce câblage (ungelesen absent ou faux), la lecture échouée ne dit pas « nicht gelesen »", () => {
    karte(AN);
    const dok = (o) => kennzahlen([], o).find((k) => k.key === "dokument");
    expect(dok({ ungelesen: true })).toMatchObject({ wert: "nicht gelesen", basis: "Einsätze nicht gelesen" });
    expect(dok(undefined)).toMatchObject({ wert: "nicht gemessen", basis: "" });
    expect(dok({ ungelesen: false })).toMatchObject({ wert: "nicht gemessen", basis: "" });
    expect(/kennzahlen\(q\.verdikte, \{ ungelesen: !lageGelesen \}\)/.test("const kz = useMemo(() => kennzahlen(q.verdikte), [q]);")).toBe(false);
    expect(/kennzahlen\(q\.verdikte, \{ ungelesen: !lageGelesen \}\)/.test("kennzahlen(q.verdikte, { ungelesen: lageGelesen })")).toBe(false);
  });
});
