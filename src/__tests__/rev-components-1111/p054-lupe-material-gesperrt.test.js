// (repris de a/parcours-054-1111, vert depuis rev-components 23) — était ROUGE VOULU : la loupe montre à la Lohnbuchhaltung un article Material non ouvrable, sans dire pourquoi au doigt, et avec un motif faux (« keine eigene Ansicht ») — à verdir par la correction dans src/components/GlobalSearch.jsx (l. 141-146 et 168)
//
// PARCOURS 054 (11.11.2026) — profil Lohnbuchhaltung (drole « lohn »), zone
// Material / Mietmaterial. Joué au navigateur (vite + PGlite local, 390×844 et
// 1366×768) : Ctrl K → « Absperrgitter » → la ligne « Absperrgitter P054 ·
// Material · M-RTP054 · 10 im Lager » s'affiche, éteinte (convention
// szenario.17 ② / n300 ⑩ : trouvé, mais non cliquable — c'est VOULU et ce banc
// ne la conteste pas). Ce qui ne va pas :
//   ① au téléphone, toucher la ligne ne fait RIEN et ne dit RIEN : la seule
//     explication est un attribut `title`, qu'aucun doigt ne fait apparaître
//     (règle du 11.08 citée dans App.jsx : « plus de clic en silence pour tous
//     les profils ») ;
//   ② ce `title` affirme « Dieser Treffer hat keine eigene Ansicht » — faux :
//     l'article a sa vue (material / matverfolgung) ; elle est seulement
//     fermée à CE profil. Dans le moteur (src/lib/globalSuche.js), `view` ne
//     vaut null QUE par `ersteErlaubte(allow, …)`, c'est-à-dire par un refus de
//     droit (les écrans `schirme` sont filtrés avant, jamais ajoutés à null).
//
// Le banc rend la VRAIE loupe (renderToStaticMarkup), avec le VRAI moteur et la
// VRAIE liste de vues du profil lohn (`ansichtenVon("lohn")`). Seules les
// sources de données sont posées (inventaire inventé) et la requête est fixée,
// faute de DOM pour taper dans le champ.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ansichtenVon } from "../../lib/roles.js";

const h = vi.hoisted(() => ({
  material: {
    inventar: [{ id: "art-p054", name: "Absperrgitter P054", kategorie: "Absperrung", einheit: "Stk", bestand: 10, mindest: 2 }],
    bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [], laedt: false,
  },
}));

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: () => ({ data: undefined, isFetching: false, isLoading: true, isError: false, error: null, refetch: () => {} }),
}));
vi.mock("../../modules/material/hooks.js", async (orig) => ({ ...(await orig()), useMaterial: () => h.material }));
// La saisie « Absperrgitter » : le moteur RÉEL, la requête fixée.
vi.mock("../../lib/globalSuche.js", async (orig) => {
  const m = await orig();
  return { ...m, sucheAlles: (_q, quellen) => m.sucheAlles("Absperrgitter", quellen) };
});

const { sucheAlles } = await import("../../lib/globalSuche.js");
const GlobalSearch = (await import("../../components/GlobalSearch.jsx")).default;
const LOHN = ansichtenVon("lohn");
const DATA = { weeks: [], stammdaten: { mitarbeiter: [] } };

const zeile = () => {
  const html = renderToStaticMarkup(createElement(GlobalSearch, { data: DATA, allow: LOHN, onNavigate: () => {}, onClose: () => {} }));
  const m = html.match(/<button[^>]*data-anker="schale-suche-treffer-0"[^>]*>([\s\S]*?)<\/button>/);
  const tag = html.match(/<button[^>]*data-anker="schale-suche-treffer-0"[^>]*>/);
  const sichtbar = m ? m[1].replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim() : "";
  const title = tag && (tag[0].match(/title="([^"]*)"/) || [])[1];
  return { html, tag: tag && tag[0], sichtbar, title };
};

describe("PARCOURS 054 · Lohnbuchhaltung × Material — la loupe", () => {
  it("le fait (vert) : le profil lohn n'a aucune vue Material, et l'article remonte éteint", () => {
    expect(LOHN).not.toContain("material");
    expect(LOHN).not.toContain("matverfolgung");
    const t = sucheAlles("x", { material: h.material, allow: LOHN }).filter((r) => r.titel === "Absperrgitter P054");
    expect(t.length).toBe(1);
    expect(t[0].view, "la convention : trouvé, non cliquable").toBeNull();
    const z = zeile();
    expect(z.tag, "la ligne est rendue").toBeTruthy();
    expect(z.tag).toMatch(/disabled=""/);
  });

  it("① au doigt, la ligne éteinte DIT pourquoi — un texte visible, pas seulement un `title`", () => {
    const z = zeile();
    expect(z.sichtbar, `texte visible : « ${z.sichtbar} »`).toMatch(/nicht freigegeben/i);
  });

  it("② le motif est juste : la vue existe, elle est fermée à ce profil — jamais « keine eigene Ansicht »", () => {
    const z = zeile();
    expect(z.title || "").not.toMatch(/keine eigene Ansicht/);
  });
});
