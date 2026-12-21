// ============================================================
//  T49 (12.11.2026) — retirer un message envoyé (Sakra-Kanal, module ln).
//  Concept : coord/bus-1111 travail/concepts/T49.md. Bancs exigés :
//   · l'auteur retire : OK ;  · un autre profil retire : refusé (porte ; le serveur : banc PGlite voisin) ;
//   · le Verlauf garde la trace ;  · AUS = pas de bouton.
//  Magasin en mémoire (MEM/DEMO), portes et hook réels ; seul l'interrupteur est simulé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { kanalRepository, SAKRA_KANAL_KEY, KANAL_QK, ZURUECKNEHMEN_SCHALTER } from "../../modules/ln/kanalRepository.js";
import { kanalSichtFuerLeser, ZURUECKGENOMMEN_TEXT } from "../../modules/ln/kanal.js";
import SakraKanal from "../../modules/ln/components/SakraKanal.jsx";

const an = () => { karte[ZURUECKNEHMEN_SCHALTER] = "an"; };
const aus = () => { delete karte[ZURUECKNEHMEN_SCHALTER]; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  aus(); setDemo(true);
  setVerlaufAkteur({ name: "Tom Leiter", rolle: "Teamleitung" });
});

async function gesendet(vonId = "drole:teamleiter", text = "Treffen morgen 7 Uhr, Halle 2") {
  const r = await kanalRepository.senden({ text, vonName: "Tom Leiter", vonRolle: "teamleiter", vonId });
  return r.msg;
}

describe("T49 · la porte kanalRepository.zuruecknehmen", () => {
  it("l'auteur retire son message : marqué, gardé au magasin, « Nachricht zurückgenommen » pour tous", async () => {
    an();
    const m = await gesendet();
    const r = await kanalRepository.zuruecknehmen({ id: m.id, vonId: "drole:teamleiter", vonName: "Tom Leiter", grund: "falscher Treffpunkt" });
    expect(r.msg.zurueckgenommen).toMatchObject({ von: "Tom Leiter" });
    const store = await sGet(SAKRA_KANAL_KEY, null);
    expect(store.messages).toHaveLength(1);                                    // on archive, on n'efface pas
    expect(store.messages[0].text).toBe("Treffen morgen 7 Uhr, Halle 2");
    for (const leser of [{ michId: "drole:teamleiter" }, { michId: "anna-a", michName: "Anna Arndt" }]) {
      const n = kanalSichtFuerLeser(store, leser).nachrichten[0];
      expect(n.text).toBe(ZURUECKGENOMMEN_TEXT);
      expect(n.dateien).toEqual([]);
    }
    // idempotent
    expect((await kanalRepository.zuruecknehmen({ id: m.id, vonId: "drole:teamleiter", grund: "x" })).schon).toBe(true);
  });

  it("un autre profil ne retire pas le message d'autrui", async () => {
    an();
    const m = await gesendet();
    await expect(kanalRepository.zuruecknehmen({ id: m.id, vonId: "drole:einsatzleiter", grund: "x" })).rejects.toThrow(/Nur wer die Nachricht geschrieben hat/);
    await expect(kanalRepository.zuruecknehmen({ id: m.id, vonId: null, grund: "x" })).rejects.toThrow(/Nur wer/);
    expect((await sGet(SAKRA_KANAL_KEY, null)).messages[0].zurueckgenommen).toBeUndefined();
  });

  it("après 30 minutes, plus de retrait", async () => {
    an();
    const alt = new Date(Date.now() - 31 * 60 * 1000).toISOString();
    await sSet(SAKRA_KANAL_KEY, { messages: [{ id: "k-alt", text: "alt", vonId: "drole:teamleiter", vonName: "Tom", ts: alt, dateien: [], gelesenVon: [] }] });
    await expect(kanalRepository.zuruecknehmen({ id: "k-alt", vonId: "drole:teamleiter", grund: "x" })).rejects.toThrow(/30 Minuten/);
  });

  it("le Verlauf garde la trace (qui, quoi, le début du texte)", async () => {
    an();
    const m = await gesendet();
    await kanalRepository.zuruecknehmen({ id: m.id, vonId: "drole:teamleiter", vonName: "Tom Leiter", grund: "falscher Treffpunkt" });
    const e = (await verlaufListe("ln")).find((x) => x.aktion === "sakra_nachricht_zurueckgenommen");
    expect(e).toBeTruthy();
    expect(e).toMatchObject({ ref: m.id, vorher: "gesendet", nachher: "zurueckgenommen" });
    expect(JSON.stringify(e.details)).toContain("Treffen morgen 7 Uhr");
    expect(e.grund).toBe("falscher Treffpunkt");
  });

  it("le motif est exigé (comme au chat de la maison)", async () => {
    an();
    const m = await gesendet();
    await expect(kanalRepository.zuruecknehmen({ id: m.id, vonId: "drole:teamleiter", grund: "  " })).rejects.toThrow(/Grund ist Pflicht/);
    expect((await sGet(SAKRA_KANAL_KEY, null)).messages[0].zurueckgenommen).toBeUndefined();
  });

  it("AUS : la porte refuse", async () => {
    const m = await gesendet();
    await expect(kanalRepository.zuruecknehmen({ id: m.id, vonId: "drole:teamleiter", grund: "x" })).rejects.toThrow(/nicht eingeschaltet/);
  });
});

describe("T49 · le bouton ↩ du Sakra-Kanal", () => {
  const rendern = (store, mich) => {
    const qc = new QueryClient(); qc.setQueryData(KANAL_QK, store);
    return renderToStaticMarkup(<QueryClientProvider client={qc}><SakraKanal data={{ weeks: [], stammdaten: { mitarbeiter: [] } }} mich={mich} toast={() => {}} /></QueryClientProvider>);
  };
  const jetzt = new Date().toISOString();
  const STORE = { messages: [
    { id: "k-1", text: "Eigene Nachricht", vonId: "drole:teamleiter", vonName: "Tom", vonRolle: "teamleiter", ts: jetzt, dateien: [], gelesenVon: [] },
    { id: "k-2", text: "Fremde Nachricht", vonId: "anna-a", vonName: "Anna", vonRolle: "sakra", ts: jetzt, dateien: [], gelesenVon: [] },
    { id: "k-3", text: "geheim", vonId: "anna-a", vonName: "Anna", vonRolle: "sakra", ts: jetzt, dateien: [], gelesenVon: [], zurueckgenommen: { am: jetzt, von: "Anna" } },
  ] };
  const TOM = { name: "Tom", drole: "teamleiter" };   // michId = « drole:teamleiter », comme au LN-Management
  const knoepfe = (h) => (h.match(/data-anker="ln\.kanal\.zuruecknehmen"/g) || []).length;

  it("AUS : aucun bouton", () => {
    expect(knoepfe(rendern(STORE, TOM))).toBe(0);
  });
  it("EIN : un seul bouton, sur SON message", () => {
    an();
    const h = rendern(STORE, TOM);
    expect(knoepfe(h)).toBe(1);
    expect(h).toMatch(/data-anker="ln\.kanal\.zuruecknehmen" data-id="k-1"/);
  });
  it("un message retiré ne montre plus son texte (EIN comme AUS)", () => {
    for (const s of [aus, an]) { s(); const h = rendern(STORE, TOM); expect(h).not.toContain("geheim"); expect(h).toContain(ZURUECKGENOMMEN_TEXT); }
  });
});
