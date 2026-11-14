// M2.audit-verwaltung · AV-09, AV-10 — BANCS .ROUGE. Faute : src/modules/verwaltung/components/VerwaltungBereich.jsx
//  AV-09 l.2401-2402 : les boutons ✎ / 🗑 de chaque ligne Kosten ne sont pas sous `!wacheFehler` ;
//  AV-10 l.1230/1237 : « 🧩 Funktionen ✎ bearbeiten / Speichern » de MaDokumente non plus.
// Le QM (lecteur) voit le bandeau « Keine Berechtigung » ET des boutons d'écriture qui finissent en refus.
// ATTENDU APRÈS CORRECTION : sous refus de la garde, ces boutons ne sont pas rendus.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { KostenTab, MaDokumente } from "../../modules/verwaltung/components/VerwaltungBereich.jsx";

const AN = process.env.VERW_ROUGE === "1";
const vw = { kostenPositionen: [{ id: "k1", kategorie: "steuern", bezeichnung: "Erfundene Steuer", betrag: 120, datum: "2026-10-01" }],
  dokumentTypen: [], maDokumente: [], maFunktionen: { m1: ["100 SI"] }, schulungen: [], psaArtikel: [], psaBestellungen: [] };
const mitQ = (el) => createElement(QueryClientProvider, { client: queryClient }, el);

describe.skipIf(!AN)("AV-09/10 .rouge — boutons d'écriture rendus au QM", () => {
  afterEach(() => setVerlaufAkteur(null));
  it("AV-09 : Kosten — pas de ✎/🗑 de ligne sous refus", () => {
    setDemo(true); setVerlaufAkteur({ name: "QM Erfunden", rolle: "qm", drole: "qm" });
    const k = renderToStaticMarkup(mitQ(createElement(KostenTab, { vw, mitarbeiter: [], toast: null, baustellen: [], akteur: "QM Erfunden", rolle: "qm" })));
    expect(k.includes("kosten-schreibwache-refus")).toBe(true);   // la garde refuse bien
    expect({ loeschen: k.includes("verwaltung.verwaltung.kosten-loeschen"), edit: k.includes('title="Bearbeiten"') }).toEqual({ loeschen: false, edit: false });
  });
  it("AV-10 : MaDokumente — pas de « Funktionen bearbeiten » sous refus", () => {
    setDemo(true); setVerlaufAkteur({ name: "QM Erfunden", rolle: "qm", drole: "qm" });
    const d = renderToStaticMarkup(mitQ(createElement(MaDokumente, { vw, mitarbeiter: [{ id: "m1", name: "Erfunden A" }], maId: "m1", toast: null, akteur: "QM Erfunden", rolle: "qm" })));
    expect(d.includes("ma-dokumente-schreibwache-refus")).toBe(true);
    expect(/✎ (<!-- -->)?bearbeiten/.test(d)).toBe(false);
  });
});
