// ============================================================
//  12.11.2026 · SMART CH12 — l'onglet Heute montre ce que le SERVEUR a préparé, derrière AUS.
//  ① AUS (défaut) : HeuteReiter rend exactement l'onglet d'hier (aucun bloc serveur) ;
//  ② EIN : le bloc « Vom Server vorbereitet » est monté sous les Daueraufträge ;
//  ③ la liste : ce qui attend porte Ja/Nein ; vide ≠ illisible ; « sichern » compte les
//     ordres de l'appareil absents du compte ;
//  ④ le oui passe la préparation à « ja » PUIS ouvre le chemin d'hier (onVorbereiten) ;
//     le non n'appelle que antworten(false). Rien d'automatique.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HeuteReiter from "../components/HeuteReiter.jsx";
import { VorbereitungenListe } from "../components/VorbereitungenServer.jsx";
import { vorbereitungsGesten } from "../dauerauftragServer.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const DAUER = { faellig: [], liste: [] };
const LISTE = [{ id: "a1", satz: "LN der Woche vorbereiten", rhythmus: { wochentag: 4, uhrzeit: "15:00" }, stand: "aktiv" }];
const reiter = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(HeuteReiter, { lage: null, dauer: DAUER, dauerListe: LISTE, onVorbereiten: () => {}, onNeu: () => {}, onStand: () => {} })));
const V = (stand, id = "a1") => ({ dauerauftragId: id, satz: "LN der Woche vorbereiten", faelligAm: "2026-11-13T14:00:00Z", stand });

afterEach(() => { _readFromFuerBank(null); });

describe("① ② l'interrupteur smart.dauerauftrag_server", () => {
  it("AUS : aucun bloc serveur, l'onglet d'hier", () => {
    _readFromFuerBank({});
    const h = reiter();
    expect(h).toContain('data-anker="assistent.heute.dauer"');
    expect(h).not.toContain('data-anker="assistent.dauer.server"');
  });
  it("EIN : le bloc « Vom Server vorbereitet » est monté (en lecture : pas une liste vide)", () => {
    _readFromFuerBank({ "smart.dauerauftrag_server": "ein" });
    const h = reiter();
    expect(h).toContain('data-anker="assistent.dauer.server"');
    expect(h).toContain("Vom Server vorbereitet");
    expect(h).toContain('data-anker="assistent.dauer.server-ungelesen"');
    expect(h).not.toContain('data-anker="assistent.dauer.server-leer"');
  });
});

describe("③ la liste", () => {
  const html = (p) => renderToStaticMarkup(createElement(VorbereitungenListe, p));
  it("ce qui attend porte Ja et Nein ; ce qui est répondu n'apparaît pas", () => {
    const h = html({ vorbereitungen: [V("wartet_auf_ja"), V("ja", "a2")], onJa: () => {}, onNein: () => {} });
    expect(h.match(/assistent\.dauer\.server-ja"/g)).toHaveLength(1);
    expect(h.match(/assistent\.dauer\.server-nein"/g)).toHaveLength(1);
    expect(h).toContain("LN der Woche vorbereiten");
  });
  it("vide ≠ illisible", () => {
    expect(html({ vorbereitungen: [] })).toContain("server-leer");
    expect(html({ vorbereitungen: null })).toContain("server-ungelesen");
  });
  it("« Auf dem Konto sichern » compte les ordres de l'appareil absents du compte", () => {
    const h = html({ vorbereitungen: [], dauerListe: [...LISTE, { ...LISTE[0], id: "a2" }], serverListe: [{ id: "a1" }], onSichern: () => {} });
    expect(h).toContain('data-anker="assistent.dauer.server-sichern"');
    expect(h).toMatch(/<span class="jah-zahl">1<\/span>/);
    expect(html({ vorbereitungen: [], dauerListe: LISTE, serverListe: [{ id: "a1" }], onSichern: () => {} })).not.toContain("server-sichern");
    expect(html({ vorbereitungen: [], dauerListe: LISTE, serverListe: null, onSichern: () => {} })).not.toContain("server-sichern");
  });
});

describe("④ les gestes", () => {
  it("le oui répond « ja » puis ouvre le chemin d'hier ; le non et sichern ne font que leur appel", async () => {
    const appels = [];
    const repo = { antworten: async (v, ja) => { appels.push(["antworten", v.dauerauftragId, ja]); },
      uebernehmen: async (l) => { appels.push(["uebernehmen", l.length]); } };
    const ouverts = [];
    const g = vorbereitungsGesten(repo, { dauerListe: LISTE, onVorbereiten: (a) => ouverts.push(a) });
    await g.ja(V("wartet_auf_ja"));
    expect(appels).toEqual([["antworten", "a1", true]]);
    expect(ouverts).toEqual([{ id: "a1", satz: "LN der Woche vorbereiten" }]);
    await g.nein(V("wartet_auf_ja"));
    await g.sichern();
    expect(appels.slice(1)).toEqual([["antworten", "a1", false], ["uebernehmen", 1]]);
    expect(ouverts).toHaveLength(1);
  });
  it("un refus du serveur au oui n'ouvre rien", async () => {
    const ouverts = [];
    const g = vorbereitungsGesten({ antworten: async () => { const e = new Error("x"); e.code = "P0002"; throw e; } }, { onVorbereiten: (a) => ouverts.push(a) });
    await expect(g.ja(V("wartet_auf_ja"))).rejects.toMatchObject({ code: "P0002" });
    expect(ouverts).toEqual([]);
  });
});
