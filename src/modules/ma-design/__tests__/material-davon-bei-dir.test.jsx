// ============================================================
//  08.11.2026 · MA-DESIGN (A 15:36Z / 16:12Z, ROUGES-B) — Heute, « Alles zur Schicht › Material » : la palette dit
//  « 6 Positionen · 3 davon bei dir » ; le monde palette complet (semis B3 compris) disait « 5 davon bei dir », parce que
//  materialZeile comptait TOUT ce que le magasin met chez la personne, y compris ce que cette Schicht n'attend pas.
//  Mesure train-ecrans-1 (390, heute-vor, mat.cjs) : avant « 6 Positionen · 5 davon bei dir » ; après « … 3 davon bei dir ».
//  ① le stock de la personne porte 2 articles de plus que ce que l'Einsatz attend (comme le semis B3) : on lit 3 ;
//  ② les objets du Lager (name / artikel) se comptent comme les chaînes ; casse et blancs ne comptent pas ;
//  ③ rien de chez toi parmi les postes attendus : la mention disparaît (pas de « 0 davon bei dir »).
//  Mutant tué : le filtre par nom retiré (m.beiMir.length) → ① lit 5.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../MaHeute.jsx";
import { heuteSeed } from "../vorschau/heuteSeed.js";

const materialVon = (o, seen = new Set()) => {
  if (!o || typeof o !== "object" || seen.has(o)) return null; seen.add(o);
  if (Array.isArray(o.erwartet) && Array.isArray(o.beiMir)) return o;
  for (const v of Object.values(o)) { const r = materialVon(v, seen); if (r) return r; }
  return null;
};
const zeile = (umbau) => {
  const seed = heuteSeed("vor");
  umbau(materialVon(seed.props));
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  const h = renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeute {...seed.props} /></QueryClientProvider>);
  const m = /data-k="material"[\s\S]*?<small>([^<]*)<\/small>/.exec(h);
  return m ? m[1] : null;
};

describe("Heute · Material : « davon bei dir » compte les postes attendus qui sont chez toi", () => {
  it("① 2 articles de plus chez toi, hors de l'Einsatz : 3, pas 5", () => {
    const z = zeile((m) => { m.beiMir.push("Kabeltrommel", "Stirnlampe"); });
    expect(z).toMatch(/^6 Positionen · 3 davon bei dir/);
  });
  it("② objets du Lager et casse : comptés par leur nom", () => {
    const z = zeile((m) => { m.beiMir.splice(0, m.beiMir.length, { name: "warnweste " }, { artikel: "Handlampe" }, "Kabeltrommel"); });
    expect(z).toMatch(/^6 Positionen · 2 davon bei dir/);
  });
  it("③ rien d'attendu chez toi : pas de « davon bei dir »", () => {
    const z = zeile((m) => { m.beiMir.splice(0, m.beiMir.length, "Kabeltrommel"); });
    expect(z).toMatch(/^6 Positionen/);
    expect(z).not.toContain("davon bei dir");
  });
});
