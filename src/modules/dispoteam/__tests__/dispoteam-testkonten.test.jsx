// ============================================================
//  06.11.2026 · DISPO-TEAM — KEIN TESTKONTO DER PRODUKTION IN DER
//  NACHRICHTENWELT (Regel le propriétaire, vorrangig). @josan-test.invalid :
//  in keiner Liste, kein Empfänger, kein Push, kein « schreibt… » ; wer als
//  Testkonto angemeldet ist, sieht niemanden. Rot auf d8731a556.
//  Die Adressen sind ERFUNDEN ; nur die Domain ist die der Testkonten.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import { dispoNachrichtenRepository } from "../nachrichtenRepository.js";
import { istTestkonto, teamListe, teamGruppen, nachrichtBauen, dmGlocke, NACHRICHTEN_KEY } from "../logic.js";
import { reaktionGlocke, schreibtGerade } from "../modern.js";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const TEST = "p-rolle-lohn@josan-test.invalid";
const P = {
  ida: { email: "ida@example.test", name: "Ida Ich", drole: "einsatzleiter", id: "k-ida" },
  ben: { email: "ben@example.test", name: "Ben Bau", drole: "verwaltung", id: "k-ben" },
  test: { email: TEST, name: "Probe Lohn", drole: "lohn", id: "k-test" },
};
const PRAESENZ = { personen: [{ email: TEST, name: "Probe Lohn", kontoId: "k-test", seit: "2026-11-06T08:00:00Z" }, { email: "ben@example.test", name: "Ben Bau", kontoId: "k-ben", seit: "2026-11-06T08:00:00Z" }] };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Ida", rolle: "Disposition", drole: "einsatzleiter" }); });

describe("Testkonten (@josan-test.invalid) : nirgends", () => {
  it("die eine Prüfung", () => {
    expect(istTestkonto(TEST)).toBe(true);
    expect(istTestkonto(" P-Rolle-X@JOSAN-TEST.INVALID ")).toBe(true);
    expect(istTestkonto("ida@example.test")).toBe(false);
    expect(istTestkonto("josan-test.invalid@example.test")).toBe(false);
  });
  it("in keiner Liste — Team, Online, Gespräche — auch nicht, wenn es online ist", () => {
    const t = teamListe({ dispoProfiles: P, praesenz: PRAESENZ, ich: "ida@example.test" });
    expect([...t.online, ...t.offline].map((k) => k.email)).toEqual(["ben@example.test"]);
    const msgs = [{ id: "x", from: TEST, to: ["ida@example.test"], text: "hallo", ts: "2026-11-06T09:00:00Z", readBy: [] }];
    const g = teamGruppen({ team: t, msgs, ich: { email: "ida@example.test", id: "k-ida" } });
    expect(JSON.stringify(g)).not.toContain("josan-test.invalid");
    const html = mal(<DispoTeamPanel ich={{ email: "ida@example.test", kontoId: "k-ida", name: "Ida Ich", drole: "einsatzleiter" }} dispoProfiles={P} dispoMsgs={msgs} praesenz={PRAESENZ} konten={null} />);
    expect(html).not.toContain("Probe Lohn");
    expect(html).not.toContain("josan-test.invalid");
  });
  it("ein angemeldetes Testkonto sieht niemanden", () => {
    const t = teamListe({ dispoProfiles: P, praesenz: PRAESENZ, ich: TEST });
    expect([...t.online, ...t.offline]).toEqual([]);
  });
  it("kein Empfänger, kein Absender", () => {
    expect(() => nachrichtBauen({ von: "ida@example.test", an: TEST, text: "x" })).toThrow(/Testkonten/);
    expect(() => nachrichtBauen({ von: TEST, an: "ida@example.test", text: "x" })).toThrow(/Testkonten/);
  });
  it("kein Push dorthin, keiner von dort — Nachricht und Reaktion", async () => {
    const m = { id: "x", from: TEST, fromId: "k-test", to: ["ida@example.test"], toIds: ["k-ida"], text: "x", ts: "2026-11-06T09:00:00Z", readBy: [] };
    expect(dmGlocke(m, "k-ida")).toBe(null);
    expect(dmGlocke({ ...m, from: "ida@example.test", to: [TEST] }, "k-test")).toBe(null);
    expect(reaktionGlocke(m, "👍", "k-test", "Ida", "k-ida", { email: "ida@example.test", id: "k-ida" })).toBe(null);
    await sSet(NACHRICHTEN_KEY, [m]);
    await dispoNachrichtenRepository.reagieren("x", "👍", { email: "ida@example.test", id: "k-ida", name: "Ida" });
    expect((await notificationsRepository.list({ art: "dispo", drole: "lohn", kontoId: "k-test" })).filter((n) => String(n.id).startsWith("dm:"))).toEqual([]);
  });
  it("kein « schreibt… » von einem Testkonto", () => {
    const sig = { "k-test": { an: "k-ida", ts: 1000 } };
    expect(schreibtGerade(sig, { email: TEST, id: "k-test" }, { email: "ida@example.test", id: "k-ida" }, 1001)).toBe(false);
  });
});
