// ============================================================
//  NUIT 1121 · n°157 — UNE DATE ISO À L'ÉCRAN DE LA DISPOSITION.
//
//  L'app écrit partout « 21.11.2026 » ; quatre endroits de l'Unterkunft
//  montraient encore le jour machine (« 2026-11-21 ») ou le mois machine
//  (« 2026-11 ») :
//    ① le toast « Haus zugeordnet ✓ · von → bis » (ligne SUCHEN) ;
//    ② l'écran Entscheidung : « entschieden von … am … » et l'historique de
//       la Neubewertung (« Entschieden am … · von → bis ») ;
//    ③ les cinq boîtes de l'échéancier d'un Vertrag (erfassen, Überzahlung,
//       klären, korrigieren, löschen), alors que la ligne du tableau juste
//       au-dessus dit déjà « 11.2026 » ;
//    ④ les deux phrases d'ÉCRAN des conflits (maison, lit) : toast, bulle,
//       boîte « trotzdem zuordnen ».
//  Les DONNÉES restent ISO : seul l'affichage change (formateur du module,
//  `datumDe` de logic.js).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const { fang, huelle, fragen } = vi.hoisted(() => {
  const fang = { knoepfe: [] };
  const huelle = (echt) => (typ, props, ...rest) => {
    if (typ === "button" && props && typeof props.onClick === "function")
      fang.knoepfe.push({ anker: props["data-anker"] || "", onClick: props.onClick });
    return echt(typ, props, ...rest);
  };
  return { fang, huelle, fragen: [] };
});
vi.mock("react/jsx-dev-runtime", async (orig) => { const e = await orig(); return { ...e, jsxDEV: huelle(e.jsxDEV) }; });
vi.mock("react/jsx-runtime", async (orig) => { const e = await orig(); return { ...e, jsx: huelle(e.jsx), jsxs: huelle(e.jsxs) }; });
// La maison choisie : l'état « haus » de la ligne SUCHEN part de "" ; le banc
// rend l'écran une fois (pas de navigateur), donc il le rend DÉJÀ choisi.
vi.mock("react", async (orig) => {
  const e = await orig();
  const useState = (init) => (init === "" ? ["haus-neu", () => {}] : e.useState(init));
  return { ...e, default: { ...e.default, useState }, useState };
});
vi.mock("../../../lib/frage.js", async (orig) => {
  const e = await orig();
  return { ...e, frage: async (o) => { fragen.push(o); return fragen.antwort ? fragen.antwort(o) : { ok: false }; } };
});
vi.mock("../sucheUnterbringung.js", async (orig) => {
  const e = await orig();
  return { ...e, hausZuordnenMitRuf: async () => ({ zugeordnet: true }) };
});
vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const cle = Array.isArray(opts && opts.queryKey) ? opts.queryKey.join("/") : "";
    const data = cle.includes("entscheidung-roh") ? globalThis.__N157_ENTSCHEIDUNGEN
      : cle.includes("entscheidung-regeln") ? globalThis.__N157_REGELN : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";
import { hausKonfliktSatz, bettKonfliktSatz } from "../logic.js";
import { unterkunftZahlungRepository } from "../repository.js";
import { SucheAufgabenTafel } from "../components/UnterkunftSucheAufgaben.jsx";
import UnterkunftVertraege from "../components/UnterkunftVertraege.jsx";
const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");

const ISO = /\b\d{4}-\d{2}(-\d{2})?\b/;

beforeEach(() => { fang.knoepfe.length = 0; fragen.length = 0; fragen.antwort = null; });

describe("n°157 ① — le toast « Haus zugeordnet »", () => {
  it("dit le séjour en TT.MM.JJJJ", async () => {
    const toasts = [];
    const aufgabe = { id: "a1", wer: "P-N157-MA", ort: "P-N157-ORT", naechte: 1,
      suche: { belegung: { maId: "p-n157-m1", name: "P-N157-MA", von: "2026-11-02", bis: "2026-11-03" },
        links: [], ziel: "P-N157-ZIEL", fiche: "" } };
    renderToStaticMarkup(<SucheAufgabenTafel aufgaben={[aufgabe]} drole="unterkunft"
      haeuser={[{ id: "haus-neu", name: "P-N157-HAUS", plaetze: 2, status: "Aktiv", belegungen: [] }]}
      toast={(t, art) => toasts.push([t, art])} />);
    const knopf = fang.knoepfe.find((k) => k.anker === "unterkunft.uebersicht.suche.haus-zuordnen");
    expect(knopf, "le bouton « Haus zuordnen » n'est pas rendu").toBeTruthy();
    await knopf.onClick();
    expect(toasts).toHaveLength(1);
    expect(toasts[0][0]).toContain("02.11.2026 → 03.11.2026");
    expect(toasts[0][0]).not.toMatch(ISO);
  });
});

describe("n°157 ② — l'écran Entscheidung", () => {
  const FALL = {
    mitarbeiterId: "p-n157-ma-1", mitarbeiterName: "P-N157-MA-FERN", baustelle: "P-N157-BAUSTELLE",
    tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"],
    nachtSchicht: false, routeKm: 400, routeMinuten: null, plzStufe: "fern",
    fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03",
  };
  // La décision avait été prise pour quatre jours ; le plan en porte cinq :
  // la Neubewertung est due, et son historique se montre.
  const ENTSCHEIDUNG = { id: "p-n157-e1", mitarbeiterId: "p-n157-ma-1", mitarbeiterName: "P-N157-MA-FERN",
    baustelle: "P-N157-BAUSTELLE", von: "2099-10-05", bis: "2099-10-08", wahl: "unterkunft",
    kostenEuro: 350, naechte: 3, quelle: "P-N157-QUELLE", entschiedenAm: "2099-09-27", entschiedenVon: "P-N157-DISPO" };
  const peindre = () => {
    globalThis.__N157_ENTSCHEIDUNGEN = [ENTSCHEIDUNG];
    globalThis.__N157_REGELN = { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3 };
    return renderToStaticMarkup(createElement(UnterkunftEntscheidung, { faelle: [FALL], messen: () => {},
      toast: () => {}, unterkuenfte: [], akteur: "P-N157-VERWALTUNG", geladen: true }));
  };
  const stueck = (html, anker) => {
    const i = html.indexOf(`data-anker="${anker}"`);
    expect(i, `l'ancre ${anker} n'est pas rendue`).toBeGreaterThan(-1);
    return html.slice(i, html.indexOf("</span></span>", i));
  };

  it("« entschieden von … am 27.09.2099 »", () => {
    const fest = stueck(peindre(), "unterkunft-entscheidung.fall.festgehalten");
    expect(fest).toContain("P-N157-DISPO am 27.09.2099");
    expect(fest).not.toMatch(ISO);
  });

  it("l'historique de la Neubewertung : « Entschieden am 27.09.2099 … · 05.10.2099 → 08.10.2099 »", () => {
    const html = peindre();
    const i = html.indexOf('data-anker="unterkunft-entscheidung.fall.neubewertung.historie"');
    expect(i, "l'historique n'est pas rendu").toBeGreaterThan(-1);
    const hist = html.slice(i, html.indexOf("</span>", i));
    expect(hist).toContain("Entschieden am 27.09.2099");
    expect(hist).toContain("05.10.2099 → 08.10.2099");
    expect(hist).not.toMatch(ISO);
    // … et le motif au-dessus : « Zeitraum geändert 05.10.2099 → 08.10.2099 → 05.10.2099 → 09.10.2099 ».
    const nb = html.slice(html.indexOf('data-anker="unterkunft-entscheidung.fall.neubewertung"'), i);
    expect(nb).toContain("05.10.2099 → 08.10.2099 → 05.10.2099 → 09.10.2099");
    expect(nb).not.toMatch(ISO);
  });
});

describe("n°157 ③ — les boîtes de l'échéancier d'un Vertrag", () => {
  const HAUS = { id: "u-n157", name: "P-N157-HAUS", adresse: "P-N157-STR 1", plaetze: 2, status: "Aktiv" };
  const VERTRAG = { id: "v-n157", unterkunftId: "u-n157", betrag: 650, von: "2026-11-01", bis: "2026-12-31", status: "Aktiv" };
  const ZAHLUNG = { id: "z-n157", vertragId: "v-n157", unterkunftId: "u-n157", monat: "2026-11",
    faelligAm: "2026-11-03", betragSoll: 650, betragIst: 100 };

  it("chaque boîte nomme le mois comme la ligne du tableau : « 11.2026 »", async () => {
    vi.spyOn(unterkunftZahlungRepository, "erfassen").mockRejectedValue(Object.assign(new Error("bereits"), { code: "bereits_bezahlt" }));
    // Une saisie valable à la première boîte mène à la seconde (Überzahlung) ;
    // toutes les autres sont refermées sans rien écrire.
    let erste = true;
    fragen.antwort = () => { if (erste) { erste = false; return { ok: true, text: "100" }; } return { ok: false }; };
    const html = renderToStaticMarkup(<UnterkunftVertraege unterkuenfte={[HAUS]} vertraege={[VERTRAG]}
      zahlungen={[ZAHLUNG]} drole="unterkunft" akteur="banc" toast={() => {}} />);
    expect(html, "la ligne du tableau").toContain("11.2026");
    for (const k of fang.knoepfe.slice()) {
      if (/vertrag|regel|anlegen|speichern/i.test(k.anker)) continue;
      try { await k.onClick({ preventDefault() {}, stopPropagation() {} }); } catch { /* un geste étranger au banc */ }
    }
    const zeilen = fragen.filter((o) => o && /Betrag|klären|Fälligkeit|bezahlt/.test(String(o.titel)));
    const titel = zeilen.map((o) => o.titel);
    for (const t of ["Gezahlter Betrag €?", "Bereits bezahlt — trotzdem erfassen?", "Was ist zu klären? (Pflicht)",
      "Gezahlten Betrag korrigieren", "Fälligkeit löschen — warum? (Pflicht)"])
      expect(titel, `la boîte « ${t} » n'a pas été ouverte`).toContain(t);
    for (const o of zeilen) {
      expect(String(o.text), o.titel).toContain("11.2026");
      expect(String(o.text), o.titel).not.toMatch(ISO);
    }
  });
});

describe("n°157 ④ — les phrases d'écran des conflits", () => {
  const K = [{ haus: "P-N157-HAUS", von: "2026-11-02", bis: "2026-11-03", wer: "P-N157-MA" }];
  it("maison : « P-N157-HAUS · 02.11.2026–03.11.2026 »", () => {
    expect(hausKonfliktSatz(K)).toContain("P-N157-HAUS · 02.11.2026–03.11.2026");
    expect(hausKonfliktSatz(K)).not.toMatch(ISO);
    expect(hausKonfliktSatz([{ ...K[0], bis: "" }])).toContain("02.11.2026–offen");
  });
  it("lit : « 02.11.2026–03.11.2026 · P-N157-MA »", () => {
    expect(bettKonfliktSatz("B1", K)).toContain("02.11.2026–03.11.2026 · P-N157-MA");
    expect(bettKonfliktSatz("B1", K)).not.toMatch(ISO);
    expect(bettKonfliktSatz("B1", [{ ...K[0], von: "", bis: "" }])).toContain("?–…");
  });
});
