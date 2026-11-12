// ROUGE VOULU : bandeau Push de Kommunikation, navigateur qui bloque les notifications — le texte se lit
// « …Nachrichten erhaltenIm Browser blockiert… » (mots collés) — à verdir par la correction dans
// src/modules/dispoteam/komm/KommTeam.jsx (l. 1119 : une espace avant « Im Browser blockiert »).
// ============================================================
//  PARCOURS 085 (11.11.2026) · vu à l'écran (1366×768, compte material, Playwright refuse les notifications) ;
//  hors de ma zone (Team/Chat), signalé pour la fenêtre dispoteam.
//  Le saut de ligne JSX entre le texte et <span> est avalé : React ne pose aucune espace.
//  Le banc rend KommTeam côté serveur ; l'état `pushStatus` (KommTeam l. 455, rempli par un effet que le
//  rendu serveur ne joue pas) est posé à « verweigert » en reconnaissant SON appel useState dans la pile.
// ============================================================
import { describe, it, expect, vi } from "vitest";

// RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, ordre de M2 07:56Z) — PRÉMISSE SEULEMENT : le banc reconnaissait
//  l'état du bandeau Push par le NUMÉRO de ligne « KommTeam.jsx:455 ». Au train 33, des lignes ont été insérées au-dessus
//  (32c5eeecb4 squash rev-dispoteam +6, 88504a86bd hotfix Team +5, …) : `const [pushStatus, setPushStatus] = useState(null)`
//  est à la l.466 de la prod 33a @bcf6e6d236. La ligne est maintenant LUE dans KommTeam.jsx (même déclaration). Les
//  assertions et leur intention ne changent pas (3 expect).
import { readFileSync as lesen } from "node:fs";
const PUSH_ZEILE = lesen(new URL("../../modules/dispoteam/komm/KommTeam.jsx", import.meta.url), "utf8").split("\n")
  .findIndex((z) => z.includes("const [pushStatus, setPushStatus] = useState(null)")) + 1;

vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const paar = R.useState(init);   // toujours appelé : l'ordre des hooks ne change pas
    const pile = String(new Error().stack || "");
    return init === null && new RegExp("KommTeam\\.jsx:" + PUSH_ZEILE + "\\b").test(pile) ? ["verweigert", paar[1]] : paar;
  };
  return { ...R, default: { ...R, useState }, useState };
});

const { renderToStaticMarkup } = await import("react-dom/server");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { queryClient } = await import("../../data/queryClient.js");
const { default: KommTeam } = await import("../../modules/dispoteam/komm/KommTeam.jsx");

const ICH = { email: "p85@bank.test", kontoId: "k-p85", name: "P85", drole: "material" };
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("PARCOURS 085 — bandeau Push : les deux phrases ne se collent pas", () => {
  it("le bandeau « verweigert » est bien rendu (prémisse du banc)", () => {
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><KommTeam ich={ICH} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} /></QueryClientProvider>);
    expect(html).toContain('data-anker="team.push"');
    expect(text(html)).toContain("Im Browser blockiert");
  });
  it("ROUGE : « erhalten » et « Im Browser blockiert » sont séparés par une espace", () => {
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><KommTeam ich={ICH} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} /></QueryClientProvider>);
    const t = text(html);
    expect(t.includes("erhaltenIm Browser"), "mots collés : " + (t.match(/.{0,30}Im Browser.{0,10}/) || [""])[0]).toBe(false);
  });
});
