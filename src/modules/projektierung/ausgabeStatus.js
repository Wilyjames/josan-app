// ============================================================
//  PROJEKTIERUNG · L'ÉTAT DE CE QUI SORT (17.11.2026)
//
//  Ordre du propriétaire : « À la fin il ne doit pas y avoir d'Entwurf… quand
//  il télécharge le document ça doit être complet. » Un document ne porte donc
//  le tampon « ENTWURF » que tant qu'un Hinweis reste à corriger ou à
//  quittieren. Tous traités, la sortie est « vollständig » : la planification
//  est terminée. Ce n'est PAS « geprüft » : la Planprüfung reste l'affaire
//  d'une deuxième personne (Vordruck 132.0118V10), sa case reste à signer.
//
//  Ce fichier n'importe rien : les fabricants de feuilles (blattPlan.js…) le
//  lisent sans tirer le dossier derrière eux. Le calcul de l'état lui-même
//  est `ausgabeStatus(dossier, optionen)` dans dossier.js.
// ============================================================

/** L'état de sortie d'un dossier dont tous les Hinweise sont traités, sans Planprüfung. */
export const STATUS_VOLLSTAENDIG = "vollstaendig";

/** Les mots imprimés pour cet état. */
export const VOLLSTAENDIG_WORT = "Planung abgeschlossen";

/** Le document porte-t-il le tampon « ENTWURF » ? Sans état connu : oui. */
export const istEntwurf = (status) => status !== "geprueft" && status !== "exportiert" && status !== STATUS_VOLLSTAENDIG;
