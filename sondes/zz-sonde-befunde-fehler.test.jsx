// ============================================================
//  K3/mineurs — Wirtschaft, bloc ⑧ « Befunde und Aufgaben ».
//
//  ① BefundRueckwege : la raison d'un bouton grisé se LIT à l'écran (le
//     `title` seul ne se voit pas au téléphone).
//  ② Tant que l'état des mois n'est pas lu, les boutons de retour ne sont pas
//     offerts comme si le mois était ouvert : grisés, avec « wird geladen ».
//  ③ Tant que la liste des Befunde n'a pas répondu, l'écran dit « lädt » —
//     jamais « Noch kein Befund », qui serait un faux vide.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider, QueryClient, QueryObserver } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { BefundRueckwege } from "../components/BefundRueckwege.jsx";
import Wirtschaft from "../components/Wirtschaft.jsx";

/** Le texte VISIBLE : les balises (et donc leurs attributs, `title` compris) retirées. */
const sichtbar = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const knoepfe = (html) => html.match(/<button[^>]*>/g) || [];
const B = { id: "B1", status: "in_arbeit", aufgabeId: "T1", monat: "2026-09" };
const rueck = (p) => renderToStaticMarkup(<BefundRueckwege befund={B} akteur="x" drole="statistiker" ruf={() => {}} {...p} />);

const CTX = {
  rentab: { geld: { forderungen: [] }, res: { zeilen: [{ baustelle: "BAU-NORD", kunde: "DB", tage: 10, anzahl: 20, erloes: 9000, kosten: 20000,
      gewinn: -11000, marge: -122.2, defizit: true, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] }], ankerKey: "2026-09", summe: {}, basis: {} } },
  toast: () => {}, drole: "statistiker", schreibRechte: null, periode: "monat", st: { alleKosten: [] },
};
const schirm = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><Wirtschaft ctx={CTX} /></QueryClientProvider>);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Statistiker", drole: "statistiker" }); queryClient.clear(); });
describe("SONDE relecteur : la lecture des Befunde échoue", () => {
  it("1) la requête telle que l'écran la pose finit-elle en erreur (isPending=false) ?", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: 2, retryDelay: 1 } } });
    const obs = new QueryObserver(qc, { queryKey: ["statistik", "befunde"], queryFn: () => Promise.reject(new Error("503")) });
    const fin = await new Promise((res) => { const u = obs.subscribe((r) => { if (r.status === "error") { u(); res(r); } }); });
    console.log("SONDE1", { status: fin.status, isPending: fin.isPending, isError: fin.isError, data: fin.data });
    expect(fin.isPending).toBe(false);
  });
  it("2) l'écran rendu dans cet état d'erreur (sans refetch au montage) : faux vide ?", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: 0, retryOnMount: false } } });
    await qc.prefetchQuery({ queryKey: ["statistik", "befunde"], queryFn: () => Promise.reject(new Error("503")) });
    const html = renderToStaticMarkup(<QueryClientProvider client={qc}><Wirtschaft ctx={CTX} /></QueryClientProvider>);
    console.log("SONDE2", { laedt: html.includes("wirtschaft.befunde.laedt"), leer: html.includes("wirtschaft.befunde.leer"), texte: (sichtbar(html).match(/Noch kein Befund[^.]*\./) || [""])[0] });
    expect(html).toContain('data-anker="wirtschaft.befunde.leer"');
  });
});
