// 08.11.2026 · KOMM-DESIGN-8 — B10 / T7 : la pastille rouge des chats (Dringend non lu). Un `urg: false` écrit en dur (l'état
// d'avant, kommAnsicht.js) met ce banc au rouge.
import { describe, it, expect } from "vitest";
import { chatZeilen, alleDringendUngelesen, dringendUngelesen, FIX } from "../komm/kommAnsicht.js";

const alle = (nachrichten, extra = {}) => ({ mitglied: true, darfSchreiben: true, nachrichten, ungelesen: nachrichten.filter((n) => !n.gelesen && !n.mein).length, ...extra });
const n = (id, o = {}) => ({ id, ts: "2026-11-12T08:00:00Z", wer: "MA-1", text: "x", gelesen: false, mein: false, ...o });

describe("Alle Mitarbeiter : rouge = un Dringend non lu d'autrui", () => {
  it("alleDringendUngelesen", () => {
    expect(alleDringendUngelesen([n("a", { dringend: true })])).toBe(true);
    expect(alleDringendUngelesen([n("a", { dringend: true, gelesen: true })])).toBe(false);
    expect(alleDringendUngelesen([n("a", { dringend: true, mein: true })])).toBe(false);
    expect(alleDringendUngelesen([n("a", { dringend: true, zurueckgezogen: true })])).toBe(false);
    expect(alleDringendUngelesen([n("a")])).toBe(false);
    expect(alleDringendUngelesen(null)).toBe(false);
  });
  it("la ligne Alle porte urg", () => {
    const z = (a) => chatZeilen({ alle: a }).find((x) => x.id === FIX.alle);
    expect(z(alle([n("a", { dringend: true })], { dringendU: true })).urg).toBe(true);
    expect(z(alle([n("a")], { dringendU: false })).urg).toBe(false);
  });
});

describe("Groupes Team : rouge dès que le serveur rend dringend_ungelesen", () => {
  const g = (o) => ({ id: "g1", name: "Einsatzleitung", typ: "allgemein", ungelesen: 1, letzte: null, ...o });
  it("absent (serveur actuel) = pas de rouge ; > 0 = rouge", () => {
    expect(dringendUngelesen(g({}))).toBe(false);
    expect(dringendUngelesen(g({ dringend_ungelesen: 0 }))).toBe(false);
    expect(dringendUngelesen(g({ dringend_ungelesen: 2 }))).toBe(true);
    const zeile = (x) => chatZeilen({ teamGruppen: [g(x)] }).find((z) => z.id === "g:g1");
    expect(zeile({ dringend_ungelesen: 1 }).urg).toBe(true);
    expect(zeile({}).urg).toBe(false);
  });
});
