// REV 13 (11.11.2026) — P023-F4 (parcours 023, Einsatzleiter · Kraftstoff ; reçue de M1.r15a par le bus).
// Baustellen-Postfach › « DOKUMENT HINZUFÜGEN » : le sous-titre promettait « Leistungsnachweis, Rechnung,
// Tankbeleg oder Foto … — mit Einsatzzeitraum » à un profil auquel l'écran n'offre QUE « 📷 Foto » (et la
// photo n'a pas de Zeitraum). Les choix étaient filtrés par les droits (`modi`), la phrase était fixe.
// Attendu : la phrase nomme les seules pièces offertes ; « mit Einsatzzeitraum » seulement s'il en faut un.
// Banc d'origine repris : a/parcours-023-1111 @e35b0ce85f, f4-…-verspricht-tankbeleg.rouge.test.jsx.
// Monde INVENTÉ (semaine de démo de la maison). Aucun droit changé : seul le texte suit les choix.
import { describe, it, expect, beforeAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setDemo } from "../../../lib/storage.js";
import { demoData } from "../../../lib/demoData.js";
import BaustellenPostfach from "../components/BaustellenPostfach.jsx";
import { hinzufuegenSatz } from "../logic.js";

const D = demoData();
const rendre = (drole) => {
  setVerlaufAkteur({ name: "P023 " + drole, rolle: drole, drole });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(BaustellenPostfach, { data: { weeks: D.weeks, stammdaten: D.stammdaten }, weeks: D.weeks, lnState: {},
      toast: null, embedded: true, drole, updateWeek: () => {} })));
};
const bloc = (h) => { const i = h.indexOf("DOKUMENT HINZUFÜGEN"); expect(i, "le bloc est rendu").toBeGreaterThan(-1); return h.slice(i, i + 1500); };
const GANZ = "Leistungsnachweis, Rechnung, Tankbeleg oder Foto zu dieser Baustelle hinzufügen — mit Einsatzzeitraum.";

describe("REV 13 · P023-F4 — « Dokument hinzufügen » : la phrase dit ce que le profil peut ajouter", () => {
  beforeAll(() => { setDemo(true); });

  it("témoin : l'Einsatzleitung n'a que la photo (aucun choix Tankbeleg / LN / Rechnung)", () => {
    const b = bloc(rendre("einsatzleiter"));
    expect(b).toContain("📷 Foto");
    expect(b).not.toContain("⛽ Tankbeleg");
    expect(b).not.toContain("✅ Leistungsnachweis");
  });

  it("la phrase de l'Einsatzleitung ne promet ni Tankbeleg, ni Leistungsnachweis, ni Rechnung, ni Zeitraum", () => {
    const b = bloc(rendre("einsatzleiter"));
    const satz = b.slice(0, b.indexOf("📷 Foto"));
    expect(satz).not.toContain("Tankbeleg");
    expect(satz).not.toContain("Leistungsnachweis");
    expect(satz).not.toContain("Rechnung");
    expect(satz).not.toContain("Einsatzzeitraum");
    expect(satz).toContain("Foto zu dieser Baustelle hinzufügen.");
  });

  it("le Teamleiter, qui a les quatre choix, garde la phrase entière, mot pour mot", () => {
    const b = bloc(rendre("teamleiter"));
    expect(b).toContain("⛽ Tankbeleg");
    expect(b).toContain(GANZ);
  });

  it("hinzufuegenSatz : les quatre pièces → la phrase d'avant, inchangée", () => {
    expect(hinzufuegenSatz(["ln", "rechnung", "tankbeleg", "foto"])).toBe(GANZ);
  });
  it("hinzufuegenSatz : la photo seule → sans Zeitraum (la photo va au dossier ouvert)", () => {
    expect(hinzufuegenSatz(["foto"])).toBe("Foto zu dieser Baustelle hinzufügen.");
  });
  it("hinzufuegenSatz : un sous-ensemble ne nomme que lui", () => {
    expect(hinzufuegenSatz(["tankbeleg", "foto"])).toBe("Tankbeleg oder Foto zu dieser Baustelle hinzufügen — mit Einsatzzeitraum.");
    expect(hinzufuegenSatz(["ln"])).toBe("Leistungsnachweis zu dieser Baustelle hinzufügen — mit Einsatzzeitraum.");
    expect(hinzufuegenSatz(["ln", "rechnung", "foto"])).toBe("Leistungsnachweis, Rechnung oder Foto zu dieser Baustelle hinzufügen — mit Einsatzzeitraum.");
  });
  it("hinzufuegenSatz : rien d'offert ou entrée abîmée → chaîne vide, jamais d'exception", () => {
    expect(hinzufuegenSatz([])).toBe("");
    expect(hinzufuegenSatz(null)).toBe("");
    expect(hinzufuegenSatz(["unbekannt", null])).toBe("");
  });
});
