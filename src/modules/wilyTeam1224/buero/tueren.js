// « FRAG WILY » IM TEAM DES BÜROS · LES TROIS PORTES QUE SEUL L'ÉCRAN « WILY » OUVRAIT (26.12.2026, clé team:wily_alles_1226) : les mêmes gestes, aux mêmes noms, qu'à la vue « assistent » d'App.jsx.
//  · « Sag mir, wenn … » : une Wache sur cet appareil ; · la chaîne de remplacement : l'écran Abwesenheiten, où une personne choisit ; · l'Unterkunft à décider : son écran.
import { wacheMerken, wacheNeu } from "../../../lib/assistent/veille.js";
import { geraeteSpeicher } from "../../smart/speicher.js";

export function mitWilyTueren(tueren, sprache = "de") {
  if (!tueren || typeof tueren.gehZu !== "function") return tueren;
  return { ...tueren,
    veilleSetzen: ({ text, art, ziel } = {}) => { const w = wacheNeu({ text, art, ziel, sprache }); if (!w) return { ok: false, refus: "ohne_art" }; return wacheMerken(geraeteSpeicher(), w) ? { ok: true, wache: w.id } : { ok: false, refus: "speicher_stumm" }; },
    ketteStarten: ({ kette, person } = {}) => { if (String(kette || "") !== "abwesenheit") return { ok: false, refus: "unbekannte_kette" }; tueren.gehZu({ view: "abwesenheiten" }); return { ok: true, geoeffnet: "abwesenheiten", person: person || null }; },
    unterkunftEntscheiden: ({ ort, person } = {}) => { tueren.gehZu({ view: "unterkunft", anker: "unterkunft-entscheidung" }); return { ok: true, geoeffnet: "unterkunft", ort: ort || null, person: person || null }; } };
}
