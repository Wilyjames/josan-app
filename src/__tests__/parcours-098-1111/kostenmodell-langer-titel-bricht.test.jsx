// Parcours 098, remarque (sans banc au parcours) : au Kostenmodell, une désignation d'un seul mot de
// 300 caractères sortait de la carte « Eigene Kosten » (`.kf-item-t` : overflow-wrap:break-word, qui ne
// réduit pas la largeur minimale d'un élément flex). Corrigé par rev-statistik : le titre porte
// `overflow-wrap: anywhere`. Monde inventé.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import StatistikBereich from "../../modules/statistik/components/StatistikBereich.jsx";
import { demoData } from "../../lib/demoData.js";

describe("parcours 098 · Kostenmodell — un titre très long se coupe dans sa carte", () => {
  it("le titre d'une position Eigene Kosten porte overflow-wrap:anywhere", () => {
    const lang = "Z".repeat(300);
    const pos = { id: "k-lang", kategorie: "frei", kategorieFrei: "Testkat", bezeichnung: lang, betrag: 10, datum: "2026-11-10", satzModus: "betrag", verteilungsregel: "pro_kopf_tag" };
    queryClient.setQueryData(["statistik", "uebersicht"], { zuordnungen: {}, eigeneKosten: [pos], papierkorb: [], verwaltungKosten: [], fuhrparkKosten: [],
      alleKosten: [pos], abgeleiteteKosten: [], lagerwert: 0, herkunftsBilanz: [], einstellungen: { kostenmodell: {} } });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <StatistikBereich view="statkosten" data={demoData()} fin={{}} setFin={() => {}} fuelwk={{}} rechnreg={{}} ist={{}} toast={() => {}} goto={() => {}} drole="master" />
      </QueryClientProvider>);
    const m = html.match(/<b class="kf-item-t"([^>]*)>💶 [^<]*Z{300}/);
    expect(m, "la carte de la position longue est rendue").not.toBeNull();
    expect(m[1]).toMatch(/overflow-wrap:\s*anywhere/);
  });
});
