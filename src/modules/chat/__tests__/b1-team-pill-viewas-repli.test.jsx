// 09.11.2026 · LAUF 4 · B1-r9 (B, point 6) — le REPLI prod ma.team=alt (MaChat → MaChatSchichten) suit la règle viewAs de A :
//  en Nur-Ansicht « Privat schreiben » (la team-pill bouton du fil Schicht-Chat) est ABSENT, jamais grisé ; le collègue reste
//  LISIBLE (initiales + prénom, en <span>). Hors nurLesen, la pastille est un bouton avec l'enveloppe.
//  Contre-preuve : ROUGE sur l'ancien code (`<button className="team-pill chat-team-pill" disabled={nurLesen}`).
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const EQUIPE = [{ id: "ma-17", name: "MA-17" }, { id: "ma-7", name: "MA-7" }];
const DATA = { weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-13", name: "MA-13" }, ...EQUIPE] } };
const SCHICHT = { id: "konv-bs014", baustelle: "BS-014 Nordring", zeitraumLabel: "09.11. – 13.11.", anzahlTage: 5,
  uhrzeit: "07:00-16:00", archiviert: false, teamOhneMich: EQUIPE.map((m) => ({ name: m.name, funktion: "Monteur" })) };
const KONV = { list: [], laedt: false, fehler: null, refresh: () => {}, senden: async () => ({ ok: true }), alsGelesen: async () => {},
  alsUngelesen: async () => {}, bearbeiten: async () => ({}), zuruecknehmen: async () => ({}) };

vi.mock("../hooks.js", () => ({
  useKonversation: () => KONV, useSchichtUnread: () => ({}), useMaBaustellen: () => [], useMaSchichten: () => [],
  useMeineAbteilungsFaeden: () => [], useAbteilungPosteingang: () => ({ faeden: [], laedt: false }),
}));
const { ChatFil } = await import("../components/MaChatSchichten.jsx");

const fil = (nurLesen) => renderToStaticMarkup(h(ChatFil, {
  aktiv: { art: "gruppe", konvId: SCHICHT.id, schicht: SCHICHT, archiviert: false },
  data: DATA, name: "MA-13", michId: "ma-13", tt: (s) => s, nurLesen, onZurueck: () => {}, onDirekt: () => {} }));

describe("repli ma.team=alt · team-pill du Schicht-Chat sous viewAs", () => {
  it("mode normal : une team-pill BOUTON « Privat schreiben » par collègue", () => {
    const html = fil(false);
    expect(html.match(/<button class="team-pill chat-team-pill" title="Privat schreiben"/g)).toHaveLength(2);
  });
  it("nurLesen : aucun bouton team-pill (ni grisé), le collègue reste lisible", () => {
    const html = fil(true);
    expect(html).not.toMatch(/<button[^>]*team-pill/);
    expect(html.match(/<span class="team-pill chat-team-pill" data-anker="ma-team\.team-pill\.lesen"/g)).toHaveLength(2);
    expect(html).toContain("MA-17");
  });
});
