// MOD-KOORDINATION 11.11.2026 · 13 — Koordination ▸ Lage heute: « ✓ Alle Anfragen
// sind beantwortet — nichts offen. » stand auch, solange der Leitstand noch lud
// oder seine Lesung nichts geliefert hatte (`anfragen` fällt dann auf []).
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { anfragenLage } from "../schirmRegeln.js";

vi.mock("../hooks.js", async (orig) => {
  const o = await orig();
  const leer = new Proxy({ laedt: false, gelesen: true, entscheidungen: [], todos: [], ziele: [], berichte: [] },
    { get: (t, k) => (k in t ? t[k] : (typeof k === "string" && /^[a-z]/.test(k) ? [] : undefined)) });
  return { ...o, useKoordination: () => leer };
});
const { default: TeamleiterBereich } = await import("../components/TeamleiterBereich.jsx");

const WOCHE = { monday: "2026-11-02", blocks: [], einsaetze: [] };
const rendern = (leitstand) => {
  const qc = new QueryClient();
  if (leitstand !== undefined) qc.setQueryData(["kraftstoff", "leitstand"], leitstand);
  return renderToStaticMarkup(React.createElement(QueryClientProvider, { client: qc },
    React.createElement(TeamleiterBereich, { view: "koord", mitarbeiter: [], week: WOCHE, lnState: {} })));
};

describe("mod-koordination 13 — « nichts offen » nur, wenn gelesen wurde", () => {
  it("die Regel: nicht gelesen → laedt / ungemessen ; gelesen → beantwortet / offen", () => {
    expect(anfragenLage({ gelesen: false, laedt: true })).toBe("laedt");
    expect(anfragenLage({ gelesen: false, laedt: false })).toBe("ungemessen");
    expect(anfragenLage()).toBe("ungemessen");
    expect(anfragenLage({ gelesen: true, kraftstoffOffen: 0, lnOffen: 0 })).toBe("beantwortet");
    expect(anfragenLage({ gelesen: true, kraftstoffOffen: 2, lnOffen: 0 })).toBe("offen");
    expect(anfragenLage({ gelesen: true, kraftstoffOffen: 0, lnOffen: 1 })).toBe("offen");
  });
  it("Leitstand NICHT gelesen: der Schirm behauptet nicht « Alle Anfragen sind beantwortet »", () => {
    const html = rendern(undefined);
    expect(html).not.toContain("Alle Anfragen sind beantwortet");
    expect(html).toMatch(/koord-anfragen-ungelesen[^>]*>Kraftstoff · LN offen: (Wird geladen …|nicht gemessen)</);
  });
  it("Leitstand gelesen und leer: der Satz steht, wie bisher", () => {
    expect(rendern({ anfragen: [] })).toContain("Alle Anfragen sind beantwortet");
  });
  it("Leitstand gelesen, eine Anfrage eingereicht: « Nicht alle Anfragen beantwortet: 1 Kraftstoff »", () => {
    const html = rendern({ anfragen: [{ id: "a1", status: "eingereicht" }] });
    expect(html).toContain("Nicht alle Anfragen beantwortet");
    expect(html).not.toContain("koord-anfragen-ungelesen");
  });
});
