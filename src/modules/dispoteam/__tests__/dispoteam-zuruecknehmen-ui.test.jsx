// ============================================================
//  06.11.2026 · h2-bis (277441862) porté sur la structure dispoteam-modern :
//  le bouton « Zurücknehmen » (absender seul, pas en groupe) et la bulle
//  retirée (« Nachricht zurückgenommen », aucun texte, aucune réaction).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const P = {
  tom: { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  eva: { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
};
const ICH = { email: P.eva.email, kontoId: "k-eva", name: "Eva Einsatz", drole: "einsatzleiter" };
const L = (h, m) => new Date(2026, 10, 6, h, m).toISOString();
const MSGS = [
  { id: "m1", from: P.eva.email, fromId: "k-eva", to: [P.tom.email], toIds: ["k-tom"], text: "Meine Nachricht", ts: L(8, 0), readBy: [] },
  { id: "m2", from: P.tom.email, fromId: "k-tom", to: [P.eva.email], toIds: ["k-eva"], text: "Seine Nachricht", ts: L(8, 5), readBy: [] },
  { id: "m3", from: P.eva.email, fromId: "k-eva", to: [P.tom.email], toIds: ["k-tom"], text: "", ts: L(8, 10), readBy: [], zurueckgezogen: true, reaktionen: { "👍": ["k-tom"] } },
];
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("h2-bis · Zurücknehmen im Faden", () => {
  it("le bouton sur MES messages seulement ; la bulle retirée dit « Nachricht zurückgenommen », sans réaction", () => {
    const html = mal(<DispoTeamPanel ich={ICH} dispoProfiles={P} dispoMsgs={MSGS} praesenz={{}} start={P.tom.email} konten={null} />);
    expect(html).toContain('data-anker="dispoteam.zuruecknehmen.m1"');
    expect(html).not.toContain('data-anker="dispoteam.zuruecknehmen.m2"');
    expect(html).not.toContain('data-anker="dispoteam.zuruecknehmen.m3"');
    const m3 = html.slice(html.indexOf('data-anker="dispoteam.nachricht.m3"'));
    expect(m3).toContain("Nachricht zurückgenommen");
    expect(m3.slice(0, m3.indexOf("dt-meta"))).not.toContain("👍");
  });
});
