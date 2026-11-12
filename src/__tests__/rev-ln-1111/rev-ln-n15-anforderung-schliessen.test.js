// REV-LN 1111 · décision n° 15 (anforderungen D2) — LIVRÉE AUS : la demande
// « Leistungsnachweis senden » se ferme au dépôt réussi, seulement interrupteur
// `read_from["ln:anforderung_schliessen"] = "ein"`. AUS = comportement d'aujourd'hui.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const h = vi.hoisted(() => ({ antworten: [], offen: [] }));
vi.mock("../../modules/anforderungen/anforderungen.js", async (orig) => ({ ...(await orig()), anforderungenRepository: {
  fuerDich: async () => ({ offen: h.offen }),
  antworten: async (id, a) => { h.antworten.push([id, a]); return { ok: true }; },
} }));
const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { lnRepository } = await import("../../modules/ln/repository.js");
const { lnAnforderungSchliessen } = await import("../../modules/ln/anforderungSchliessen.js");

const KEY = "09.11-15.11.26|0|0";
const PDF = "data:application/pdf;base64,JVBERi0xLjcK";
beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["file:f1"] = { name: "ln.pdf", type: "application/pdf", data: PDF };
  h.antworten = []; h.offen = [
    { id: "a-spaet", typ: "ln_anfordern", frist: "2026-11-20T12:00:00Z" },
    { id: "a-frueh", typ: "ln_anfordern", frist: "2026-11-12T12:00:00Z" },
    { id: "t-1", typ: "tankbeleg_anfordern", frist: "2026-11-01T12:00:00Z" },
  ];
});
afterEach(() => _readFromFuerBank(null));

const einreichen = () => lnRepository.einreichen({ key: KEY, fileId: "f1", fname: "ln.pdf", wer: "Sven Erfunden", quelle: "sakra" });

describe("n° 15 · Anforderung LN fermée au dépôt — derrière un interrupteur", () => {
  it("AUS (défaut) : le dépôt passe, aucune demande n'est touchée", async () => {
    _readFromFuerBank({});
    const r = await einreichen();
    expect(await r.anforderungZu).toBeNull();
    expect(h.antworten).toEqual([]);
    expect((await sGet("state:ln", {}))[KEY].st).toBe("hochgeladen");
  });
  it("AN : la plus ancienne demande « ln_anfordern » reçoit le beleg (fileId) — et elle seule", async () => {
    _readFromFuerBank({ "ln:anforderung_schliessen": "ein" });
    const r = await einreichen();
    expect(await r.anforderungZu).toBe("a-frueh");
    expect(h.antworten).toEqual([["a-frueh", { beleg: "f1" }]]);
  });
  it("AN : un échec du serveur ne touche pas le dépôt", async () => {
    const kaputt = { fuerDich: async () => { throw new Error("offline"); }, antworten: async () => {} };
    expect(await lnAnforderungSchliessen({ fileId: "f1", repo: kaputt, an: true })).toBeNull();
    expect(await lnAnforderungSchliessen({ fileId: "f1", repo: { fuerDich: async () => ({ offen: [] }), antworten: async () => {} }, an: true })).toBeNull();
  });
});
