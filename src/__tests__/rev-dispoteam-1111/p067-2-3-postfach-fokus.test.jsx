// ============================================================
//  REVUE dispoteam (11.11.2026) · P067-2 et P067-3 (parcours 067, a/parcours-067-1111 @1bec4e06a6).
//  P067-2 : la cloche « Neue Nachricht: <Abteilung> — <Mitarbeiter> » donne {view:"msgs", konvId} ; Team ouvrait Anfragen,
//  où le message n'est pas. Team accepte maintenant fokusKonvId / onFokusVerbraucht (noms imposés ; App.jsx les passera,
//  Lot C) et ouvre le fil dans le Postfach (ou le Baustellen-Chat) ; sinon, comme aujourd'hui.
//  P067-3 : un seul compteur « Postfach non lu » (postfachZahl.js), celui de la pastille du rail, pour la Lage d'App.
//  Monde inventé ; le Postfach (chat/hooks.js) est simulé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
const FAEDEN = [{ konvId: "a_chefin_ma-7", maId: "ma-7", wer: "Erfunden Sieben", abteilung: { id: "chefin", label: "Geschäftsführung" }, ungelesen: 1, archiviert: false, letzte: { text: "Frage zum Urlaub", ts: "2026-11-11T07:00:00Z" } },
  { konvId: "a_chefin_ma-8", maId: "ma-8", wer: "Erfunden Acht", ungelesen: 0, archiviert: false },
  { konvId: "a_chefin_ma-9", maId: "ma-9", wer: "Erfunden Neun", ungelesen: 3, archiviert: true }];
vi.mock("../../modules/chat/hooks.js", async (orig) => ({ ...(await orig()), useAbteilungPosteingang: () => FAEDEN }));
const { queryClient } = await import("../../data/queryClient.js");
const { default: KommTeam } = await import("../../modules/dispoteam/komm/KommTeam.jsx");
const { postfachUngelesenZahl } = await import("../../modules/dispoteam/komm/postfachZahl.js");

const ich = { email: "gf@bank.test", kontoId: "k-gf", name: "Gina Führung", drole: "chefin" };
const html = (props) => renderToStaticMarkup(<QueryClientProvider client={queryClient}><KommTeam ich={ich} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} {...props} /></QueryClientProvider>);

describe("rev dispoteam P067-3 · un seul compteur Postfach", () => {
  it("non archivés avec au moins un non lu : 1 (pas l'archivé, pas le lu)", () => {
    expect(postfachUngelesenZahl(FAEDEN)).toBe(1);
    expect(postfachUngelesenZahl(null)).toBe(0);
  });
  it("la pastille « Postfach » du rail Team dit le même chiffre", () => {
    const h = html({});
    const m = h.match(/data-anker="team\.rail\.post"[^]*?<\/button>/);
    expect(m && m[0]).toMatch(/>1</);
  });
});

describe("rev dispoteam P067-2 · la cloche ouvre le fil du Postfach", () => {
  it("fokusKonvId d'un fil d'Abteilung → panneau Postfach, fil ouvert", () => {
    const h = html({ fokusKonvId: "a_chefin_ma-7", onFokusVerbraucht: () => {} });
    expect(h).toContain('data-anker="team.postfach.faden"');
    expect(h).toContain('data-anker="team.postfach.kopf"');
    expect(h).toContain("Erfunden Sieben");
  });
  it("témoin : sans fokusKonvId, Team s'ouvre comme aujourd'hui (pas de Postfach ouvert)", () => {
    const h = html({});
    expect(h).not.toContain('data-anker="team.postfach.faden"');
    expect(h).toContain('data-anker="team.neu"');
  });
});

describe("rev dispoteam P067-2 · cible inconnue", () => {
  it("un konvId absent du Postfach et des Baustellen : rien ne s'ouvre (comme aujourd'hui)", () => {
    const h = html({ fokusKonvId: "a_chefin_inconnu", onFokusVerbraucht: () => {} });
    expect(h).not.toContain('data-anker="team.postfach.faden"');
  });
});
