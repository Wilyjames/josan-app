// RECETTE VISUELLE 19.12 — décision (b) : fix:v2_geld_sicht_1218 AN → hors GELD_PROFILE, AUCUN € sur les écrans de copie
// (Vergleich, Krise + 16:40, chronologie, Belastungsprobe, Drei Pläne nebeneinander, Ziel suchen) ; profil Geld : à
// l'octet ; clé AUS : à l'octet (même référence).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
vi.mock("../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { V2Krise } from "../V2Krise.jsx";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { KriseChronik } from "../krise/KriseChronik.jsx";
import { KriseBelastung } from "../krise/KriseBelastung.jsx";
import { PlaeneNebeneinander, ZielSuchen } from "../zwilling/V2Zwilling.jsx";
import { kriseBild } from "../krise.js";
import { vergleichRechnen } from "../vergleich.js";
import { vergleichKopie, kriseKopie, geldGesperrt, NICHT_FREIGEGEBEN } from "../geldKopie.js";
import { GELD_PROFILE } from "../../anschluss/sicht.js";

afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const KOPIE = { "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an", "concept:v2_ecran_vergleich_1217": "an", "concept:v2_vergleich_tranche_1218": "an" };
const karte = (extra = {}) => schalterLeserSetzen(() => ({ ...KOPIE, ...extra }));
const profil = (drole) => akteurLeserSetzen(() => (drole ? { drole } : null));
const alle = () => [V2Krise, V2Vergleich, KriseChronik, KriseBelastung, PlaeneNebeneinander, ZielSuchen].map((C) => r(h(C))).join("\n").replace(/_r_[0-9a-z]+_/g, "id");
const EURO = /€|\d\s?EUR\b/;
const GELD = { "fix:v2_geld_sicht_1218": "an" };
const FIN = { "concept:v2_krise_finition_1218": "an" };

describe("clé AN, profil hors Geld : aucun €", () => {
  it.each([["master"], ["teamleiter"], ["einsatzleiter"], ["verwaltung"], [null]])("%s, finition AUS puis AN", (p) => {
    profil(p);
    for (const fin of [{}, FIN]) {
      karte({ ...GELD, ...fin });
      const html = alle();
      expect(html).not.toMatch(EURO);
      expect(html).toContain(NICHT_FREIGEGEBEN);
      expect(html).toContain("48 Std.");   // les heures restent
      expect(html).not.toMatch(/Kosten[^<]{0,40}nicht gemessen<\/b>/);
    }
  });
  it("Vergleich : le Posten et le Gesamt mesurés disent « Betrag nicht freigegeben », jamais 0", () => {
    profil("master"); karte(GELD);
    const html = r(h(V2Vergleich));
    expect(html).toContain(`Bett C · 1 Nacht: <b>${NICHT_FREIGEGEBEN}</b>`);
    expect(html).not.toMatch(/>0 ?</);
  });
});

describe("les modèles de copie, chaque plan", () => {
  it.each([["P0"], ["P1"], ["P2"]])("%s : chefin voit le €, master non", (id) => {
    karte(GELD);
    profil("chefin"); const mit = JSON.stringify([kriseBild(id), vergleichRechnen([id, "P1"])]);
    profil("master"); const ohne = JSON.stringify([kriseBild(id), vergleichRechnen([id, "P1"])]);
    expect(ohne).not.toMatch(EURO);
    if (EURO.test(mit)) expect(ohne).toContain(NICHT_FREIGEGEBEN);
  });
  it("au moins un plan porte un montant pour la Geschäftsführung (le banc mord)", () => {
    karte(GELD); profil("chefin");
    expect(["P0", "P1", "P2"].some((id) => EURO.test(JSON.stringify(kriseBild(id).plan)))).toBe(true);
  });
});

describe("profil Geld et clé AUS : à l'octet", () => {
  it.each(GELD_PROFILE.map((p) => [p]))("%s : clé AN = clé AUS, montants visibles", (p) => {
    profil(p);
    for (const fin of [{}, FIN]) {
      karte(fin); const aus = alle();
      karte({ ...GELD, ...fin }); expect(alle()).toBe(aus);
      expect(aus).toMatch(/\d €/);
    }
  });
  it.each([[{}], [{ "fix:v2_geld_sicht_1218": "aus" }], [{ "fix:v2_geld_sicht_1218": "AN" }], [{ "fix:v2_geld_sicht_1218": "" }]])("clé %j : master voit ce que voit la Geschäftsführung (comportement d'avant)", (k) => {
    profil("chefin"); karte(k); const chefin = alle();
    profil("master"); karte(k); expect(alle()).toBe(chefin);
    expect(geldGesperrt()).toBe(false);
    const x = { varianten: [] }, y = { plan: null };
    expect(vergleichKopie(x)).toBe(x); expect(kriseKopie(y)).toBe(y);
  });
});

describe("garde-fous", () => {
  it("geldKopie.js : ni paie, ni stundenKette, ni bedarfsprognose, ni réseau, ni px", () => {
    const s = fs.readFileSync(path.resolve(__dirname, "../geldKopie.js"), "utf8");
    expect(s).not.toMatch(/lohn|stundenKette|bedarfsprognose|supabase|fetch\(|sSet|<select/);
    expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
  });
});
