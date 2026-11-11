// ============================================================
//  REVUE 11.11.2026 — TROIS PETITES FAUTES DU MODULE, MESURÉES.
//
//  ① La lecture qui attend ses voix et échoue ensuite remontait DEUX motifs
//    (« fehler » puis « keine_stimme ») : l'écran montrait le second, faux.
//    Un échec = UN motif.
//  ② Les heures des listes (Aufträge, Daueraufträge) et de l'en-tête d'une
//    réponse suivaient la langue du TÉLÉPHONE (`undefined`) ou du profil :
//    « 11/11, 09:00 AM » dans une app qui ne parle qu'allemand. Elles se
//    lisent en de-DE, comme le reste de la maison (`activeLocale`).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vorlesen, STIMME_GRUND } from "../stimme.js";
import AuftraegeListe from "../components/AuftraegeListe.jsx";
import HeuteReiter from "../components/HeuteReiter.jsx";

describe("① un échec de lecture après l'attente des voix : un seul motif", () => {
  it("le moteur casse au moment de parler : on reçoit exactement un motif", () => {
    const uhren = [];
    const w = {
      speechSynthesis: { getVoices: () => [], cancel: () => {}, speak: () => { throw new Error("kaputt"); }, addEventListener: () => {} },
      SpeechSynthesisUtterance: function U(t) { this.text = t; },
      setTimeout: (f) => { uhren.push(f); return uhren.length; },
    };
    const gruende = [];
    expect(vorlesen("Hallo", { w, onFehler: (g) => gruende.push(g) })).toBe(true);
    uhren.forEach((f) => f());
    expect(gruende).toHaveLength(1);
    expect(Object.values(STIMME_GRUND)).toContain(gruende[0]);
  });
});

describe("② les heures se lisent en allemand", () => {
  const ISO = new Date(2026, 10, 11, 9, 5).toISOString();
  it("la liste des Aufträge", () => {
    const h = renderToStaticMarkup(createElement(AuftraegeListe, { auftraege: [{ id: "x", titel: "T", stufe: "zeigen", stand: "erledigt", person: "Testperson Eins", zeit: ISO }] }));
    expect(h).toContain("11.11., 09:05");
  });
  it("les Daueraufträge dus", () => {
    const a = { id: "d1", satz: "Prüfe X", rhythmus: { taeglich: true, uhrzeit: "09:00" }, stand: "aktiv" };
    const h = renderToStaticMarkup(createElement(HeuteReiter, { lage: { dauer: { faellig: [{ auftrag: a, faelligSeit: ISO, verpasst: 0 }] } }, dauerListe: [a] }));
    expect(h).toContain("11.11., 09:05");
  });
});

describe("② (suite) l'heure de l'en-tête d'une réponse", () => {
  it("même quand l'hôte passe une autre langue de profil", async () => {
    const { default: AssistentFrage } = await import("../components/AssistentFrage.jsx");
    const jetzt = new Date(2026, 10, 11, 21, 5);
    const h = renderToStaticMarkup(createElement(AssistentFrage, { sprache: "en", gross: true, jetzt, speicher: null,
      kontext: { drole: "einsatzleiter", schreibRechte: {}, person: { name: "Testperson Eins" } },
      welt: { jetzt, data: { stammdaten: { mitarbeiter: [], kunden: [] }, weeks: [] } } }));
    expect(h).toContain('<span class="ja-zeit">21:05</span>');
  });
});
