// 23.12.2026 · A5 — « Neue Nachricht: <Baustelle> » : la cloche pose le fil ET « Mitteilungen → Team » (anfrAuf + 1) dans le même
// rendu. Avant : le fil s'ouvrait puis la liste des non-lus le refermait (« Wähle einen Chat aus »). DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
const FAEDEN = [{ konvId: "a_chefin_ma-7", maId: "ma-7", wer: "Erfunden Sieben", abteilung: { id: "chefin", label: "Geschäftsführung" }, ungelesen: 1, archiviert: false, letzte: { text: "Frage", ts: "2026-12-23T07:00:00Z" } }];
vi.mock("../../modules/chat/hooks.js", async (orig) => ({ ...(await orig()), useAbteilungPosteingang: () => FAEDEN }));
const { queryClient } = await import("../../data/queryClient.js");
const { default: KommTeam } = await import("../../modules/dispoteam/komm/KommTeam.jsx");
const { wochenFaeden } = await import("../../modules/chat/logic.js");
const { unpackWeek } = await import("../../lib/woche.js");
const week = unpackWeek({ tag: "KW-A5", monday: "2099-01-04T23:00:00.000Z", blocks: [{ a: "", t: Array(7).fill("Probe Nord"), d: Array.from({ length: 7 }, () => ["07:00-15:00", "Kunde", "", "", "", "", "", "", "", "", "", "", ""]), p: [Array.from({ length: 7 }, () => ["150 SA", "Erfunden Eins", "", "", "ma-1", ""])] }] });
const ich = { email: "gf@bank.test", kontoId: "k-gf", name: "Gina Führung", drole: "chefin" };
const html = (props) => renderToStaticMarkup(<QueryClientProvider client={queryClient}><KommTeam ich={ich} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} week={week} anfr={() => {}} anfrAuf={1} onFokusVerbraucht={() => {}} {...props} /></QueryClientProvider>);

describe("A5 · la cloche du bureau ouvre CE fil", () => {
  it("fil de Baustelle", () => {
    const id = wochenFaeden(week)[0].id;
    expect(html({ fokusKonvId: id })).toContain('data-anker="team.baustelle.kopf"');
  });
  it("fil du Postfach", () => expect(html({ fokusKonvId: "a_chefin_ma-7" })).toContain('data-anker="team.postfach.faden"'));
  it("avis du Schwarzes Brett : le Brett, pas la liste des non-lus", () => {
    expect(html({ fokusKonvId: "brett" })).toContain('data-anker="team.brett.kopf"');
    expect(html({ fokusKonvId: null })).not.toContain('data-anker="team.brett.kopf"');
  });
  it("sans fil nommé, ou inconnu : la liste, comme avant", () => {
    for (const f of [null, "b_weg_b0"]) { const h = html({ fokusKonvId: f }); expect(h).not.toContain('data-anker="team.baustelle.kopf"'); expect(h).not.toContain('data-anker="team.postfach.faden"'); }
  });
});
