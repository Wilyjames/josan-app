// ============================================================
//  V2-MZ · LOT C — clé concept:v2_warum_1218 AUS = le Dossier et le Wochenplan d'avant, À L'OCTET.
//  Repris de la fenêtre V2 (reprise/v2-warum-1218 @341f01f673, warum-aus-1218) : même relevé, même fixture (prise sur
//  d6d256a42d), avec en plus un lien ?v2fall= dans l'adresse.
//  Les clés du Dossier et du Wochenplan AN (sinon il n'y a rien à comparer), la clé warum absente, « aus » ou « ja », avec
//  et sans un lien de dossier dans l'adresse : chaque rendu a l'empreinte relevée sur d6d256a42d (tête de pose-1217-k,
//  AVANT le lot) par CE fichier (WARUM_AUS_DUMP=1), fixture `warum-aus-1218.json`. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2Dossier } from "../../V2Dossier.jsx";
import { V2WochenplanBand } from "../../V2WochenplanBand.jsx";

const FIX = new URL("./warum-dossier-aus-1218.json", import.meta.url);
const KEY = "concept:v2_warum_1218";
const BASIS = { "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
const LINK = "?v2dossier=1&tag=2026-12-14&baustelle=B&schicht=v2-36cd8b0639c6f02e&sz=normal&y=0&v=0123456789abcdef&v2fall=v2fall%3A1%7Cv2-36cd8b0639c6f02e";
afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); });
const abdruck = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [createHash("sha256").update(v).digest("hex"), v.length]]));

export function releve() {
  const R = (C, p) => renderToStaticMarkup(h(C, p));
  const out = {};
  out["dossier"] = R(V2Dossier, {});
  out["dossier-zu"] = R(V2Dossier, { zu: () => {} });
  for (const s of ["tausch", "sonntag", "quelle"]) out[`dossier-${s}`] = R(V2Dossier, { start: s });
  out["wochenplan"] = R(V2WochenplanBand, {});
  vi.stubGlobal("window", { location: { search: LINK, origin: "https://app.invalid", pathname: "/" }, sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, scrollY: 0 });
  out["wochenplan-mit-link"] = R(V2WochenplanBand, {});
  out["dossier-mit-link"] = R(V2Dossier, {});
  vi.unstubAllGlobals();
  return out;
}

if (process.env.WARUM_DOSSIER_AUS_DUMP) { schalterLeserSetzen(() => BASIS); writeFileSync(FIX, `${JSON.stringify(abdruck(releve()), null, 1)}\n`); }

describe("concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet", () => {
  const REF = JSON.parse(readFileSync(FIX, "utf8"));
  it("le relevé couvre le Dossier (5 états + lien) et le Wochenplan (avec et sans lien)", () => { expect(Object.keys(REF).sort()).toEqual(["dossier", "dossier-mit-link", "dossier-quelle", "dossier-sonntag", "dossier-tausch", "dossier-zu", "wochenplan", "wochenplan-mit-link"]); });
  for (const [name, k] of [["absente", BASIS], ["aus", { ...BASIS, [KEY]: "aus" }], ["ja", { ...BASIS, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => { schalterLeserSetzen(() => k); expect(abdruck(releve())).toEqual(REF); });
  }
});
