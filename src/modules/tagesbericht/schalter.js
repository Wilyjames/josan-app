// ============================================================
//  TAGESBERICHT · L'INTERRUPTEUR DU MODULE — clé `tagesbericht:modul` (lot A3, 24.11.2026,
//  SUIVI 1065n), sur le modèle exact de projektierung/schalter.js.
//
//  Éteinte (clé ABSENTE de read_from, ou toute autre valeur que "an") : chaque fonction rend
//  ce qu'elle a reçu, LE MÊME objet, sans le toucher — le cockpit d'hier, octet pour octet.
//  Allumée :
//    · « Mein Tagesbericht » (vue `tagesbericht`) : pour le PROFIL PRINCIPAL du compte seulement
//      (profiles.drole) — un compte à plusieurs profils n'écrit son rapport qu'une fois ;
//    · « Tagesberichte Team » (vue `tagesberichte_team`) : pour la Leitung (sonder.vollzugriff,
//      Administrator et Geschäftsführung — jugé par l'appelant, et de toute façon par le serveur).
//  Aucune vue n'entre dans DISPO_ALLOW ni dans `ansichtenVon` (lib/roles.js ne bouge pas) ; la
//  coque appelle ces fonctions sur des lignes qui existaient déjà (A10, remplacement).
//  La carte se lit par le lecteur pur de la maison (lib/schalterKarte.js, posé par
//  data/backendFlag.js), dans un try/catch comme `ortTeilnameAn` : sans carte, éteint.
//  La carte arrive après le premier rendu : `useTagesberichtSchalter()` (même modèle que
//  `useProjektierungSchalter`) repeint la coque quand la première lecture a répondu.
//
//  LOT 5 (A12, ordre direct du propriétaire 24.11.2026) — « Tagesbericht · Stand » (vue `tagesbericht_stand`) :
//  pour le Qualitätsmanagement (droit neuf sonder.tagesbericht_stand, standard master + chefin + qm — décision du propriétaire 25.11 « gf qm admin ») et la Leitung
//  (sonder.vollzugriff), SEULEMENT si les DEUX clés sont "an" : `tagesbericht:modul` ET `tagesbericht:erinnerung`.
//  L'une absente : le menu d'hier, LE MÊME objet. Le droit est jugé par l'appelant (`darfTagesberichtStand`,
//  rechtOderStandard comme istAdmin), et de toute façon par le serveur (tagesbericht_erinnerung_konto).
//
//  A+2 (fiche TB.2 FICHE 2, Datenschutz) — clé propre `tagesbericht:datenschutz`, EN PLUS de la clé du module :
//  Datenschutzhinweis (Art. 13), « Meine Daten » (Art. 15/20), « Schwärzen » (Art. 17). Aucun droit neuf, aucune vue
//  neuve, aucun menu : les écrans d'hier se montrent tels quels tant que `tagesberichtDatenschutzAn()` est faux.
//
//  F1 (fiche TB.2 FICHE 3, saisie éclair) — clé propre `tagesbericht:schnell`, EN PLUS de la clé du module, client
//  seul (aucun serveur, aucune migration, aucun droit, aucune vue, aucun menu) : tant que `tagesberichtSchnellAn()`
//  est faux, TagEditor, ThemaKarte et « Mein Tagesbericht » rendent les octets d'hier.
//
//  D4 (Übergabe, migration 20261125320000) — clé propre `tagesbericht:uebergabe`, EN PLUS de `tagesbericht:modul` ET de
//  `tagesbericht:vertretung` (D1) : tant que `tagesberichtUebergabeAn()` est faux, « Mein Tagesbericht » ne monte pas
//  UebergabeNotiz et rend les octets d'hier. Aucun droit neuf, aucune vue, aucun menu.
//
//  G3 (Lernen, concept v7 §4 G, axe T6) — clé propre `tagesbericht:lernen`, EN PLUS de la clé du module : l'onglet
//  « Vorschläge » de « Tagesberichte · Team » (la leitung lit ; décide qui tient le droit sonder.tagesbericht_lernen_
//  entscheiden — semé GF + Administrator —, jugé par le SERVEUR seul : le client suit `darf_entscheiden`). Aucune vue
//  neuve, aucun menu, aucune cloche : clé absente = l'écran d'hier, les mêmes onglets (et l'écran des droits d'hier :
//  le droit n'entre au catalogue du code que sous la clé, SONDERRECHTE_HINTER_SCHALTER).
//  D2 (étape D « fonctions vivantes », concept v7 §4 D, axe T3) — clé propre `tagesbericht:vertretung`, EN PLUS de
//  la clé du module : fenêtre d'absence, rangs des remplaçants, « Kann nicht vertreten », Vertretungsplan. Aucun
//  droit neuf, aucune vue neuve, aucun menu : tant que `tagesberichtVertretungAn()` est faux, rien ne change (aucune
//  requête D, les écrans d'hier tels quels, l'instantané de repeinte d'hier). Allumée, les écrans D3 se montrent
//  dans les vues existantes, et l'instantané (`tagesberichtSchalterStand`) change pour que la coque repeigne.
//
//  G1 (Auftrag) — clé propre `tagesbericht:auftrag`, EN PLUS de la clé du module : le bloc « Aufträge » dans le jour
//  de « Mein Tagesbericht », l'onglet « Aufträge » de « Tagesberichte Team ». Aucun droit neuf, aucune vue neuve,
//  aucun menu : tant que `tagesberichtAuftragAn()` est faux, les écrans d'hier, mêmes objets.
//
//  F2 (concept v7 §4 F2+, Vorschlag) — clé propre `tagesbericht:vorschlag`, EN PLUS de la clé du module : le panneau
//  « Aus dem Cockpit » dans la saisie de SON jour et la marque « aus Vorschlag ». Aucun droit neuf, aucune vue, aucun
//  menu : tant que `tagesberichtVorschlagAn()` est faux, l'éditeur est celui d'hier et rien n'est demandé au serveur.
// ============================================================
import { hotfixAnzeigeAn } from "../../lib/hotfixAnzeige1214.js"; import { useZwillingVerteilung } from "../zwillingRegler/laden.js";   // Z1 (13.12)   // HOTFIX 14.12 ⑤
import { useZwillingZustand } from "../zwillingZustand/laden.js";   // Z1 (13.12) étape 2
import { useSyncExternalStore } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { konfigWarten } from "../../data/backendFlag.js";
import { droleListe, istProfil, istAdmin } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { zwillingMenueObenAn, NUR_REITER } from "../../lib/zwillingMenueOben1206.js";   // hotfix 06.12 : le groupe en tête (AUS : rien)
import { TAGESBERICHT_SCHALTER } from "./konstanten.js";
import { steuerungLesbar } from "../../lib/zwillingModul1224.js"; import { navPremium } from "../gemeinsam/zentralen.js"; import { navOrdnungAn } from "../../lib/navOrdnungPremium1214.js";   // hotfix 14.12 : le rangement de la barre (AUS : rien)

export const TAGESBERICHT_ANSICHT = "tagesbericht";
export const TEAM_ANSICHT = "tagesberichte_team";
/** Le groupe et les entrées de menu du module. */
export const MENUE_GRUPPE = "TAGESBERICHT";
export const MENUE_EINTRAG = "Mein Tagesbericht";
export const MENUE_EINTRAG_TEAM = "Tagesberichte Team";
/** Lot 5 : la vue du stand de saisie, sa clé propre, son droit et son entrée de menu. */
export const STAND_ANSICHT = "tagesbericht_stand";
export const ERINNERUNG_SCHALTER = "tagesbericht:erinnerung";
export const STAND_RECHT = "sonder.tagesbericht_stand";
/** Le standard du code, tant que la table des droits n'est pas lue (comme le catalogue serveur, 20261124230000). */
export const STAND_STANDARD = Object.freeze(["master", "chefin", "qm"]);
export const MENUE_EINTRAG_STAND = "Tagesbericht · Stand";
/** HOTFIX 05.12 (propriétaire, M10 09:31Z/09:36Z) — le ressort « Tagesberichte · Team » s'appelle « Digitaler Zwilling »,
 *  sous la clé client `ui:ressort_zwilling_1205` (AUS = l'écran d'hier à l'octet). Libellés et ordre seulement : vues, keys,
 *  segments d'URL et droits ne changent pas. Fiche : docs/schalter/ui-ressort-zwilling-1205.md. */
export const ZWILLING_NAME_SCHALTER = "ui:ressort_zwilling_1205";
export const ZWILLING_TITEL = "Leitwerk";   // Chef, 24.12.2026, 00:00 : cette page s'appelle « Leitwerk » ; « Digitaler Zwilling » est maintenant le nom de la ville (l'ancien Planspiel)
export const ZWILLING_SATZ = "So wird der Betrieb geführt: Abläufe, Ziele, Vertretung, Lernen.";
/** Le nouveau nom est-il allumé ? Sans carte : éteint (le nom d'hier). */
export function ressortZwillingAn() {
  try { return schalterAn(ZWILLING_NAME_SCHALTER) === true; } catch { return false; }
}
/** LOT « MEIN DIGITALER ZWILLING » (05.12, propriétaire, M10 09:37Z/09:38Z) — clé `zwilling:mein_zwilling_1205`, effective
 *  seulement avec `tagesbericht:modul`. AUS (absente, « aus », autre valeur, carte illisible) : le menu d'hier, LE MÊME tableau,
 *  la même repeinte. AN : la vue `mein_zwilling` pour tout profil Büro, entrée « Mein digitaler Zwilling ». Le serveur filtre
 *  (tagesbericht_mein_zwilling_lesen, 20261205112300). Fiche : docs/schalter/zwilling-mein-zwilling-1205.md. */
export const MEIN_ZWILLING_ANSICHT = "mein_zwilling";
export const MEIN_ZWILLING_SCHALTER = "zwilling:mein_zwilling_1205";
export const MENUE_EINTRAG_MEIN_ZWILLING = "Mein digitaler Zwilling";
/** Z1 ÉTAPE 7 (13.12) — l'entrée « Regler » (clé `zwilling:regler_1213`) : Geschäftsführung et Administrator seulement,
 *  dans le groupe du module. AUS (absente, « aus », autre valeur, carte illisible) : le même menu, le même tableau. Le
 *  serveur garde ses portes (zwilling_regler_garde). */
export const REGLER_ANSICHT = "zwilling_regler";
export const REGLER_SCHALTER = "zwilling:regler_1213";
export const MENUE_EINTRAG_REGLER = "Regler";
export function reglerMenueAn(drole) {
  try { return (drole === "chefin" || drole === "master" || steuerungLesbar(drole)) && schalterAn(REGLER_SCHALTER) === true; } catch { return false; }   // nav:zwilling_modul_1224 (ordre du Chef, 24.12.) : chaque profil du bureau voit la Steuerung de ses Bereiche ; régler reste jugé par le serveur
}
export function meinZwillingAn() {
  try { return tagesberichtAn() && schalterAn(MEIN_ZWILLING_SCHALTER) === true; } catch { return false; }
}
/** HOTFIX 05.12 (propriétaire, via M3 18:15Z) — « Mein Zwilling premium » : clé client `ui:mein_zwilling_premium_1205`.
 *  AUS (absente, « aus », toute autre valeur, carte illisible) = l'écran de la prod à l'octet. AN : en-tête sobre avec la
 *  date, une seule carte calme quand rien n'est en cours, seuls les domaines non vides en carte, Vertretung compacte.
 *  Rendu seul : aucune RPC, aucun droit, aucune vue. Lue au rendu (comme ui:ressort_zwilling_1205), sans bit de repeinte.
 *  Fiche : docs/schalter/ui-mein-zwilling-premium-1205.md. */
export const MEIN_ZWILLING_PREMIUM_SCHALTER = "ui:mein_zwilling_premium_1205";
export function meinZwillingPremiumAn() {
  try { return schalterAn(MEIN_ZWILLING_PREMIUM_SCHALTER) === true; } catch { return false; }
}
/** M3-DF (08.12) — « Mein digitaler Zwilling » : les étapes reçues par un PROFIL ou une PARTIE (lots 1 et 2), clé
 *  `zwilling:mein_profil_schritte_1208` (serveur ET client ; seule la valeur exacte « an » allume, toute erreur = AUS).
 *  AN : le serveur ajoute à « Meine Schritte » les étapes de mon profil / de mes parties (20261208021500) ; l'écran les montre
 *  aussi sans fonction ce jour, et monte le bloc « Vom Netz gestartete Schritte » (étapes du moteur, profil compris) sous
 *  `zwilling:schritt_ende_1204`. AUS : l'écran d'hier. Fiche : docs/schalter/zwilling-mein-profil-schritte-1208.md. */
export const MEIN_PROFIL_SCHRITTE_SCHALTER = "zwilling:mein_profil_schritte_1208";
export function meinProfilSchritteAn() {
  try { return schalterAn(MEIN_PROFIL_SCHRITTE_SCHALTER) === true; } catch { return false; }
}
/** M3 hotfix (08.12) — « Mein digitaler Zwilling · Fokus » : clé `zwilling:mein_fokus_1208` (serveur ET client ; seule la
 *  valeur exacte « an » allume, toute erreur = AUS). AN : le serveur ne rend plus, sous « Vom Netz gestartete Schritte », que les
 *  étapes des fonctions DU JOUR de la personne (titulaire ou remplaçant D1), de son profil ou de ses parties (20261208034000) ;
 *  l'écran prend toute la largeur, compte ce qu'il liste (tuiles), cartes par Vorgang triées par Frist. AUS : l'écran d'avant.
 *  Fiche : docs/schalter/zwilling-mein-fokus-1208.md. */
export const MEIN_FOKUS_SCHALTER = "zwilling:mein_fokus_1208";
export function meinFokusAn() {
  try { return schalterAn(MEIN_FOKUS_SCHALTER) === true; } catch { return false; }
}
/** Z1 HOTFIX 2 (13.12) — « Was bei dir liegt » ultra premium : clé `zwilling:fokus_premium_1213` (client ; seule la valeur exacte
 *  « an » allume, toute erreur = AUS ; ne vaut que sous zwilling:mein_fokus_1208). AN : groupé par urgence, une carte par étape
 *  qui dit pourquoi, grille sans trous. AUS : l'écran Fokus d'hier. Fiche : docs/schalter/zwilling-fokus-premium-1213.md. */
export const FOKUS_PREMIUM_SCHALTER = "zwilling:fokus_premium_1213";
export function fokusPremiumAn() {
  try { return schalterAn(FOKUS_PREMIUM_SCHALTER) === true; } catch { return false; }
}

/** Le module est-il allumé ? Sans carte (démo sans carte, banc, carte pas encore lue, lecteur en panne) : éteint. */
export function tagesberichtAn() {
  try { return schalterAn(TAGESBERICHT_SCHALTER) === true; } catch { return false; }
}

/** Lot 5 : la clé propre du stand est-elle allumée ? (seule, elle n'ouvre rien : il faut aussi la clé du module) */
export function tagesberichtErinnerungAn() {
  try { return schalterAn(ERINNERUNG_SCHALTER) === true; } catch { return false; }
}

/** A+2 : la clé propre du Datenschutz (fiche docs/schalter/tagesbericht-datenschutz.md). */
export const DATENSCHUTZ_SCHALTER = "tagesbericht:datenschutz";

/** A+2 : Datenschutzhinweis, « Meine Daten » et « Schwärzen » sont-ils allumés ? Il faut les DEUX clés
 *  (`tagesbericht:modul` ET `tagesbericht:datenschutz`) ; sans carte, carte illisible ou lecteur en panne : faux. */
export function tagesberichtDatenschutzAn() {
  try { return tagesberichtAn() && schalterAn(DATENSCHUTZ_SCHALTER) === true; } catch { return false; }
}

/** A+2b r5 (verdict TB.2, concept v7) : la clé propre de la SAISIE des Angaben Art. 13 par la leitung (fiche
 *  docs/schalter/tagesbericht-datenschutz_angaben.md) — client seul. Ordre : datenschutz_angaben « an » → la GF saisit →
 *  sonde vollstaendig = true → tagesbericht:datenschutz « an » (la carte et le Tor côté employés). */
export const DATENSCHUTZ_ANGABEN_SCHALTER = "tagesbericht:datenschutz_angaben";

/** L'éditeur HinweisAngaben (Stamm) est-il allumé ? module ET tagesbericht:datenschutz_angaben ; sinon (carte illisible
 *  ou lecteur en panne compris) : faux. */
export function tagesberichtDatenschutzAngabenAn() {
  try { return tagesberichtAn() && schalterAn(DATENSCHUTZ_ANGABEN_SCHALTER) === true; } catch { return false; }
}

/** F1 : la clé propre de la saisie éclair (fiche docs/schalter/tagesbericht-schnell.md). */
export const SCHNELL_SCHALTER = "tagesbericht:schnell";

/** F1 : la saisie éclair est-elle allumée ? Il faut les DEUX clés (`tagesbericht:modul` ET `tagesbericht:schnell`) ;
 *  sans carte, carte illisible ou lecteur en panne : faux. */
export function tagesberichtSchnellAn() {
  try { return tagesberichtAn() && schalterAn(SCHNELL_SCHALTER) === true; } catch { return false; }
}

/** G3 (Lernen, concept v7 §4 G) : la clé propre `tagesbericht:lernen` (fiche docs/schalter/tagesbericht-lernen.md). */
export const LERNEN_SCHALTER = "tagesbericht:lernen";
/** G3 : le droit de décider des propositions (20261125230000 ; standard master + chefin). Jugé par le serveur seul
 *  (tagesbericht_lernen_konto, hat_recht_fuer) ; le client ne le lit pas, il suit `darf_entscheiden`. */
export const LERNEN_RECHT = "sonder.tagesbericht_lernen_entscheiden";

/** G3 : l'onglet « Vorschläge » de « Tagesberichte · Team » (propositions de tâches fixes, GF seule pour décider)
 *  est-il allumé ? Il faut les DEUX clés (`tagesbericht:modul` ET `tagesbericht:lernen`) ; sans carte, carte
 *  illisible ou lecteur en panne : faux. Aucune vue neuve, aucun menu, aucun droit : l'écran d'hier sinon. */
export function tagesberichtLernenAn() {
  try { return tagesberichtAn() && schalterAn(LERNEN_SCHALTER) === true; } catch { return false; }
}

/** D2 : la clé propre de l'étape D (fiche docs/schalter/tagesbericht-vertretung.md, posée avec D1). */
export const VERTRETUNG_SCHALTER = "tagesbericht:vertretung";

/** D2 : fenêtre d'absence, rangs, « Kann nicht vertreten » et Vertretungsplan sont-ils allumés ? Il faut les DEUX clés
 *  (`tagesbericht:modul` ET `tagesbericht:vertretung`) ; sans carte, carte illisible ou lecteur en panne : faux. */
export function tagesberichtVertretungAn() {
  try { return tagesberichtAn() && schalterAn(VERTRETUNG_SCHALTER) === true; } catch { return false; }
}

/** C1 (Stufe C, Wochenvorrat, concept v7 §4 « C ») : la clé propre `tagesbericht:vorrat` (fiche
 *  docs/schalter/tagesbericht-vorrat.md). Aucune vue, aucun menu, aucun droit : seulement le bloc « Wochenvorrat »
 *  de l'onglet KW de « Mein Tagesbericht ». */
export const VORRAT_SCHALTER = "tagesbericht:vorrat";

/** C1 : le Wochenvorrat est-il allumé ? Il faut les DEUX clés (`tagesbericht:modul` ET `tagesbericht:vorrat`) ;
 *  sans carte, carte illisible ou lecteur en panne : faux — « Mein Tagesbericht » d'hier, au bit près. */
export function tagesberichtVorratAn() {
  try { return tagesberichtAn() && schalterAn(VORRAT_SCHALTER) === true; } catch { return false; }
}

/** G1 (Auftrag) : la clé propre `tagesbericht:auftrag` (fiche docs/schalter/tagesbericht-auftrag.md). */
export const AUFTRAG_SCHALTER = "tagesbericht:auftrag";

/** G1 : les Aufträge (bloc « Aufträge » du jour, onglet « Aufträge » de la leitung) sont-ils allumés ? Il faut les
 *  DEUX clés (`tagesbericht:modul` ET `tagesbericht:auftrag`) ; sans carte, carte illisible ou lecteur en panne : faux.
 *  Faux : aucun écran ne change, aucune requête ne part, aucun todo n'est écrit. */
export function tagesberichtAuftragAn() {
  try { return tagesberichtAn() && schalterAn(AUFTRAG_SCHALTER) === true; } catch { return false; }
}

/** F2 (concept v7 §4 F2+) : la clé propre du Vorschlag (fiche docs/schalter/tagesbericht-vorschlag.md). */
export const VORSCHLAG_SCHALTER = "tagesbericht:vorschlag";

/** F2 : le panneau « Aus dem Cockpit » et la marque « aus Vorschlag » sont-ils allumés ? Il faut les DEUX clés
 *  (`tagesbericht:modul` ET `tagesbericht:vorschlag`) ; sans carte, carte illisible ou lecteur en panne : faux.
 *  F2b (compteur du profil de paie) est SUPPRIMÉ (décision du propriétaire, P2 NON) : aucune sous-clé. */
export function tagesberichtVorschlagAn() {
  try { return tagesberichtAn() && schalterAn(VORSCHLAG_SCHALTER) === true; } catch { return false; }
}

/** 403 de tagesbericht_herkunft_lesen (M3 h403, 29.11) : le Vorschlag est au BÜRO seul — le serveur
 *  (tagesbericht_vorschlag_konto) refuse la Leitung (sonder.vollzugriff, le même droit qu'ici) et tout compte sans
 *  profil (42501). « Mein Tagesbericht » ne monte donc le Vorschlag (HerkunftQuelle, le panneau) que pour un profil du
 *  bureau qui n'est pas la Leitung : les autres n'appellent rien pour rien. Clé AUS : faux, comme hier. */
export function vorschlagFuerProfil(drole) {
  try { return istProfil(drole) === true && istAdmin(drole) !== true && tagesberichtVorschlagAn() === true; } catch { return false; }
}

/** F3 (concept v7 §4 F2+, Q7) : la carte du soir de Josan dans « Mein Tagesbericht » (fiche docs/schalter/tagesbericht-josan.md).
 *  Clé CLIENT seule (aucune migration). Josan PROPOSE, la personne valide : aucune porte d'écriture. */
export const JOSAN_SCHALTER = "tagesbericht:josan";
/** F4 : la dictée sur l'appareil, par champ (fiche docs/schalter/tagesbericht-diktat.md). Clé CLIENT seule. */
export const DIKTAT_SCHALTER = "tagesbericht:diktat";

/** F3 : la carte du soir est-elle allumée ? Il faut les DEUX clés (`tagesbericht:modul` ET `tagesbericht:josan`). */
export function tagesberichtJosanAn() {
  try { return tagesberichtAn() && schalterAn(JOSAN_SCHALTER) === true; } catch { return false; }
}

/** F4 : la dictée est-elle allumée ? Il faut les DEUX clés ; le micro exige EN PLUS la reconnaissance sur l'appareil
 *  (diktat.js) et l'accord de la personne sur cet appareil. */
export function tagesberichtDiktatAn() {
  try { return tagesberichtAn() && schalterAn(DIKTAT_SCHALTER) === true; } catch { return false; }
}

/** F4b : la dictée EN LIGNE du navigateur, en repli quand la reconnaissance locale n'est pas prête (décision de la GF du
 *  27.11.2026 ; fiche docs/schalter/tagesbericht-diktat-online.md). Clé CLIENT seule, éteinte par défaut. */
export const DIKTAT_ONLINE_SCHALTER = "tagesbericht:diktat_online";

/** F4b : il faut les TROIS clés (`tagesbericht:modul`, `tagesbericht:diktat`, `tagesbericht:diktat_online`). */
export function tagesberichtDiktatOnlineAn() {
  try { return tagesberichtDiktatAn() && schalterAn(DIKTAT_ONLINE_SCHALTER) === true; } catch { return false; }
}

/** D4 : la clé propre de l'Übergabe (fiche docs/schalter/tagesbericht-uebergabe.md, migration 20261125320000). */
export const UEBERGABE_SCHALTER = "tagesbericht:uebergabe";

/** D4 : l'Übergabe est-elle allumée ? Il faut les TROIS clés : `tagesbericht:modul`, `tagesbericht:vertretung` (D1 :
 *  sans elle, aucune fenêtre d'absence n'existe ; le nom est écrit EN LITTÉRAL ici pour ne pas dépendre de D2) ET
 *  `tagesbericht:uebergabe` ; sans carte, carte illisible ou lecteur en panne : faux. */
export function tagesberichtUebergabeAn() {
  try {
    return tagesberichtAn() && schalterAn("tagesbericht:vertretung") === true && schalterAn(UEBERGABE_SCHALTER) === true;
  } catch { return false; }
}

/** D4 · Konzept-Rest B : la clé propre de « Gelesen und übernommen » (fiche docs/schalter/tagesbericht-uebergabe_quittung.md,
 *  migration 20261126230000). */
export const UEBERGABE_QUITTUNG_SCHALTER = "tagesbericht:uebergabe_quittung";

/** « Gelesen und übernommen » est-il allumé ? Il faut les clés de D4 (module, vertretung, uebergabe) ET
 *  `tagesbericht:uebergabe_quittung` ; sans carte, carte illisible ou lecteur en panne : faux. */
export function tagesberichtUebergabeQuittungAn() {
  try { return tagesberichtUebergabeAn() && schalterAn(UEBERGABE_QUITTUNG_SCHALTER) === true; } catch { return false; }
}

/** D4 · Konzept-Rest B : la clé propre de la Rückgabe-Notiz (fiche docs/schalter/tagesbericht-rueckgabe.md, migration
 *  20261126230000) — séparée de « Gelesen ». */
export const RUECKGABE_SCHALTER = "tagesbericht:rueckgabe";

/** La Rückgabe-Notiz est-elle allumée ? Il faut `tagesbericht:modul`, `tagesbericht:vertretung` (une fenêtre n'existe
 *  que sous D1 ; nom EN LITTÉRAL comme tagesberichtUebergabeAn) ET `tagesbericht:rueckgabe` ; sinon : faux. */
export function tagesberichtRueckgabeAn() {
  try {
    return tagesberichtAn() && schalterAn("tagesbericht:vertretung") === true && schalterAn(RUECKGABE_SCHALTER) === true;
  } catch { return false; }
}

/** Lot 5 : le profil peut-il ouvrir « Tagesbericht · Stand » ? Leitung (sonder.vollzugriff) ou sonder.tagesbericht_stand. */
export function darfTagesberichtStand(drole) {
  try {
    if (!istProfil(drole)) return false;
    // le nom EN LITTÉRAL : le banc w4-rechte-listen-gleich-katalog compare cette liste de repli au standard du catalogue
    return istAdmin(drole) === true || rechtOderStandard("sonder.tagesbericht_stand", drole, STAND_STANDARD) === true;
  } catch { return false; }
}

/**
 * `drole` est-il le profil PRINCIPAL du compte ? Le principal est `profiles.drole` (account.drole) ;
 * un compte sans `drole` connu prend le premier de sa liste (`droleListe`). Faux pour un compte qui
 * n'est pas un compte bureau (role ≠ "disposition"), pour ce qui n'est pas un profil, et sans compte.
 */
export function istHauptprofil(account, drole) {
  try {
    if (!account || typeof account !== "object" || !istProfil(drole)) return false;
    if (account.role != null && account.role !== "disposition") return false;
    const haupt = istProfil(account.drole) ? account.drole : droleListe(account)[0];
    return haupt === drole;
  } catch { return false; }
}

/**
 * Le menu (liste des vues permises) d'un profil, module compris quand la clé est allumée.
 * Éteinte, ou rien à ajouter : le tableau REÇU, le même. Chaque vue n'entre qu'une fois (rejeu).
 */
export function tagesberichtMenue(menu, drole, { istHauptprofil: haupt = false, istLeitung = false, darfStand = false } = {}) {
  if (!Array.isArray(menu) || !tagesberichtAn() || !istProfil(drole)) return menu;
  const neu = [];
  if (haupt === true && !(drole === "chefin" && hotfixAnzeigeAn()) && !menu.includes(TAGESBERICHT_ANSICHT)) neu.push(TAGESBERICHT_ANSICHT);   // HOTFIX 14.12 ⑤ (hotfix:anzeige_1214) : la Geschäftsführung n'écrit pas de Tagesbericht (serveur : 20261127110000) — plus de « Mein Tagesbericht » à son menu ; « Tagesberichte Team » (lecture, Leitung) reste
  if (istLeitung === true && !menu.includes(TEAM_ANSICHT)) neu.push(TEAM_ANSICHT);
  // lot 5 : le stand, sous la clé propre en plus (darfStand = darfTagesberichtStand(drole), jugé par l'appelant)
  if (darfStand === true && tagesberichtErinnerungAn() && !menu.includes(STAND_ANSICHT)) neu.push(STAND_ANSICHT);
  if (meinZwillingAn() && !menu.includes(MEIN_ZWILLING_ANSICHT)) neu.push(MEIN_ZWILLING_ANSICHT);   // Mein digitaler Zwilling : tout profil Büro (AUS : rien)
  if (reglerMenueAn(drole) && !menu.includes(REGLER_ANSICHT)) neu.push(REGLER_ANSICHT);   // Z1 étape 7 : chefin, master (AUS : rien)
  return neu.length ? [...menu, ...neu] : menu;
}

const hatKonto = (g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === "konto");
const hatEintrag = (nav, v) => nav.some((g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === v));

/**
 * Le menu peint, avec le groupe du module quand la clé est allumée et qu'une de ses vues est permise.
 * Sa place : juste AVANT « Mein Konto », qui reste le dernier point du menu (comme la
 * Projektierung) ; sans « Mein Konto », le groupe vient en dernier. Rien à peindre, ou déjà
 * peint (rejeu) : le tableau REÇU, le même.
 */
export function tagesberichtNav(nav, allow, icon) { return navPremium(tagesberichtNavRoh(nav, allow, icon)); }   // hotfix 14.12 : clé nav:ordnung_premium_1214 — AN, le menu rangé (Cockpit en tête) ; AUS, le tableau d'hier, le même
function tagesberichtNavRoh(nav, allow, icon) {
  if (!Array.isArray(nav) || !Array.isArray(allow) || !tagesberichtAn()) return nav;
  const eintraege = [];
  if (allow.includes(TAGESBERICHT_ANSICHT) && !hatEintrag(nav, TAGESBERICHT_ANSICHT)) eintraege.push([TAGESBERICHT_ANSICHT, MENUE_EINTRAG, icon]);
  if (allow.includes(MEIN_ZWILLING_ANSICHT) && meinZwillingAn() && !hatEintrag(nav, MEIN_ZWILLING_ANSICHT)) eintraege.push([MEIN_ZWILLING_ANSICHT, MENUE_EINTRAG_MEIN_ZWILLING, icon]);   // AUS : jamais
  if (allow.includes(REGLER_ANSICHT) && !hatEintrag(nav, REGLER_ANSICHT)) { let an = false; try { an = schalterAn(REGLER_SCHALTER) === true; } catch { an = false; } if (an) eintraege.push(allow.includes(TEAM_ANSICHT) ? [REGLER_ANSICHT, MENUE_EINTRAG_REGLER, icon] : [REGLER_ANSICHT, MENUE_EINTRAG_REGLER, icon, NUR_REITER]); }   // Z1 étape 7 (AUS : jamais)
  if (allow.includes(TEAM_ANSICHT) && !hatEintrag(nav, TEAM_ANSICHT)) eintraege.push([TEAM_ANSICHT, ressortZwillingAn() ? ZWILLING_TITEL : MENUE_EINTRAG_TEAM, icon]);   // hotfix 05.12 : AUS, la chaîne d'hier
  // M8 design3 (demande de la gérante, clé tagesbericht:design SEULEMENT) : « Stand » est déjà un onglet de la rangée de
  //  Tagesberichte Team (même condition : tagesbericht:erinnerung) — un compte qui a AUSSI la vue Team n'a plus l'entrée
  //  latérale en double. Stand sans Team : l'entrée reste (son seul accès). La vue reste permise (allow, tagesberichtMenue
  //  inchangés) : l'onglet Team et un lien direct y mènent. Clé AUS : l'expression d'hier.
  let standDoppelt = false;
  try { standDoppelt = allow.includes(TEAM_ANSICHT) && tagesberichtDesignAn() === true; } catch { standDoppelt = false; }
  if (!standDoppelt && allow.includes(STAND_ANSICHT) && tagesberichtErinnerungAn() && !hatEintrag(nav, STAND_ANSICHT)) eintraege.push([STAND_ANSICHT, MENUE_EINTRAG_STAND, icon]);
  if (!eintraege.length) return nav;
  // Hotfix 06.12 (propriétaire) — clé ui:zwilling_menue_oben_1206 : le groupe EN PREMIER, dans l'ordre Digitaler Zwilling
  //  (vue Team), Mein digitaler Zwilling, Mein Tagesbericht, Stand ; mêmes entrées, mêmes conditions. AUS : la place d'hier.
  if (zwillingMenueObenAn() === true) {   // lecteur gardé (try/catch dans zwillingMenueObenAn) : sans carte, faux
    const rang = [TEAM_ANSICHT, MEIN_ZWILLING_ANSICHT, REGLER_ANSICHT, TAGESBERICHT_ANSICHT, STAND_ANSICHT];
    return [[MENUE_GRUPPE, eintraege.slice().sort((a, b) => rang.indexOf(a[0]) - rang.indexOf(b[0]))], ...nav];
  }
  const gruppe = [MENUE_GRUPPE, eintraege];
  const k = nav.findIndex(hatKonto);
  return k === -1 ? [...nav, gruppe] : [...nav.slice(0, k), gruppe, ...nav.slice(k)];
}

/** La carte arrive après le premier rendu : la coque est prévenue une fois, quand la première
 *  lecture a répondu (`konfigWarten`, la même source que useProjektierungSchalter). Ensuite,
 *  chaque rendu relit la clé. Le nettoyage coupe l'annonce d'une lecture encore en vol. */
export function tagesberichtKartenAnkunft(melden) {
  let lebt = true;
  tagesberichtAn();   // lance la lecture de la carte si personne ne l'a fait
  try {
    const warten = konfigWarten();
    if (warten) Promise.resolve(warten).then(() => { if (lebt) melden(); }, () => {});
  } catch { /* lecteur indisponible : éteint */ }
  return () => { lebt = false; };
}

/** L'instantané des clés du module, pour la repeinte : 0 = module AUS, 1 = module seul, 2 = module ET
 *  tagesbericht:erinnerung (lot 5) ; D (intégration) : + 2 quand tagesbericht:vertretung est aussi allumée (3, 4).
 *  Un nombre : useSyncExternalStore le compare par valeur ; il change quand SEULE une clé propre bascule, et la coque
 *  repeint (l'entrée « Tagesbericht · Stand » paraît ou part ; l'onglet « Vertretung » et « Meine Vertretung »
 *  paraissent ou partent). Clé vertretung AUS : 0, 1, 2 comme hier. */
export function tagesberichtSchalterStand() {
  if (!tagesberichtAn()) return 0;
  // k97p n° 12 (TB.2) : les clés des étapes B, E et D3 repeignent aussi la coque ; elles ajoutent des bits AU-DESSUS
  // de 2, donc toutes absentes = les valeurs d'hier (1 ou 2), au chiffre près. Fonctions déclarées plus bas (hoistées).
  // Bits : 4 dialog, 8 ziele, 16 vertretung (intégration D : l'onglet « Vertretung » repeint quand SEULE sa clé bascule).
  const etapen = (an, bit) => { try { return an() === true ? bit : 0; } catch { return 0; } };
  return (tagesberichtErinnerungAn() ? 2 : 1)
    + etapen(() => tagesberichtDialogAn(), 4) + etapen(() => tagesberichtZieleAn(), 8) + etapen(() => tagesberichtVertretungAn(), 16)
    + etapen(() => meinZwillingAn(), 32)
    + etapen(() => zwillingMenueObenAn(), 64)
    + etapen(() => navOrdnungAn(), 128);   // hotfix 14.12 : bit 128, la barre rangée repeint (AUS : 0, la valeur d'hier)   // hotfix 06.12 : bit 64, le groupe en tête repeint (AUS : 0)   // Mein digitaler Zwilling : bit 32 (AUS : 0, la valeur d'hier)
}

/** À appeler dans la coque, à côté de useProjektierungSchalter : repeint le menu quand la carte
 *  est lue et que l'une des deux clés change d'état (tagesbericht:modul, et depuis le lot 5
 *  tagesbericht:erinnerung). Rend toujours « le module est-il allumé » (booléen, comme avant) ;
 *  clé du module AUS : false, et rien ne se repeint tant qu'elle le reste. */
export function useTagesberichtSchalter() {
  useZwillingVerteilung(); useZwillingZustand();   // Z1 (13.12) : le catalogue du Zwilling se lit dans la coque (clé zwilling:katalog_verteilung_1213 ; AUS : rien lu, rien repeint)
  return useSyncExternalStore(tagesberichtKartenAnkunft, tagesberichtSchalterStand, tagesberichtSchalterStand) !== 0;
}

// ---- B · Dialog (étape B, 20261125220000) ----
//  La clé PROPRE `tagesbericht:dialog`, lue EN PLUS de `tagesbericht:modul`. Aucune vue neuve, aucun menu neuf :
//  les écrans du dialogue se montent DANS « Mein Tagesbericht » et « Tagesberichte · Team ». AUS (l'une ou l'autre
//  absente) : rien n'est monté, les deux écrans d'hier au bit près.
export const DIALOG_SCHALTER_KEY = "tagesbericht:dialog";
/** Le dialogue est-il allumé ? (module ET clé propre ; sans carte : éteint) */
export function tagesberichtDialogAn() {
  try { return tagesberichtAn() && schalterAn(DIALOG_SCHALTER_KEY) === true; } catch { return false; }
}

// ============================================================
//  SECTION E · ZIELE (étape E1–E3, 25.11.2026) — clé PROPRE `tagesbericht:ziele`, effective seulement avec
//  `tagesbericht:modul`. Absente (ou autre valeur que "an") : Mein Tagesbericht, la carte de tâche, le
//  Status-Spiegel et Tagesberichte Team d'hier, LES MÊMES objets. Le serveur juge de toute façon (42501).
// ============================================================
export { ZIELE_SCHALTER } from "./ziele.js";

/** E : la clé des Ziele est-elle allumée (avec le module) ? Sans carte : éteint. */
export function tagesberichtZieleAn() {
  try { return tagesberichtAn() && schalterAn("tagesbericht:ziele") === true; } catch { return false; }
}

/** G2 (Ablauf, chaînes de fonctions) : la clé propre (fiche docs/schalter/tagesbericht-ablauf.md). */
export const ABLAUF_SCHALTER = "tagesbericht:ablauf";

/** G2 : l'onglet « Abläufe » (leitung) et « Meine Ablauf-Schritte » (bureau) sont-ils allumés ? Il faut les DEUX clés
 *  (`tagesbericht:modul` ET `tagesbericht:ablauf`) ; sans carte, carte illisible ou lecteur en panne : faux. */
export function tagesberichtAblaufAn() {
  try { return tagesberichtAn() && schalterAn(ABLAUF_SCHALTER) === true; } catch { return false; }
}

/** NETZ (GO de M3, 29.11) : « Vorschläge des Netzes » — la clé propre `tagesbericht:netz`, effective seulement avec
 *  le module ET `tagesbericht:ablauf` (une proposition ouvre un Ablauf). Absente : les écrans d'hier, rien de monté.
 *  Le serveur juge de toute façon (tagesbericht_netz_an : 42501). */
export const NETZ_SCHALTER = "tagesbericht:netz";
export function tagesberichtNetzAn() {
  try { return tagesberichtAblaufAn() && schalterAn(NETZ_SCHALTER) === true; } catch { return false; }
}

/** Remarque 2 (M3 t26p) : « Mein Tagesbericht » ne monte les propositions que pour un profil du bureau (Büro, ou la
 *  Leitung qui lit son propre rapport). Un compte sans profil (le serveur le refuse : 42501) ne lit rien pour rien. */
export function netzFuerProfil(drole) {
  try { return istProfil(drole) === true && tagesberichtNetzAn(); } catch { return false; }
}

// ============================================================
//  SECTION E4 · ZIELGESPRÄCH (25.11.2026) — clé PROPRE `tagesbericht:zielgespraech`, effective seulement avec
//  `tagesbericht:modul` ET `tagesbericht:ziele`. Absente (ou autre valeur que "an") : Mein Tagesbericht et l'onglet
//  « Ziele » d'hier, rien de monté. Le serveur juge de toute façon (42501). Fiche : docs/schalter/tagesbericht-zielgespraech.md.
// ============================================================
export { ZIELGESPRAECH_SCHALTER } from "./zielgespraech.js";

/** E4 : le Zielgespräch est-il allumé (module ET Ziele ET clé propre) ? Sans carte : éteint. */
export function tagesberichtZielgespraechAn() {
  try { return tagesberichtZieleAn() && schalterAn("tagesbericht:zielgespraech") === true; } catch { return false; }
}

// ============================================================
//  DESIGN TB.2 (25.11.2026, après la prod des étapes 1 et 2) — clé PROPRE `tagesbericht:design`, client seul.
//  Effective seulement avec `tagesbericht:modul`. AUS (absente, "aus", autre valeur, carte illisible) : les écrans
//  d'hier, les MÊMES objets. AN : décisions de design TB.2 (travail/TB.2/design/DECISIONS.md) — n° 4 : l'ordre des
//  onglets Team (Stamm en dernier) et l'onglet G3 nommé « Lernen ». Fiche : docs/schalter/tagesbericht-design.md.
// ============================================================
export const DESIGN_SCHALTER = "tagesbericht:design";

/** Design TB.2 : allumé (module ET clé propre) ? Sans carte : éteint. */
export function tagesberichtDesignAn() {
  try { return tagesberichtAn() && schalterAn(DESIGN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  KOMPAKT (26.11.2026, demande de la propriétaire) — clé PROPRE `tagesbericht:kompakt`, client ET serveur
//  (migration 20261126100000), effective seulement avec `tagesbericht:modul`. AUS (absente, "aus", autre valeur,
//  carte illisible) : la saisie d'hier aux mêmes octets. AN : chaque Aufgabe n'a plus que « Erledigt » (un Geplant ou
//  un Zielbezug DÉJÀ écrit reste montré), Bezug zu Ziel et Hindernis ne sont plus proposés, et UN « Geplant » pour
//  tout le jour se saisit à la fin du Tagesbericht (tagesbericht_tage.geplant). Fiche : docs/schalter/tagesbericht-kompakt.md.
// ============================================================
export const KOMPAKT_SCHALTER = "tagesbericht:kompakt";

/** Kompakt : allumé (module ET clé propre) ? Sans carte : éteint. */
export function tagesberichtKompaktAn() {
  try { return tagesberichtAn() && schalterAn(KOMPAKT_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  D5 · FRISTEN (26.11.2026, migration 20261126120000) — clé PROPRE `tagesbericht:fristen`, effective seulement avec
//  `tagesbericht:modul`. AUS (absente, "aus", autre valeur, carte illisible) : aucun écran ne change (TagEditor,
//  StammEditor et le Cockpit d'hier, mêmes octets), aucune requête ne part ; le serveur refuse de toute façon (42501).
//  Aucun droit neuf, aucune vue, aucun menu. Fiche : docs/schalter/tagesbericht-fristen.md.
// ============================================================
export const FRISTEN_SCHALTER = "tagesbericht:fristen";

/** D5 : les Fristen sont-elles allumées (module ET clé propre) ? Sans carte : éteint. */
export function tagesberichtFristenAn() {
  try { return tagesberichtAn() && schalterAn(FRISTEN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  TERMIN DU ZIELGESPRÄCH (26.11.2026, concept v7 §4 « B » : « Termin du fil à deux déjà au serveur, titre neutre ») —
//  clé PROPRE `tagesbericht:zielgespraech_termin`, client seul, distincte de `tagesbericht:zielgespraech` (déjà AN en
//  prod : rien ne change au deploy). Effective seulement avec la chaîne du Zielgespräch (module, Ziele, Zielgespräch).
//  AUS : la carte du Zielgespräch d'hier, aux mêmes octets. Fiche : docs/schalter/tagesbericht-zielgespraech_termin.md.
// ============================================================
export const ZIELGESPRAECH_TERMIN_SCHALTER = "tagesbericht:zielgespraech_termin";

/** « Termin vorschlagen » allumé (Zielgespräch ET clé propre) ? Sans carte : éteint. */
export function tagesberichtZielgespraechTerminAn() {
  try { return tagesberichtZielgespraechAn() && schalterAn(ZIELGESPRAECH_TERMIN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  C4 · MOINS DE CLOCHES (26.11.2026, concept v7 §4 « C », T2 §2.4) — clé PROPRE `tagesbericht:vorrat_ruhe`, lue aussi
//  par le serveur (tagesbericht_vorrat_ruhe, 20261126110000). Effective seulement avec `tagesbericht:vorrat`.
//  AUS : les cloches et les Vorschläge d'hier, les mêmes objets. Fiche : docs/schalter/tagesbericht-vorrat_ruhe.md.
// ============================================================
export const VORRAT_RUHE_SCHALTER = "tagesbericht:vorrat_ruhe";

/** C4 allumé (Wochenvorrat ET clé propre) ? Sans carte : éteint. */
export function tagesberichtVorratRuheAn() {
  try { return tagesberichtVorratAn() && schalterAn(VORRAT_RUHE_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  C1-d · SIGNALE (26.11.2026, concept v7 §4 C, axe T2 §3/§4.3) — clé PROPRE `tagesbericht:signale`, client seul,
//  effective seulement avec `tagesbericht:modul`. AUS (absente, "aus", autre valeur, carte illisible) : le Stamm et le
//  Cockpit d'hier aux mêmes octets, aucune écriture. AN : la section « Signale » du Stamm (la GF valide et modifie la
//  table signal → fonction → tâche par l'op « signal » EXISTANTE ; rien n'est écrit sans son clic) et la tuile
//  « Signale je Funktion » du Cockpit (par fonction, jamais par personne). Aucune migration, aucun droit neuf.
//  Fiche : docs/schalter/tagesbericht-signale.md.
// ============================================================
export const SIGNALE_SCHALTER = "tagesbericht:signale";

/** C1-d : le référentiel « Signale » et sa tuile sont-ils allumés (module ET clé propre) ? Sans carte : éteint. */
export function tagesberichtSignaleAn() {
  try { return tagesberichtAn() && schalterAn(SIGNALE_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  D1 · UNGEDECKT (26.11.2026, audit TB.2 n° 1 ; R1 du k97p konzept-a, décision M8) — clé PROPRE `tagesbericht:ungedeckt`,
//  client seul. La tuile « Ungedeckte Funktionen » du Cockpit n'agit qu'avec `tagesbericht:modul`, `tagesbericht:vertretung`
//  ET `tagesbericht:design` ET sa clé. L'une absente (ou "aus", autre valeur, carte illisible) : faux — le Cockpit d'hier
//  aux mêmes octets, aucune requête. Fiche : docs/schalter/tagesbericht-ungedeckt.md.
// ============================================================
export const UNGEDECKT_SCHALTER = "tagesbericht:ungedeckt";

/** D1 : la tuile « Ungedeckt » est-elle allumée ? module, vertretung, design ET tagesbericht:ungedeckt ; sinon : faux. */
export function tagesberichtUngedecktKachelAn() {
  try {
    return tagesberichtVertretungAn() === true && tagesberichtDesignAn() === true && schalterAn(UNGEDECKT_SCHALTER) === true;
  } catch { return false; }
}

// ============================================================
//  ANHÄNGE (27.11.2026, demande de la propriétaire : « dans le Tagesbericht on doit pouvoir uploader une pièce jointe »)
//  — clé PROPRE `tagesbericht:anhang`, client ET serveur (migration 20261127120000 : bucket privé tagesbericht-anhang,
//  table tagesbericht_anhaenge, RPC tagesbericht_anhang_*). Effective seulement avec `tagesbericht:modul`. AUS (absente,
//  "aus", autre valeur, carte illisible) : TagEditor d'hier aux mêmes octets, aucun composant monté, aucune requête ; le
//  serveur refuse de toute façon (42501) et le bucket reste fermé. AN : la zone « Anhänge » en bas du jour (Mein › Tag :
//  joindre, ouvrir, retirer ; Team › Lesen › Tag : ouvrir). Aucun droit neuf, aucune vue, aucun menu.
//  Fiche : docs/schalter/tagesbericht-anhang.md.
// ============================================================
export const ANHANG_SCHALTER = "tagesbericht:anhang";

/** Anhänge : allumés (module ET clé propre) ? Sans carte : éteint. */
export function tagesberichtAnhangAn() {
  try { return tagesberichtAn() && schalterAn(ANHANG_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  HOTFIX TB-28 (28.11.2026, ordre de la propriétaire : « un tagesbericht est considéré comme envoyé lorsqu'il y a au
//  moins une case remplie ») — clé propre `tagesbericht:status_allein_1128`, client seul, EN PLUS du module. AUS
//  (absente, "aus", autre valeur, carte illisible) : TagEditor d'hier aux mêmes octets. AN : sur SON jour (ni lecture,
//  ni jour futur), un statut de TRAVAIL (ni Urlaub/Krank/Frei/Schulung, ni Feiertag) sans aucune case remplie montre
//  « Bitte füll deinen Tagesbericht aus — ein Status allein gilt nicht als abgegeben. » ; le statut part quand même.
//  Le calcul « saisi » ne change pas (logic.tagErfasst, serveur tagesbericht_tag_erfasst : un statut seul ne compte pas).
// ============================================================
export const STATUS_ALLEIN_SCHALTER = "tagesbericht:status_allein_1128";

/** HOTFIX TB-28 : la demande « Bitte füll deinen Tagesbericht aus » est-elle allumée ? (module ET clé propre) */
export function tagesberichtStatusAlleinAn() {
  try { return tagesberichtAn() && schalterAn(STATUS_ALLEIN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  M9 herkunft-mehrprofil (29.11.2026) — le 403 de tagesbericht_herkunft_lesen pour un compte À PLUSIEURS PROFILS.
//  Le serveur (tagesbericht_konto, 20261124210000) juge sonder.vollzugriff par hat_recht_fuer sur l'UNION de rollen_von
//  (profiles.rolle + drole + droles, l'interrupteur rechte_nur_aktives_profil étant absent) : un compte Büro dont UN
//  profil, même secondaire, est la Leitung reçoit 'leitung', puis 42501 de tagesbericht_vorschlag_konto. Le front ne
//  jugeait que le profil ACTIF : il montait HerkunftQuelle / useVorschlag pour rien. Ici, la même règle que
//  vorschlagFuerProfil, ET aucun profil du compte n'est la Leitung (istAdmin, le même droit sonder.vollzugriff).
//  Les profils : account.drole PLUS droleListe(account) (qui ignore drole quand droles est rempli). Sans compte : la
//  porte d'hier (vorschlagFuerProfil). Erreur : faux. Aucun droit neuf, aucune migration.
// ============================================================
/** Le Vorschlag pour ce profil actif ET ce compte : faux dès qu'un profil du compte a sonder.vollzugriff. */
export function vorschlagFuerKonto(drole, account) {
  try {
    if (vorschlagFuerProfil(drole) !== true) return false;
    if (account == null) return true;
    const profile = [account.drole, ...droleListe(account)];
    return !profile.some((d) => istProfil(d) === true && istAdmin(d) === true);
  } catch { return false; }
}

// M9 (30.11) : « Diese Woche » un lundi ne comptait AUCUN jour dû (le serveur s'arrête à hier = dimanche) : tout le
//  monde paraissait « Auf dem Laufenden », le vendredi manquant caché. Sous cette clé (AUS = comme hier), le filtre
//  devient « Letzte 7 Tage » (glissant). docs/schalter/tagesbericht-stand-letzte-7-tage-1201.md
export const STAND_SIEBEN_SCHALTER = "tagesbericht:stand_letzte_7_tage_1201";
export function tagesberichtStandSiebenAn() {
  try { return schalterAn(STAND_SIEBEN_SCHALTER) === true; } catch { return false; }
}

// M9 (01.12) : le 1er du mois, « Dieser Monat » ne comptait AUCUN jour dû (le serveur s'arrête à hier = le mois
//  précédent) : tout le monde paraissait « Auf dem Laufenden ». Sous cette clé (AUS = comme hier), le filtre prend le
//  mois d'hier (le 1er : « Letzter Monat », le mois précédent entier). docs/schalter/tagesbericht-stand-monat-erster-1201.md
export const STAND_MONAT_SCHALTER = "tagesbericht:stand_monat_erster_1201";
export function tagesberichtStandMonatAn() {
  try { return schalterAn(STAND_MONAT_SCHALTER) === true; } catch { return false; }
}

// M9 (01.12) : le poste de pilotage du réseau (concept Josan-Netz §9, Q-V) — la section « Leitstand des Netzes » dans
//  l'onglet Abläufe. Clé CLIENT seule (AUS = l'écran d'hier à l'octet, aucune requête) ; le serveur a sa propre clé
//  netz:leitstand_1201 (55000 sans elle). docs/schalter/netz-leitstand-1201.md
export const LEITSTAND_SCHALTER = "zwilling:leitstand_1201";
export function zwillingLeitstandAn() {
  try { return schalterAn(LEITSTAND_SCHALTER) === true; } catch { return false; }
}

/** STEUERUNG DES NETZES (M9, 01.12 ; concept §8) — clé CLIENT propre `zwilling:steuerung_1201`, effective seulement avec
 *  « Vorschläge des Netzes » (tagesbericht:netz). Absente : « Vorschläge des Netzes » d'hier, octet pour octet, aucun appel
 *  neuf. Le serveur juge de toute façon (netz:steuerung_1201, netz:zwilling_verlauf_1201 : 55000 ; Leitung : 42501). */
export const NETZ_STEUERUNG_SCHALTER = "zwilling:steuerung_1201";
export function netzSteuerungAn() {
  try { return tagesberichtNetzAn() && schalterAn(NETZ_STEUERUNG_SCHALTER) === true; } catch { return false; }
}

/** M9 (01.12) netz-leitung-entscheid : ENTSCHEIDUNGEN DES MOTORS — clé CLIENT propre `netz:leitung_bildschirm_1201`, effective
 *  seulement avec « Vorschläge des Netzes » (tagesbericht:netz) ; Leitung seule (l'appelant). Absente : « Vorschläge des
 *  Netzes » d'hier, octet pour octet, aucun appel neuf. Le serveur juge de toute façon (netz:leitung_entscheid_1201 : 55000 ;
 *  Leitung et netz:motor_1201 : 42501). docs/schalter/netz-leitung-entscheid-1201.md (hier : sans) */
export const NETZ_LEITUNG_SCHALTER = "netz:leitung_bildschirm_1201";
export function netzLeitungAn() {
  try { return tagesberichtNetzAn() && schalterAn(NETZ_LEITUNG_SCHALTER) === true; } catch { return false; }
}

/** M9 (02.12) netz-qe-saisie : LE BOUTON « Q-E anlegen » de l'onglet Abläufe — la clé SERVEUR `netz:qe_saisie_1202`
 *  (20261202000100), lue AUSSI par le client (même nom, comme kraftstoff:mehrere_belege_1201). Seul « an » allume ; absente,
 *  « aus » ou lecteur en panne : l'onglet d'hier, octet pour octet, aucun appel. La propriétaire clique une fois (son JWT),
 *  puis la clé repasse à « aus ». Le serveur juge de toute façon (55000 clé AUS ; 42501 hors Leitung). docs/schalter/
 *  netz-qe-saisie-1202.md (hier : sans) */
export const QE_SAISIE_SCHALTER = "netz:qe_saisie_1202";
export function qeSaisieAn() {
  try { return schalterAn(QE_SAISIE_SCHALTER) === true; } catch { return false; }
}

/** M9 (02.12) netz-echt-anwenden : le TEXTE de « Vorschläge des Netzes » suit l'état effectif du réseau (réel et automatique,
 *  lu par netz_echt_status) — clé `netz:echt_anwenden_1202` (la même que la porte serveur, ETAT-CIBLE.json), effective seulement
 *  avec « Vorschläge des Netzes » (tagesbericht:netz). Absente : le texte d'hier, octet pour octet, aucun appel neuf.
 *  docs/schalter/netz-echt-anwenden-1202.md (hier : sans) */
export const NETZ_ECHT_SCHALTER = "netz:echt_anwenden_1202";
export function netzEchtAnzeigeAn() {
  try { return tagesberichtNetzAn() && schalterAn(NETZ_ECHT_SCHALTER) === true; } catch { return false; }
}

/** M9 (02.12) netz-echt-alles : la décision « Stufe 3 für alle Abläufe, Lohn Stufe 1 » — clé `netz:echt_alles_1202` (la même que
 *  la porte serveur 20261202000520, ETAT-CIBLE.json), effective seulement avec `netzEchtAnzeigeAn()` : sous AN et si
 *  netz_echt_status() rend `alles: true`, le texte dit « tout automatique, la paie seulement proposée ». Absente : le
 *  texte d'avant, octet pour octet, aucun appel neuf. docs/schalter/netz-echt-alles-1202.md (hier : sans) */
export const NETZ_ECHT_ALLES_SCHALTER = "netz:echt_alles_1202";
export function netzEchtAllesAnzeigeAn() {
  try { return netzEchtAnzeigeAn() && schalterAn(NETZ_ECHT_ALLES_SCHALTER) === true; } catch { return false; }
}

/** M9 (02.12) netz-cockpit-1202 : LE « COCKPIT » DE L'ONGLET ABLÄUFE (Leitung) — clé CLIENT propre `netz:cockpit_1202`, lue par
 *  `schalterAn` (seul « an » allume ; absente, « aus », carte illisible ou lecteur en panne : faux). AN : en tête de l'onglet,
 *  une phrase d'état, « Wartet auf dich », « Läuft gerade », « Probleme » et de gros boutons qui appellent les RPC EXISTANTS ;
 *  tout l'écran d'aujourd'hui reste intact, replié sous « Expertenansicht ». AUS : l'onglet d'hier, octet pour octet, aucun
 *  appel neuf. Aucune migration ne la lit (aucune ligne dans ETAT-CIBLE.json). docs/schalter/netz-cockpit-1202.md (hier : sans) */
export const NETZ_COCKPIT_SCHALTER = "netz:cockpit_1202";
export function netzCockpitAn() {
  try { return schalterAn(NETZ_COCKPIT_SCHALTER) === true; } catch { return false; }
}

/** M9 (02.12) netz-cockpit-1202 r2 : « AUTOMATIK FORTSETZEN » EN UN CLIC — clé `netz:echt_fortsetzen_1202`, serveur (porte
 *  public.netz_echt_fortsetzen(), 20261202000800) ET client, lue comme les autres clés du réseau (`schalterAn`, en plus de
 *  `tagesbericht:netz`). AN : le bouton ▶ du Cockpit appelle la RPC après une confirmation (l'instantané exact de la décision
 *  de la propriétaire, une version neuve). AUS : le bouton d'hier (explication + ouverture de la Steuerung), aucun appel.
 *  docs/schalter/netz-cockpit-1202.md (hier : sans) */
export const NETZ_ECHT_FORTSETZEN_SCHALTER = "netz:echt_fortsetzen_1202";
export function netzEchtFortsetzenAn() {
  try { return tagesberichtNetzAn() && schalterAn(NETZ_ECHT_FORTSETZEN_SCHALTER) === true; } catch { return false; }
}

/** M9 (02.12) netz-vorschlaege-folgen : LES PROPOSITIONS SUIVENT LE NIVEAU EFFECTIF — clé `netz:vorschlaege_folgen_1202`, serveur
 *  (netz_vorschlaege_folgen() et netz_automatik_heute(), 20261202000900) ET client, lue comme les autres clés du réseau. AN : le
 *  Cockpit lit aussi netz_automatik_heute() — « Heute erledigt » compte les gestes du moteur et les propositions faites par le
 *  réseau, « Läuft gerade » dit les étapes que le réseau suit lui-même. AUS : l'écran d'hier, octet pour octet, aucun appel.
 *  docs/schalter/netz-vorschlaege-folgen-1202.md (hier : sans) */
export const NETZ_VORSCHLAEGE_FOLGEN_SCHALTER = "netz:vorschlaege_folgen_1202";
export function netzVorschlaegeFolgenAn() {
  try { return tagesberichtNetzAn() && (schalterAn(NETZ_VORSCHLAEGE_FOLGEN_SCHALTER) === true || autopilotMeisterAn()); } catch { return false; }   // Z1 AUTO-1214 : + la clé maîtresse zwilling:autopilot_1214 (AUS : la ligne d'hier)
}

/** M9 (03.12) zwilling-was-waere : « WAS WÄRE, WENN? » DANS LE COCKPIT — clé CLIENT seule `zwilling:was_waere_1203` (aucune
 *  migration ne la lit), en plus de `tagesbericht:netz` ; la carte suit le droit de la Steuerung (Leitung / GF). AN : sous
 *  « So entscheidet das Netz », trois scénarios calculés au clic, en mémoire (wasWaere.js : rien d'écrit, rien lu de neuf).
 *  AUS : le Cockpit d'hier, octet pour octet. docs/schalter/zwilling-was-waere-1203.md (hier : sans) */
export const WAS_WAERE_SCHALTER = "zwilling:was_waere_1203";
export function wasWaereAn() {
  try { return tagesberichtNetzAn() && schalterAn(WAS_WAERE_SCHALTER) === true; } catch { return false; }
}
/** W-2 R1 (M3) : la garde PAR RÔLE de la carte, côté client — le même juge que l'écran Leitung (la vue Team n'est montée que
 *  pour istAdmin = sonder.vollzugriff, GF et Administration ; au serveur, tagesbericht_ablauf_konto() = 'leitung' : les mêmes).
 *  Une clé (an.steuerung) ne suffit plus : sans profil Leitung, la carte n'existe pas. */
export function wasWaereDarf(drole) {
  try { return istProfil(drole) && istAdmin(drole) === true; } catch { return false; }
}

/** M9 (03.12) zwilling-messung : LES MESURES — clé `zwilling:messung_1203`, serveur (netz_messung(), 20261203000100) ET client, en
 *  plus de `tagesbericht:netz`. AN : le Cockpit lit netz_messung(30) dans sa lecture groupée (Leitung) et montre une carte compacte
 *  (délai réel, part dans les temps, goulot, signaux fermés seuls). AUS : l'écran d'hier, octet pour octet, aucun appel.
 *  docs/schalter/zwilling-messung-1203.md (hier : sans) */
export const MESSUNG_SCHALTER = "zwilling:messung_1203";
export function messungAn() {
  try { return tagesberichtNetzAn() && schalterAn(MESSUNG_SCHALTER) === true; } catch { return false; }
} import { autopilotMeisterAn } from "../../lib/autopilot/autopilot.js";   // Z1 AUTO-1214 (14.12) : la clé maîtresse de l'autopilote — import en bas
