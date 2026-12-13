// N4 (13.12) · app-B MOYEN — TeamFahrzeugeAnsicht.jsx:19-23 : (a) plus de message technique brut à l'écran ;
// (b) pendant le chargement, « Wird geladen … » et pas une équipe vide qui ressemble à « aucun véhicule ».
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const Q = { zustand: {} };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ refetch: vi.fn(), ...Q.zustand }) }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), istTeamModus: () => true }));
vi.mock("../../modules/fuhrpark/components/TeamFahrzeuge.jsx", () => ({ default: (p) => createElement("div", { "data-team": p.team.length }, "TEAM") }));
const { default: Ansicht } = await import("../../modules/fuhrpark/components/TeamFahrzeugeAnsicht.jsx");
const html = () => renderToStaticMarkup(createElement(Ansicht, { data: {}, account: null }));

describe("fzteam · états de lecture", () => {
  it("(a) erreur : la phrase allemande + « Erneut laden », jamais le texte technique", () => {
    Q.zustand = { isError: true, isSuccess: false, isPending: false, error: new TypeError("Cannot read properties of undefined (reading 'rpc')") };
    const h = html();
    expect(h).not.toMatch(/Cannot read|TypeError|rpc/);
    expect(h).toContain("Fahrzeuge des Teams nicht geladen");
    expect(h).toContain("nicht unbedingt leer");
    expect(h).toContain("Erneut laden");
    expect(h).toContain('data-anker="team-fahrzeuge-fehler"');
  });
  it("(b) chargement : « Wird geladen … », TeamFahrzeuge n'est pas peint vide", () => {
    Q.zustand = { isError: false, isSuccess: false, isPending: true, data: undefined };
    const h = html();
    expect(h).toContain("Wird geladen …");
    expect(h).not.toContain("TEAM");
  });
  it("lu : l'équipe est peinte", () => {
    Q.zustand = { isError: false, isSuccess: true, isPending: false, data: { team: [{ id: "a" }], fp: { fahrzeuge: [], protokolle: [], fuehrerscheine: {} } } };
    expect(html()).toContain('data-team="1"');
  });
});
