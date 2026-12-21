// Z1 (13.12.2026) — scène josan-voll, clé josan:voll_handeln_1213 : les portes du Regler (étape 7) remplacées par des
// réponses INVENTÉES (import map de josan-voll.html, seulement avec ?voll=1). Aucun réseau.
import { schalterAn } from "../../../../data/backendFlag.js";

export const REGLER_SCHALTER = "zwilling:regler_1213";
export const reglerAn = () => schalterAn(REGLER_SCHALTER) === true;
export const REFUS = Object.freeze({ "55000": "Der Regler ist gerade ausgeschaltet.", "42501": "Dafür fehlt dir das Recht — die Leitung stellt das ein." });
export const REFUS_SONST = "Nicht gespeichert — bitte erneut versuchen.";
export const refusText = (r) => REFUS[String((r && r.code) || "")] || REFUS_SONST;
export const STUFEN = Object.freeze([
  { n: 1, name: "Informieren", rolle: "Der Zwilling meldet." }, { n: 2, name: "Vorschlagen", rolle: "Der Zwilling schlägt Optionen vor." },
  { n: 3, name: "Nach Ja ausführen", rolle: "Der Zwilling führt nach deinem Ja aus." }, { n: 4, name: "Selbst in Grenzen", rolle: "Der Zwilling führt selbst aus, mit Einspruch." },
  { n: 5, name: "Lernt selbst", rolle: "Noch nicht verfügbar." }]);
export const rejeuText = () => "";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
export function reglerPorten() {
  return {
    vorschau: async (art, eingaben) => { await warte(150); window.__vorschau = { art, eingaben };
      if (art === "baustelle_stopp") return { art, baustelle: eingaben.baustelle, plan: eingaben.plan, bereiche: ["plan", "ln", "projekte", "unterkunft"],   // J3 : la forme de zwilling_baustelle_stopp_rechnen
        profile: { je_profil: { einsatzleiter: 52, lnb: 64, projektmanager: 49, unterkunft: 41, teamleiter: 18, chefin: 23 }, zeilen: 215 } };
      return { art: "vertretung", abwesend: eingaben.abwesend, heute: { je_profil: { einsatzleiter: 86, teamleiter: 41, chefin: 120 }, ohne_empfaenger: 0 },
        simuliert: { je_profil: { einsatzleiter: 0, teamleiter: 64, chefin: 183 }, ohne_empfaenger: 14 } }; },
    speichern: async (x) => { window.__gespeichert = x; return { id: "sz-muster-1", ergebnis: {} }; },
    verwerfen: async (id) => { window.__verworfen = id; return { id, verworfen: true }; },
  };
}
