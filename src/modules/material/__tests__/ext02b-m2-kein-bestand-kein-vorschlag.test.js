// ============================================================
//  EXT-02b · M2 · 28.10.2026 — « FA NORMAL » PROPOSÉ AVEC UN STOCK À ZÉRO
//  (test d'écran 3.4, Plan > Material).
//
//  Le volet « 📋 Bedarf aus der Historie » du plan (App.jsx, MaterialView,
//  `bedarfVorschlag` → `bedarfPrognose`) proposait les articles des chantiers
//  semblables SANS regarder le Lager : « FA Normal » revenait avec un
//  disponible de 0, et « alle übernehmen » le posait dans le plan comme s'il
//  existait. La proposition dit désormais le stock : à 0, la ligne porte
//  « kein Bestand » et « alle übernehmen » ne la prend pas. La reprise à
//  l'unité reste possible (le planificateur peut commander). Un article
//  inconnu du Lager ne prouve rien : pas de marque.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitBestand } from "../bestandslage.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const VOLET = APP.slice(APP.indexOf("{bedarfBi===bi&&(()=>{"), APP.indexOf("<MatTeamMsg week={week} bi={bi}"));
const VS = [{ artikelId: "std-fa-normal", name: "FA Normal", menge: 4, herkunft: ["Historie"] },
  { artikelId: null, name: "Warnleuchte", menge: 6, herkunft: ["Historie"] },
  { artikelId: null, name: "Unbekannt X", menge: 1, herkunft: ["Historie"] }];
const INV = [{ id: "std-fa-normal", name: "FA Normal", verfuegbar: 0, bestand: 10 },
  { id: "a-wl", name: "warnleuchte ", verfuegbar: 12, bestand: 12 }];

describe("EXT-02b · M2 — la proposition du plan dit le stock", () => {
  it("disponible 0 → « kein Bestand » ; disponible > 0 → rien ; inconnu du Lager → rien", () => {
    const r = mitBestand(VS, INV);
    expect(r.find((v) => v.name === "FA Normal")).toMatchObject({ bestand: 0, keinBestand: true });
    expect(r.find((v) => v.name === "Warnleuchte")).toMatchObject({ bestand: 12, keinBestand: false });
    expect(r.find((v) => v.name === "Unbekannt X")).toMatchObject({ bestand: null, keinBestand: false });
  });

  it("le disponible prime sur le stock brut ; sans `verfuegbar`, le stock", () => {
    expect(mitBestand(VS, [{ id: "std-fa-normal", name: "FA Normal", bestand: 0 }])[0].keinBestand).toBe(true);
    expect(mitBestand(VS, [{ id: "std-fa-normal", name: "FA Normal", bestand: 3 }])[0].keinBestand).toBe(false);
  });

  it("le volet du plan : la marque se lit, « alle übernehmen » saute les lignes sans stock", () => {
    expect(VOLET).toContain("const vs=mitBestand(bedarfVorschlag(b,title),inventar);");
    expect(VOLET).toContain('{v.keinBestand&&<span className="wchip red">{tt("kein Bestand")}</span>}');
    expect(VOLET).toContain("neu.filter(v=>!v.keinBestand).forEach(v=>w.blocks[bi].mat.push(");
    expect(VOLET).toContain("neu.some(v=>!v.keinBestand)");
  });
});
