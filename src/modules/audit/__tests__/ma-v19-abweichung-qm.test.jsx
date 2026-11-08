// ma-v19-angleich, 2a-d : la maquette Mitarbeiter-App v19 dit « Geht an die
// Qualitätsstelle (QM) ». Le sous-titre du formulaire nomme donc la
// Qualitätsstelle ET son sigle. Affichage seul : aucune porte, aucun droit.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaAbweichungMelden from "../components/MaAbweichungMelden.jsx";

const html = () => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: new QueryClient() },
  createElement(MaAbweichungMelden, { me: { name: "Theo Muster" }, weeks: [] })));

describe("MA-App v19 · Abweichung melden", () => {
  it("le sous-titre nomme la Qualitätsstelle et son sigle (QM)", () => {
    expect(html()).toContain("Qualitätsstelle (QM)");
  });
});
