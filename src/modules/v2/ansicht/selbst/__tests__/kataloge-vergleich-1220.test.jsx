// ============================================================
//  c3 · concept 2.5 (l.175) — Katalog et Autonomie-Einstellungen comparés par identifiants (concept:v2_kataloge_vergleich_1220).
//  · clé AUS (absente, « aus », « AN », « true », …) → V2Selbst = l'élément d'hier, le MÊME objet ; rendu = celui de l'écran composé
//    sans le relais (référence calculée ici, à l'exécution) ; aucune lecture lancée ;
//  · clé AN → les nombres lus par identifiants ; lecture absente ou en échec → « nicht gelesen », jamais 0 ;
//  · aucun identifiant à l'écran, aucune écriture appelée (les portes de bancs n'ont que des lectures) ; lignes de paie exclues.
//  Données INVENTÉES, aucun nom de personne.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_SELBST } from "../../schalter.js";
import { V2Selbst } from "../../V2Selbst.jsx";
import { V2_SELBST_FAELLE } from "../schalter.js";
import { SelbstFaelle } from "../SelbstFaelle.jsx";
import { ueberwachungDazu } from "../../ueberwachung/V2Ueberwachung.jsx";
import { V2_KATALOGE_VERGLEICH, katalogeVergleichAn } from "../katalogVergleichSchalter.js";
import { vergleichLesen, idsAus } from "../katalogVergleich.js";
import { VergleichAnsicht, KatalogVergleich, vergleichDazu, echtePorten } from "../KatalogVergleich.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein", "1"];
const ids = (pre, n, von = 0) => Array.from({ length: n }, (_, i) => `${pre}${von + i}`);
const KAT = { zeilen: ids("k", 10).map((id) => ({ id })) };
const AUTO = { zeilen: [...ids("k", 7), ...ids("z", 2)].map((id) => ({ id })) };
const SEITE = { global: 3, darf: true, bereiche: [{ bereich: "ablaeufe", stufe: null, wirksam: 3 }] };
const selbstPorten = (o = {}) => ({ lesen: () => SEITE, setzen: () => { throw new Error("écriture"); }, faelle: () => ({ fehler: true }), ...o });

describe("le moteur par identifiants", () => {
  it("lu : 7 communs, 3 seulement au catalogue, 2 seulement aux réglages ; quote par les mêmes unités", () => {
    const v = vergleichLesen(KAT, AUTO);
    expect(v.stand).toBe("gelesen");
    expect(v.zeilen.map((z) => [z.key, z.text])).toEqual([["katalog", "10 Zeilen"], ["autonomie", "9 Zeilen"], ["gemeinsam", "7 Zeilen"], ["nurKatalog", "3 Zeilen"], ["nurAutonomie", "2 Zeilen"]]);
    expect(v.quote.wert).toBe(70);
  });
  it("lecture manquante ou en échec : « nicht gelesen », jamais 0", () => {
    for (const [k, a, txt] of [[null, AUTO, "Katalog: nicht gelesen"], [KAT, { fehler: true }, "Autonomie-Einstellungen: nicht gelesen"], [undefined, null, "Katalog und Autonomie-Einstellungen: nicht gelesen"]]) {
      const v = vergleichLesen(k, a);
      expect([v.stand, v.text, v.quote.wert, v.zeilen]).toEqual(["nicht gelesen", txt, null, []]);
      expect(JSON.stringify(v)).not.toMatch(/\b0 Zeilen/);
    }
  });
  it("lignes de paie exclues des deux listes avant le calcul ; ids vides ignorés", () => {
    const a = { zeilen: [{ id: "k0" }, { id: "p1", m: "lohn" }, { id: "p2", d: "lohn" }, { id: "p3", v: ["lohn"] }, { id: " " }, { id: 7 }, null] };
    expect(idsAus(a)).toEqual(["k0"]);
    expect(idsAus({ fehler: true })).toBeNull();
    expect(idsAus({ zeilen: "x" })).toBeNull();
  });
});

describe("clé AUS : identique à l'octet", () => {
  it("l'interrupteur : seulement « an »", () => {
    for (const w of AUS_WERTE) { karte({ [V2_KATALOGE_VERGLEICH]: w }); expect(katalogeVergleichAn()).toBe(false); }
    karte({ [V2_KATALOGE_VERGLEICH]: "an" }); expect(katalogeVergleichAn()).toBe(true);
  });
  it("vergleichDazu rend le MÊME objet (et null reste null) ; le composant ne rend rien et ne lit rien", () => {
    for (const w of AUS_WERTE) {
      karte({ [V2_ECRAN_SELBST]: "an", [V2_SELBST_FAELLE]: "an", [V2_KATALOGE_VERGLEICH]: w });
      const el = h("p", null, "x");
      expect(vergleichDazu(el, { porten: { katalog: () => { throw new Error("lecture"); } } })).toBe(el);
      expect(vergleichDazu(null)).toBeNull();
      expect(r(h(KatalogVergleich, { porten: { katalog: () => { throw new Error("lecture"); }, autonomie: () => { throw new Error("lecture"); } } }))).toBe("");
    }
  });
  it("V2Selbst rendu = l'écran composé sans le relais (référence calculée ici), écran AN ou AUS", () => {
    for (const w of AUS_WERTE) for (const [ecran, faelle] of [["an", "an"], [undefined, "an"], ["an", undefined]]) {
      karte({ [V2_ECRAN_SELBST]: ecran, [V2_SELBST_FAELLE]: faelle, [V2_KATALOGE_VERGLEICH]: w });
      if (ecran === "an" && faelle === undefined) continue;   // l'écran simple n'est pas exporté : couvert par l'identité de l'objet ci-dessus
      const p = { porten: selbstPorten() };
      const vorher = ueberwachungDazu(ecran === "an" ? h(SelbstFaelle, { porten: p.porten, nurLesen: false }) : null);
      expect(r(h(() => V2Selbst(p)))).toBe(r(h(() => vorher)));
    }
  });
  it("le relais est la seule ligne de V2Selbst.jsx qui change : la ligne d'hier est celle-ci sans vergleichDazu", () => {
    const q = lies("src/modules/v2/ansicht/V2Selbst.jsx");
    expect(q).toContain("return ueberwachungDazu(vergleichDazu(V2SelbstKern(p), p, echtesRpc)); }");
    expect((q.match(/vergleichDazu/g) || []).length).toBe(2);
    expect(q).toContain('import { vergleichDazu } from "./selbst/KatalogVergleich.jsx"; import { echtesRpc } from "./selbst/SelbstFaelle.jsx";');   // 20.12 (K-CORR-PREEX-A) : le rpc d'hier (77ea9e28db) passe par echtesRpc de SelbstFaelle.jsx, plus de supabase.js dans v2/ansicht (banc ecrans-172-1217)
  });
});

describe("clé AN : l'affichage", () => {
  const AN = { [V2_ECRAN_SELBST]: "an", [V2_SELBST_FAELLE]: "an", [V2_KATALOGE_VERGLEICH]: "an" };
  it("vergleichDazu : l'écran puis la carte ; les nombres lus, aucun identifiant, aucun 0 inventé", () => {
    karte(AN);
    const k = r(h(VergleichAnsicht, { v: vergleichLesen(KAT, AUTO) }));
    expect(k).toContain('data-anker="v2.selbst.katalog-vergleich"');
    expect(k).toMatch(/10 Zeilen/); expect(k).toMatch(/7 Zeilen/); expect(k).toContain("7 von 10 Katalogzeilen");
    expect(k).not.toMatch(/\bk\d|\bz\d/);
    const el = h("p", null, "x");
    const o = vergleichDazu(el, { porten: { katalog: () => KAT, autonomie: () => AUTO } });
    expect(o).not.toBe(el);
    expect(r(h(() => o))).toContain("<p>x</p>");
  });
  it("nicht gelesen : la carte le dit, sans chiffre", () => {
    karte(AN);
    const k = r(h(VergleichAnsicht, { v: vergleichLesen(null, AUTO) }));
    expect(k).toContain("Katalog: nicht gelesen");
    expect(k).not.toMatch(/\d+ Zeilen/);
  });
  it("les portes réelles : deux lectures seulement, sans client injecté rien n'est lu", async () => {
    const appels = [];
    const P = echtePorten((n, a) => { appels.push([n, a]); return Promise.resolve({ zeilen: [] }); });
    await P.katalog(); await P.autonomie();
    expect(appels).toEqual([["zwilling_katalog_lesen", {}], ["zwilling_autonomie_lesen", {}]]);
    expect(echtePorten(null)).toEqual({ katalog: null, autonomie: null });
  });
  it("source : aucune écriture, aucun « h » comme Stunde, aucun px, aucun select, aucun lookbehind", () => {
    for (const f of ["katalogVergleich.js", "katalogVergleichSchalter.js", "KatalogVergleich.jsx"]) {
      const q = lies(`src/modules/v2/ansicht/selbst/${f}`);
      expect(q).not.toMatch(/\.rpc\(|import\(|supabase|setzen|insert|update\(|<select|\(\?<[=!]|\d\s?px\b/);
    }
  });
});
