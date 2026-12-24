// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « AUFTRÄGE » SUR LES VRAIES PORTES (lot 4). Monde inventé ; aucune imitation du livre ni du retour :
//   ① l'écran sur un vrai livre (appareil), un vrai ordre exécuté (auftragLauf.js) et la lecture des Daueraufträge déjà en cache ;
//   ② « Rückgängig » par la porte de S2 : une fois, le livre le dit, la seconde fois refuse ;
//   ③ le livre pas lu, la personne inconnue : « Nicht gelesen », jamais « aucun » ;
//   ④ l'écran n'écrit rien en s'ouvrant.
// ============================================================
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { tt } from "../../../i18n.js";
import { AUFTRAEGE_KEY, auftragNeu, STUFE } from "../../../lib/assistent/auftraege.js";
import { TUER } from "../../../lib/assistent/auftragKatalog.js";
import { auftragAusfuehren } from "../../../lib/assistent/auftragLauf.js";
import { laeufeVergessen } from "../../../lib/assistent/laufSpeicher1224.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { entwurfMerken } from "../../assistent/handeln.js";
import { wilyAuftraege, wilyZurueck } from "../../assistent/wilyAuftraege.js";
import AuftraegeReiter from "../AuftraegeReiter.jsx";
import { DAUER_QK } from "../daten/auftraegeBuch.js";

const WER = "Alba Testmann", JETZT = new Date("2026-12-24T18:00:00+01:00"), akteur = { name: WER, rolle: "einsatzleiter" };
const speicher = () => { const m = new Map(); return { m, geschrieben: 0, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem(k, v) { this.geschrieben += 1; m.set(k, String(v)); }, removeItem: (k) => m.delete(k) }; };
let sp;
beforeEach(() => { sp = speicher(); globalThis.localStorage = sp; laeufeVergessen(); });
afterEach(() => { delete globalThis.localStorage; schalterLeserSetzen(null); _readFromFuerBank(null); });
const KONTO = { "josan:zwilling_eins_1223": "an", "smart.dauerauftrag_server": "ein" };
const kontoAn = () => { schalterLeserSetzen(() => KONTO); _readFromFuerBank(KONTO); };

const LAGE = { auftraege: [{ id: "d1", satz: "Wer hat noch nicht bestätigt?", rhythmus: { wochentag: 4, uhrzeit: "15:00" }, stand: "aktiv" }], vorbereitungen: [], wachen: [{ id: "w1", art: "zeit", satz: "Angebot Musterstadt Gbf", faelligAm: "2026-12-25T09:00:00+01:00" }] };
const schirm = ({ person = { name: WER }, lage = null } = {}) => {
  const client = new QueryClient(); if (lage) client.setQueryData(DAUER_QK, lage);
  const ctx = { tt, kontext: { drole: "einsatzleiter", person }, tueren: {}, jetzt: JETZT, stellen: () => {}, setReiter: () => {} };
  return renderToStaticMarkup(h(QueryClientProvider, { client }, h(AuftraegeReiter, ctx))).replace(/\s+/g, " ");
};
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
/** Un ordre qui part vraiment : une veille posée, donc une étape qui se défait. */
const laufen = (zeit, tueren = { veilleSetzen: async () => ({ ok: true, id: "v1" }) }) => auftragAusfuehren({ id: "veille", titel: "Auf Musterstadt Gbf achten", stufe: STUFE.AUSFUEHREN, schritte: [{ porte: TUER.VEILLE, text: "Wache setzen", args: { ort: "Musterstadt Gbf" } }] },
  { akteur, tueren, speicher: sp, frage: "Achte auf Musterstadt Gbf.", wahl: true, jetzt: zeit });

describe("① der Schirm auf dem echten Buch", () => {
  it("ein Entwurf wartet, ein Auftrag ist ausgeführt und lässt sich noch zurücknehmen, einer ist nicht gelungen", async () => {
    await laufen("2026-12-24T14:05:00+01:00");
    await laufen("2026-12-24T09:12:00+01:00", { veilleSetzen: async () => ({ ok: false, refus: { code: "x", text: "Diese Baustelle gibt es nicht." } }) });
    const id = entwurfMerken(sp, { wartetAufJa: true, auftrag: { titel: "Enno Sandmark für morgen einplanen" } }, { akteur, frage: "Nimm Enno und schreib es ihm.", jetzt: "2026-12-24T17:42:00+01:00" });
    expect(id).toBeTruthy();
    const s = text(schirm());
    expect(s).toContain("Ein Auftrag wartet auf dein Ja.");
    expect(s).toMatch(/Enno Sandmark für morgen einplanen 17:42 Uhr · „Nimm Enno und schreib es ihm\.“ Wartet auf dein Ja Verwerfen Ansehen/);
    expect(s).toMatch(/Heute Auf Musterstadt Gbf achten 14:05 Uhr · „Achte auf Musterstadt Gbf\.“ Ausgeführt Rückgängig/);
    expect(s).toMatch(/Auf Musterstadt Gbf achten 09:12 Uhr · Diese Baustelle gibt es nicht\. Nicht ausgeführt Noch einmal/);
    expect((s.match(/Rückgängig/g) || []).length).toBe(1);
  });
  it("was früher war, steht hinter « Frühere zeigen » ; die Personen sind getrennt", async () => {
    await laufen("2026-12-21T14:05:00+01:00");
    sp.m.set(AUFTRAEGE_KEY, JSON.stringify([...JSON.parse(sp.m.get(AUFTRAEGE_KEY)), auftragNeu({ titel: "Fremder Auftrag", stufe: STUFE.VORBEREITEN, person: "Enno Sandmark", frage: "x", zeit: "2026-12-24T10:00:00+01:00" })]));
    const s = text(schirm());
    expect(s).toContain("Nichts wartet auf dein Ja."); expect(s).toContain("Frühere zeigen"); expect(s).not.toContain("Fremder Auftrag"); expect(s).not.toContain("Auf Musterstadt Gbf achten");
  });
  it("rechts, auf dem Konto : der Takt, die Erinnerung ; was ein Dauerauftrag vorbereitet hat, zählt oben mit", async () => {
    kontoAn();
    const wartet = { dauerauftragId: "d1", faelligAm: "2026-12-24T15:00:00+01:00", satz: "Wer hat noch nicht bestätigt?", stand: "wartet_auf_ja", verpasst: 0 };
    const s = text(schirm({ lage: { ...LAGE, vorbereitungen: [wartet] } }));
    expect(s).toMatch(/^ Ein Auftrag wartet auf dein Ja\. Wer hat noch nicht bestätigt\? Dauerauftrag · fällig seit heute, 15:00 Uhr Wartet auf dein Ja Diesmal nicht Ansehen/);
    expect(s).toMatch(/Daueraufträge Neu Wer hat noch nicht bestätigt\? jeden Freitag, 15:00 Uhr/);
    expect(s).toContain("Erinnerungen Angebot Musterstadt Gbf morgen, 09:00 Uhr");
  });
  it("solange das Konto gelesen wird : keine Zahl oben, « Wird gelesen … » rechts, kein « Neu »", () => {
    kontoAn();
    const s = text(schirm());
    expect(s).toMatch(/^ Deine Aufträge/); expect(s).toContain("Daueraufträge Wird gelesen …"); expect(s).not.toContain("Noch kein Dauerauftrag"); expect(s).not.toContain(" Neu ");
  });
  it("ohne Konto (Schalter aus) : die Liste dieses Geräts", () => {
    const s = text(schirm());
    expect(s).toContain("Noch nichts aufgetragen."); expect(s).toContain("Daueraufträge Neu Noch kein Dauerauftrag.");
  });
});

describe("② Rückgängig, durch die Tür von S2", () => {
  it("einmal ; das Buch sagt es ; ein zweites Mal geht nicht", async () => {
    const lauf = await laufen("2026-12-24T14:05:00+01:00"), rufe = [], tueren = { veilleZuruecknehmen: async (a) => { rufe.push(a.von); return { ok: true }; } };
    expect(wilyAuftraege({ person: WER, speicher: sp })[0].zurueck).toEqual(["Die gesetzte Wache zurücknehmen"]);
    expect(await wilyZurueck(lauf.auftragId, { tueren, akteur })).toMatchObject({ ok: true, text: "Zurückgenommen." });
    expect(rufe).toEqual([WER]);
    expect(await wilyZurueck(lauf.auftragId, { tueren, akteur })).toMatchObject({ ok: false, text: "Dieser Auftrag ist schon zurückgenommen." });
    expect(rufe).toHaveLength(1);
    const s = text(schirm());
    expect(s).toMatch(/14:05 Uhr · „Achte auf Musterstadt Gbf\.“ Zurückgenommen/); expect(s).not.toContain("Rückgängig");
  });
});

describe("③ nicht gelesen", () => {
  it("ohne Gerätespeicher oder ohne Person : das steht da", () => {
    delete globalThis.localStorage;
    expect(text(schirm())).toContain("Nicht gelesen: Aufträge");
    globalThis.localStorage = sp;
    expect(text(schirm({ person: null }))).toContain("Nicht gelesen: Aufträge");
    expect(text(schirm())).toContain("Noch nichts aufgetragen.");
  });
});

describe("④ das Öffnen schreibt nichts", () => {
  it("weder auf das Gerät noch anderswo", async () => {
    await laufen("2026-12-24T14:05:00+01:00"); const vor = sp.geschrieben;
    schirm(); expect(sp.geschrieben).toBe(vor);
  });
});
