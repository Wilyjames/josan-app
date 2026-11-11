// ============================================================
//  REVUE gemeinsam 11.11.2026 · R5 — LE COMPTE DU FILTRE DE LISTE S'ÉCRIT À L'ALLEMANDE.
//  Fuhrpark › Kosten (tank, atelier, sur des années) passe le millier : le filtre écrivait
//  « 1234 / 5678 » et « 1234 von 5678 Einträge », quand tout le reste de l'app (zahlDe,
//  ModulNavigation) écrit « 1.234 von 5.678 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ListenFilter from "../../modules/gemeinsam/ListenFilter.jsx";

describe("ListenFilter · nombres allemands", () => {
  it("1234 sur 5678 → « 1.234 / 5.678 » et « 1.234 von 5.678 Kosten »", () => {
    const h = renderToStaticMarkup(<ListenFilter lf={{ q: "tank", setQ() {}, aktiv: true, treffer: 1234, gesamt: 5678 }} label="Kosten filtern" einheit={["Kosten", "Kosten"]} />);
    expect(h).toContain('<span class="lfilter-n">1.234 / 5.678</span>');
    expect(h).toContain("1.234 von 5.678 Kosten");
  });
  it("témoin : petits nombres inchangés, singulier", () => {
    const h = renderToStaticMarkup(<ListenFilter lf={{ q: "gg", setQ() {}, aktiv: true, treffer: 1, gesamt: 1 }} label="Fahrzeuge filtern" einheit={["Fahrzeug", "Fahrzeuge"]} />);
    expect(h).toContain('<span class="lfilter-n">1 / 1</span>');
    expect(h).toContain("1 von 1 Fahrzeug");
  });
});
