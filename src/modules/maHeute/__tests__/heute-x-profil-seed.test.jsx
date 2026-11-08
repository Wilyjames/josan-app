// M2 (MA-C1, 08.11) — banc croisé Heute × Profil : les deux seeds FUSIONNÉS (même monde palette, même state:verf de ma-13).
// La ligne « Verfügbarkeit pflegen · kein Termin » doit rester dans les 4 images Heute (vor, während, nach, frei).
// Contre-preuve : avec l'ancien PROFIL_VERF (3 jours dans les 21 jours), la ligne disparaît → ROUGE.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as profil from "../../ma-profil/seedPalette.profil.js";
import * as plan from "../../maDesign2/seedPalette.plan.js";
import * as stunden from "../../maDesign2/seedPalette.stunden.js";

const welt = (verfProfil) => paletteWelt({ stammdaten: {} }, {
  "../maDesign2/seedPalette.plan.js": plan, "../maDesign2/seedPalette.stunden.js": stunden,
  "../ma-profil/seedPalette.profil.js": verfProfil ? { ...profil, profilPalette: () => ({ ...profil.profilPalette(), verf: verfProfil }) } : profil });
const BILDER = { vor: new Date(2026, 10, 9, 6, 30), waehrend: new Date(2026, 10, 9, 11, 30), nach: new Date(2026, 10, 9, 16, 30), frei: new Date(2026, 10, 8, 12, 0) };
const zeile = (verf, jetzt) => {
  const aus = {}; const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] }); qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  function Sonde() { aus.r = useHeuteAufgaben({ basis: [], me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [], mappe: { schichten: [] }, zusatzFuer: () => ({}), sd: null, jetzt, psaq: {}, anwesen: {}, verf }); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  return aus.r.liste.find((z) => z.id === "verfuegbarkeit");
};
const ALT = { "ma-13": { "2026-11-18": "plus", "2026-11-21": "nein", "2026-11-22": "nein" } };

describe("Heute × Profil — seeds fusionnés", () => {
  for (const [bild, jetzt] of Object.entries(BILDER)) {
    it(`${bild} : la ligne « Verfügbarkeit pflegen · kein Termin » reste`, () => {
      const z = zeile(welt().demoStates.verf, jetzt);
      expect(z, "ligne absente").toBeTruthy();
      expect(z.due).toBe("kein Termin");
    });
    it(`${bild} · contre-preuve : l'ancien seed fait disparaître la ligne`, () => {
      expect(zeile(welt(ALT["ma-13"] && ALT).demoStates.verf, jetzt)).toBeUndefined();
    });
  }
});
