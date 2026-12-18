// PLANSPIEL-3 · 18.12.2026 — les 16 lecteurs d'intérieur de profil, par id de profil (clé planspiel:innen_profile_1218, AUS).
//  Lecteurs PURS ; l'hôte appelle PROFIL_INNEN[ziel](quellen, { profil: qui regarde, heute, rechte, namen }) — contrat PLANSPIEL 18.12.
import { lesenInnenEinsatzleiter } from "./einsatzleiter.js";
import { lesenInnenChefin } from "./chefin.js";
import { lesenInnenVerwaltung } from "./verwaltung.js";
import { lesenInnenTeamleiter } from "./teamleiter.js";
import { lesenInnenMaster } from "./master.js";
import { lesenInnenStatistiker } from "./statistiker.js";
import { lesenInnenKraftstoff } from "./kraftstoff.js";
import { lesenInnenFuhrpark } from "./fuhrpark.js";
import { lesenInnenLohn } from "./buchhaltung.js";
import { lesenInnenMaterial } from "./material.js";
import { lesenInnenLnb } from "./lnb.js";
import { lesenInnenProjektmanager } from "./projektmanager.js";
import { lesenInnenUnterkunft } from "./unterkunft.js";
import { lesenInnenFahrgemeinschaft } from "./fahrgemeinschaft.js";
import { lesenInnenQm } from "./qm.js";
import { lesenInnenMitarbeiter } from "./mitarbeiter.js";
export { PROFILE, INNEN_PROFILE_SCHALTER, darfProfilInnen, lesenProfilInnen } from "./kern.js";

export const PROFIL_INNEN = Object.freeze({
  einsatzleiter: lesenInnenEinsatzleiter,
  chefin: lesenInnenChefin,
  verwaltung: lesenInnenVerwaltung,
  teamleiter: lesenInnenTeamleiter,
  master: lesenInnenMaster,
  statistiker: lesenInnenStatistiker,
  kraftstoff: lesenInnenKraftstoff,
  fuhrpark: lesenInnenFuhrpark,
  lohn: lesenInnenLohn,
  material: lesenInnenMaterial,
  lnb: lesenInnenLnb,
  projektmanager: lesenInnenProjektmanager,
  unterkunft: lesenInnenUnterkunft,
  fahrgemeinschaft: lesenInnenFahrgemeinschaft,
  qm: lesenInnenQm,
  mitarbeiter: lesenInnenMitarbeiter,
});
