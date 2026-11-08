// ============================================================
//  08.11.2026 · FIX-HEUTE (recette APRÈS-A, A 17:20Z) — « Encountered two children with the same key » ×18 à 30, Heute
//  au bureau, jeu. 12.11 10:00. CAUSE MESURÉE : la recette arrive sur Heute pendant les semis du monde palette ; le
//  semis B3 (maB3Palette.js, mitUhr) remplace globalThis.Date le temps de ses écritures (await) ; Heute rendue alors
//  lit une horloge qui recule — capture de la recette : « Ab morgen » avec 13 cases (Mo 02…Sa 07 « heute », puis
//  09…15). Les clés de Heute sont uniques (date ISO, id) ; c'est l'instant du rendu qui ne l'était pas.
//  CORRECTION : Heute attend la fin des semis (usePaletteSaatBereit, comme la cloche) ; hors palette, prêt d'emblée.
//  ① semis en cours → un squelette, aucune liste ; ② semis fini → Heute ; ③ la porte passe par le crochet.
//  Mutant : la garde retirée (`if (!bereit)`) → ① ROUGE.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeuteTor from "../MaHeuteTor.jsx";
import { heuteSeed } from "../vorschau/heuteSeed.js";
import { paletteSaatZuruecksetzen } from "../paletteSaat.js";

const rend = () => {
  const seed = heuteSeed("vor");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  const Lage = () => null;
  return renderToStaticMarkup(<QueryClientProvider client={qc}>
    <MaHeuteTor alt={false} lageEl={<div data-anker="lage-ma.tor"><Lage name="MA-13" heuteQuellen={seed.props.q} onPlan={() => {}} /></div>} sakraEl={<p>x</p>} />
  </QueryClientProvider>);
};
afterEach(() => paletteSaatZuruecksetzen(false));

describe("FIX-HEUTE · Heute attend la fin des semis du monde palette", () => {
  it("① semis en cours : un squelette, ni semaine ni liste", () => {
    paletteSaatZuruecksetzen(true);
    const h = rend();
    expect(h).toContain('data-anker="ma-heute.saat"');
    expect(h).not.toContain('data-anker="ma-heute"');
    expect(h).not.toContain("mx-week");
  });
  it("② semis fini (et hors palette) : Heute", () => {
    paletteSaatZuruecksetzen(false);
    const h = rend();
    expect(h).toContain('data-anker="ma-heute"');
    expect(h).not.toContain("ma-heute.saat");
  });
  it("③ la porte lit le crochet du semis", () => {
    const src = readFileSync(new URL("../MaHeuteTor.jsx", import.meta.url), "utf8");
    expect(src).toContain("const bereit = usePaletteSaatBereit();");
    expect(src).toMatch(/if \(!bereit\) return <div className="mx-page" data-anker="ma-heute\.saat"/);
  });
});
