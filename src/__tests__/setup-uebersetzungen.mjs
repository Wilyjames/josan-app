// ============================================================
//  LES BANCS LISENT LES TRADUCTIONS TOUT DE SUITE, ET EN CLAIR.
//
//  Depuis le 13.09.2026, `i18n.js` n'importe plus `i18n.auto.js` au sommet :
//  les 7 051 chaînes traduites (841 ko sur le fil) ne partent plus au
//  démarrage de l'app, et un poste allemand ne les télécharge jamais. Dans
//  un navigateur, elles arrivent par `uebersetzungenLaden(langue)` dès que
//  la langue n'est pas l'allemand.
//
//  Quarante-huit bancs appellent `ttFor("fr", …)` sans rien attendre, et ils
//  ont raison de le faire : ce qu'ils mesurent, c'est le texte que l'app
//  AFFICHE une fois la langue chargée, pas l'instant où il arrive. Ce
//  fichier leur rend cet état là — la même fusion, dans le même ordre, par
//  la même fonction que le navigateur appelle.
//
//  Ce n'est donc pas une seconde vérité : c'est la première, posée d'avance.
//  Le banc `i18n-tardif` garde l'autre moitié de la règle, celle que ce
//  fichier ne doit pas faire oublier — `i18n.js` ne doit JAMAIS reprendre
//  son import statique, sinon les 841 ko repartent au démarrage sans que
//  personne ne le voie.
// ============================================================
import AUTO from "../i18n.auto.js";
import { uebersetzungenEinmischen } from "../i18n.js";

uebersetzungenEinmischen(AUTO);
