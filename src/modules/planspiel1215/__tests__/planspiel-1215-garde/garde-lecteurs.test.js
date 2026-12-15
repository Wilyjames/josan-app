// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ④ : les lecteurs `lesen/*.js` sont PURS.
//  Ni React, ni Supabase (ni le client de l'app src/supabase.js / src/data/backendFlag.js), ni react-query, ni fetch,
//  ni stockage du navigateur — directement ou par un module qu'ils importent. Entrée : ce que l'hôte a chargé.
//  Chaque lecteur a son banc à côté (lesen/__tests__/<nom>.test.js) et la signature du contrat.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht, istLeser, planspielDateien, lies, befund, WURZEL } from "./_garde.js";
import { regelLeserDirekt, regelLeserTransitiv } from "./_regeln.js";

const F = "src/modules/planspiel1215/lesen/ablaeufe.js";
describe("H4 ④ lecteurs purs — la règle mord", () => {
  it("React, Supabase, fetch, client de l'app, stockage : vus, fichier nommé", () => {
    for (const q of [
      'import { useState } from "react";',
      'import { createClient } from "@supabase/supabase-js";',
      'import { supabase } from "../../../supabase.js";',
      'import { readFromKarte } from "../../../data/backendFlag.js";',
      'import { useQuery } from "@tanstack/react-query";',
      "export async function lesenX() { return fetch('/x'); }",
      "export function lesenX() { return supabase.rpc('a'); }",
      "export function lesenX() { return localStorage.getItem('a'); }",
      'const m = await import(name);',
    ]) {
      const b = regelLeserDirekt(F, q);
      expect(b.length, q).toBeGreaterThanOrEqual(1);
      expect(bericht(b)).toContain(F);
    }
    expect(regelLeserDirekt(F, 'import verteilung from "../../tagesbericht/profilVerteilungV2.json";\nexport function lesenAblaeufe(quellen, { profil, heute }) { return { stand: "ok", eintraege: [], nichtGemessen: [] }; }')).toEqual([]);
  });
  it("le graphe : un module pur de l'app passe, un module qui tire Supabase est vu", () => {
    expect(regelLeserTransitiv("src/lib/schalterKarte.js")).toEqual([]);
    expect(regelLeserTransitiv("src/modules/tagesbericht/components/MeinZwilling.jsx").length).toBeGreaterThan(0);
  });
});

describe("H4 ④ lecteurs purs — src/modules/planspiel1215/lesen/*.js", () => {
  it("aucun import ni appel impur, directement", () => { expect(bericht(pruefeAlle(regelLeserDirekt, istLeser))).toBe(""); });
  it("ni par un module importé", () => { expect(bericht(pruefeAlle((d) => regelLeserTransitiv(d), istLeser))).toBe(""); });
  // REPRISE 15.12 : AUCUN fichier de lesen/** (aides comprises, ex. lesen/hilfe/) n'atteint supabase, ni directement ni par transitivité.
  it("aucun fichier de lesen/** n'atteint supabase (graphe des imports)", () => {
    const alle = planspielDateien().filter((d) => /^src\/modules\/planspiel1215\/lesen\//.test(d) && !/(^|\/)__tests__\//.test(d) && /\.m?jsx?$/.test(d));
    expect(alle.length).toBeGreaterThanOrEqual(8);   // 7 lecteurs + lesen/hilfe/ficheSaeubern.js
    expect(alle.some((d) => d.includes("/hilfe/"))).toBe(true);
    const out = alle.flatMap((d) => regelLeserTransitiv(d)).filter((b) => /supabase/.test(b.text));
    expect(bericht(out)).toBe("");
  });
  it("signature du contrat et banc à côté", () => {
    const out = [];
    for (const d of planspielDateien().filter(istLeser)) {
      const name = path.basename(d).replace(/\.m?js$/, "");
      const fn = `lesen${name[0].toUpperCase()}${name.slice(1)}`;
      if (!new RegExp(`export\\s+(async\\s+)?function\\s+${fn}\\s*\\(`).test(lies(d))) out.push(befund(d, null, "signature", `n'exporte pas « ${fn}(quellen, { profil, heute }) » (contrat des lecteurs)`));
      const banc = path.join(WURZEL, path.dirname(d), "__tests__");
      if (!fs.existsSync(banc) || !fs.readdirSync(banc).some((f) => f.startsWith(`${name}.`) && /\.test\.m?jsx?$/.test(f))) out.push(befund(d, null, "banc", `aucun banc lesen/__tests__/${name}.test.js`));
    }
    expect(bericht(out)).toBe("");
  });
});
