// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R8, reste de la fenêtre « Correctifs antraege », a/corr-antraege-1111 @189766bac2,
//  commit 7a7de5daf2 : checkinTagFehler prend l'horaire { von, bis }) — Heute, Schicht 22:00–06:00 commencée la veille,
//  arrivée à 00:05 : « Ich bin vor Ort » restait grisé, « nur am Tag der Schicht ». Attendu : on pointe jusqu'à la fin de
//  la Schicht ; après 06:00 (ou une Schicht de jour d'hier), le refus reste. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HeldSchicht } from "../../modules/ma-design/MaHeute.jsx";

const knopf = ({ von = "22:00", bis = "06:00", jetzt }) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  const schicht = { id: "n1", ref: "n1", baustelle: "BS-014", von, bis, dd: new Date(2026, 10, 10, 12, 0), vortag: true, team: [] };
  const h = renderToStaticMarkup(<QueryClientProvider client={qc}><HeldSchicht schicht={schicht} jetzt={jetzt} me={{ id: "ma13" }} toast={() => {}} /></QueryClientProvider>);
  return (/<button[^>]*data-anker="heute\.checkin"[^>]*>/.exec(h) || [""])[0];
};

describe("revue 11.11 · Heute : pointer pendant une Schicht de nuit commencée hier", () => {
  it("00:05, Schicht 22:00–06:00 d'hier : « Ich bin vor Ort » est actif", () => {
    const b = knopf({ jetzt: new Date(2026, 10, 11, 0, 5) });
    expect(b).not.toBe("");
    expect(b).not.toContain("disabled");
  });
  it("Schicht de jour d'hier (07:00–15:00), vue le lendemain : refus, avec son motif", () => {
    const b = knopf({ von: "07:00", bis: "15:00", jetzt: new Date(2026, 10, 11, 0, 5) });
    expect(b).toContain("disabled");
    expect(b).toMatch(/title="[^"]+"/);
  });
});
