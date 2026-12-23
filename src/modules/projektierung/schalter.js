// ============================================================
//  PROJEKTIERUNG · L'INTERRUPTEUR DU MODULE — clé `projektierung:modul`
//
//  Décision d'intégration du 16.11.2026 : l'entrée de menu et l'écran passent
//  derrière une clé neuve, livrée ÉTEINTE. Éteinte, l'app est celle d'avant
//  pour tous les profils.
//
//  Trois garde-fous de la maison ont dicté la forme :
//    · la matrice `DISPO_ALLOW` et `ansichtenVon` (lib/roles.js) ne bougent
//      pas : la vue n'entre dans la matrice que le jour où le module est
//      adopté pour de bon ;
//    · le menu statique `NAVG` ne porte pas l'entrée : un point de menu
//      qu'aucun profil de la matrice n'atteint serait un écran orphelin ;
//    · `legacy/App.jsx` ne gagne pas une ligne (loi du LAUF 4 : remplacer,
//      jamais insérer) — la coque appelle les trois fonctions ci-dessous sur
//      des lignes qui existaient déjà.
//
//  Où la clé se lit : dans la carte `read_from` (app_config), par le lecteur
//  de la maison `schalterAn` (data/backendFlag.js) — la carte que ce
//  navigateur a déjà, relue toutes les cinq minutes, sans requête de plus.
//  Allumée = la carte porte la clé à "an", et rien d'autre ("tables" est la
//  valeur des clés de lecture, pas celle d'un interrupteur d'écran). La clé
//  est ABSENTE de la carte : c'est son absence qui veut dire éteint. Ce lot
//  ne la pose sur aucun monde. Retour en arrière : retirer la clé.
// ============================================================
import { useSyncExternalStore } from "react";
import { schalterAn, konfigWarten } from "../../data/backendFlag.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";

export const SCHALTER_KEY = "projektierung:modul";

export const PROJEKTIERUNG_ANSICHT = "projektierung";
/** Le groupe et l'entrée de menu du module. */
export const MENUE_GRUPPE = "SICHERUNGSPLANUNG";
export const MENUE_EINTRAG = "Projektierung";

/** Le module est-il allumé ? Sans carte (démo, banc, carte pas encore lue,
 *  lecteur en panne) : éteint. */
export function projektierungModulAn() {
  try { return schalterAn(SCHALTER_KEY) === true; } catch { return false; }
}

/**
 * Le verdict du Sicherungsplan dans le Wochenplan (Kasten et « Plan senden », 17.11.2026) :
 * une clé à part, ÉTEINTE par défaut. Éteinte, les deux lecteurs rendent `null` avant tout hook.
 */
export const SCHALTER_KASTEN_SIPLA = "projektierung:kasten_sipla";
export function kastenSiplaAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_KASTEN_SIPLA) === true; } catch { return false; }
}

/**
 * La cloche de l'Abgleich der Besetzung (avertissement à l'Einsatzleitung quand le personnel posé
 * s'écarte du Sicherungsplan). Une sous-clé à part, ÉTEINTE par défaut : éteinte, aucune cloche
 * d'Abgleich ne part ; les rappels du module (plan à lire, à contrôler, qui expire) restent tels quels.
 */
export const SCHALTER_ABGLEICH_MELDEN = "projektierung:abgleich_melden";
export function abgleichMeldenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_ABGLEICH_MELDEN) === true; } catch { return false; }
}

/**
 * Corriger ou compléter le plan lu depuis un Hinweis (17.11.2026) : le bouton par Hinweis qui mène
 * à l'endroit où il se règle, et l'écran « Angaben des Sicherungsplans bearbeiten », qui ÉCRIT le
 * dossier. Une clé à part, ÉTEINTE par défaut : éteinte, ni bouton ni écran, comme avant.
 */
export const SCHALTER_HINWEIS_BEARBEITEN = "projektierung:hinweis_bearbeiten";
export function hinweisBearbeitenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_HINWEIS_BEARBEITEN) === true; } catch { return false; }
}

/**
 * La lecture élargie du Sicherungsplan (17.11.2026) : le tableau 2.9 en entier (Gleisabstand, seitlicher
 * Gleisbereich, Arbeitsbreite, Lü, Ablegen), « mit / ohne Reduzierung » de la Feste Absperrung, le numéro de
 * chaque Abschnitt 1, le Betra-Antrag, et les corrections de lecture qui vont avec (siplaModell.js,
 * `wahl.erweitert`). Une clé à part, ÉTEINTE par défaut : éteinte, un plan se lit exactement comme avant.
 * Elle ne joue qu'à la LECTURE d'un fichier : un dossier déjà lu ne change pas tant qu'il n'est pas relu.
 */
export const SCHALTER_LESUNG_ERWEITERT = "projektierung:lesung_erweitert";
export function lesungErweitertAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_LESUNG_ERWEITERT) === true; } catch { return false; }
}

/**
 * La page du Lageplan gardée avec le dossier (17.11.2026, lageplanAblage.js) : une clé à part, ÉTEINTE
 * par défaut. Éteinte, rien ne se garde et rien ne se lit : le fichier se re-choisit, comme avant.
 */
/**
 * La Feste Absperrung sans Projektierung (propriétaire, 17.11.2026 : « Il ne doit pas avoir de Projektierung en
 * ce qui concerne les FA. Seulement le Abschnitt 1, c'est tout. ») : une clé à part, ÉTEINTE par défaut.
 * Allumée, le calcul du dossier ne porte plus ni longueurs, ni éléments, ni poteaux, ni feuille, ni matériel de
 * Feste Absperrung (logic.js : ohneFaProjektierung), et l'Abschnitt 1 « Auf-/Abbau Feste Absperrung » s'offre.
 * Éteinte, tout est comme avant.
 */
export const SCHALTER_FA_NUR_ABSCHNITT1 = "projektierung:fa_nur_abschnitt1";
export function faNurAbschnitt1An() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_FA_NUR_ABSCHNITT1) === true; } catch { return false; }
}

/**
 * Le téléphone de l'Abschnitt 1 retenu sur l'appareil (faTelefon.js) : tapé une fois, proposé ensuite dans
 * chaque Abschnitt 1. Une clé à part, ÉTEINTE par défaut : éteinte, rien n'est lu et rien n'est retenu.
 */
export const SCHALTER_FA_TELEFON_MERKEN = "projektierung:fa_telefon_merken";
export function faTelefonMerkenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_FA_TELEFON_MERKEN) === true; } catch { return false; }
}

/**
 * Le Lageplan du 17.11.2026 (symboles de la maison, étiquettes sans chevauchement, plus de pose schématique,
 * symboles posés dans le PDF, page du plan de voies tournée et agrandie, plan en deux rangées, taille à
 * l'écran) : UNE clé pour tout, ÉTEINTE par défaut. Éteinte, l'écran et le PDF du Lageplan sont ceux d'avant,
 * par le code d'avant gardé mot pour mot (lageplanVorher/) — dessin, PDF et écriture identiques.
 */
export const SCHALTER_LAGEPLAN_HAUS = "projektierung:lageplan_haus_1117";
export function lageplanHausAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_LAGEPLAN_HAUS) === true; } catch { return false; }
}

export const SCHALTER_LAGEPLAN_BEHALTEN = "projektierung:lageplan_behalten";
export function lageplanBehaltenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_LAGEPLAN_BEHALTEN) === true; } catch { return false; }
}

/**
 * Toutes les Schichten de la Gültigkeit en un geste (17.11.2026, Baustein 2) : une clé à part,
 * ÉTEINTE par défaut. Éteinte, l'écran n'offre que la Schicht d'un jour, comme avant.
 */
export const SCHALTER_SCHICHTEN_SERIE = "projektierung:schichten_serie";
export function schichtenSerieAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_SCHICHTEN_SERIE) === true; } catch { return false; }
}

/**
 * Les règles de la maison pour le matériel (17.11.2026, Baustein 3) : pièces par poste, réserve,
 * matériel laissé en place. Une clé à part, ÉTEINTE par défaut : éteinte, seules les saisies du
 * dossier comptent, comme avant.
 */
export const SCHALTER_REGELN_WIRKEN = "fix:hausregeln_wirken_1223";
/** C2-EINSTELLEN (23.12.2026) : chaque règle de la maison agit, ou l'écran dit qu'elle n'agit pas. Éteinte par défaut. */
export function hausregelnWirkenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_REGELN_WIRKEN) === true; } catch { return false; }
}

export const SCHALTER_MATERIAL_HAUS = "projektierung:material_hausregeln";
export function materialHausregelnAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_MATERIAL_HAUS) === true; } catch { return false; }
}

/**
 * Les postes que le Sicherungsplan exige, posés ouverts au Wochenplan, et la proposition de
 * personnel de la maison (17.11.2026, Baustein 4). Une clé à part, ÉTEINTE par défaut :
 * éteinte, l'Abgleich montre l'écart comme avant, sans geste de plus.
 */
export const SCHALTER_BESETZUNG_VORSCHLAG = "projektierung:besetzung_vorschlag";
export function besetzungVorschlagAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_BESETZUNG_VORSCHLAG) === true; } catch { return false; }
}

/**
 * « Heute zu tun » à l'accueil du module (17.11.2026, Baustein 5) : une clé à part, ÉTEINTE par
 * défaut. Éteinte, l'accueil est celui d'avant.
 */
export const SCHALTER_HEUTE_ZU_TUN = "projektierung:heute_zu_tun";
export function heuteZuTunAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_HEUTE_ZU_TUN) === true; } catch { return false; }
}

/**
 * Une nouvelle édition du Sicherungsplan recontrôle les Schichten déjà planifiées (17.11.2026,
 * Baustein 6) : une clé à part, ÉTEINTE par défaut. Éteinte, la relecture se compare comme avant
 * (onglet « Versionen »), sans le bloc en tête du résultat.
 */
export const SCHALTER_NEUE_FASSUNG = "projektierung:neue_fassung";
export function neueFassungAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_NEUE_FASSUNG) === true; } catch { return false; }
}

/**
 * VAGUE 3 · F3 (C19, 30.11.2026) — la cloche « wartet auf die Planprüfung » à la PERSONNE nommée.
 * Éteinte (clé absente) : rien ne se choisit, la cloche va aux profils comme avant.
 * Allumée ("an") : à la remise au contrôle, le Planer peut nommer le compte qui contrôle (dispo_team_konten) ;
 * la cloche va alors à `konto:<id>` seul. Sans nom : les profils, comme avant.
 * Fiche : docs/schalter/projektierung-pruefer-person-glocke-1130.md.
 */
export const SCHALTER_PRUEFER_PERSON = "projektierung:pruefer_person_glocke_1130";
export function prueferPersonAn() {
  try { return schalterAn(SCHALTER_PRUEFER_PERSON) === true; } catch { return false; }
}

/** Qui voit le module allumé : les profils qui écrivent le Wochenplan, selon
 *  le droit en vigueur (le standard de la maison ou sa surcharge des
 *  Stammdaten), et eux seuls. */
export function projektierungDarf(drole) {
  try { return darfSchreiben("plan", drole, schreibRechteAktuell()); } catch { return false; }
}

/**
 * Le menu d'un profil, module compris quand la clé est allumée.
 * Éteinte, la fonction rend le tableau REÇU, le même, sans le toucher.
 */
export function projektierungMenue(menu, drole) {
  if (!Array.isArray(menu) || menu.includes(PROJEKTIERUNG_ANSICHT) || !projektierungModulAn() || !projektierungDarf(drole)) return menu;
  return [...menu, PROJEKTIERUNG_ANSICHT];
}

/** Le groupe du module, tel que le menu le peint. */
const gruppe = (icon) => [MENUE_GRUPPE, [[PROJEKTIERUNG_ANSICHT, MENUE_EINTRAG, icon]]];
const hatKonto = (g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === "konto");

/**
 * Le menu peint, avec le groupe du module quand la vue est permise.
 * Sa place (décision du propriétaire, 16.11.2026) : juste AVANT « Mein
 * Konto », qui reste le dernier point du menu. Sans « Mein Konto » dans le
 * menu reçu, le groupe vient en dernier.
 */
export function projektierungNav(nav, allow, icon) {
  if (!Array.isArray(nav) || !Array.isArray(allow) || !allow.includes(PROJEKTIERUNG_ANSICHT)) return nav;
  const k = nav.findIndex(hatKonto);
  return k === -1 ? [...nav, gruppe(icon)] : [...nav.slice(0, k), gruppe(icon), ...nav.slice(k)];
}

/** La même règle, pour la chaîne de la coque : `.flatMap(projektierungEinreihen(allow, icon))`. */
export function projektierungEinreihen(allow, icon) {
  const an = Array.isArray(allow) && allow.includes(PROJEKTIERUNG_ANSICHT);
  return (g, i, alle) => {
    if (!an) return [g];
    const k = alle.findIndex(hatKonto);
    if (k === -1) return i === alle.length - 1 ? [g, gruppe(icon)] : [g];
    return i === k ? [gruppe(icon), g] : [g];
  };
}

/** La carte arrive après le premier rendu : la coque est prévenue une fois,
 *  quand la première lecture a répondu. Ensuite, chaque rendu relit la clé. */
function kartenAnkunft(melden) {
  let lebt = true;
  projektierungModulAn();   // lance la lecture de la carte si personne ne l'a fait
  try {
    const warten = konfigWarten();
    if (warten) Promise.resolve(warten).then(() => { if (lebt) melden(); }, () => {});
  } catch { /* lecteur indisponible : éteint */ }
  return () => { lebt = false; };
}

/** À appeler dans la coque : repeint le menu quand la carte est lue. */
export function useProjektierungSchalter() {
  return useSyncExternalStore(kartenAnkunft, projektierungModulAn, projektierungModulAn);
}

/**
 * Les signatures de la feuille, saisies dans l'app (17.11.2026, le propriétaire : « au niveau des noms on
 * doit pouvoir eingeben les noms directement, avec le Datum ; à la partie Unterschrift un panel où on
 * peut unterschreiben sur le tel ou l'ordi, comme pour les Leistungsnachweise »). L'écran ÉCRIT le dossier
 * (Firma, Name, Datum, Unterschrift par ligne). Une clé à part, ÉTEINTE par défaut : éteinte, ni écran ni
 * carte, et la feuille sort comme avant.
 */
export const SCHALTER_UNTERSCHRIFTEN = "projektierung:unterschriften";
export function unterschriftenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_UNTERSCHRIFTEN) === true; } catch { return false; }
}

/**
 * L'Abschnitt 1 pour l'Auf- und Abbau d'une Feste Absperrung (17.11.2026, le propriétaire : « pour les FA le
 * système doit pouvoir faire le Abschnitt 1 du SiPla »). L'écran prépare l'Abschnitt 1 à partir du plan lu,
 * garde les saisies au dossier (optionen.faAbschnitt1) et le sort en PDF. Une clé à part, ÉTEINTE par
 * défaut : éteinte, ni écran ni carte.
 */
export const SCHALTER_FA_ABSCHNITT1 = "projektierung:fa_abschnitt1";
export function faAbschnitt1An() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_FA_ABSCHNITT1) === true; } catch { return false; }
}

/**
 * L'Abschnitt 1 pour l'Auf- und Abbau des signaux Lf (19.11.2026, le propriétaire : « pour les Lf c'est comme
 * les FA : pas de Projektierung, juste l'Abschnitt 1 du SiPla »). Allumée : la Betra se lit avec les signaux Lf
 * de sa 3.1.1 (betraLfLesen.js), l'outil « Lf ohne Sicherungsplan » devient l'Abschnitt 1 « Auf- und Abbau
 * Lf-Signale » rempli depuis la Betra (lfAbschnitt1.js), la fonction Lf d'un dossier aussi, et un plan qui EST
 * un « Auf- und Abbau Lf-Signale » ne demande aucune Projektierung. Une clé à part, ÉTEINTE par défaut :
 * éteinte, la Betra se lit, les écrans Lf et le dossier restent exactement comme avant.
 */
export const SCHALTER_LF_ABSCHNITT1 = "projektierung:lf_abschnitt1";
export function lfAbschnitt1An() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_LF_ABSCHNITT1) === true; } catch { return false; }
}

/**
 * Abschnitt 1 de la Feste Absperrung : le nom, le téléphone, l'e-mail et la DATE de la personne qui signe se tapent
 * directement dans l'app, juste au-dessus de la signature (19.11.2026, le propriétaire : « au niveau du nom et de la
 * signature, on doit pouvoir écrire le nom et tout ça dans l'application »). La date saisie va sur le PDF. Une clé à
 * part, ÉTEINTE par défaut : éteinte, l'Abschnitt 1 FA reste comme avant (nom par « Angaben ändern », date = signature).
 * L'Abschnitt 1 des signaux Lf (clé lf_abschnitt1) a ces lignes d'emblée.
 */
export const SCHALTER_ABSCHNITT1_UNTERSCHRIFT = "projektierung:abschnitt1_unterschrift";
export function abschnitt1UnterschriftAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_ABSCHNITT1_UNTERSCHRIFT) === true; } catch { return false; }
}

/**
 * À l'écran « Ergebnis » et dans « Planung aus dem Sicherungsplan », un kilomètre s'écrit avec trois décimales
 * (« km 71,020 », pas « km 71,02 » — parcours réel du 19.11.2026). Affichage seul : le texte rangé au Wochenplan ne
 * change pas. Une clé à part, ÉTEINTE par défaut : éteinte, l'affichage est celui d'avant.
 */
export const SCHALTER_KM_DREISTELLIG = "projektierung:km_dreistellig";
export function kmDreistelligAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_KM_DREISTELLIG) === true; } catch { return false; }
}

/**
 * Abschnitt 1 (Feste Absperrung et signaux Lf) : TOUTES les lignes sont ouvertes à la saisie, sans « Angaben ändern »
 * (20.11.2026, le propriétaire : « Rien ne doit être fermé, tout doit être ouvert et réglable par l'usager » — les
 * valeurs dépendent de la situation). Les valeurs proposées restent celles de la maison, pré-remplies ; les points d'un
 * plan Lf se saisissent aussi directement. Une clé à part, ÉTEINTE par défaut : éteinte, l'écran est celui d'avant
 * (lignes en lecture, ouvertes par « Angaben ändern »).
 */
export const SCHALTER_ABSCHNITT1_OFFEN = "projektierung:abschnitt1_offen";
export function abschnitt1OffenAn() {
  try { return projektierungModulAn() && schalterAn(SCHALTER_ABSCHNITT1_OFFEN) === true; } catch { return false; }
}
