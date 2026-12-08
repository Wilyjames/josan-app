// ============================================================
//  ma-audit-fix-1208 · G9 — SANS FICHE (`me` absent : Stammdaten pas encore lues, fiche renommée).
//  MaPlan « Problem melden » : le texte tapé, le bouton pressé, et RIEN — ni message ni avertissement.
//  (G10, MaSonstigeAntraege sans fiche : NON REPRODUIT — l'écran se garde déjà en tête, « Kein Mitarbeiter. » ;
//   le témoin ci-dessous le fixe, aucun correctif.)
//  ROUGE sur c7856fce90 (G9), VERT après correctif. Le geste de MaPlan est exécuté tel qu'il est écrit. Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ausschnitt, auswerten } from "./_appQuelle.js";
import MaSonstigeAntraege from "../../modules/antraege/components/MaSonstigeAntraege.jsx";

const PLAN = readFileSync(new URL("../../modules/ma/MaPlan.jsx", import.meta.url), "utf8");

describe("G9 — Problem melden sans fiche", () => {
  it("le geste le DIT (toast err) et n'écrit rien", async () => {
    const roh = ausschnitt("const sendProblem=async()=>{", "\n  // ====", PLAN).replace(/^const sendProblem=/, "").trim().replace(/;$/, "");
    const toast = vi.fn(), setMsgs = vi.fn();
    const send = auswerten(roh, { nurLesen: false, sperrHinweis: vi.fn(), clean: (x) => String(x || "").trim(), ptxt: "Gerüst fehlt", me: null,
      prob: { baustelle: "BS-1", tag: 0 }, bstLaufend: { current: new Set() }, toast, tt: (x) => x, setMsgs });
    await send();
    expect(setMsgs).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Profil nicht gefunden/), "err");
  });
});

describe("G10 (témoin, non reproduit) — Tausch / Vorschuss sans fiche", () => {
  for (const ansicht of ["tausch", "vorschuss"]) {
    it(ansicht + " : l'écran ne tombe pas (garde existante)", () => {
      const h = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
        createElement(MaSonstigeAntraege, { me: null, mitarbeiter: [], toast: () => {}, ansicht, week: null, weeks: [] })));
      expect(h).toContain("Kein Mitarbeiter.");
    });
  }
});
