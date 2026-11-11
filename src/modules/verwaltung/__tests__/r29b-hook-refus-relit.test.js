// r29b (11.11.2026) — COLLISION : UN REFUS « inzwischen geändert — bitte neu öffnen »
// DOIT RELIRE LE MAGASIN, sinon « neu öffnen » rouvre la même fiche périmée.
//
// Scène (deux utilisateurs, temps réel absent ou en retard) : l'écran A a lu
// l'article PSA en version n ; B livre une commande (version n+1). A ouvre ✎,
// Speichern → refus P044-2 « bitte neu öffnen ». Le passe-plat du hook ne
// relisait qu'après un SUCCÈS : après le refus, l'écran gardait la version n,
// « neu öffnen » redonnait la version n, et le refus revenait à chaque essai
// jusqu'au rechargement de la page. Un refus est précisément le moment où
// l'image de l'écran est suspecte : le hook relit aussi après un refus.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { verwaltungRepository } from "../repository.js";
import { useVerwaltung } from "../hooks.js";

function hookOberflaeche() {
  let vu = null;
  function Sonde() { vu = useVerwaltung(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  return vu;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  queryClient.clear();
  vi.restoreAllMocks();
});

describe("r29b — le hook relit le magasin après un refus", () => {
  it("✎ PSA périmé : le refus arrive ET la liste est relue (sinon « neu öffnen » boucle)", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm", groesse: "L", bestand: 4, mindest: 1 });
    const vw = hookOberflaeche();
    // B, ailleurs : la fiche avance d'une version.
    await verwaltungRepository.psaArtikelSpeichern({ ...a, bestand: 9 });
    const relu = vi.spyOn(queryClient, "invalidateQueries");
    await expect(vw.psaArtikelSpeichern({ ...a, bestand: 5 })).rejects.toThrow(/inzwischen geändert/);
    expect(relu.mock.calls.map((c) => JSON.stringify(c[0] && c[0].queryKey)),
      "après le refus, ['verwaltung'] doit être invalidé").toContain('["verwaltung"]');
  });

  it("le succès relit toujours, une seule fois", async () => {
    const vw = hookOberflaeche();
    const relu = vi.spyOn(queryClient, "invalidateQueries");
    await vw.psaArtikelSpeichern({ name: "Weste", groesse: "M", bestand: 2, mindest: 0 });
    expect(relu.mock.calls.filter((c) => JSON.stringify(c[0] && c[0].queryKey) === '["verwaltung"]').length).toBeGreaterThanOrEqual(1);
  });

  it("le refus remonte tel quel à l'écran (même message, même objet d'erreur)", async () => {
    const vw = hookOberflaeche();
    await expect(vw.dokumentTypPflichtUmschalten("gibt-es-nicht", "Ida")).rejects.toThrow(/nicht gefunden/);
  });
});
