// ============================================================
//  Z1 · E8 (13.12.2026) — KONZEPT ch. 15 et ch. 17 étape 8 : « Le paramétrage tient sur une page […] Les dizaines de cartes
//  de réglage actuelles disparaissent. » Clé zwilling:eine_seite_rueckbau_1213.
//
//  Inventaire : docs/z1-rapports/E8-INVENTAIRE-1213.md. Cinq cartes du Netz portent des réglages qui n'avaient aucun
//  équivalent au Regler : Steuerung des Netzes, Verbindungen (Stufe), Funktion einstellen, Kanal und Ruhezeiten, Pause.
//  AN : elles vivent dans l'Übersicht du Regler, section repliée « Erweitert » — les MÊMES composants, les MÊMES dépôts,
//  donc les mêmes RPC, les mêmes arguments, le même effet ; aucune porte neuve, aucune migration. Le Cockpit (et
//  l'Expertenansicht) ne les montent plus, pour celui ou celle qui peut ouvrir le Regler.
//  Restent au Cockpit (vues sans équivalent) : Messung, Lernen, Was wäre, Entlastung, Ablauf und Kette.
//  AUS (ou page unique éteinte, ou Regler inaccessible) : l'écran d'hier, au caractère près ; rien n'est lu.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { tagesberichtNetzAn, netzSteuerungAn, netzCockpitAn, wasWaereAn, wasWaereDarf, reglerMenueAn } from "../../tagesbericht/schalter.js";
import { funktionReglerHier } from "../../tagesbericht/zwillingFunktionRegler.js";
import { signalKanalAn } from "../../tagesbericht/zwillingSignalKanal.js";
import { pauseFragtAn } from "../../tagesbericht/pauseFragt.js";
import { rejeuReglageDarf } from "../../tagesbericht/rejeuReglageDienst.js";

export const EINE_SEITE_RUECKBAU_SCHALTER = "zwilling:eine_seite_rueckbau_1213";
const EINE_SEITE_SCHALTER = "zwilling:regler_eine_seite_1213";   // la page unique (eineSeite.js) ; lue ici sans importer son module d'écran

/** La clé seule, avec la page unique (sans elle, il n'y a pas de page où ranger les réglages). */
export function erweitertAn() {
  try { return schalterAn(EINE_SEITE_RUECKBAU_SCHALTER) === true && schalterAn(EINE_SEITE_SCHALTER) === true; } catch { return false; }
}

/** Le Cockpit cache les cinq cartes seulement si CE profil peut ouvrir le Regler (entrée de menu « Regler ») : sinon,
 *  un réglage disparaîtrait sans équivalent atteignable. */
export function eineSeiteRueckbauAn(drole) {
  try { return erweitertAn() && reglerMenueAn(drole) === true; } catch { return false; }
}

/** Les cinq cartes, avec EXACTEMENT les gardes d'hier (AblaufVerwaltung.jsx, NetzVorschlaege.jsx, NetzCockpit.jsx) :
 *  Leitung (la vue Team : istProfil && istAdmin = wasWaereDarf), puis la garde propre de chaque carte. */
export function erweitertKarten(drole) {
  const aus = { steuerung: false, verbindungen: false, funktion: false, kanal: false, pause: false };
  let leitung = false, netz = false, cockpit = false;
  try { leitung = wasWaereDarf(drole) === true; netz = tagesberichtNetzAn() === true; cockpit = netzCockpitAn() === true; } catch { return aus; }
  if (!leitung || !netz) return aus;
  const an = { steuerung: netzSteuerungAn() === true, ...(wasWaereAn() === true ? { wasWaere: true } : {}) };   // AblaufVerwaltung.jsx:346/353
  return {
    steuerung: an.steuerung,                                                          // NetzVorschlaege.jsx:147
    verbindungen: true,                                                               // NetzVorschlaege.jsx:146 (darfEntscheiden)
    funktion: cockpit && funktionReglerHier(an, drole) === true,                       // NetzCockpit.jsx:495
    kanal: cockpit && an.steuerung === true && rejeuReglageDarf(drole) === true && signalKanalAn() === true,   // NetzCockpit.jsx:503
    pause: cockpit && an.steuerung === true && pauseFragtAn() === true,                // NetzCockpit.jsx:514
  };
}

export const ERWEITERT_TEXT = Object.freeze({
  titel: "Erweitert: Einstellungen des Netzes",
  satz: "Steuerung, Verbindungen, Höchstlast je Funktion, Kanal und Ruhezeiten, Pause — dieselben Einstellungen wie bisher im Netz-Cockpit, mit derselben Wirkung.",
  oeffnen: "Erweitert öffnen",
  schliessen: "Erweitert schließen",
  laden: "Abläufe werden gelesen …",
  fehler: "Die Abläufe konnten nicht gelesen werden.",
  erneut: "Erneut laden",
  hinweis: "Die Einstellungen des Netzes (Steuerung, Verbindungen, Höchstlast je Funktion, Kanal und Ruhezeiten, Pause) stehen jetzt im Regler: Übersicht, Abschnitt „Erweitert“.",
});
