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
import { QueryClientProvider } from "@tanstack/react-query";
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

describe("① la raison du grisé est un texte visible", () => {
  it("mois clos : boutons grisés ET la raison lisible hors du title", () => {
    const html = rueck({ monatZu: true });
    for (const k of knoepfe(html)) expect(k).toContain("disabled");
    expect(sichtbar(html)).toContain("Monat abgeschlossen — zuerst den Monat wieder öffnen");
  });
  it("mois ouvert : aucune raison peinte, rien de grisé", () => {
    const html = rueck({ monatZu: false });
    for (const k of knoepfe(html)) expect(k).not.toContain("disabled");
    expect(sichtbar(html)).not.toMatch(/abgeschlossen|geladen/);
  });
});

describe("② l'état du mois n'est pas encore lu", () => {
  it("boutons grisés, title conditionnel, et « wird geladen » visible", () => {
    const html = rueck({ monatZu: false, monatLaedt: true });
    const k = knoepfe(html);
    expect(k.length).toBe(2);
    for (const x of k) { expect(x).toContain("disabled"); expect(x).toContain('title="Monatsstatus wird geladen …"'); }
    expect(sichtbar(html)).toContain("Monatsstatus wird geladen …");
  });
});

const CTX = {
  rentab: {
    geld: { forderungen: [] },
    res: { zeilen: [{ baustelle: "BAU-NORD", kunde: "DB", tage: 10, anzahl: 20, erloes: 9000, kosten: 20000,
      gewinn: -11000, marge: -122.2, defizit: true, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] }],
    ankerKey: "2026-09", summe: {}, basis: {} },
  },
  toast: () => {}, drole: "statistiker", schreibRechte: null, periode: "monat", st: { alleKosten: [] },
};
const schirm = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><Wirtschaft ctx={CTX} /></QueryClientProvider>);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker", drole: "statistiker" });
  queryClient.clear();
});

describe("③ la liste des Befunde n'a pas encore répondu", () => {
  it("l'écran dit « lädt », jamais « Noch kein Befund »", () => {
    const html = schirm();
    expect(html).toContain('data-anker="wirtschaft.befunde.laedt"');
    expect(sichtbar(html)).toContain("Befunde werden geladen …");
    expect(html).not.toContain('data-anker="wirtschaft.befunde.leer"');
  });
  it("la liste a répondu (vide) : « Noch kein Befund », plus de « lädt »", () => {
    queryClient.setQueryData(["statistik", "befunde"], []);
    const html = schirm();
    expect(html).toContain('data-anker="wirtschaft.befunde.leer"');
    expect(html).not.toContain('data-anker="wirtschaft.befunde.laedt"');
  });
});

describe("③bis la liste des Befunde n'a PAS PU être lue (m-1, relecture k3/mineurs)", () => {
  it("l'écran dit « nicht gelesen », jamais « Noch kein Befund » ni « lädt »", () => {
    // L'état d'erreur figé (sinon le montage relance la lecture et repasse en « pending »).
    queryClient.setQueryDefaults(["statistik", "befunde"], { retryOnMount: false });
    queryClient.getQueryCache().build(queryClient, { queryKey: ["statistik", "befunde"] })
      .setState({ status: "error", error: new Error("Netz weg"), fetchStatus: "idle", data: undefined });
    const html = schirm();
    expect(html).toContain('data-anker="wirtschaft.befunde.fehler"');
    expect(sichtbar(html)).toContain("Befunde nicht gelesen");
    expect(html).not.toContain('data-anker="wirtschaft.befunde.leer"');
    expect(html).not.toContain('data-anker="wirtschaft.befunde.laedt"');
    queryClient.setQueryDefaults(["statistik", "befunde"], { retryOnMount: true });
  });
});

describe("③ter une relecture échoue alors que la liste est en cache (relecture K3-t4)", () => {
  it("la liste déjà lue reste peinte, avec un avertissement — jamais « nicht gelesen » à sa place", () => {
    const B = { id: "B7", baustelle: "BAU-NORD", status: "offen", monat: "2026-09", titel: "Rechnung fehlt" };
    queryClient.setQueryDefaults(["statistik", "befunde"], { retryOnMount: false });
    queryClient.setQueryData(["statistik", "befunde"], [B]);
    queryClient.getQueryCache().find({ queryKey: ["statistik", "befunde"] })
      .setState({ status: "error", error: new Error("Netz weg"), fetchStatus: "idle" });
    const html = schirm();
    expect(html).toContain('data-anker="wirtschaft.befunde.liste"');
    expect(html).toContain('data-befund-status="offen"');
    expect(html).toContain('data-anker="wirtschaft.befunde.veraltet"');
    expect(html).not.toContain('data-anker="wirtschaft.befunde.fehler"');
    queryClient.setQueryDefaults(["statistik", "befunde"], { retryOnMount: true });
  });
});

describe("② à l'écran : Wirtschaft passe « pas encore lu » au composant", () => {
  const BEF = { id: "B9", baustelle: "BAU-NORD", status: "offen", monat: "2026-09", titel: "Rechnung fehlt" };
  const rueckKnopf = (html) => (html.match(/<button[^>]*data-anker="[^"]*zuruecknehmen[^"]*"[^>]*>/g) || []);
  it("mois pas encore lu : le retour est grisé et dit « wird geladen »", () => {
    queryClient.setQueryData(["statistik", "befunde"], [BEF]);
    const k = rueckKnopf(schirm());
    expect(k.length).toBe(1);
    expect(k[0]).toContain("disabled");
    expect(k[0]).toContain("Monatsstatus wird geladen");
  });
  it("mois lu et ouvert : le retour est offert", () => {
    queryClient.setQueryData(["statistik", "befunde"], [BEF]);
    queryClient.setQueryData(["abschluss", "befundMonateZu", "2026-09"], { "2026-09": false });
    const k = rueckKnopf(schirm());
    expect(k.length).toBe(1);
    expect(k[0]).not.toContain("disabled");
  });
});
