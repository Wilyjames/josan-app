// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12) — clé concept:v2_dossier_warum_1219 AUS = le Wochenplan réel d'avant, À L'OCTET.
//  Relevé pris sur e47cec2c41 (tête de reprise/pose-1218-n-essai, AVANT le lot) par CE fichier (DOSSIER_WARUM_AUS_DUMP=1),
//  fixture `dossier-warum-aus-1219.json` : le Wochenplan réel (clés echte_daten + wochenplan AN), quatre profils, avec et
//  sans lien `?v2fall=` (la ligne ouverte, son bloc de verdict) et `?v2dossier=` (l'adresse du dossier, qu'AUS ne lit pas),
//  clé warum AUS puis AN. Puis la clé du lot absente, « aus », « AN », « ja » : chaque rendu a la même empreinte.
//  Contre-épreuve : clé « an » → au moins un rendu change (sinon le banc ne prouverait rien). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { EchtWochenplan } from "../../../anschluss/EchtAnsicht.jsx";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echterPlan } from "../../../anschluss/echt.js";
import { fallLink } from "../../warum/modell.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";

const FIX = new URL("./dossier-warum-aus-1219.json", import.meta.url);
const KEY = "concept:v2_dossier_warum_1219";
const BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
const T = Date.UTC(2026, 11, 15, 7, 30);   // Di 15.12.2026 08:30 Berlin
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(T); });
afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); vi.useRealTimers(); _appStandLeeren(); rechteLeeren(); });
const abdruck = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [createHash("sha256").update(v).digest("hex"), v.length]]));
const fenster = (search) => ({ location: { search, origin: "https://app.invalid", pathname: "/plan", href: `https://app.invalid/plan${search}` }, history: { state: null, replaceState: () => {} }, scrollY: 0 });

export function releve(schluessel) {
  const out = {};
  for (const warum of ["aus", "an"]) {
    for (const profil of ["einsatzleiter", "geschaeftsfuehrung", "disponent", "mitarbeiter"]) {
      schalterLeserSetzen(() => ({ ...schluessel, "concept:v2_warum_1218": warum }));
      alsProfil(profil);
      _appStandLeeren();
      appStandMelden(echtStand());
      const plan = echterPlan(echtStand(), { heute: "2026-12-15" });
      const z = plan.zeilen.find((x) => x.verdikt) || plan.zeilen[0];
      const link = z && z.verdikt ? encodeURIComponent(fallLink(z.verdikt)) : "";
      for (const [n, s] of [["ohne", ""], ["fall", `?v2fall=${link}`], ["dossier", `?v2dossier=${encodeURIComponent(z ? z.id : "")}`], ["beide", `?v2fall=${link}&v2dossier=${encodeURIComponent(z ? z.id : "")}`]]) {
        vi.stubGlobal("window", fenster(s));
        out[`${warum}-${profil}-${n}`] = renderToStaticMarkup(h(EchtWochenplan));
        vi.unstubAllGlobals();
      }
    }
  }
  return out;
}

if (process.env.DOSSIER_WARUM_AUS_DUMP) { writeFileSync(FIX, `${JSON.stringify(abdruck(releve(BASIS)), null, 1)}\n`); }

describe("concept:v2_dossier_warum_1219 AUS : le Wochenplan réel comme sur e47cec2c41, à l'octet", () => {
  const REF = JSON.parse(readFileSync(FIX, "utf8"));
  it("le relevé couvre 2 × 4 profils × 4 adresses, et la ligne du lien est bien ouverte (bloc de verdict)", () => {
    expect(Object.keys(REF)).toHaveLength(32);
    const r = releve(BASIS);
    expect(r["an-einsatzleiter-fall"]).toContain("Dieselbe Kennung wie in der Lage");
    expect(r["an-einsatzleiter-ohne"]).not.toContain("Dieselbe Kennung wie in der Lage");
  });
  for (const [name, k] of [["absente", BASIS], ["aus", { ...BASIS, [KEY]: "aus" }], ["AN", { ...BASIS, [KEY]: "AN" }], ["ja", { ...BASIS, [KEY]: "ja" }], ["true", { ...BASIS, [KEY]: "true" }]]) {
    it(`clé ${name} → empreintes identiques`, () => { expect(abdruck(releve(k))).toEqual(REF); });
  }
  it("contre-épreuve : clé « an » → le rendu de la ligne ouverte change (le banc voit le lot)", () => {
    const an = abdruck(releve({ ...BASIS, [KEY]: "an" }));
    expect(an["an-einsatzleiter-fall"]).not.toEqual(REF["an-einsatzleiter-fall"]);
    expect(an["an-einsatzleiter-ohne"]).toEqual(REF["an-einsatzleiter-ohne"]);   // rien d'ouvert : rien de plus
  });
});
