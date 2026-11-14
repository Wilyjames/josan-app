// ============================================================
//  14.11.2026 · P104 (ORDRES-LOT-16 l.241-242, preuves-k4 e5e4-verdict:10)
//  — « Même règle pour MaAbweichungMelden (bouton grisé en nurLesen) ».
//
//  LA RÈGLE. En Nur-Ansicht (vue empruntée), une action impossible doit être
//  ABSENTE, pas grisée avec un motif. Elle est DÉJÀ en prod pour les boutons
//  de Heute (l.241) ; l.242 la demande ici, et ce n'était « jamais corrigé ».
//
//  DERRIÈRE UN INTERRUPTEUR (décision M4, 14.11). Le banc du gel
//  qm4-die-tuer-des-mitarbeiters reste INTACT et vrai : il décrit l'écran
//  d'AUJOURD'HUI, c'est-à-dire l'interrupteur ÉTEINT. Ce banc-ci décrit
//  l'écran voulu, ALLUMÉ. Les deux disent donc la vérité en même temps.
//
//  `read_from["ma:nur_ansicht_ohne_tuer"] = "an"` ; absent = AUS = prod.
//  Fiche : docs/schalter/ma-nur-ansicht-ohne-tuer.md.
//
//  CE QU'IL NE PROUVE PAS : aucun rectangle, aucun pouce — c'est un banc, pas
//  un navigateur. Le rendu réel reste à voir par nav37.
//  MONDE INVENTÉ : « Theo Muster ».
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const porte = { an: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  schalterAn: (k) => k === "ma:nur_ansicht_ohne_tuer" && porte.an,
}));

const { default: MaAbweichungMelden, NUR_ANSICHT_OHNE_TUER } = await import("../components/MaAbweichungMelden.jsx");

const ecran = (props) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(MaAbweichungMelden, { me: { id: "ma-13", name: "Theo Muster" }, weeks: [], ...props })));

describe("P104 · Nur-Ansicht : la porte d'écriture s'efface, derrière l'interrupteur", () => {
  it("la clé est celle de la fiche, et rien d'autre", () => {
    expect(NUR_ANSICHT_OHNE_TUER).toBe("ma:nur_ansicht_ohne_tuer");
  });

  it("AUS (prod) : l'écran d'aujourd'hui — la porte est là, grisée, avec son motif", () => {
    porte.an = false;
    const h = ecran({ nurLesen: true });
    expect(h).toContain('data-anker="ma.abweichung.oeffnen"');
    expect(h).toMatch(/data-anker="ma\.abweichung\.oeffnen"[^>]*disabled/);
    expect(h).toMatch(/title="[^"]+"/);
  });

  it("AN : la porte d'écriture est ABSENTE, et le motif avec elle", () => {
    porte.an = true;
    const h = ecran({ nurLesen: true });
    expect(h).not.toContain('data-anker="ma.abweichung.oeffnen"');
    expect(h).not.toMatch(/Nur-Lese-Modus/);
  });

  it("AN : le reste de la carte se lit encore — on efface un geste, pas l'écran", () => {
    porte.an = true;
    const h = ecran({ nurLesen: true });
    expect(h).toContain('data-anker="ma.abweichung.zahl"');
    expect(h).toContain("Abweichung melden");          // le titre de la carte reste
  });

  it("AN mais écriture permise : la porte reste — l'interrupteur ne touche QUE la Nur-Ansicht", () => {
    porte.an = true;
    const h = ecran({ nurLesen: false });
    expect(h).toContain('data-anker="ma.abweichung.oeffnen"');
    expect(h).not.toMatch(/data-anker="ma\.abweichung\.oeffnen"[^>]*disabled/);
  });
});
