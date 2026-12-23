// ============================================================
//  PLANSPIEL-FASSUNG — QUI OUVRE LA NOUVELLE PAGE (23.12.2026). La seule règle, lue par l'onglet (fassungKnopf1223.jsx) et par le chargement d'avance (codeVorladen1219.js).
//   · planspiel:fassung_1223 = "an" : la Leitung (droit sonder.vollzugriff ; sans la table des droits : PLANSPIEL_LEITUNG) ;
//   · en plus planspiel:fassung_alle_profile_1223 = "an" : les 13 autres profils du bureau ; = "einsatzleiter,verwaltung" : ceux-là seulement.
//  Un Mitarbeiter ou un profil inconnu : jamais. Clé absente ou illisible : comme avant. Fiche : docs/schalter/planspiel-fassung-alle-profile-1223.md.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { darfPlanspiel } from "../../planspielFassung/rechte/planspielRechte.js";
import { PLANSPIEL_LEITUNG, PLANSPIEL_PROFILE, fassungAn } from "./schalter.js";

export const FASSUNG_ALLE_SCHALTER = "planspiel:fassung_alle_profile_1223";
/** La valeur de la clé ouvre-t-elle ce profil ? « an » : tous ; sinon une liste de profils, séparés par des virgules. */
export function profilOffen(profil, karte = readFromKarte) {
  if (!PLANSPIEL_PROFILE.includes(profil)) return false;
  let wert; try { wert = karte()[FASSUNG_ALLE_SCHALTER]; } catch { return false; }
  return typeof wert === "string" && (wert === "an" || wert.split(",").some((x) => x.trim() === profil));
}
/** La clé de la page ET (la Leitung OU un profil ouvert). */
export function fassungFuer(profil, an = fassungAn, karte = readFromKarte) {
  let allumee = false; try { allumee = an() === true; } catch { allumee = false; }
  const p = profil == null ? "" : String(profil);
  return allumee && (rechtOderListe1219("sonder.vollzugriff", p, PLANSPIEL_LEITUNG) || profilOffen(p, karte));
}

/** RECHTE-PLANSPIEL-1223.md, étape 2 — tous les profils ouverts LISENT la page ; agir demande le droit du serveur (planspielFassung/rechte/planspielRechte.js : la table
 *  vivante, la table du Chef tant que le serveur ne connaît pas ces droits). Dans « Einstellen », chaque réglage « tief » demande en plus planspiel.tief. */
export const HANDELN = Object.freeze({
  geste: (p) => darfPlanspiel("simulieren", p),       // « In der App übernehmen »
  antwort: (p) => darfPlanspiel("simulieren", p),     // Ja, Nein, Einspruch
  regeln: (p) => darfPlanspiel("einstellen", p),      // « Einstellen »
  stopp: (p) => PLANSPIEL_LEITUNG.includes(p),        // le vrai Stopp : comme avant l'ouverture aux 13 (seule la Leitung avait la page)
});
/** Ce profil peut-il passer cette porte ? Profil ou porte inconnus : non. */
export function darfHandeln(profil, tor) { return Object.hasOwn(HANDELN, tor) && HANDELN[tor](profil) === true; }
/** L'oreille reste là pour qui lit la page : une page qui envoie sans droit reçoit un refus clair, et une feuille ouverte se ferme avec sa phrase quand le droit tombe. */
export const liestPlanspiel = (profil) => darfPlanspiel("lesen", profil);
