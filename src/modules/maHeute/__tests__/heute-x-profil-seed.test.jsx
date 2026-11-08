// M2 (MA-C1, 08.11) — banc croisé Heute × Profil : les deux seeds FUSIONNÉS (même monde palette, même state:verf de ma-13).
// La ligne « Verfügbarkeit pflegen · kein Termin » doit rester dans les 4 images Heute (vor, während, nach, frei).
// Règle posée par 1b (A, lw5k) : « Verfügbarkeit pflegen » reste tant qu'une des 3 semaines calendaires (lun.–dim.) à venir n'a aucun jour posé.
// Contre-preuves : l'ancienne règle (« un jour suffit ») ferait disparaître la ligne des 4 images → ROUGE ; W1/W2/W3 : trois cas limites, chacun avec son mutant.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";
import { verfuegbarkeitOffen } from "../logic.js";
import { isoDay } from "../../../lib/dates.js";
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
  function Sonde({ rendu }) { const r = useHeuteAufgaben({ basis: [], me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [], mappe: { schichten: [] }, zusatzFuer: () => ({}), sd: null, jetzt, psaq: {}, anwesen: {}, verf }); return rendu(r); }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde rendu={(r) => { aus.r = r; return null; }} /></QueryClientProvider>);
  return aus.r.liste.find((z) => z.id === "verfuegbarkeit");
};

// ---- les règles, pour les mutants -----------------------------------------------------------------------------------
const ma = (tage) => ({ "ma-13": Object.fromEntries(tage.map((t) => [t, "plus"])) });
const regelAlt = (verf, id, jetzt, tage = 21) => { const m = verf[id]; if (!m) return true; for (let i = 0; i < tage; i++) { const d = new Date(jetzt); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); if (m[isoDay(d)]) return false; } return true; };   // l'ancienne : un jour suffit
const regelVariante = ({ start, vergangen }) => (verf, id, jetzt, wochen = 3) => {                                                                                  // même règle, une pièce changée
  const m = verf[id]; if (!m) return true;
  const t0 = new Date(jetzt); t0.setHours(12, 0, 0, 0);
  const mo = new Date(t0); mo.setDate(t0.getDate() - ((t0.getDay() + (start === "so" ? 7 : 6)) % 7));
  for (let w = 0; w < wochen; w++) { let g = false; for (let i = 0; i < 7 && !g; i++) { const d = new Date(mo); d.setDate(mo.getDate() + w * 7 + i); if ((vergangen || d >= t0) && m[isoDay(d)]) g = true; } if (!g) return true; }
  return false;
};
const OFFEN = (f, verf, jetzt) => f(verf, "ma-13", jetzt);

describe("Heute × Profil — la règle des 3 semaines : les 4 images et les cas limites", () => {
  for (const [bild, jetzt] of Object.entries(BILDER)) {
    it(`${bild} : seeds fusionnés → la ligne reste (18, 21, 22.11 = une seule semaine)`, () => {
      const z = zeile(welt().demoStates.verf, jetzt);
      expect(z, "ligne absente").toBeTruthy();
      expect(z.due).toBe("kein Termin");
      expect(Object.keys(welt().demoStates.verf["ma-13"])).toEqual(["2026-11-18", "2026-11-21", "2026-11-22"]);   // le Profil garde ses dates
    });
    it(`${bild} · mutant « ancienne règle » : la ligne disparaît → ROUGE`, () => {
      expect(OFFEN(regelAlt, welt().demoStates.verf, jetzt)).toBe(false);
    });
  }
  it("une semaine sans jour → la ligne reste ; les 3 semaines tenues → elle part", () => {
    const j = new Date(2026, 10, 9, 10, 0);                                    // lun. 9.11. : semaines 9–15, 16–22, 23–29
    expect(verfuegbarkeitOffen(ma(["2026-11-10", "2026-11-12"]), "ma-13", j)).toBe(true);        // semaines 2 et 3 vides
    expect(verfuegbarkeitOffen(ma(["2026-11-11", "2026-11-18"]), "ma-13", j)).toBe(true);        // semaine 3 vide
    expect(verfuegbarkeitOffen(ma(["2026-11-11", "2026-11-18", "2026-11-25"]), "ma-13", j)).toBe(false);
    expect(OFFEN(regelAlt, ma(["2026-11-11"]), j)).toBe(false);                                  // mutant : l'ancienne règle fermerait la ligne
  });
  it("W1 · un jour PASSÉ dans la semaine en cours ne compte pas", () => {
    const j = new Date(2026, 10, 11, 10, 0);                                   // mer. 11.11. ; lun. 9.11. est passé, même semaine
    const v = ma(["2026-11-09", "2026-11-18", "2026-11-25"]);
    expect(verfuegbarkeitOffen(v, "ma-13", j)).toBe(true);                     // la semaine en cours n'a que du passé → à pflegen
    expect(verfuegbarkeitOffen(ma(["2026-11-12", "2026-11-18", "2026-11-25"]), "ma-13", j)).toBe(false);   // un jour À VENIR dans la semaine → tenue
    expect(OFFEN(regelVariante({ vergangen: true }), v, j)).toBe(false);       // mutant : le passé compté → la ligne partirait à tort
  });
  it("W2 · semaine commençant le DIMANCHE : le résultat change (la règle est lundi–dimanche)", () => {
    const j = new Date(2026, 10, 15, 10, 0);                                   // dim. 15.11. : fin de la semaine 9–15
    const v = ma(["2026-11-15", "2026-11-22", "2026-11-25"]);                  // dim. 15 | dim. 22 + mer. 25
    expect(verfuegbarkeitOffen(v, "ma-13", j)).toBe(false);                    // lun.–dim. : 9–15 ✓ (le 15), 16–22 ✓ (le 22), 23–29 ✓ (le 25)
    expect(OFFEN(regelVariante({ start: "so" }), v, j)).toBe(true);            // mutant dim.–sam. : 29.11.–5.12. vide → la ligne resterait
  });
  it("W3 · semaines 1 et 2 tenues, semaine 3 vide → la ligne reste", () => {
    const j = new Date(2026, 10, 9, 10, 0);
    const v = ma(["2026-11-10", "2026-11-17"]);
    expect(verfuegbarkeitOffen(v, "ma-13", j)).toBe(true);
    expect(verfuegbarkeitOffen(v, "ma-13", j, 2)).toBe(false);                 // mutant : 2 semaines seulement → la ligne partirait à tort
    expect(OFFEN(regelAlt, v, j)).toBe(false);
  });
});
