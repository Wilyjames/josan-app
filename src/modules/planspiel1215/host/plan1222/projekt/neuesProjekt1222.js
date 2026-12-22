// ============================================================
//  PLANSPIEL · plan1222/projekt/neuesProjekt1222.js (C2-KONZEPT-RECHTE P3, 22.12.2026) — concept V2 §16.7 : d'un chantier simulé
//  à un vrai projet. Clé planspiel:wenn_neues_projekt_1222 (AUS : aucun bouton, rien n'est noté).
//  Le chemin est CELUI de Projekte (zwillingRegler/q6 : « Aus der Simulation ») : le formulaire « Neues Projekt » s'ouvre, la période
//  préremplie, une note dit le besoin simulé. Rien n'est écrit : le projet n'existe que si la personne appuie sur « Anlegen ».
//  Appelable par tout écran « Wenn? » (C2-PS-WENN-EINS, C2-UEBERNEHMEN) : neuesProjektOeffnen(probe) → { ok, grund }.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js";
import { projektVorlageAusProbe } from "../../../../zwillingRegler/q6/weitere.js";
import { zuAnsicht } from "../../../../zwillingRegler/reglerPremium/navigation.js";
import { appHatRecht } from "../../../../v2/kern/appTor.js";

export const NEUES_PROJEKT_SCHALTER = "planspiel:wenn_neues_projekt_1222";
export const neuesProjektAn = (an = schalterAn) => { try { return an(NEUES_PROJEKT_SCHALTER) === true; } catch { return false; } };

export const KEIN_RECHT = "Dein Profil legt keine Projekte an. Gib die Probe an die Projektleitung weiter.";
export const NICHT_OFFEN = "„Projekte“ ließ sich nicht öffnen. Nichts wurde angelegt.";

/** Le besoin d'une probe, sans un nom : période (vide si la date se négocie), personnes, jours, heures. null = rien à reprendre. */
export function probeAusModell(m) {
  const personen = m && Array.isArray(m.wahl) ? m.wahl.filter((p) => p && p.gewaehlt).length : 0;
  if (!personen) return null;
  return { von: m.fest || "", tage: m.tageNoetig, personen, stundenJeTag: m.stundenJeTag };
}

/** Le droit du profil ACTIF : hatRecht sans profil répond « non » à tout le monde (aucun appelant ne pose son profil par défaut). */
const meinRecht = (name) => appHatRecht(name, (verlaufAkteur() || {}).drole || "");
/** Ouvrir l'écran ET y créer : LN-Management voit Projekte sans pouvoir y écrire. */
export const darfProjektAnlegen = (recht = meinRecht) => recht("ansicht.projekte") && recht("schreiben.projekte");

/** Le geste humain. Le droit est jugé AVANT de noter quoi que ce soit : une Vorlage oubliée ouvrirait le formulaire plus tard. */
export function neuesProjektOeffnen(probe, { an = neuesProjektAn, darf = darfProjektAnlegen, notieren = projektVorlageAusProbe, oeffnen = zuAnsicht } = {}) {
  if (!an() || !probe) return { ok: false, grund: NICHT_OFFEN };
  if (!darf()) return { ok: false, grund: KEIN_RECHT };
  if (!notieren(probe)) return { ok: false, grund: NICHT_OFFEN };
  if (oeffnen("projekte")) return { ok: true, grund: null };
  notieren(null);
  return { ok: false, grund: NICHT_OFFEN };
}
