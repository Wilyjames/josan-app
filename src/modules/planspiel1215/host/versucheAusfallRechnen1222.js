// ============================================================
//  PLANSPIEL · « Jemand fällt aus » MIT DEINEN PROBEN — le calcul (chargé par import() depuis versucheAusfall1222.js, clé
//  planspiel:konzept_versuche_ausfall_1222 AN seulement). EXACTEMENT le calcul de la simulation P1 (WennSimulation1221.jsx) :
//  v2/ansicht/szenarienEcht/modell.js `wocheLesen` + `ausfall` sur l'état déjà chargé par l'app (anschluss/appStand.js),
//  pour la personne que P1 a choisie (wennSim.merk.wahl). Rien n'est écrit, rien n'est envoyé.
// ============================================================
import { appStand, appStandAbonnieren } from "../../v2/anschluss/appStand.js";
import { wocheLesen, ausfall } from "../../v2/ansicht/szenarienEcht/modell.js";

const heuteBerlin = () => { try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); } catch { return ""; } };

/** Le résultat de « Jemand fällt aus » pour `schluessel` (comme P1) ; `stand` : bancs. → sortie de ausfall() ou null. */
export function rechnen(schluessel, { heute = undefined, profil = null, stand = undefined } = {}) {
  const w = wocheLesen(stand === undefined ? appStand() : stand, { heute: heute || heuteBerlin(), profil });
  if (!w.gelesen) return null;
  try { return ausfall(w, schluessel); } catch { return { fehler: "Für diese Auswahl kann die Probe nicht rechnen. Nichts wird angenommen.", zeilen: [] }; }
}

/** Relire quand l'app dépose un nouvel état ; → désabonner. */
export const abonnieren = (f) => appStandAbonnieren(f);
