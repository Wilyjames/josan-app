// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE DREI SCHIRME, GENÄHRT.
//
//  `audit-schirm-rendu` ⑨ zählt `dispoteam/DispoTeamKopf` und
//  `dispoteam/DispoTeamLeiste` zu den Schirmen, die ohne Sitzung NICHTS
//  malen (`if (!email) return null` : ohne angemeldete Dispo-Person gibt es
//  kein Team, dessen Kollegen man zeigen könnte). Eine Ausnahme ohne
//  Gegenstück wäre nichts wert — ein für immer erloschener Schirm sähe gleich
//  aus. Dies ist das Gegenstück : mit Konto (und für die Leiste auf einem
//  Schirm der Kommunikation-Zentrale) malen beide, mit ihrem Anker. Das
//  Fenster (`DispoTeamPanel`) fällt ohne Props nicht, und genährt nennt es
//  den Kollegen.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import DispoTeamKopf from "../components/DispoTeamKopf.jsx";
import DispoTeamLeiste from "../components/DispoTeamLeiste.jsx";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const account = { id: "k1", email: "anna@josan.de" };
const dispoProfiles = { a: { email: "anna@josan.de", name: "Anna", drole: "einsatzleiter" }, b: { email: "ben@josan.de", name: "Ben", drole: "verwaltung" } };
const NAV = [["Kommunikation", [["msgs", "Nachrichten", "chat"], ["wa", "WhatsApp", "chat"], ["antr", "Anträge", "doc"]]]];

describe("Dispo-Team · genährt malen die Schirme", () => {
  it("die Kopfleiste malt mit Konto ihren Knopf, ohne Konto nichts", () => {
    expect(mal(<DispoTeamKopf account={account} drole="einsatzleiter" dispoProfiles={dispoProfiles} dispoMsgs={[]} />)).toContain('data-anker="dispoteam.kopf"');
    expect(mal(<DispoTeamKopf />)).toBe("");
  });

  it("die Leiste malt auf einem Schirm der Kommunikation-Zentrale, sonst nichts", () => {
    // « wa » : msgs n'est plus un écran de la Zentrale (ordre de le propriétaire 08.11 23:52Z, Team remplace Mitteilungen).
    const html = mal(<DispoTeamLeiste view="wa" nav={NAV} account={account} dispoProfiles={dispoProfiles} dispoMsgs={[]} />);
    expect(html).toContain('data-anker="dispoteam.leiste"');
    expect(html).toContain("Gerade niemand sonst verbunden");
    expect(mal(<DispoTeamLeiste view="wa" nav={NAV} dispoProfiles={dispoProfiles} />)).toBe("");
  });

  it("das Fenster fällt ohne Props nicht und nennt genährt den Kollegen", () => {
    expect(mal(<DispoTeamPanel />)).toContain('data-anker="dispoteam.fenster"');
    const html = mal(<DispoTeamPanel ich={{ email: "anna@josan.de", name: "Anna", drole: "einsatzleiter" }} dispoProfiles={dispoProfiles} dispoMsgs={[]} praesenz={{}} start="ben@josan.de" onListe={() => {}} onClose={() => {}} />);
    expect(html).toContain("Ben");
  });
});
