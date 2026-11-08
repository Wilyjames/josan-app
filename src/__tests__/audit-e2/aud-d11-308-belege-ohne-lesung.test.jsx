// ============================================================
//  AUDIT 05.11.2026 · LOT E2 · AUD-D11-308 — « Belege & Geld » : 2 181 ms et
//  8 requêtes à l'ouverture (g3), puis 7 / 1 / 0 / 8 / 15 sur cinq mesures
//  (g3b, perf-ks.json). Le compte VARIE d'une ouverture à l'autre pour le même
//  écran et les mêmes données : ce n'est pas un lecteur de l'onglet.
//  Ce banc le mesure au composant : l'onglet monté (cartes, soldes, fil de la
//  transaction, pièces jointes) avec un Leitstand déjà lu NE LIT RIEN — ni
//  requête react-query, ni magasin, ni fichier (les pièces se lisent au clic,
//  DateiLink). Les requêtes mesurées appartiennent aux pollers de l'App
//  (cloche, documents) qui tombent dans la fenêtre de mesure. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const anfragenRQ = [];
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, useQuery: (o) => { anfragenRQ.push(o.queryKey); return { data: undefined, isLoading: false }; } };
});
const magasin = [];
vi.mock("../../lib/storage.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, sGet: async (k) => { magasin.push(k); return null; }, sGetViele: async (k) => { magasin.push(...k); return {}; } };
});
const dateien = [];
vi.mock("../../lib/files.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, getFile: async (id) => { dateien.push(id); return null; } };
});

const { default: LeitstandBelege } = await import("../../modules/kraftstoff/components/LeitstandBelege.jsx");

const jetzt = new Date().toISOString();
const anfrage = (i, st) => ({ id: "AUDIT-E2-A" + i, maId: "ma" + (i % 3), name: "AUDIT-E2 MA " + (i % 3), status: "angenommen",
  datum: "2026-11-0" + (1 + (i % 5)), baustelle: "AUDIT-E2 B", ts: jetzt,
  transaktion: { id: "AUDIT-E2-T" + i, betrag: 20 + i, ts: jetzt, art: "geld" },
  beleg: st ? { id: "AUDIT-E2-BL" + i, status: st, betrag: 20 + i, dateiId: "AUDIT-E2-F" + i, dateiName: "beleg.jpg", ts: jetzt } : null });

describe("AUD-D11-308 · l'onglet Belege & Geld ne lit rien à l'ouverture", () => {
  it("douze transactions dans les trois phases : 0 requête, 0 lecture du magasin, 0 fichier", () => {
    const lt = { anfragen: [anfrage(1), anfrage(2), anfrage(3, "eingereicht"), anfrage(4, "eingereicht"), anfrage(5, "geprueft"),
      anfrage(6, "geprueft"), anfrage(7), anfrage(8, "eingereicht"), anfrage(9, "geprueft"), anfrage(10), anfrage(11, "eingereicht"), anfrage(12)],
      bewegungen: [{ id: "AUDIT-E2-BW1", maId: "ma1", art: "tankbeleg_differenz", betrag: -3, ts: jetzt }],
      konten: {}, chats: [], belegverluste: [], schreibRechte: null,
      chatSenden: async () => ({}), erinnern: async () => ({}), belegPruefen: async () => ({}) };
    const html = renderToStaticMarkup(<LeitstandBelege lt={lt} wer="AUDIT-E2" toast={() => {}} drole="kraftstoff" />);
    expect(html.length).toBeGreaterThan(200);
    expect(anfragenRQ, "aucune requête react-query").toEqual([]);
    expect(magasin, "aucune lecture du magasin").toEqual([]);
    expect(dateien, "aucune pièce jointe lue au rendu").toEqual([]);
  });
});
