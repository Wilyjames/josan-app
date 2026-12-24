// ============================================================
//  EIN GEDÄCHTNIS · LE CÔTÉ APP POUR LA VILLE (ZWILLING-SMART-4, T6, 24.12.2026).
//  La ville d'aujourd'hui est une page statique dans un cadre (source seite/, JUMEAU-1) : `<GelerntHost>` ne peut pas s'y monter.
//  Chemin de « Frage an Wily » (planspielFassung/josan/anschluss.js) :
//    Aller  : { art: 'gelernt-oeffnen' }          (page → app) — la ligne « n Sachen gelernt. · Ansehen » du tableau « Gelernt » ;
//    Retour : { art: 'gelernt-antwort', ok }      (app → page).
//  L'app ouvre Wily, la question « Was hast du gelernt? » écrite dans le champ : la personne touche « Fragen » et lit la même liste que la page.
//  Le champ pour la page : `gelerntFuerStadt()` → { an: true, n } (à poser par l'hôte dans d3.gelerntEins, lu par la page comme ZUSATZ.gelerntEins) ;
//  clé éteinte, pas de profil, pas lu : null → la page ne montre pas la ligne.
//  Le branchement dans host/Host.jsx (une ligne à côté de josanAnschliessen) et dans la lecture de l'hôte revient à COORD.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

/** La clé, lue ici sans charger la liste (ce fichier est importé par l'hôte de la ville). */
const einGedaechtnisAn = () => schalterAn("zwilling:ein_gedaechtnis_1224") === true;

export const GELERNT_OEFFNEN = "gelernt-oeffnen";
export const GELERNT_ANTWORT = "gelernt-antwort";
export const GELERNT_FRAGE_TEXT = "Was hast du gelernt?";

const hausOeffnen = async (fenster) => (await import("../planspielFassung/josan/anschluss.js")).assistentOeffnen(GELERNT_FRAGE_TEXT, fenster);

/** Écoute la page. Seuls comptent un message de NOTRE origine et venu de NOTRE cadre. Rend la fonction qui arrête l'écoute. */
export function gelerntAnschliessen({ rahmen, fenster = window, oeffnen = hausOeffnen, an = einGedaechtnisAn }) {
  const hoeren = async (e) => {
    if (e.origin !== fenster.location.origin || !e.data || e.data.art !== GELERNT_OEFFNEN) return;
    const seite = rahmen(); if (!seite || e.source !== seite) return;
    const ok = await (async () => { try { return an() && (await oeffnen(fenster)) === true; } catch { return false; } })();
    try { seite.postMessage({ art: GELERNT_ANTWORT, ok }, fenster.location.origin); } catch { /* la page est déjà partie */ }
  };
  fenster.addEventListener("message", hoeren);
  return () => fenster.removeEventListener("message", hoeren);
}

/** Ce que la page reçoit : { an: true, n } ou null. Le nombre est celui du lecteur unique (le même que Wily et la Lage). */
export async function gelerntFuerStadt({ profil, drole } = {}, leser = null, an = einGedaechtnisAn) {
  if (!an() || !profil) return null;
  try {
    const L = leser || (await import("../../lib/gedaechtnisEins1224/lesen.js")).gedaechtnisLeser();
    const g = await L.holen({ profil, drole: drole || profil });
    return g && g.gelesen.length ? { an: true, n: g.zahl } : null;
  } catch { return null; }
}
