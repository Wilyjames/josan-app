// rev-chat-1111 · revue en profondeur, lot « collisions » (11.11.2026) — « Alle Mitarbeiter » et la fenêtre d'un groupe.
//  K1 · ce que je tape PENDANT qu'un message part était effacé à son arrivée (`setTxt("")`) ;
//  K2 · un texte corrigé après un échec repartait sous l'ancien id d'envoi : le serveur (idempotent par id)
//       gardait l'ancien texte, l'écran vidait la saisie — la correction disparaissait ;
//  K3 · le fil ouvert ne se relisait jamais : le message d'un collègue (ou le mien, d'un autre appareil) n'arrivait pas.
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, mitAnker, alleKnoten } from "../../../__tests__/mod-chat-1111/_mini.js";

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("../wiederLesen.js"); });

const ALLE = { nachrichten: [{ id: "a1", ts: "2026-11-11T08:00:00Z", wer: "Eva", seite: "baustelle", mein: false, text: "Moin", zurueckgezogen: false, gelesen: true }], zaehler: { dispo: 1, baustelle: 3 } };
const offen = () => { let ok, nein; const p = new Promise((a, b) => { ok = a; nein = b; }); return { p, ok, nein }; };

async function alle(server, { relire = null } = {}) {
  vi.resetModules();
  const mini = miniReact(); reactErsetzen(mini);
  if (relire) vi.doMock("../wiederLesen.js", async (orig) => ({ ...(await orig()), useWiederLesen: (f, aktiv) => { relire.f = f; relire.aktiv = aktiv; } }));
  const { default: Kanal } = await import("../components/AlleMitarbeiterKanal.jsx");
  const toast = vi.fn();
  const voll = { alleGelesen: vi.fn(), alleLesen: vi.fn(async () => ALLE), ...server };
  const rendern = () => { mini.start(); return Kanal({ server: voll, anfang: ALLE, toast }); };
  return { rendern, toast, server: voll };
}

const G = { id: "g1", name: "Halle 3", typ: "allgemein", bild: null, verwalter: false, mitglieder: [{ id: "m1", name: "Eva" }], nachrichten: [] };
async function gruppe(server, { relire = null } = {}) {
  vi.resetModules();
  const mini = miniReact(); reactErsetzen(mini);
  if (relire) vi.doMock("../wiederLesen.js", async (orig) => ({ ...(await orig()), useWiederLesen: (f, aktiv) => { relire.f = f; relire.aktiv = aktiv; } }));
  const { default: TeamGruppen } = await import("../components/TeamGruppen.jsx");
  const stand = { darf_anlegen: false, gruppen: [{ id: "g1", name: "Halle 3", typ: "allgemein", bild: null, mitglieder: 1, offen: 0 }] };
  mini.start(); mitAnker(TeamGruppen({ server, anfang: stand }), "team.gruppe").props.onClick();
  mini.start(); const el = alleKnoten(TeamGruppen({ server, anfang: stand })).find((k) => k && k.type && k.type.name === "GruppeFenster");
  const toast = vi.fn(), onZu = vi.fn();
  mini.lager.st = [G]; mini.lager.ref = []; mini.lager.memo = [];
  const rendern = () => { mini.start(); return el.type({ ...el.props, toast, onZu, tt: (s) => s }); };
  return { rendern, toast, onZu };
}

describe("K1 · la saisie tapée pendant l'envoi reste", () => {
  it("Alle Mitarbeiter", async () => {
    const flug = offen();
    const { rendern } = await alle({ alleSenden: vi.fn(() => flug.p) });
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Bin da" } });
    const lauf = mitAnker(rendern(), "alle-senden").props.onClick();
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Und noch etwas" } });
    flug.ok({ id: "x", neu: true }); await lauf;
    expect(mitAnker(rendern(), "alle-text").props.value).toBe("Und noch etwas");
  });
  it("Alle Mitarbeiter : sans nouvelle saisie, le champ se vide comme avant", async () => {
    const { rendern } = await alle({ alleSenden: vi.fn(async () => ({ id: "x", neu: true })) });
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Bin da" } });
    await mitAnker(rendern(), "alle-senden").props.onClick();
    expect(mitAnker(rendern(), "alle-text").props.value).toBe("");
  });
  it("Gruppe", async () => {
    const flug = offen();
    const { rendern } = await gruppe({ senden: vi.fn(() => flug.p), lesen: vi.fn(async () => G) });
    mitAnker(rendern(), "team.gruppe.text").props.onChange({ target: { value: "Bin da" } });
    const lauf = mitAnker(rendern(), "team.gruppe.senden").props.onClick();
    mitAnker(rendern(), "team.gruppe.text").props.onChange({ target: { value: "Und noch etwas" } });
    flug.ok(null); await lauf;
    expect(mitAnker(rendern(), "team.gruppe.text").props.value).toBe("Und noch etwas");
  });
});

describe("K2 · un texte corrigé après un échec part sous un NOUVEL id ; le même texte rejoue le même id", () => {
  it("Alle Mitarbeiter", async () => {
    const alleSenden = vi.fn().mockRejectedValueOnce(new Error("Failed to fetch")).mockRejectedValueOnce(new Error("Failed to fetch")).mockResolvedValue({ id: "x", neu: true });
    const { rendern } = await alle({ alleSenden });
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Treffen 7 Uhr" } });
    await mitAnker(rendern(), "alle-senden").props.onClick();
    await mitAnker(rendern(), "alle-senden").props.onClick();          // même texte : rejeu
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Treffen 8 Uhr" } });
    await mitAnker(rendern(), "alle-senden").props.onClick();          // texte corrigé
    const ids = alleSenden.mock.calls.map((c) => c[0]);
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).not.toBe(ids[0]);
    expect(alleSenden.mock.calls[2][1]).toBe("Treffen 8 Uhr");
  });
  it("Gruppe", async () => {
    const senden = vi.fn().mockRejectedValueOnce(new Error("Failed to fetch")).mockRejectedValueOnce(new Error("Failed to fetch")).mockResolvedValue(null);
    const { rendern } = await gruppe({ senden, lesen: vi.fn(async () => G) });
    mitAnker(rendern(), "team.gruppe.text").props.onChange({ target: { value: "Treffen 7 Uhr" } });
    await mitAnker(rendern(), "team.gruppe.senden").props.onClick();
    await mitAnker(rendern(), "team.gruppe.senden").props.onClick();
    mitAnker(rendern(), "team.gruppe.text").props.onChange({ target: { value: "Treffen 8 Uhr" } });
    await mitAnker(rendern(), "team.gruppe.senden").props.onClick();
    const ids = senden.mock.calls.map((c) => c[1]);
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).not.toBe(ids[0]);
  });
});

describe("K3 · le fil ouvert se relit", () => {
  it("l'horloge : toutes les 30 s et au retour sur l'onglet, jamais caché, une fois pour focus + visibilitychange", async () => {
    const { wiederLesenStarten, FADEN_TAKT_MS } = await import("../wiederLesen.js");
    const hoerer = {}; const doc = { visibilityState: "visible", addEventListener: (n, f) => { hoerer[n] = f; }, removeEventListener: vi.fn() };
    const win = { addEventListener: (n, f) => { hoerer["w:" + n] = f; }, removeEventListener: vi.fn() };
    let tick = null, zeit = 5000; const uhr = { setInterval: (f, ms) => { tick = f; expect(ms).toBe(30000); return 7; }, clearInterval: vi.fn() };
    const lesen = vi.fn();
    const stopp = wiederLesenStarten(lesen, { doc, win, uhr, jetzt: () => zeit });
    expect(FADEN_TAKT_MS).toBe(30000);
    tick(); expect(lesen).toHaveBeenLastCalledWith("takt");
    doc.visibilityState = "hidden"; tick(); hoerer.visibilitychange(); expect(lesen).toHaveBeenCalledTimes(1);
    doc.visibilityState = "visible"; hoerer.visibilitychange(); hoerer["w:focus"](); expect(lesen).toHaveBeenCalledTimes(2);
    expect(lesen).toHaveBeenLastCalledWith("zurueck");
    zeit += 2000; hoerer["w:focus"](); expect(lesen).toHaveBeenCalledTimes(3);
    stopp(); expect(uhr.clearInterval).toHaveBeenCalledWith(7); expect(doc.removeEventListener).toHaveBeenCalled(); expect(win.removeEventListener).toHaveBeenCalled();
  });
  it("une réponse lente et plus ancienne ne s'applique pas après une plus récente", async () => {
    const { nurNeueste } = await import("../wiederLesen.js");
    const r = nurNeueste(); const a = r.start(), b = r.start();
    expect(r.gilt(b)).toBe(true); expect(r.gilt(a)).toBe(false);
  });
  it("alleDeltaMischen : ajoute le neuf dans l'ordre, remplace le connu, garde le reste ; null retire le fil", async () => {
    const { alleDeltaMischen, alleSeit } = await import("../alleKanal.js");
    expect(alleSeit(ALLE)).toBe("2026-11-11T08:00:00Z");
    const delta = { nachrichten: [{ id: "a2", ts: "2026-11-11T08:05:00Z", wer: "Tom", text: "Komme", mein: false, gelesen: false }], zaehler: { dispo: 2, baustelle: 3 } };
    const m = alleDeltaMischen(ALLE, delta);
    expect(m.nachrichten.map((n) => n.id)).toEqual(["a1", "a2"]); expect(m.zaehler.dispo).toBe(2);
    expect(alleDeltaMischen(m, { nachrichten: [{ ...ALLE.nachrichten[0], text: null, zurueckgezogen: true }] }).nachrichten[0].zurueckgezogen).toBe(true);
    expect(alleDeltaMischen(m, { nachrichten: [] })).toEqual(m);
    expect(alleDeltaMischen(m, null)).toBe(null);
    expect(alleDeltaMischen(null, delta)).toBe(delta);
  });
  it("Alle Mitarbeiter : le tic lit seulement le neuf (p_seit), l'affiche et le marque lu ; le retour relit tout", async () => {
    const relire = {};
    const neu = { id: "a2", ts: "2026-11-11T08:05:00Z", wer: "Tom", seite: "dispo", mein: false, text: "Komme", zurueckgezogen: false, gelesen: false };
    const alleLesen = vi.fn(async (seit) => (seit ? { nachrichten: [neu], zaehler: ALLE.zaehler } : { ...ALLE, nachrichten: [...ALLE.nachrichten, neu] }));
    const { rendern, server } = await alle({ alleLesen }, { relire });
    rendern(); expect(typeof relire.f).toBe("function");
    await relire.f("takt");
    expect(alleLesen).toHaveBeenLastCalledWith("2026-11-11T08:00:00Z");
    expect(alleKnoten(rendern()).filter((k) => k && k.props && k.props["data-anker"] === "alle-nachricht").map((k) => k.props["data-id"])).toEqual(["a1", "a2"]);
    expect(server.alleGelesen).toHaveBeenCalledWith(["a2"]);
    await relire.f("zurueck");
    expect(alleLesen).toHaveBeenLastCalledWith(null);
  });
  it("Alle Mitarbeiter : une panne pendant le tic ne retire pas le fil", async () => {
    const relire = {};
    const { rendern } = await alle({ alleLesen: vi.fn(async () => { throw new Error("Failed to fetch"); }) }, { relire });
    rendern(); await relire.f("takt");
    expect(mitAnker(rendern(), "alle-text")).not.toBe(null);
  });
  it("Gruppe : le tic relit le groupe ; en Nur-Ansicht aussi (lecture seule)", async () => {
    const relire = {};
    const lesen = vi.fn(async () => ({ ...G, nachrichten: [{ id: "n1", am: "2026-11-11T08:05:00Z", mein: false, wer: "Tom", text: "Komme", zurueckgezogen: false, bestaetigung: false }] }));
    const { rendern } = await gruppe({ lesen }, { relire });
    rendern(); expect(typeof relire.f).toBe("function");
    await relire.f("takt");
    expect(lesen).toHaveBeenCalledWith("g1");
    expect(alleKnoten(rendern()).some((k) => k && k.props && k.props["data-anker"] === "team.gruppe.nachricht")).toBe(true);
  });
  it("Gruppe : une panne pendant le tic ne ferme pas le fil et ne dit rien", async () => {
    const relire = {};
    const { rendern, toast, onZu } = await gruppe({ lesen: vi.fn(async () => { throw new Error("Failed to fetch"); }) }, { relire });
    rendern(); await relire.f("takt");
    expect(toast).not.toHaveBeenCalled(); expect(onZu).not.toHaveBeenCalled();
  });
});
