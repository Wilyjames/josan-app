// ============================================================
//  DokumentAnsicht — 29.09.2026 · F4, écran n°4 de la section 5 du concept :
//  « aperçu, PDF à télécharger et imprimer, liste à compléter, versions
//  chaînées, dépôt du retour signé, rapprochement ».
//
//  IL VIT DANS LE BAUSTELLEN-POSTFACH, pas ailleurs (F4 : « jamais dans un
//  stockage parallèle »). D'où sa place dans `modules/dateien/components/`,
//  à côté de `BaustellenPostfach.jsx`.
//
//  ============================================================
//  L'APERÇU N'EST PAS UNE IMAGE DU PDF — C'EST LE MÊME TEXTE.
//
//  Il serait tentant de rendre le PDF puis de l'afficher : ce serait deux
//  moteurs pour une vérité (le défaut que `baueDokument` a fermé le 11.09 pour
//  les exports premium). Ici, l'écran et le papier lisent la MÊME règle —
//  `feldText(dok, feld)` de `lib/dokument/objekt.js` — et le MÊME gabarit.
//  Ce qui est ambre à l'écran est ambre sur la feuille, et dit le même mot :
//  « zu ergänzen ».
//
//  ============================================================
//  CE QUE CET ÉCRAN NE FAIT PAS.
//
//  · Il ne coche aucune case, ne pose aucune signature, n'écrit aucune date
//    « déduite ». Le dépôt du retour est un FICHIER que quelqu'un a signé
//    ailleurs ; l'écran le range, il ne le fabrique pas.
//  · Il ne décide pas seul de « unterschrieben » : c'est un geste humain,
//    offert seulement quand une pièce de retour est là — sinon le bouton
//    n'existe pas, plutôt que d'exister et de refuser (audit des gestes morts).
//  · Il ne tait aucun refus. Chaque porte de `ablage.js` rend `{ refus }` avec
//    son motif ; l'écran l'affiche tel quel (« un refus exige son motif »,
//    09.08) au lieu du « Speichern fehlgeschlagen » qui ne dit rien.
//
//  ============================================================
//  29.09.2026 · Wortlaut 248 — LA PIÈCE SORT : TÉLÉCHARGÉE, IMPRIMÉE, PAR
//  WHATSAPP OU PAR L'APP. « PDF erzeugen » rangeait le PDF sans le donner à
//  personne, « Drucken » n'avait pas de fil, et « Versenden » changeait l'état
//  sans rien envoyer. Chaque geste est désormais celui qu'il dit être :
//    · « PDF herunterladen » descend la pièce sur l'appareil ;
//    · « Drucken » l'ouvre dans la fenêtre d'impression ;
//    · « Per WhatsApp » la confie à la fenêtre de partage du téléphone (la
//      pièce jointe), ou, sans elle, télécharge le PDF et ouvre wa.me — le
//      partage simple, sans compte Business (clause 250, point 7) ;
//    · « In der App senden » la dépose dans la cloche des personnes que le
//      document concerne, PDF joint.
//  Les deux envois respectent la règle du modèle : tant qu'une case
//  obligatoire est ouverte, le document ne part pas — et le bouton dit
//  pourquoi AVANT le clic. « Als gesendet markieren » reste pour une pièce
//  partie hors de l'app (courriel, papier) : il le dit en toutes lettres.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.dka-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet. Chaque texte passe par `tt()` (cinq langues).
// ============================================================
import { ueberlaufSatz } from "../../../lib/dokument/ueberlaufSatz.js"; import { useEffect, useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // V-C2-3 (M10-C2, 04.12) : les gestes portent les icônes au trait de la maison, plus d emoji
import { tt, ttFor } from "../../../i18n.js"; import { fixGros2An } from "../../../lib/fixGros2.js";   // M3 fix-gros2 (08.12)
// 08.10.2026 · Wortlaut 513 — la signature du Bauüberwacher, la plus simple
// possible : la loi pure du geste (zone, état, nom proposé) et le pad du
// Übergabeprotokoll, posé par-dessus la feuille dans le lecteur 475.
import { bauueberwacherStand, BAUUEBERWACHER_TEXT } from "../../../lib/dokument/bauueberwacher.js";
import SignaturPad from "../../../components/SignaturPad.jsx"; import { padImBlick } from "../../../components/padInSicht.js"; // HOTFIX 4 : le champ et son bouton à l'œil, pas la feuille
import { ereignisKennungNeu } from "../../../lib/dokument/kundenmodus.js";
/** Clause 393 : ce que le Bauüberwacher lit sur l'appareil de la Sakra est en
 *  allemand d'office, quelle que soit la langue du téléphone (la même règle
 *  que KundenModus.jsx, écrite ici pour ne pas tirer tout le mode). */
const ttKunde = (s) => ttFor("de", s);
import { frage } from "../../../lib/frage.js";
import { clean, gleicherName } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import { prepFile } from "../../../lib/files.js";
// 01.10.2026 · décision 39 — la phrase et l'écriture des nombres du moteur du
// matériel (fichier pur, sans import : il n'alourdit pas ce morceau).
import { UNTERSCHREITUNG_HINWEIS, zahlSchreiben } from "../../../lib/lnwMaterial.js";
import {
  ZU_ERGAENZEN_TEXT, feldText, offeneErgaenzungen, offenePflicht,
  istEingefroren, uebergangPruefen, DOKUMENT_REFUS, geltendeFassung, versionsOrdnung,
  DOKUMENT_ZUSTAENDE, Z_GESENDET, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
} from "../../../lib/dokument/objekt.js";
import { normGabarit, unterschriftZeile } from "../../../lib/dokument/pdf.js";
import { originalSchluessel } from "../../../lib/dokument/original/tabelle.js";
import { vomSystemErzeugt, SYSTEM_ERZEUGT_LABEL } from "../../../lib/dokument/nurOriginal.js";
import { versandSperre } from "../../../lib/dokument/teilen.js";
// Wortlaut 260 — la signature dans l'app : les zones, leur état, le pad.
import { zonenVon, unterschriftenStand, papierPflichten, RECHT_ART, GERAET_DES_SAKRA } from "../../../lib/dokument/unterschrift.js";
// ============================================================
//  01.10.2026 · concept LN digital, palier 2 — LE DOSSIER DE CONFIANCE SE LIT,
//  IL NE SE RECALCULE PAS ICI.
//
//  Les cinq dimensions, la libération, les quatre faits de circulation et les
//  demandes de correction viennent de `lib/dokument/vertrauen.js`, pur. Cet
//  écran n'en refait AUCUN calcul : le Postfach du LN (L3) et la Mappe de la
//  Sakra (M1) lisent le même fichier, et trois lectures auraient divergé au
//  premier correctif. Même partage que `korrekturPruefen` : la règle en bas,
//  l'écran au-dessus.
// ============================================================
import {
  dokumentDimensionen, freigabePruefen, freigabePflichtPruefen,
  freigabeStand, umlaufStand, korrekturAnfragen, naechsteAktion,
  BEREIT_ZUR_UNTERSCHRIFT, KORREKTUR_ANFRAGE_ART, UMLAUF_ART,
  NAECHSTE_AKTION_SATZ, NICHT_GEMESSEN,
  DIMENSION_LABEL, KORREKTUR_ANFRAGE_LABEL, KORREKTUR_ANFRAGE_LAGE,
} from "../../../lib/dokument/vertrauen.js";
// Wortlaut 263 ② — la correction à la main du Leistungsnachweis-Manager. La
// RÈGLE (ce qui se corrige) vit dans `lib/dokument/korrektur.js` ; l'écran de
// saisie est celui du module LN, monté ici parce que c'est ici que le document
// se lit — et seulement pour un Leistungsnachweis dont l'hôte câble la porte.
import { korrekturPruefen } from "../../../lib/dokument/korrektur.js";
import { istLnwVorlage } from "../../../lib/lnwVordruck.js";
import LnwBearbeiten from "../../ln/components/LnwBearbeiten.jsx";
// 06.10.2026 — la signature se pose SUR la feuille de l'original : le composant
// commun (il porte lui-même `SignaturPad`) et la table des cases, sans dépendance.
import VorlageUnterschrift from "../../../components/VorlageUnterschrift.jsx";
// 08.10.2026 · Wortlaut 475 : la feuille en entier, en grand, avant de signer.
import DokumentLeser from "../../../components/DokumentLeser.jsx";
import { unterschriftFeld, feldSeitenIndex } from "../../../lib/dokument/original/unterschriftFelder.js"; import { lnQrAusDatei, lnQrLesen, lnQrRueckgabeWarnung } from "../../ln/lnQr.js"; import { lnProjektBueroAn, bueroFreigabeRefus } from "../../ln/projektBuero.js"; import { istBueroLn } from "../../../lib/dokument/lnBueroKopf1212.js"; import { trouFragen, TROU_KNOPF } from "../../ln/freigabeVersand1223.js";   /* OF-1 (03.12, AUS) : l'avertissement QR du retour */ import LnVersandBadge from "../../projekte/lnVersand/LnVersandBadge.jsx";   /* OF-2 (M12, 04.12, AUS) : état d'envoi du LN */
// L5 · 01.10.2026 — le libellé du geste du mode client, écrit une fois.
import { KUNDENMODUS_GESTE } from "../../../lib/dokument/kundenmodus.js"; import { lnOrdreUnterschriftAn, ZUR_UNTERSCHRIFT_SENDEN } from "../../ln/lnOrdre.js";   /* LN-ORDRE W5 (12.11) */ import { useEinDokument, vomServer } from "../../../lib/dokument/useEinDokument.js"; import { useVolleVersionsKette } from "../../../lib/dokument/useVersionenArchiv.js";   // K3-DOK-KETTE (R3, #36) : « Versionen » montre la chaîne ENTIÈRE, archive comprise, dans les trois modes
// L6 · 01.10.2026 — la phrase du geste pris sans réseau (concept LN digital §8).
import MehrZumDokument from "../einfacheAnsicht.jsx"; import { gesteMeldung } from "../../../lib/unterwegs-mappe.js"; import { unterschriftSpeichernAusfuehren } from "../../../lib/dokument/unterschriftSpeichern.js"; import { werWort } from "../../datencenter/hausWorte.js"; import { usePadEscape } from "../../../components/padEscape.js";

/** La pastille d'état. UN STATUT SE LIT DANS SA PASTILLE, jamais dans la
 *  couleur d'un bouton (charte 4B point 6, faux vert du pictogramme mesuré). */
const ZUSTAND_CHIP = {
  "Entwurf": "slate",
  "zu ergänzen": "amber",
  "gesendet": "blue",
  "zurück erhalten": "blue",
  "unterschrieben": "green",
  "abgelehnt": "red",
  "archiviert": "slate",
};
const chipVon = (z) => ZUSTAND_CHIP[z] || "slate";

// ============================================================
//  01.10.2026 · concept LN digital §5 — CE QUE L'ÉCRAN AJOUTE AUX DIMENSIONS,
//  ET CE QU'IL N'AJOUTE PAS.
//
//  LA SITUATION, SA PHRASE ET LE TITRE de chaque dimension viennent de
//  `vertrauen.js` : l'écran ne les réécrit pas, et il n'en garde même pas une
//  copie. Une table de phrases allemandes posée dans un fichier `.jsx` échappe
//  au garde des cinq langues, qui ne voit que les `tt("…")` littéraux — c'est le
//  n°336 exactement. Là-bas, un banc les énumère, phrase par phrase.
//
//  Ce qui est à l'écran, et à lui seul : la COULEUR de la pastille. Un fait
//  d'affichage, qu'un lecteur sans écran (le Postfach, un rapport) n'a pas à
//  connaître.
//
//  La couleur suit la pastille, jamais le bouton (charte 4B point 6, « faux
//  vert du pictogramme ») : `slate` pour ce qui n'a pas été mesuré, et surtout
//  pas vert — un inconnu peint en vert est la pire des quinze formes du faux
//  vert.
// ============================================================
//  16.10.2026 · lot L05, puis DECISION DE CHARTE — LA PASTILLE DE
//  « heruntergeladen », ET CELLE DE SA JUMELLE DE CLAUSE.
//
//  L05 fait de `heruntergeladen` une situation a part entiere de la dimension
//  CIRCULATION (`DIMENSION_LAGEN.umlauf`, vertrauen.js) : jusqu'ici, un PDF
//  descendu sur un appareil etait rendu comme `app_gesendet`, avec
//  `weg: HERUNTERLADEN` dans ses details — et l'ecran disait donc « In der App
//  versendet » d'une piece que l'app n'avait jamais envoyee (defaut S058-8).
//
//  SANS ENTREE ICI, LA PASTILLE NE SERAIT PAS « SANS COULEUR » : elle serait
//  SLATE, par le repli ci-dessous — et slate, dans cet ecran, VEUT DIRE
//  quelque chose (le bloc au-dessus : « slate pour ce qui n'a pas ete
//  mesure »). Un telechargement EST mesure, avec sa date et son auteur : le
//  peindre en slate serait une affirmation fausse, pas une absence.
//
//  CE QUI TRANCHE N'EST PAS UNE ANALOGIE, C'EST LA PHRASE. Celle que L05
//  donne a cet etat est
//      « Heruntergeladen — eine Zustellung ist damit nicht belegt »
//  et sa seconde moitie est, MOT POUR MOT, celle d'un etat qui existe deja :
//      « umlauf.teilen_angefragt »
//      « Teilen angefragt — eine Zustellung ist damit nicht belegt »
//  Ces DEUX situations, et elles seules dans tout le vocabulaire, portent
//  cette reserve. Elles doivent donc partager UNE classe : deux reserves
//  identiques dans deux couleurs seraient l'ecran se contredisant LUI-MEME.
//
//  QUELLE CLASSE ? LA CHARTE A TRANCHE, ET ELLE A TRANCHE CONTRE MA LECTURE.
//  J'avais conclu `blue` au motif que `teilen_angefragt` l'etait deja : la
//  maison aurait repondu la premiere. L'objection, soutenue par L05, est que
//  la maison n'avait rien repondu — `DESIGN-PREMIUM.md`:176 enumere les cinq
//  tons SANS leur donner de semantique, et aucun document du depot ne
//  definissait « amber = non prouve ». La question n'etait donc pas
//  mesurable dans le code : elle etait de charte. Elle est desormais
//  tranchee — AMBER = NON PROUVE — et les DEUX etats a reserve y passent
//  ENSEMBLE, jamais un seul. `teilen_angefragt` CHANGE donc de couleur avec
//  `heruntergeladen`, et c'est le coeur de la decision, pas un effet de bord :
//  un pas de distribution dont la remise n'est pas prouvee n'est pas du meme
//  ordre qu'un envoi que l'app a reellement porte.
//
//  LA CLASSE SE LIT DONC AINSI : amber, ce n'est pas prouve (ou c'est du) ;
//  green, c'est abouti ; red, c'est refuse ; slate, on ne sait pas ; blue, un
//  pas de distribution est OBSERVE ET PROUVE — `app_gesendet` (l'app l'a
//  porte), `app_geoeffnet` (le destinataire l'a ouvert), `digital_erfasst`.
//
//  CE QUI RESTE VRAI DE L'ANCIEN RAISONNEMENT, ET QUI N'EST PLUS SEUL A
//  PORTER LA RESERVE : l'obligation vit aussi dans la ligne de la PROCHAINE
//  ACTION, et `naechsteAktion` la decide sur la MARQUE de distribution
//  (`D.verteilt`), jamais sur le journal de circulation — un telechargement,
//  qui n'ecrit qu'au journal, laisse donc « An die zustaendige Person
//  senden » en toutes lettres a l'ecran. La pastille et la ligne d'action le
//  disent maintenant tous les deux. C'est une redite assumee par la charte,
//  et non plus un argument pour se taire sur la couleur.
//
//  `green` reste la classe de l'ABOUTI (`freigegeben`, `papier_geprueft`,
//  `vollstaendig_erhalten`, `angenommen`) : c'est celle-la qui ferait mentir
//  la pastille, et c'est le seul point sur lequel aucun lot n'a jamais
//  diverge. Aucune sixieme teinte n'est introduite.
//
//  Le banc `src/__tests__/bugs947/l08/L05-pastille-heruntergeladen.test.js`
//  tient l'invariant qui ne depend d'aucune de ces lectures : AUCUNE situation
//  de `DIMENSION_LAGEN` ne tombe dans le repli. Il rougira a la prochaine
//  situation ajoutee sans sa couleur, par n'importe quel lot.
// eslint-disable-next-line react-refresh/only-export-components -- meme idiome que `betragAus` dans BaustellenPostfach.jsx : le banc doit pouvoir confronter cette table au vocabulaire ferme de `DIMENSION_LAGEN` sans rendre l'ecran.
export const DIM_FARBE = {
  "entwurf": "slate", "zu_ergaenzen": "amber", "freigegeben": "green", "ersetzt": "slate",
  "zone_offen": "amber", "digital_erfasst": "blue", "papier_zu_pruefen": "amber", "papier_geprueft": "green",
  // Les deux situations a reserve — « eine Zustellung ist damit nicht belegt »
  // — sont amber ENSEMBLE par decision de charte (amber = non prouve).
  "zu_senden": "amber", "app_gesendet": "blue", "app_geoeffnet": "blue", "teilen_angefragt": "amber",
  "heruntergeladen": "amber",
  "erwartet": "amber", "teilweise_erhalten": "amber", "vollstaendig_erhalten": "green",
  "zu_pruefen": "amber", "korrektur_angefordert": "amber", "angenommen": "green", "abgelehnt": "red",
  "nicht_gemessen": "slate",
};
const DIM_CHIP = (lage) => DIM_FARBE[lage] || "slate";

const NAECHSTE_SATZ = (D) => naechsteAktion(D);

/** La mention d'une signature du client, traduite : « auf dem Gerät des Sakra »
 *  suivi du NOM de la Sakra, qui, lui, ne se traduit pas (Wortlaut 260). */
const geraetText = (g) => (String(g || "").startsWith(GERAET_DES_SAKRA)
  ? tt(GERAET_DES_SAKRA) + String(g).slice(GERAET_DES_SAKRA.length) : String(g || ""));

export default function DokumentAnsicht({
  dokument: dokumentVomHost, kette: ketteVomHost = [], gabarit, darfSchreiben = false, akteur = "", bueroProjekt = null, onPflichtQuittieren = null, freigabeFrage = null, planAbgleich = null,
  onVersion, onExport, onDrucken, onRueckgabe, onZustand, onNeueVersion,
  // 01.10.2026 . décision 21-57 n°26 — l archivage, qui RETIRE de la
  // circulation sans rien effacer :
  //   onArchivieren(id, { grund, von }) → { refus } | { dokument }
  // La porte juge le droit (domaine étroit `dokument_archivieren`) et exige le
  // motif ; l écran n ouvre le geste que si l hôte l a câblé, et ne montre
  // jamais un bouton sans fil.
  onArchivieren = null, darfArchivieren = false,
  // Wortlaut 248 — la sortie. Chaque geste n'existe que si l'hôte le câble :
  // un bouton sans fil serait un geste mort (audit des gestes morts).
  //   onHerunterladen(id)          → { refus } | { plan }
  //   onTeilen(id, { tel })        → { refus } | { art: "geteilt" | "abgebrochen" | "wa_link" }
  //   onAppSenden(id, empfaenger)  → { refus } | { gesendet: n }
  //   empfaenger : les personnes que le document concerne (teilen.js), ou
  //   `null` tant que l'hôte ne les a pas lues — jamais `[]` par défaut.
  // Wortlaut 258 — le vrai PDF, vu avant d'être téléchargé :
  //   onAnsehen(id) → { refus } | { anzahl, seiten: [{ nr, bild, breite,
  //   hoehe }], herunterladen?, plan? } — ce que `pdfAnsehen` (geraet.js)
  //   rend ; `herunterladen()` descend la pièce MÊME qu'on vient de voir.
  onHerunterladen, onTeilen, onAppSenden, empfaenger = null, darfSenden = false,
  onAnsehen,
  // Wortlaut 260 — on signe dans l'app, et toujours aussi sur le papier :
  //   onUnterschreiben(id, { zone, bild, kundenName }) → { refus } | { dokument, vollstaendig }
  //   unterschriftPruefen(zone, { kundenName }) → refus | null — l'hôte y pose
  //   `darfZoneUnterschreiben` avec la personne connectée et les Einsätze du
  //   document. Sans eux, les zones se lisent, et ne se signent pas ici.
  onUnterschreiben, unterschriftPruefen, onGesteVerweigert, // R35 · 28.10.2026 : `onGesteVerweigert()` — la zone a refusé AU GESTE ; l'hôte y attache sa suite (MaDokument : la cloche au LN-Management)
  // Wortlaut 263 ② — le Leistungsnachweis-Manager corrige à la main, AVANT
  // l'envoi :
  //   onKorrigieren(id, aenderungen, { von }) → { refus } | { geaendert: n }
  // Sans ce fil, le mode « Bearbeiten » n'existe pas — un bouton sans porte
  // serait un geste mort (audit des gestes morts).
  onKorrigieren, sakraPruefen = null, // P94 (T42) : `sakraPruefen(d)` → null | refus — le Sakra modifie sans `darfSchreiben` (sakraAendern.js) ; absent = hier
  // Wortlaut 263 ⑥ — le LN signé revient au Leistungsnachweis-Manager :
  //   onZurueckAnManager(id, { von }) → { refus } | { dateiId, gemeldet }
  // C'est le geste EXPLICITE du receveur ; le retour automatique de la
  // dernière signature vit dans la porte, pas ici. Sans ce fil, le bouton
  // n'existe pas — un geste sans porte serait un geste mort.
  onZurueckAnManager,
  // ============================================================
  //  01.10.2026 · concept LN digital, palier 2. Chaque fil est facultatif, et
  //  un geste sans fil n'est pas affiché grisé : il n'est pas là (audit des
  //  gestes morts). Ce qui est affiché grisé porte TOUJOURS son motif (S38).
  //
  //  · onFreigeben(id, { von, gabarit, einsaetze, empfaenger, profile })
  //      → { refus } | { freigabe, label } — §3.3, la libération explicite. La
  //      forme est celle de `dokumentAblage.freigeben` : un seul objet, et le
  //      gabarit dedans, pour que l'hôte n'ait qu'à passer la main.
  //  · onKorrekturAnfordern(id, { von, art, zellen, grund, gabarit })
  //      → { refus } | { anfrage } — §3.2 et §3.5, les deux demandes.
  //  · sammelKandidaten : les personnes qui peuvent répondre de la collecte
  //      (§3.4), telles que `vertrauen.js#sammelKandidaten` les rend, ou `null`
  //      tant que l'hôte n'a pas lu le plan — jamais `[]` par défaut, qui se
  //      lirait comme « personne n'est admissible ».
  //  · einsaetze : les Einsätze des Schichten du document, pour que les
  //      dimensions puissent dire QUI doit agir. `null` = non lus.
  //  · profile : les comptes que la matrice désigne pour les zones de profil.
  // ============================================================
  onFreigeben, onKorrekturAnfordern,
  sammelKandidaten = null, einsaetze = null, profile = null,
  // 01.10.2026 · L5, §3.5 — LE MODE CLIENT. `onKundenModus(zone)` → `{ refus }`
  // | autre. Quand l'hôte le câble (MaDokument, chez le Sakra), la zone du
  // client ne s'ouvre PLUS dans cet écran : son bouton « Bauüberwacher
  // unterschreiben lassen » rend le téléphone au mode protégé, où le client ne
  // voit que le document et sa zone. Sans ce fil (la Disposition), l'exception
  // d'avant reste : le pad s'ouvre ici, sous le nom tapé.
  onKundenModus,
  // ============================================================
  //  08.10.2026 · WORTLAUT 513 — LE GESTE DIRECT DU BAUÜBERWACHER.
  //  « la signature du bauüberwacher doit etre le plus simple possible »
  //  (Proprietaire, 16 h 40). Mesuré avant : huit taps, six écrans, 4 728 px à
  //  dérouler, deux saisies au clavier (le nom, le mot de passe de la
  //  Sakra). Attendu : un bouton en haut, le trait, « Fertig ».
  //  Quand l'hôte câble `kundenDirekt`, le bouton « Bauüberwacher
  //  unterschreiben lassen » est rendu à côté de « In der App
  //  unterschreiben » et ouvre le lecteur 475 avec le pad de la zone du
  //  Bauüberwacher déjà ouvert dessus ; le mode client s'ouvre et se ferme
  //  SANS écran à lui (la session, le verrou de l'appareil et l'écriture
  //  passent par les mêmes portes que le mode explicite).
  //    kundenDirekt.ansprechpartner   le nom proposé (Kasten), ou ""
  //    kundenDirekt.oeffnen(zone)     → { refus } | { sitzung, zone, felder }
  //    kundenDirekt.unterschreiben({ sitzung, zone, bild, kundenName,
  //      angaben, ereignisId, zeit }) → résultat de la porte
  //    kundenDirekt.schliessen({ unterschrieben }) : le mode se termine
  //  Sans ce fil (la Disposition), rien n'est rendu : un bouton sans porte
  //  serait un geste mort.
  // ============================================================
  kundenDirekt = null,
  onSchliessen, toast, einfach = false,   // MA-2 : der Mitarbeiter, die Büroblöcke zu (einfacheAnsicht.jsx)
}) {
  const ein = useEinDokument(dokumentVomHost && dokumentVomHost.id, dokumentVomHost); const dokument = vomServer(ein) ? ein.dokument : dokumentVomHost; const kette = useVolleVersionsKette(vomServer(ein) ? ein.kette : ketteVomHost, dokument && (dokument.wurzel || dokument.id)); const [laeuft, setLaeuft] = useState(false);   // EXT-28 D2 : en tables, la fiche et sa chaîne du serveur ; sinon (kv, dual) ce que l'hôte passe. K3-DOK-KETTE : et le crochet la complète de l'archive, comme MaDokument.jsx:133 — sans lui, `tables` + passage d'auslagerung montrait 1 version pour une chaîne de 5 (bévue D, #43 6534642391)
  const [refusText, setRefusText] = useState(""); const [mehr, setMehr] = useState(false);
  // Wortlaut 510 — le motif du geste « In der App unterschreiben » quand une
  // porte refuse : sous le bouton, en une phrase. `""` = rien à dire.
  const [meinRefus, setMeinRefus] = useState("");
  // L'aperçu du PDF : `null` tant qu'on ne l'a pas demandé. Il ne s'ouvre que
  // par le geste, et se ferme par le sien — il n'écrit rien.
  const [ansicht, setAnsicht] = useState(null);
  // Wortlaut 260 — la zone en cours de signature : { zone, bild, kundenName }.
  // Rien ne part tant que « Unterschrift speichern » n'est pas pressé.
  const [zeichnen, setZeichnen] = useState(null);
  // 08.10.2026 · Wortlaut 475 — le lecteur plein écran : `null` fermé, sinon
  // { zone } (la zone qu'il dessine et dont il ouvre le pad, ou `null`).
  const [leser, setLeser] = useState(null);
  // Wortlaut 513 — le pad du Bauüberwacher ouvert sur la feuille : `null`
  // fermé, sinon { zone, sitzung, felder, name, angaben, bild, fehler, geste }.
  // Le refus du geste (une porte, ou la zone qui n'est pas ouverte) se lit
  // sous le bouton, en une phrase.
  const [kundePad, setKundePad] = useState(null);
  const [bauueRefus, setBauueRefus] = useState("");
  const zumPad = useRef(false);
  const padRef = useRef(null); usePadEscape(!!zeichnen && !leser && !laeuft, () => setZeichnen(null)); // B-04 v3 : Escape schliesst die Ansicht quer wie « Abbrechen » (padEscape.js)
  useEffect(() => {
    if (!zumPad.current || leser) return;
    zumPad.current = false;
    const el = padRef.current;
    if (el) return padImBlick(el); // HOTFIX 4 : le champ et son bouton restent dans la bande pendant que la page finit de se poser et apres chaque trait (padInSicht.js)
  }, [leser, zeichnen]);
  // Wortlaut 263 ② — le mode « Bearbeiten » est FERMÉ par défaut : on ouvre un
  // document pour le lire, et on demande à le corriger.
  const [bearbeiten, setBearbeiten] = useState(false);
  // Le choix des destinataires de l'app. `null` = pas encore touché : TOUS
  // ceux qui ont un accès à l'app sont proposés cochés — le choix est visible,
  // et se défait case par case avant l'envoi.
  const [abgewaehlt, setAbgewaehlt] = useState(() => new Set());
  // §3.4 — le responsable de collecte : `""` = pas encore choisi. L'écran ne
  // présélectionne personne — un nom choisi par défaut serait un nom que
  // personne n'a choisi, et le concept demande un CHOIX du manager.
  const [sammel, setSammel] = useState("");
  const fix = fixGros2An();   // M3 fix-gros2 (08.12) : read_from["doku:fix_gros2_1208"] — AUS = l'écran d'avant

  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S101-1 — UN DOCUMENT HERITAIT DE L'ETAT D'ECRAN
  //  DU PRECEDENT.
  //
  //  Ses TROIS hotes montent cet ecran SANS `key` — `PhaseCSchirme.jsx`
  //  l.796, `components/MaDokument.jsx` l.484, `projekte/components/
  //  KontrolleVorbereiten.jsx` l.474 — et le geste « ouvrir une version »
  //  (`onVersion`) ne change que l'identifiant du document. React garde donc
  //  LE MEME composant, avec ses onze `useState` tels quels : le document
  //  suivant s'ouvrait en mode « Bearbeiten » parce qu'on avait corrige le
  //  precedent, avec les destinataires decoches d'un autre envoi, le
  //  responsable de collecte d'un autre dossier, un refus qui ne parlait pas
  //  de lui, et un pad de signature ouvert sur une zone qui n'est pas la
  //  sienne. Le pire des quatre est le dernier : une signature se posait sur
  //  l'ecran d'un document en ayant ete demandee pour un autre.
  //
  //  LA REGLE EST POSEE ICI, PAS CHEZ L'HOTE. Un `key` chez l'appelant
  //  reparerait UN hote sur trois et laisserait les deux autres — et le
  //  quatrieme hote qui montera cet ecran demain recommencerait la faute.
  //  Un ecran dont l'etat ne vaut que pour UNE piece sait lui-meme quand
  //  cette piece change.
  //
  //  C'est le patron « un etat qui suit une prop », applique PENDANT LE RENDU
  //  comme chez le voisin (`datencenter/components/DatencenterView.jsx`,
  //  l'adresse relue) : React reprend le rendu aussitot, sans validation
  //  intermediaire, donc aucun ecran ne s'affiche jamais avec l'etat de la
  //  piece d'avant.
  // ------------------------------------------------------------
  // `dokId` est pris plus bas, pour l'apercu : celui-ci est L'IDENTITE de la
  // piece ouverte, en texte, pour la comparer d'un rendu a l'autre.
  const stueckId = dokument && dokument.id != null ? String(dokument.id) : "";
  const [gesehenId, setGesehenId] = useState(stueckId);
  // 16.10.2026, question de L02 relayee par la coordination — « as-tu ajoute
  // un oubli d'etat parce qu'un endroit VOISIN le faisait ? Verifie que rien
  // n'a ECRIT cet etat juste avant ton oubli. » Relu, et une fragilite
  // trouvee : la condition etait `stueckId !== gesehenId` NUE.
  //
  // `stueckId` vaut "" quand il n'y a PAS de document, et le `return null`
  // d'en dessous arrive APRES ce bloc : un hote qui passerait `dokument={null}`
  // le temps d'une relecture faisait donc A -> "" -> A, soit DEUX oublis, et
  // le texte de refus que quelqu'un etait en train de taper partait avec. Le
  // defaut n'etait pas vivant — les trois hotes gardent tous contre le nul
  // (phasec/PhaseCSchirme.jsx `if (!dokument) return leer(...)`,
  // components/MaDokument.jsx l.271 `if (!dokument) return (...)`,
  // projekte/components/KontrolleVorbereiten.jsx l.472 `{aktuellesDokument &&
  // ...}`) — mais il attendait le quatrieme hote.
  //
  // L'etat suit le DOCUMENT : sans document, il n'y a rien a suivre. On
  // n'oublie donc qu'en ARRIVANT sur une piece, jamais en la quittant.
  // A -> B oublie (c'est le defaut S101-1) ; A -> rien -> A ne touche a rien.
  //
  // CE QUI ECRIT CES ETATS, verifie : l'effet de l.429 pose `ansicht` pour le
  // NOUVEAU document (`onAnsehen`). Il ne peut pas etre detruit par cet
  // oubli-ci : un effet s'execute APRES le rendu, donc l'oubli passe d'abord,
  // et l'effet porte sa garde de vivacite (`lebt`) qui annule l'ecriture si le
  // document a change entre-temps. Les dix autres etats n'ont aucun ecrivain
  // avant ce bloc.
  if (stueckId && stueckId !== gesehenId) {
    setGesehenId(stueckId);
    setLaeuft(false);
    setRefusText("");
    setMeinRefus("");
    setAnsicht(null);
    setZeichnen(null);
    setLeser(null);
    setKundePad(null);
    setBauueRefus("");
    setBearbeiten(false);
    setAbgewaehlt(new Set());
    setSammel("");
  }

  const dateiRef = useRef(null);

  const G = useMemo(() => normGabarit(gabarit), [gabarit]);
  const offen = useMemo(() => offeneErgaenzungen(dokument), [dokument]);
  const pflicht = useMemo(() => offenePflicht(dokument), [dokument]);

  // ============================================================
  //  02.10.2026 · Wortlaut 339 ④ — L'APERÇU MONTRE LE FORMULAIRE ORIGINAL.
  //  « Aperçu à l'écran. Voulez-vous qu'il montre aussi le formulaire
  //  original ? -formulaire original » (Proprietaire).
  //
  //  Un document qui sort sur un original (Checkliste, Kontrolle, les trois
  //  Leistungsnachweise) OUVRE de lui-même la vue de sa pièce : les pages du
  //  formulaire rempli, peintes par pdf.js, telles qu'elles descendront. La
  //  vue reste fermable, et elle se rouvre quand le document change (une
  //  valeur corrigée, une signature de plus) : on ne regarde pas un formulaire
  //  d'avant le geste.
  //
  //  Elle passe par le MÊME fil que le bouton « PDF ansehen » (`onAnsehen`) :
  //  sans ce fil, rien ne s'ouvre, et un refus de l'hôte ne s'affiche pas en
  //  alerte à l'ouverture — le bouton, lui, le dira.
  // ============================================================
  const original = G ? originalSchluessel(G) : null;
  const dokId = dokument ? dokument.id : null;
  const dokStand = dokument
    ? [dokument.version, dokument.geaendertAm || "", (dokument.unterschriften || []).length].join("|") : "";
  useEffect(() => {
    if (!original || !dokId || typeof onAnsehen !== "function") return undefined;
    let lebt = true;
    Promise.resolve().then(() => onAnsehen(dokId)).then((r) => {
      if (lebt && r && !r.refus && Array.isArray(r.seiten)) setAnsicht(r);
    }).catch(() => { /* la vue s'ouvre aussi par son bouton, qui dira le motif */ });
    return () => { lebt = false; };
    // `onAnsehen` change d'identité à chaque rendu de l'hôte : le suivre
    // rouvrirait la vue sans fin. La vue suit le DOCUMENT.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [original, dokId, dokStand]);

  if (!dokument || !G) return null;
  const d = dokument;
  const eingefroren = istEingefroren(d);
  const hatRueckgabe = !!(d.rueckgabe && d.rueckgabe.dateiId);
  // Wortlaut 260 — les zones du gabarit, et ce que CE document en porte.
  // 01.10.2026 · §4 — avec les obligations manuscrites du modèle : « digital
  // vollständig » n'est pas « dossier vollständig », et l'écran ne doit pas
  // afficher un dossier clos quand la ligne d'un salarié manque sur le papier.
  const pflichtenPapier = papierPflichten(G, d);
  // Wortlaut 510 : les zones du gabarit ET les lignes du Mitarbeiter.
  const stand = unterschriftenStand(d, zonenVon(G, d), { papier: pflichtenPapier });
  // Ce qu'une zone permet ICI, jugé une fois : la liste des zones le montre,
  // et le lecteur (Wortlaut 475) sait laquelle il peut ouvrir au pad.
  const zoneLage = (z) => {
    const kunde = !!(z.recht && z.recht.art === RECHT_ART.KUNDE);
    // Le nom du client se tape DANS le pad : son absence n'empêche pas
    // d'ouvrir le pad, elle empêche d'enregistrer (bouton, puis porte).
    const pruef = !z.unterschrift && !z.papier && typeof unterschriftPruefen === "function"
      ? unterschriftPruefen(z, { kundenName: "" }) : null;
    const nein = pruef && pruef.code === "kunde_ohne_name" ? null : pruef;
    // L5 — la zone du client part au mode protégé quand l'hôte l'a câblé ;
    // 513 — ou au geste direct (le même mode, sans écran à lui).
    const modus = kunde && (typeof onKundenModus === "function" || !!kundenDirekt);
    const kann = !z.unterschrift && !z.papier && !nein && !modus && typeof onUnterschreiben === "function";
    const kannModus = !z.unterschrift && !z.papier && !nein && modus;
    return { kunde, nein, modus, kann, kannModus };
  };
  const signierbar = stand.zonen.filter((z) => zoneLage(z).kann);
  const seitenDa = !!(ansicht && Array.isArray(ansicht.seiten) && ansicht.seiten.length);
  // ------------------------------------------------------------
  //  08.10.2026 · Wortlaut 510 — « Il ya pas d ecran ». LE GESTE DE SIGNATURE
  //  EST TOUJOURS VISIBLE, et quand il ne peut pas s'ouvrir, il DIT pourquoi.
  //  Un bouton absent ne dit rien (règle de la maison : un refus exige son
  //  motif). `meineZone` : la zone que CETTE personne peut signer maintenant,
  //  sinon le motif de la zone qui est la sienne (sa ligne, sa fonction),
  //  sinon celui de la première zone ouverte.
  // ------------------------------------------------------------
  const meineZone = () => {
    const offenZonen = stand.zonen.filter((z) => !z.papier && !z.unterschrift);
    const kann = signierbar.find((z) => !zoneLage(z).kunde) || null;
    if (kann) return { zone: kann, text: "" };
    const digital = stand.zonen.filter((z) => !z.papier);
    if (!digital.length) return { zone: null, text: tt("Auf diesem Dokument gibt es keine Zone, die in der App unterschrieben wird.") };
    if (!offenZonen.length) return { zone: null, text: tt("Alle Zonen, die hier unterschrieben werden können, sind unterschrieben.") };
    const meineZeilen = stand.zonen.filter((z) => z.recht && z.recht.art === RECHT_ART.ZEILE && gleicherName(z.recht.name, akteur));
    if (meineZeilen.every((z) => z.unterschrift) && (meineZeilen.length || stand.zonen.some((z) => z.unterschrift && gleicherName(z.unterschrift.name, akteur)))) {   // MA-2 : aussi signé par sa fonction (la SA sur la Checkliste)
      return { zone: null, text: tt("Deine Unterschrift ist gesetzt. Die übrigen Zonen unterschreiben andere.") };
    }
    const eigene = offenZonen.find((z) => z.recht && z.recht.art === RECHT_ART.ZEILE && gleicherName(z.recht.name, akteur))
      || offenZonen.find((z) => z.recht && z.recht.art === RECHT_ART.FUNKTION)
      || offenZonen.find((z) => !zoneLage(z).kunde) || offenZonen[0];
    const { nein, kannModus } = zoneLage(eigene);
    if (kannModus) return { zone: null, text: tt("Diese Zone unterschreibt der Bauüberwacher auf diesem Gerät: unten „Bauüberwacher unterschreiben lassen“.") };
    const grund = nein ? tt(nein.text) + (Array.isArray(nein.personen) && nein.personen.length ? ` (${nein.personen.join(", ")})` : "") : "";
    return { zone: null, text: grund || tt("Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft.") };
  };
  const inDerAppUnterschreiben = () => {
    const m = meineZone();
    if (!m.zone) { setMeinRefus(m.text); if (toast) toast(m.text, "warn"); if (typeof onGesteVerweigert === "function") onGesteVerweigert(); return; }
    setMeinRefus("");
    setRefusText("");
    // r3638 (UX, Deploy 01.11.) : le pad DIRECTEMENT, comme la touche de la zone — le lecteur ouvert ici se posait
    // sur le pad et le trait tombait sur un DIV. Lire en pleine taille (475) reste à un geste : « Vor dem Unterschreiben ganz lesen ».
    setLeser(null);
    setZeichnen({ zone: m.zone.id, bild: null, kundenName: "" }); zumPad.current = true;
  };
  const leserZone = leser && leser.zone ? stand.zonen.find((z) => z.id === leser.zone) || null : null;
  // ------------------------------------------------------------
  //  Wortlaut 513 — LA ZONE DU BAUÜBERWACHER ET CE QU'ELLE PORTE. Le motif
  //  se calcule au rendu : une zone déjà signée le DIT sous le bouton (nom et
  //  heure), avant tout clic ; un modèle sans zone client (Checkliste,
  //  Kontrolle : zonenVon n'en déclare aucune) le dit aussi, et n'invente
  //  rien (449, 451).
  // ------------------------------------------------------------
  const bauue = bauueberwacherStand(stand.zonen);
  const bauueGrund = !bauue.zone ? tt(BAUUEBERWACHER_TEXT.keineZone)
    : bauue.unterschrift ? `${tt(BAUUEBERWACHER_TEXT.schonUnterschrieben)}: ${unterschriftZeile(bauue.unterschrift)}` : ""; const meinVorab = einfach && typeof onUnterschreiben === "function" ? meineZone() : null; const maFertig = einfach && eingefroren;   // MA-2 : « déjà signé » se lit avant le geste
  const bauueFelderWerte = (felder, angaben) => {
    const out = {};
    for (const f of Array.isArray(felder) ? felder : []) { const v = clean(angaben && angaben[f]); if (v) out[f] = v; }
    return Object.keys(out).length ? out : null;
  };
  // ------------------------------------------------------------
  //  01.10.2026 · palier 2 — TOUT CE QUI SUIT EST LU, PAS CALCULÉ ICI.
  // ------------------------------------------------------------
  const dimensionen = dokumentDimensionen(d, G, einsaetze, { kette });
  const bueroLn = istBueroLn(d); const freigabe = freigabeStand(d); const signSperre = pflicht.length !== 0 && !freigabe ? `${tt(DOKUMENT_REFUS.pflicht_vor_unterschrift)} — ${pflicht.map((o) => tt(o.label)).join(", ")}` : "";   // AUD-D08-412 (04.11.2026) : le refus « pflicht_vor_unterschrift » se dit AVANT le clic (S38)
  const umlauf = umlaufStand(d);
  const anfragen = korrekturAnfragen(d);
  // Les écarts que le TERRAIN a signalés : ils entrent dans la synthèse à
  // l'ouverture (§3.1), à côté des champs manquants.
  const feldAnfragen = anfragen === null ? null
    : anfragen.filter((a) => a.art === KORREKTUR_ANFRAGE_ART.FELD);
  // DÉCISION 39 — le confirmé SOUS la commande, tel que le brouillon l'a
  // relevé (`lnw.js#lnwEntwurf`, table `material_unterschreitung`). Le
  // document imprime la commande ; la synthèse dit l'écart, avec les deux
  // nombres. Table absente = le brouillon n'a reçu aucune quantité
  // confirmée : « nicht gemessen », jamais zéro.
  const unterschreitung = d.tabellen && Array.isArray(d.tabellen.material_unterschreitung)
    ? d.tabellen.material_unterschreitung : null;
  // Wortlaut 263 ② — la correction à la main : offerte seulement si l'hôte
  // câble la porte, si le profil écrit les documents, et si la règle pure dit
  // oui (un Leistungsnachweis, ni figé ni déjà attesté par une signature).
  // Son refus n'est pas tu : il devient le motif du bouton (S38).
  //
  // LE BOUTON N'APPARAÎT QUE SUR UN LEISTUNGSNACHWEIS : sur une Checkliste,
  // un « Bearbeiten » définitivement grisé qui répondrait « ce n'est pas un
  // Leistungsnachweis » serait du bruit, pas un motif.
  const istLnw = istLnwVorlage(G.id);
  const korrekturNein = onKorrigieren && (darfSchreiben || sakraPruefen) && istLnw ? (sakraPruefen ? sakraPruefen(d) : korrekturPruefen(G, d)) : null;
  const korrekturOffen = !!onKorrigieren && (darfSchreiben || typeof sakraPruefen === "function") && istLnw;
  const kannKorrigieren = korrekturOffen && !korrekturNein;
  // ------------------------------------------------------------
  //  Wortlaut 263 ⑥ — LE LN SIGNÉ REVIENT AU LEISTUNGSNACHWEIS-MANAGER.
  //
  //  « Ensuite le ln signer doit pouvoir etre tellecharger en pdf, et
  //  egalement renvoyer par pdf au leistungsnachweis manager » (Proprietaire,
  //  30.09). Le retour part DÉJÀ tout seul quand la dernière zone signable
  //  est signée (`ablage.js#unterschreiben`). Ce bouton-ci est l'autre
  //  chemin, celui de la clause : le geste EXPLICITE de celui qui a reçu le
  //  document — la Sakra, un Mitarbeiter, un profil de la Disposition qui ne
  //  tient pas les Leistungsnachweise — quand le retour automatique n'a pas
  //  abouti (appareil hors ligne) ou quand le Bauüberwacher a refusé la
  //  signature digitale et qu'il faut rendre ce qui EST signé.
  //
  //  POURQUOI GRISÉ ET NON ABSENT, ICI (S38). La rangée cache les gestes
  //  impossibles ; celui-ci fait exception, et pour une raison : tant que
  //  rien n'est signé, son motif ENSEIGNE la marche à suivre — « sans
  //  signature, rien ne repart au Leistungsnachweis-Manager ». Le cacher
  //  laisserait le receveur chercher un bouton qui n'existe pas encore. Le
  //  motif est celui de la porte, mot pour mot : l'écran ne réécrit pas le
  //  refus qu'il annonce.
  // ------------------------------------------------------------
  const rueckwegOffen = !!onZurueckAnManager && istLnw;
  const rueckwegGrund = stand.unterschrieben > 0 ? "" : DOKUMENT_REFUS.ohne_unterschrift_kein_rueckweg;
  // ------------------------------------------------------------
  //  01.10.2026 · concept LN digital §3.3 — « ZUR UNTERSCHRIFT FREIGEBEN »,
  //  ET SES QUATRE REFUS NOMMÉS AVANT LE CLIC.
  //
  //  Le bouton n'EST PAS caché quand il refuse, et c'est voulu, pour la même
  //  raison que « An den LN-Manager zurück » : son motif ENSEIGNE la marche à
  //  suivre. « Pflichtangaben fehlen » envoie corriger ; « Text läuft über »
  //  envoie raccourcir ; « Für eine Unterschriftszone ist keine berechtigte
  //  Person da » envoie au plan. Un bouton absent laisserait le manager
  //  chercher pourquoi il ne peut pas libérer.
  //
  //  LA MESURE DU PDF (② du §3.3) NE SE FAIT PAS ICI : rendre un PDF à chaque
  //  rendu de React coûterait une seconde par frappe, et « le chargement se
  //  paie avant la montre ». La règle pure accepte donc `plan: null` et refuse
  //  `freigabe_ohne_pdf_mass` — ce qui est la VÉRITÉ tant que personne n'a
  //  mesuré : l'écran n'affirme pas que la feuille tient. Le bouton reste
  //  pressable sur ce seul motif (c'est la porte qui mesure, et c'est elle qui
  //  tranchera), et il est grisé sur les trois autres, qui, eux, se jugent sans
  //  moteur. L'hôte qui préfère mesurer avant peut passer `freigabePruefung`.
  // ------------------------------------------------------------
  const freigabeOffen = !!onFreigeben && darfSchreiben && istLnw;
  const freigabeNein = !freigabeOffen ? null
    : (bueroFreigabeRefus({ dokument: d, gabarit: G, projekt: bueroProjekt }) || freigabePruefen(d, G, { plan: null, einsaetze, empfaenger, profile }).refus || null);   // LN Büro : d'abord la signature du bureau, dit AVANT le clic
  // Le seul refus que l'écran ne tient PAS pour un empêchement : « le PDF n'a
  // pas été mesuré ». C'est la porte qui le mesurera, au clic.
  const freigabeNurMass = !!freigabeNein && freigabeNein.code === "freigabe_ohne_pdf_mass";
  const kannFreigeben = freigabeOffen && (!freigabeNein || freigabeNurMass);
  const freigabeGrund = !freigabeNein || freigabeNurMass ? "" : freigabeNein.text;
  // §3.1 — LA SYNTHÈSE À L'OUVERTURE : les champs obligatoires manquants, les
  // incohérences observables (une ligne sans fonction du vordruck), les écarts
  // signalés par le terrain, et les signatures que le modèle exige. Quatre
  // lignes, chacune avec son nombre réel, et aucune qui compte zéro quand elle
  // n'a pas mesuré.
  const funktionNein = istLnw ? freigabePflichtPruefen(d, G) : null;
  const funktionZeilen = funktionNein && Array.isArray(funktionNein.zeilen) ? funktionNein.zeilen : null;
  // La règle du modèle, JUGÉE AVANT le clic : le bouton porte le motif.
  const sperre = versandSperre(d);
  const sperreText = sperre
    ? `${tt(sperre.text)}${sperre.felder.length ? " — " + sperre.felder.map((f) => tt(f)).join(", ") : ""}`
    : "";
  const leute = Array.isArray(empfaenger) ? empfaenger : null;
  const gewaehlt = leute ? leute.filter((p) => p.an && !abgewaehlt.has(p.an)) : [];
  const umschalten = (an) => setAbgewaehlt((alt) => {
    const neu = new Set(alt);
    if (neu.has(an)) neu.delete(an); else neu.add(an);
    return neu;
  });

  // Un refus remonté par une porte s'AFFICHE. `null` = pas de refus.
  const melde = (r) => {
    if (r && r.refus) { const f = r.refus.code === "freigabe_pdf_laeuft_ueber" && Array.isArray(r.refus.felder) ? r.refus.felder : []; setRefusText(r.refus.text ? r.refus.text + (f.length ? " " + f.join(", ") : "") : ""); return true; }
    setRefusText("");
    return false;
  };

  const mitLauf = async (fn) => {
    setLaeuft(true);
    try { return await fn(); }
    catch (e) { toast && toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
    finally { setLaeuft(false); }
  };

  const exportieren = () => mitLauf(async () => {
    const r = onExport && await onExport(d.id);
    if (melde(r)) return;
    // Un débordement MESURÉ se dit — il ne se découvre pas chez le destinataire.
    if (r && r.plan && r.plan.ueberlaeufe && r.plan.ueberlaeufe.length) {
      toast && toast(`${tt("PDF erstellt")} — ${ueberlaufSatz(r.plan)}`, "warn");
      return;
    }
    toast && toast(tt("PDF erstellt."));
  });

  const drucken = () => mitLauf(async () => { melde(onDrucken && await onDrucken(d.id)); });

  // Wortlaut 258 — les pages du VRAI PDF, peintes dans le panneau. Un
  // débordement mesuré se dit ici aussi : on le voit avant de télécharger.
  const ansehen = () => mitLauf(async () => {
    const r = onAnsehen && await onAnsehen(d.id);
    if (melde(r)) return;
    if (!r || !Array.isArray(r.seiten)) return;
    setAnsicht(r);
    if (r.plan && r.plan.ueberlaeufe && r.plan.ueberlaeufe.length) {
      toast && toast(`${tt("PDF erstellt")} — ${ueberlaufSatz(r.plan)}`, "warn");
    }
  });
  // La pièce vue descend, elle-même — pas une seconde fabriquée après coup.
  const ansichtHerunterladen = () => mitLauf(async () => {
    if (!ansicht || typeof ansicht.herunterladen !== "function") return;
    await ansicht.herunterladen();
    toast && toast(tt("PDF heruntergeladen."));
  });

  // Wortlaut 260 — une zone signée par sa personne. Le trait vient du pad ;
  // le nom, l'heure et le droit, c'est la porte qui les pose et les juge.
  //  R35 · 27.10.2026 (Staging, Écran-Tester, L1) — « Unterschrift speichern » :
  //  RIEN NE SE PASSAIT. Le refus de la porte s'écrivait en tête du panneau
  //  (dokument.refus), à des écrans au-dessus du pad : au téléphone, le
  //  Mitarbeiter ne voyait ni refus ni toast, et le compteur restait 0/2.
  //  Une signature non enregistrée ne se tait plus jamais : le motif se dit
  //  SOUS le pad (le trait reste), et par un toast ; sans réponse de la
  //  porte, l'écran le dit aussi.
  const padNein = (text) => {
    setZeichnen((alt) => (alt ? { ...alt, fehler: text } : alt));
    if (toast) toast(text, "warn");
  };
  const unterschriftSpeichern = () => mitLauf(async () => {
    if (!zeichnen || !zeichnen.bild) { padNein(tt(DOKUMENT_REFUS.ohne_strich)); return; }   // K1-BAU-SIGNATUR : « ohne Strich » UNTER den Pad (R35-Muster), nicht in den Kopf
    setZeichnen((alt) => (alt ? { ...alt, fehler: "" } : alt));
    const { r, nein } = await unterschriftSpeichernAusfuehren(onUnterschreiben, d.id,
      { zone: zeichnen.zone, bild: zeichnen.bild, kundenName: zeichnen.kundenName }, tt);
    if (nein) { melde(r); padNein(nein); return; }
    melde(r);
    setZeichnen(null);
    // L6 — « gespeichert » seulement sur ce que le serveur a pris : un geste en
    // file (appareil sans réseau, ou clé encore dans la file P8) se dit tel.
    const m = gesteMeldung(r, "unterschreiben", null);
    if (toast && m.art) toast(tt(m.text), m.art);
    else if (toast) toast(r && r.vollstaendig
      ? tt("Alle Zonen unterschrieben — das Dokument ist abgeschlossen.")
      : tt("Unterschrift gespeichert."));
  });

  // ------------------------------------------------------------
  //  Wortlaut 513 — LES TROIS TEMPS DU GESTE DIRECT : ouvrir (la porte juge
  //  et la session se fige, le verrou de l'appareil se pose), le trait dans
  //  le pad par-dessus la feuille, « Fertig » (la porte écrit, datée, avec
  //  la mention de l'appareil de la Sakra ; le mode se termine ; le
  //  téléphone est de retour chez la Sakra avec « vom Bauüberwacher
  //  unterschrieben »). Le ✕ du lecteur rend l'appareil sans signature.
  // ------------------------------------------------------------
  const bauueberwacherLassen = (_ev, zoneWahl = null) => mitLauf(async () => {   // M3 fix-gros2 n°19 : `zoneWahl` = la zone CLIQUÉE (bouton de zone, sous l'interrupteur)
    if (!kundenDirekt || typeof kundenDirekt.oeffnen !== "function") return;
    const eigene = fix && zoneWahl && zoneWahl.id && !(bauue.zone && bauue.zone.id === zoneWahl.id) ? zoneWahl : null;
    if (bauueGrund && !eigene) { setBauueRefus(bauueGrund); toast && toast(bauueGrund, "warn"); return; }
    const r = await kundenDirekt.oeffnen(eigene || bauue.zone);
    if (!r || r.refus) {
      const n = r && r.refus ? r.refus : null;
      const text = n ? tt(n.text) + (Array.isArray(n.personen) && n.personen.length ? ` (${n.personen.join(", ")})` : "") : tt("Aktion fehlgeschlagen");
      setBauueRefus(text); toast && toast(text, "warn"); return;
    }
    setBauueRefus(""); setRefusText("");
    setKundePad({
      zone: r.zone || eigene || bauue.zone, sitzung: r.sitzung, felder: Array.isArray(r.felder) ? r.felder : [],
      name: clean(kundenDirekt.ansprechpartner) || "", angaben: {}, bild: null, fehler: "", geste: null,
    });
  });
  const kundeFertig = () => mitLauf(async () => {
    const k = kundePad;
    if (!k || !k.bild || !clean(k.name) || !kundenDirekt || typeof kundenDirekt.unterschreiben !== "function") return;
    // L'identifiant et l'heure sont tirés UNE fois par trait (§6.3) : un
    // second « Fertig » après un refus rend le même événement à la porte.
    const geste = k.geste || { ereignisId: ereignisKennungNeu(), zeit: new Date().toISOString() };
    setKundePad((alt) => (alt ? { ...alt, geste, fehler: "" } : alt));
    const r = await kundenDirekt.unterschreiben({
      sitzung: k.sitzung, zone: k.zone.id, bild: k.bild, kundenName: clean(k.name),
      angaben: bauueFelderWerte(k.felder, k.angaben), ereignisId: geste.ereignisId, zeit: geste.zeit,
    });
    if (!r || r.refus) {
      // Le trait RESTE : rien n'est effacé, le motif se lit sous le pad.
      setKundePad((alt) => (alt ? { ...alt, fehler: r && r.refus ? tt(r.refus.text) : (fix ? ttKunde("Aktion fehlgeschlagen") : DOKUMENT_REFUS.ohne_strich) } : alt));   // M3 fix-gros2 n°16 : une porte muette n'est pas un trait absent
      return;
    }
    setKundePad(null);
    if (typeof kundenDirekt.schliessen === "function") kundenDirekt.schliessen({ unterschrieben: true });
    const m = gesteMeldung(r, "unterschreiben", null);
    const wer = `${tt(BAUUEBERWACHER_TEXT.vomBauueberwacher)} · ${clean(k.name)}`;
    if (toast) toast(m.art ? `${wer} · ${tt(m.text)}` : wer, m.art || undefined);
  });
  const kundeAbbrechen = () => {
    setKundePad(null);
    if (kundenDirekt && typeof kundenDirekt.schliessen === "function") kundenDirekt.schliessen({ unterschrieben: false });
  };

  // Wortlaut 263 ⑥ — le geste explicite du receveur. La porte tire le PDF
  // SIGNÉ, le range et sonne chez chaque profil qui tient les
  // Leistungsnachweise ; l'écran ne compte rien lui-même — il dit ce que la
  // porte a fait (`gemeldet`), et son refus quand elle refuse.
  const zurueckAnManager = () => mitLauf(async () => {
    const r = onZurueckAnManager && await onZurueckAnManager(d.id, { von: akteur });
    if (melde(r)) return;
    // L6 — un retour pris sans réseau n'a sonné chez personne : il le dit.
    const m = gesteMeldung(r, "zurueck", "");
    if (m.art) { toast && toast(tt(m.text), m.art); return; }
    // Wortlaut 526 ① — la dernière signature rend DÉJÀ le LN au manager
    // (`unterschreiben`, retour automatique). Le bouton retrouve alors ce
    // retour (§3.6) et la porte rend `gemeldet: 0` : « · 0 Benachrichtigungen »
    // se lisait comme un échec. L'écran dit ce qui est vrai : c'est déjà chez
    // le manager, et où il le voit.
    if (r && r.wiederholung) {
      toast && toast(tt("Der Leistungsnachweis ist bereits beim LN-Management: dort oben unter „Zurückgemeldete Leistungsnachweise“."));
      return;
    }
    const n = r && typeof r.gemeldet === "number" ? r.gemeldet : null;
    toast && toast(n === null
      ? tt("An den Leistungsnachweis-Manager zurückgemeldet.")
      : `${tt("An den Leistungsnachweis-Manager zurückgemeldet")} · ${n} ${tt("Benachrichtigungen")}`);
  });

  // §3.3 — LA LIBÉRATION. Le manager a vu le PDF (« PDF ansehen » le lui montre
  // juste à côté) ; la porte rejoue les quatre vérifications et range la
  // décision avec le PDF contrôlé. L'écran ne décide rien, il demande.
  /* 23.12.2026, LN Büro : chaque trou restant est confirmé par la personne, avec son motif, avant de signer */ const quittieren = (o) => mitLauf(async () => { const motiv = await trouFragen(o); if (motiv && !melde(await onPflichtQuittieren(d, { feld: o.feld, label: o.label, motiv }))) toast && toast(tt("Offene Angabe bestätigt — sie steht im Verlauf")); }); const freigeben = () => mitLauf(async () => {
    const ja = freigabeFrage && bueroLn ? await freigabeFrage(d) : await frage({
      // 07.10.2026 : rien n'est détruit ici ; sans cela, la boîte affiche la poubelle rouge.
      gefahr: false,
      titel: tt("Zur Unterschrift freigeben"),
      text: tt("Geprüft werden: Pflichtangaben und Funktionen, das Maß des PDF, die Empfänger und die Rechte jeder Zone, und der Weg über das Papier."),
      okLabel: tt("Jetzt freigeben"),
    });
    if (!ja) return;
    const r = onFreigeben && await onFreigeben(d.id, { gabarit: G, einsaetze, empfaenger, profile, von: akteur });
    if (melde(r)) return;
    toast && toast(tt(BEREIT_ZUR_UNTERSCHRIFT));
  });

  // §3.2 — LE TERRAIN SIGNALE UN ÉCART. Le motif est OBLIGATOIRE : une tâche
  // posée au manager sans dire ce qui cloche l'enverrait relire tout le
  // document (« un refus exige son motif »). Aucune cellule n'est réécrite —
  // c'est le manager qui tranche la correction.
  const korrekturAnfordern = () => mitLauf(async () => {
    const a = await frage({
      // 07.10.2026 : rien n'est détruit ici ; sans cela, la boîte affiche la poubelle rouge.
      gefahr: false,
      titel: tt("Angaben stimmen nicht"),
      text: tt("Der Leistungsnachweis-Manager entscheidet über die Korrektur. Es wird keine Zelle überschrieben."),
      eingabe: { label: tt("Was stimmt nicht? (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Korrektur anfordern"),
    });
    if (!a || !a.ok) return;
    const r = onKorrekturAnfordern && await onKorrekturAnfordern(d.id, {
      art: KORREKTUR_ANFRAGE_ART.FELD, grund: clean(a.text), von: akteur, gabarit: G,
    });
    if (melde(r)) return;
    toast && toast(tt("Korrektur angefordert — der Leistungsnachweis-Manager entscheidet."));
  });

  const herunterladen = () => mitLauf(async () => {
    const r = onHerunterladen && await onHerunterladen(d.id);
    if (melde(r)) return;
    if (r && r.plan && r.plan.ueberlaeufe && r.plan.ueberlaeufe.length) {
      toast && toast(`${tt("PDF heruntergeladen")} — ${ueberlaufSatz(r.plan)}`, "warn");
      return;
    }
    toast && toast(tt("PDF heruntergeladen."));
  });

  const teilen = () => mitLauf(async () => {
    if (sperre) { setRefusText(sperre.text); return; }
    // Une seule personne cochée qui a un numéro : wa.me s'ouvre sur elle.
    const mitTel = gewaehlt.filter((x) => x.tel);
    const r = onTeilen && await onTeilen(d.id, { tel: mitTel.length === 1 ? mitTel[0].tel : "" });
    if (melde(r)) return;
    if (r && r.art === "geteilt") toast && toast(tt("Über die Teilen-Funktion des Geräts gesendet."));
    else if (r && r.art === "abgebrochen") toast && toast(tt("Teilen abgebrochen — nichts wurde gesendet."), "warn");
    else if (r && r.art === "wa_link") toast && toast(tt("PDF heruntergeladen und WhatsApp geöffnet — die Datei dort anhängen."), "warn");
  });

  const appSenden = () => mitLauf(async () => {
    if (sperre) { setRefusText(sperre.text); return; }
    if (!gewaehlt.length) { setRefusText("Keine Person mit Zugang zur App ausgewählt."); return; }
    // 30.09.2026 · P5 — SANS `eingabe`, `frage` REND UN BOOLÉEN. La réponse
    // était lue comme un objet : `true.ok` vaut `undefined`, donc `!a.ok` est
    // VRAI même quand la personne a dit oui. Le geste sortait toujours par le
    // `return`, sans un mot — « Senden » ouvrait une question dont la réponse
    // ne partait nulle part. Cette question ne demande aucun texte : sa
    // réponse se lit telle qu'elle est.
    // 01.10.2026 . decision 21-57 n21 . L ENVOI D UNE VERSION NON LIBEREE
    // AVERTIT, IL NE REFUSE PAS. La route du palier 1 est en ligne et des
    // equipes travaillent dessus : la fermer casserait un chemin deploye. Ce
    // qui manquait n etait pas un verrou, c etait la PHRASE : la porte ecrit
    // deja `freigegeben: false` au Verlauf, et l ecran se taisait. Il le dit
    // maintenant AVANT le geste, et il dit aussi ce qui sera inscrit, pour que
    // personne ne decouvre la mention apres coup. Nommer n est pas condamner.
    const ja = await frage({
      // 07.10.2026 : rien n'est détruit ici ; sans cela, la boîte affiche la poubelle rouge.
      gefahr: false,
      titel: tt("In der App senden"),
      text: `${tt("Das PDF geht mit einer Benachrichtigung an:")} ${gewaehlt.map((x) => x.name).join(", ")}`,
      details: freigabe ? undefined
        : tt("Diese Fassung ist nicht freigegeben. Sie geht trotzdem hinaus, und der Verlauf hält fest, dass sie ohne Freigabe gesendet wurde."),
      okLabel: tt("Senden"),
    });
    if (!ja) return;
    // §3.4 — le responsable de collecte voyage AVEC l'envoi : la porte le juge
    // admissible, et refuse « Zuständige Person fehlt » s'il n'y en a aucun.
    const r = onAppSenden && await onAppSenden(d.id, gewaehlt,
      { sammelverantwortlicher: clean(sammel) || null, einsaetze, profile });
    if (melde(r)) return;
    // 07.10.2026 — « gesendet an 1 Personen » : le nombre décide du mot.
    // 16.10.2026 · BUGS-947 S101-2 — ZERO EST UN NOMBRE. La porte qui rend
    // `gesendet: 0` (personne n'a de compte app, par exemple) tombait dans le
    // `||` et le toast annoncait le nombre de COCHES : « gesendet an 3
    // Personen » quand pas une seule cloche n'etait partie.
    const anzahl = r && typeof r.gesendet === "number" ? r.gesendet : gewaehlt.length;
    toast && toast(`${tt("In der App gesendet an")} ${anzahl} ${tt(anzahl === 1 ? "Person" : "Personen")}`);
  });

  const dateiGewaehlt = async (ev) => {
    const f = ev && ev.target && ev.target.files && ev.target.files[0];
    if (ev && ev.target) ev.target.value = "";
    if (!f) return;
    await mitLauf(async () => {
      const datei = await prepFile(f); const qrWarnung = lnProjektBueroAn() ? lnQrRueckgabeWarnung(lnQrLesen(await lnQrAusDatei(datei)), d) : null;   /* OF-1 (M3) : un QR d'un autre LN / d'une autre version → avertissement seul, rien de bloqué */
      const r = onRueckgabe && await onRueckgabe(d.id, {
        datei, woche: clean(d.zeitraum && d.zeitraum.woche), version: d.version, von: akteur,
      });
      if (qrWarnung && toast) toast(qrWarnung); if (melde(r)) return;
      if (fix && r && r.hinweis) { toast && toast(`${tt("Rückgabe hinterlegt, Zustand unverändert:")} ${tt(r.hinweis.text || "")}`, "warn"); return; }   // M3 fix-gros2 n°3 : la porte a rangé SANS changer l'état — on le dit
      toast && toast(tt("Rückgabe hinterlegt — dem Dokument, der Woche und der Version zugeordnet."));
    });
  };

  // `frageTitel` arrive DÉJÀ traduit, depuis le bouton qui l'appelle. Une
  // chaîne allemande nue qui voyage en paramètre et ne rencontre `tt()` que
  // plus bas est invisible au garde des cinq langues : il ne voit que les
  // `tt("…")` littéraux. Le banc de la livraison l'a mesuré sur « Rückgabe als
  // unterschrieben anerkennen ». Traduire au point d'appel rend la phrase
  // visible à qui la cherche, et ne change rien au moment du rendu.
  const zustandSetzen = (nach, frageTitel) => mitLauf(async () => {
    // Le refus est JUGÉ avant le clic : un bouton qui ouvre une question dont
    // la réponse est « non » fait perdre un geste (n°… « un bouton qui ouvre
    // une question », 24.09).
    const nein = uebergangPruefen(d.zustand, nach, d);
    if (nein) { setRefusText(nein.text); return; }
    // 30.09.2026 · P5 — LA QUESTION DEMANDAIT UN TEXTE QU'ELLE N'OFFRAIT PAS.
    // Elle lisait `a.text` et jugeait `a.ok` alors qu'elle était posée SANS
    // `eingabe` : `frage` rendait donc un booléen, `a.ok` valait `undefined`,
    // et aucun changement d'état ne partait jamais — ni « versendet », ni
    // « unterschrieben », ni « abgelehnt ». La boîte porte désormais son champ
    // de motif, et le motif est OBLIGATOIRE pour un rejet : un refus dit
    // pourquoi (règle du 09.08), et le Verlauf le garde.
    const a = await frage({
      // 07.10.2026 : rien n'est détruit ici ; sans cela, la boîte affiche la poubelle rouge.
      gefahr: false,
      titel: frageTitel,
      text: tt("Das wird im Verlauf festgehalten."),
      okLabel: tt("Bestätigen"),
      eingabe: nach === Z_ABGELEHNT
        ? { label: tt("Grund der Ablehnung (Pflicht)"), pflicht: true, mehrzeilig: true }
        : { label: tt("Grund (optional)") },
    });
    if (!a || !a.ok) return;
    melde(onZustand && await onZustand(d.id, nach, { grund: clean(a.text), von: akteur }));
  });

  // 01.10.2026 . décision n°26 — LE DÉCLENCHEUR QUI MANQUAIT. L état
  // « archiviert » vivait déjà dans le modèle, toutes les transitions y
  // menaient, et AUCUN écran ne le posait. Le motif est obligatoire des deux
  // côtés : ici pour que la personne sache qu on le lui demandera, et dans la
  // porte parce qu une garde d écran seule se contourne.
  const archivieren = () => mitLauf(async () => {   // G17 (Proprietaire 09.11 : « nur die Fassung, mit Nachführen ») : le texte dit que la version précédente revient et que le planFolger poursuit
    const a = await frage({
      gefahr: true,
      titel: istLnw ? tt("Leistungsnachweis archivieren?") : tt("Dokument archivieren?"),   // P80/G18 (21-F12) : le mot suit la Vorlage — un Dokument n'est pas un Leistungsnachweis
      text: tt("Diese Fassung verlässt die Mappe und die laufende Liste. Sie wird nicht gelöscht und bleibt auffindbar. Gibt es eine frühere Fassung, gilt sie wieder als aktuell; ändert sich der Plan, führt die App die Kette mit einem neuen Entwurf weiter."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Archivieren"),
    });
    if (!a || !a.ok) return;
    const r = onArchivieren && await onArchivieren(d.id, { grund: clean(a.text), von: akteur });
    if (melde(r)) return;
    toast && toast(istLnw ? tt("Leistungsnachweis archiviert.") : tt("Dokument archiviert."));   // P80/G18 (21-F12)
  });

  const neueVersion = () => mitLauf(async () => {
    const a = await frage({
      // 07.10.2026 : rien n'est détruit ici ; sans cela, la boîte affiche la poubelle rouge.
      gefahr: false,
      titel: tt("Neue Version anlegen"),
      text: tt("Die bestehende Version bleibt unverändert erhalten und wird mit der neuen verkettet."),
      eingabe: { label: tt("Grund"), platzhalter: tt("z. B. Korrektur nach Rückmeldung") },
      okLabel: tt("Version anlegen"),
    });
    if (!a || !a.ok) return;
    melde(onNeueVersion && await onNeueVersion(d.id, { grund: clean(a.text), von: akteur }));
  });

  // ---- l'aperçu : le même texte que la feuille ----
  const kopfZellen = G.kopf || [];
  const abschnitte = G.abschnitte || []; /* V-C2-3 (M10-C2, 04.12) : UN SEUL geste plein — l étape SUIVANTE du chemin (libérer → signer en app, puis par le Bauüberwacher → reconnaître la pièce signée → envoyer) : le premier là ET ouvrable, sinon le premier là ; les autres en contour */ const PLEIN = [["freigeben", freigabeOffen && !freigabe, !laeuft && kannFreigeben], ["unterschreiben", typeof onUnterschreiben === "function", !laeuft && !signSperre], ["bauue", !!kundenDirekt, !laeuft], ["anerkennen", darfSchreiben && hatRueckgabe && d.zustand !== Z_UNTERSCHRIEBEN && (!fix || !uebergangPruefen(d.zustand, Z_UNTERSCHRIEBEN, d)), !laeuft], ["appSenden", !!(onAppSenden && darfSenden), !laeuft && !sperre && gewaehlt.length > 0]].filter(([, da]) => da); const plein = (PLEIN.find(([, , offen]) => offen) || PLEIN[0] || [])[0]; const knopf = (k) => (plein === k ? "btn-prim" : "btn-ghost"); const ik = (name) => <LinienIcon name={name} size={18} className="dka-ik" />;

  return (
    <div className="dka" data-testid="dokument-ansicht" data-anker="dokument.schirm" data-einfach={einfach ? (mehr ? "auf" : "zu") : undefined}>
      <div className="dka-kopf" data-anker="dokument.kopf">
        <div className="dka-titel">
          <b>{tt(G.titel)}</b>
          <span className={"wchip " + chipVon(d.zustand)} data-testid="dka-zustand">{tt(bueroLn && d.zustand === "zu ergänzen" && !pflicht.length ? "Entwurf" : d.zustand)}</span>
          {/* Wortlaut 260 — une fiche à moitié signée le dit dans SA pastille. */}
          {stand.unterschrieben > 0 && !stand.vollstaendig &&
            <span className="wchip blue" data-testid="dka-teilweise">
              {`${stand.unterschrieben} / ${stand.imApp} ${tt("unterschrieben")}`}</span>}
          {/* 01.10.2026 · §3.3 — « Bereit zur Unterschrift » SE LIT de la
              décision rangée sur la version ; ce n'est pas un huitième état, et
              c'est pourquoi il vit dans SA pastille, à côté de l'état, et non à
              sa place (charte 4B point 6 : un statut se lit dans sa pastille). */}
          {freigabe &&
            <span className="wchip green" data-testid="dka-freigabe"
              title={`${tt("Freigegeben von")} ${clean(freigabe.von)} · ${berlinDatum(freigabe.am)}`}>
              {tt(BEREIT_ZUR_UNTERSCHRIFT)}</span>}<LnVersandBadge dok={d} freigegeben={!!freigabe} />
          {/* §3.3, §6.1 — une version PARTIE ne se réécrit plus : une correction
              fera la version suivante. Le dire ici évite au manager de
              découvrir la règle au moment où il corrige. */}
          {d.verteilt && d.verteilt.dateiId &&
            <span className="wchip slate" data-testid="dka-verteilt"
              title={tt("Diese Fassung ist verteilt: ihr Inhalt wird nicht mehr überschrieben — eine Korrektur entsteht als neue, verkettete Version.")}>
              {tt("verteilt")}</span>}
          {/* §4 — le dossier n'est pas clos parce que le digital l'est. */}
          {stand.dossierVollstaendig === false && stand.digitalVollstaendig &&
            <span className="wchip amber" data-testid="dka-papier-offen">
              {tt("Handschriftliche Pflicht offen")}</span>}
        </div>
        <div className="dka-meta">
          <span>{tt("Vorlage")} {G.version || tt(ZU_ERGAENZEN_TEXT)}</span>
          <span>{tt("Version")} {d.version}</span>
          {d.akte && <span>{clean(d.akte)}</span>}
          {d.erstelltAm && <span>{berlinDatum(d.erstelltAm)}</span>}
        </div>
        {onSchliessen &&
          <button className="dka-x" onClick={() => onSchliessen()} data-anker="dokument.schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>}
      </div>

      {refusText &&
        <div className="dka-refus" role="alert" data-testid="dka-refus" data-anker="dokument.refus">{tt(refusText)}</div>}

      {/* 08.10.2026 · Wortlaut 451 : la pièce déjà rangée de cette version a
          été tirée par l'app sur autre chose que l'original seul. Elle reste
          au magasin, hors de sa catégorie ; l'écran le dit, et ce qui sort
          désormais est l'original de Proprietaire rempli. */}
      {vomSystemErzeugt(d) &&
        <p className="dka-hinweis" role="note" data-testid="dka-system-erzeugt" data-anker="dokument.system-erzeugt">
          {fix ? ik("einstellungen") : "⚙️ "}{tt(SYSTEM_ERZEUGT_LABEL)}: {tt("Die abgelegte Ausgabe dieser Version wurde vom System erzeugt und zählt nicht zu den Dokumenten dieser Kategorie. Maßgeblich ist allein das Original, ausgefüllt.")}
        </p>}

      {/* ---- Wortlaut 513 : LES DEUX GESTES DE SIGNATURE, EN TÊTE DE L'ÉCRAN,
              visibles sans dérouler (mesuré avant : le geste de 510 vivait à
              1 702 px du haut, sous l'aperçu du PDF, et la zone du
              Bauüberwacher à 4 728 px). D'abord la Sakra (510, « In der App
              unterschreiben »), puis le Bauüberwacher (décision 456 : elle
              signe, puis elle tend l'appareil). Chacun est TOUJOURS rendu
              quand l'hôte le câble, et dit son motif sous la rangée quand il
              ne peut pas s'ouvrir (zone déjà signée, nom et heure ; aucune
              zone sur ce modèle ; une porte qui refuse). Les ancres de 510
              sont gardées : une sonde cherche par ancre. ---- */}
      {(typeof onUnterschreiben === "function" || kundenDirekt) &&
        <div className="dka-akt dka-unterschrift-leiste" data-anker="dokument.unterschrift-leiste">
          {typeof onUnterschreiben === "function" && !maFertig &&
            <button className={meinVorab && !meinVorab.zone ? "btn-ghost" : knopf("unterschreiben")} disabled={laeuft || !!signSperre} onClick={inDerAppUnterschreiben}
              title={signSperre || tt("Das Dokument in voller Größe lesen und danach unterschreiben.")}
              data-anker="dokument.pdf-ansicht.unterschreiben">{ik("unterschrift")}{tt("In der App unterschreiben")}</button>}
          {kundenDirekt &&
            <button className={knopf("bauue") + " dka-bauue"} disabled={laeuft} onClick={bauueberwacherLassen}
              title={bauueGrund || tt("Das Gerät dem Bauüberwacher geben: er sieht das Blatt in voller Größe und unterschreibt mit dem Finger.")}
              data-anker="dokument.pdf-ansicht.bauueberwacher"
              data-stand={!bauue.zone ? "keine-zone" : bauue.unterschrift ? "unterschrieben" : "offen"}>
              {ik("unterschrift")}{tt(BAUUEBERWACHER_TEXT.geste)}</button>}
          {(meinRefus || (meinVorab && meinVorab.text)) &&
            <p className="dka-e-grund" role="status" data-anker="dokument.pdf-ansicht.unterschreiben-grund">{maFertig ? (d.zustand === "unterschrieben" ? tt("Fertig unterschrieben. Du musst nichts mehr tun.") : tt("Hier ist nichts mehr zu unterschreiben.")) : meinRefus || meinVorab.text}</p>}
          {kundenDirekt && (bauueRefus || bauueGrund) &&
            <p className="dka-e-grund" role="status" data-anker="dokument.pdf-ansicht.bauueberwacher-grund">{bauueRefus || bauueGrund}</p>}
        </div>}

      {/* ---- les gestes. Un geste impossible n'est pas affiché grisé : il
              n'est pas là. Un geste possible dit ce qu'il fait. ---- */}
      <div className="dka-akt" data-anker="dokument.aktionen">
        {/* Wortlaut 263 ② : LE MANAGER CORRIGE À LA MAIN, AVANT L'ENVOI. Le
            geste existe tant que le document est un Leistungsnachweis ; quand
            il ne peut pas aboutir (figé, déjà signé), il porte son MOTIF au
            lieu de disparaître — c'est la différence entre « rien à faire »
            et « une signature l'atteste déjà, faites-en une version ». */}
        {korrekturOffen &&
          <button className="btn-ghost" disabled={laeuft || !kannKorrigieren}
            data-anker="dokument.bearbeiten" data-testid="dka-bearbeiten"
            title={korrekturNein ? tt(korrekturNein.text)
              : bearbeiten ? tt("Die Bearbeitung schließen")
                : tt("Alle Angaben des Leistungsnachweises von Hand an die Wirklichkeit auf der Baustelle anpassen")}
            onClick={() => { setRefusText(""); setBearbeiten((x) => !x); }}>
            {ik("stift")}{bearbeiten ? tt("Bearbeitung schließen") : tt("Bearbeiten")}</button>}
        {/* 01.10.2026 · §3.3 : « Zur Unterschrift freigeben ». Grisé AVEC son
            motif quand l'une des quatre vérifications manque (S38) ; absent
            quand la version est déjà libérée — il n'y a plus rien à libérer, et
            la pastille de l'en-tête le dit déjà. */}
        {freigabeOffen && !freigabe &&
          <button className={knopf("freigeben")} disabled={laeuft || !kannFreigeben} onClick={freigeben}
            data-anker="dokument.freigeben" data-testid="dka-freigeben"
            title={freigabeGrund ? tt(freigabeGrund)
              : tt("Geprüft werden: Pflichtangaben und Funktionen, das Maß des PDF, die Empfänger und die Rechte jeder Zone, und der Weg über das Papier.")}>
            {/* PAS UNE COCHE. Le banc de la charte interdit les coches sur
                cet écran, et il a raison bien au-delà du style : une coche
                posée à côté d'un geste se lit comme une case cochée du
                formulaire, et cet écran « ne coche aucune case ». Un cadenas
                qui s'ouvre dit ce que le geste fait — il libère —, sans rien
                attester. */}
            {lnOrdreUnterschriftAn() ? <>{ik("send")}{tt(ZUR_UNTERSCHRIFT_SENDEN)}</> : <>{ik("schloss_offen")}{tt("Zur Unterschrift freigeben")}</>}</button>}   {/* LN-ORDRE W5 : sous AN, le verbe du LN-Postfach et d'ici est le même */}
        {/* §3.2 — le terrain signale un écart. Le geste n'existe que si l'hôte
            câble la porte, et sur un Leistungsnachweis seulement. */}
        {onKorrekturAnfordern && istLnw &&
          <button className="btn-ghost" disabled={laeuft} onClick={korrekturAnfordern}
            data-anker="dokument.korrektur-anfordern" data-testid="dka-korrektur-anfordern"
            title={tt("Der Leistungsnachweis-Manager entscheidet über die Korrektur. Es wird keine Zelle überschrieben.")}>
            {ik("alert")}{tt("Angaben stimmen nicht")}</button>}
        {/* Wortlaut 258 : on VOIT le PDF avant de le télécharger. */}
        {onAnsehen &&
          <button className="btn-ghost" disabled={laeuft} onClick={ansehen}
            title={tt("Das PDF so ansehen, wie es heruntergeladen oder gesendet wird")}
            data-anker="dokument.pdf-ansehen" data-testid="dka-pdf-ansehen">{ik("auge")}{tt("PDF ansehen")}</button>}
        {/* Le PDF qui DESCEND quand l'hôte sait le faire ; sinon celui qu'on
            range (hôtes qui n'ont que `onExport`). Une seule prise. */}
        {onHerunterladen
          ? <button className="btn-ghost" disabled={laeuft} onClick={herunterladen}
            data-anker="dokument.pdf" data-testid="dka-pdf">{ik("herunter")}{tt("PDF herunterladen")}</button>
          : onExport && <button className="btn-ghost" disabled={laeuft} onClick={exportieren}
            data-anker="dokument.pdf" data-testid="dka-pdf">{ik("doc")}{tt("PDF erzeugen")}</button>}
        {onDrucken &&
          <button className="btn-ghost" disabled={laeuft} onClick={drucken}
            data-anker="dokument.drucken" data-testid="dka-drucken">{ik("drucker")}{tt("Drucken")}</button>}
        {onArchivieren && darfArchivieren && d.zustand !== "archiviert" &&
          <button className="btn-ghost" disabled={laeuft} onClick={archivieren}
            title={tt("Diese Fassung verlässt die Mappe und die laufende Liste. Sie wird nicht gelöscht und bleibt auffindbar. Gibt es eine frühere Fassung, gilt sie wieder als aktuell; ändert sich der Plan, führt die App die Kette mit einem neuen Entwurf weiter.")}
            data-anker="dokument.archivieren" data-testid="dka-archivieren">{ik("box")}{tt("Archivieren")}</button>}
        {onTeilen &&
          <button className="btn-ghost" disabled={laeuft || !!sperre} onClick={teilen}
            title={sperre ? sperreText : tt("Über die Teilen-Funktion des Geräts, sonst als Link zu WhatsApp")}
            data-anker="dokument.whatsapp" data-testid="dka-whatsapp">{ik("chat")}{tt("Per WhatsApp")}</button>}
        {onAppSenden && darfSenden &&
          <button className={knopf("appSenden")} disabled={laeuft || !!sperre || !gewaehlt.length} onClick={appSenden}
            title={sperre ? sperreText
              : fix && leute === null ? tt("Empfänger werden gelesen …")   /* M3 fix-gros2 n°17 */
              : !gewaehlt.length ? tt("Keine Person mit Zugang zur App ausgewählt.")
                : tt("Das PDF geht mit einer Benachrichtigung an die ausgewählten Personen.")}
            data-anker="dokument.app-senden" data-testid="dka-app-senden">
            {ik("send")}{tt("In der App senden")}{gewaehlt.length ? ` (${gewaehlt.length})` : ""}</button>}
        {/* Wortlaut 263 ⑥ : le receveur rend le LN SIGNÉ au
            Leistungsnachweis-Manager. Grisé tant que rien n'est signé, avec
            le motif de la porte (S38) — voir l'en-tête du calcul. */}
        {rueckwegOffen &&
          <button className="btn-ghost" disabled={laeuft || !!rueckwegGrund} onClick={zurueckAnManager}
            data-anker="dokument.zurueck-an-manager" data-testid="dka-zurueck-manager"
            title={rueckwegGrund ? tt(rueckwegGrund)
              : tt("Das unterschriebene PDF geht an die Personen zurück, die die Leistungsnachweise führen.")}>
            {ik("zurueck")}{tt("An den LN-Manager zurück")}</button>}
        {darfSchreiben && !eingefroren && !uebergangPruefen(d.zustand, Z_GESENDET) && /* 09.11 Audit K4 G18 : seulement ce que le modèle permet (jamais depuis « abgelehnt » / « zurück ») */
          <button className="btn-ghost" disabled={laeuft || !!sperre} data-anker="dokument.versenden" data-testid="dka-senden"
            title={sperre ? sperreText : tt("Für ein Dokument, das außerhalb der App verschickt wurde (E-Mail, Papier)")}
            onClick={() => zustandSetzen(Z_GESENDET, tt("Dokument versenden"))}>
            {ik("mail")}{tt("Als gesendet markieren")}</button>}
        {darfSchreiben && hatRueckgabe && d.zustand !== Z_UNTERSCHRIEBEN && (!fix || !uebergangPruefen(d.zustand, Z_UNTERSCHRIEBEN, d)) && /* M3 fix-gros2 n°2 : seulement si le modèle le permet (depuis « zurück erhalten ») */
          <button className={knopf("anerkennen")} disabled={laeuft} data-anker="dokument.unterschrieben" data-testid="dka-unterschrieben"
            onClick={() => zustandSetzen(Z_UNTERSCHRIEBEN, tt("Rückgabe als unterschrieben anerkennen"))}>
            {ik("check")}{tt("Als unterschrieben anerkennen")}</button>}
        {darfSchreiben && (fix ? !uebergangPruefen(d.zustand, Z_ABGELEHNT, d) : d.zustand === Z_GESENDET) && /* M3 fix-gros2 n°18 : aussi depuis « zurück erhalten » (objekt.js) */
          <button className="btn-ghost" disabled={laeuft} data-anker="dokument.abgelehnt" data-testid="dka-abgelehnt"
            onClick={() => zustandSetzen(Z_ABGELEHNT, tt("Dokument wurde abgelehnt"))}>
            {ik("kreuz")}{tt("Ablehnung erfassen")}</button>}
        {darfSchreiben && (eingefroren || d.zustand === Z_ABGELEHNT) && /* G18 : corriger un document refusé = une version neuve, reliée */
          <button className="btn-ghost" disabled={laeuft} data-anker="dokument.neue-version" data-testid="dka-neue-version"
            onClick={neueVersion}>{ik("plus")}{tt("Neue Version anlegen")}</button>}
      </div>

      {(eingefroren || d.zustand === Z_ABGELEHNT) &&
        <div className="dka-hinweis" data-testid="dka-hinweis-version">
          {einfach ? (eingefroren ? tt("Dieses Dokument ist fertig und bleibt so. Stimmt etwas nicht? Sag es dem Büro.") : tt("Dieses Dokument wurde abgelehnt. Das Büro macht ein neues.")) : eingefroren ? tt("Dieses Dokument ist abgeschlossen. Es wird nicht überschrieben — eine Korrektur entsteht als neue, verkettete Version.") : tt("Dieses Dokument wurde abgelehnt. Die Korrektur entsteht als neue, verkettete Version; diese Fassung bleibt unverändert.")}
        </div>}

      {/* ============================================================
          01.10.2026 · concept LN digital §3.1 et §5 — LA SYNTHÈSE À
          L'OUVERTURE, ET LES CINQ DIMENSIONS.

          « À l'ouverture, le manager trouve une synthèse : champs obligatoires
          manquants, incohérences observables, différences déjà signalées par le
          terrain et signatures requises par le modèle. » Elle est EN TÊTE,
          avant l'aperçu : on ne découvre pas un trou après avoir lu deux pages.

          Et la phrase de synthèse des dimensions au-dessus : « Le nombre de
          signatures seul ne suffit pas à expliquer un dossier » (§2). Elle
          vient de `dokumentDimensionen`, composée de CLÉS que `tt()` traduit —
          l'écran ne l'écrit pas.
          ============================================================ */}
      <MehrZumDokument einfach={einfach} mehr={mehr} setMehr={setMehr} tt={tt} />{dimensionen &&
        <section className="dka-block" data-anker="dokument.dimensionen" data-testid="dka-dimensionen">
          <h4>{tt("Lage dieses Dokuments")}</h4>
          <p className="dka-e-label" data-testid="dka-synthese-satz">
            {dimensionen.satzTeile.map((s) => tt(s)).join(" — ")}</p>
          <ul className="dka-liste">
            {["inhalt", "unterschriften", "umlauf", "rueckgabe", "kontrolle"].map((k) => (
              <li key={"dim-" + k} data-dimension={k} data-lage={dimensionen[k].lage}>
                <span className="dka-e-label">{tt(DIMENSION_LABEL[k])}</span>
                <span className={"wchip " + DIM_CHIP(dimensionen[k].lage)}>{tt(dimensionen[k].satz)}</span>
              </li>
            ))}
          </ul>
          {/* La prochaine action utile est un CODE côté règle ; l'écran choisit
              sa phrase. `null` = il n'y a rien à faire, et on le dit aussi. */}
          <p className="dka-hinweis" data-testid="dka-naechste-aktion">
            {tt("Nächster nützlicher Schritt")}: {tt(NAECHSTE_AKTION_SATZ[dimensionen.kontrolle.lage === "angenommen"
              ? "nichts" : (NAECHSTE_SATZ(dimensionen) || "nichts")])}
          </p>
        </section>}

      {istLnw &&
        <section className="dka-block" data-anker="dokument.synthese" data-testid="dka-synthese">
          <h4>{tt("Zusammenfassung beim Öffnen")}</h4>
          <ul className="dka-liste">
            <li data-testid="dka-synthese-pflicht">
              <span className="dka-e-label">{tt("Pflichtangaben, die fehlen")}</span>
              <span className={"wchip " + (pflicht.length ? "red" : "green")}>{pflicht.length}</span>
              {!!pflicht.length &&
                <span className="dka-e-grund">{pflicht.map((o) => tt(o.label)).join(" · ")}</span>}
            </li>
            <li data-testid="dka-synthese-funktion">
              <span className="dka-e-label">{tt("Zeilen ohne Funktion des Vordrucks")}</span>
              {/* `null` = on n'a pas pu lire le vordruck ; ce n'est PAS zéro, et
                  l'écran ne compte pas un inconnu comme un fait. */}
              <span className={"wchip " + (funktionZeilen === null ? (funktionNein ? "amber" : "green") : "red")}>
                {funktionZeilen === null ? (funktionNein ? tt(NICHT_GEMESSEN) : "0") : funktionZeilen.length}</span>
              {!!(funktionZeilen && funktionZeilen.length) &&
                <span className="dka-e-grund">{funktionZeilen.map((z) => clean(z.name)).join(" · ")}</span>}
            </li>
            <li data-testid="dka-synthese-feldmeldung">
              <span className="dka-e-label">{tt("Vom Feld gemeldete Abweichungen")}</span>
              <span className={"wchip " + (feldAnfragen === null ? "slate" : feldAnfragen.length ? "amber" : "green")}>
                {feldAnfragen === null ? tt(NICHT_GEMESSEN) : feldAnfragen.length}</span>
            </li>
            <li data-testid="dka-synthese-unterschreitung">
              <span className="dka-e-label">{tt(UNTERSCHREITUNG_HINWEIS)}</span>
              <span className={"wchip " + (unterschreitung === null ? "slate" : unterschreitung.length ? "amber" : "green")}>
                {unterschreitung === null ? tt(NICHT_GEMESSEN) : unterschreitung.length}</span>
              {!!(unterschreitung && unterschreitung.length) &&
                <span className="dka-e-grund">{unterschreitung.map((u) => {
                  const e = u.einheit === "m" || u.einheit === "h" ? " " + u.einheit : "";
                  const tag = String(u.tag || "").split("-").reverse().join(".");
                  return `${u.kuerzel || u.artikel} ${tag}: ${zahlSchreiben(u.bestellt)}${e} ${tt("bestellt")}, `
                    + `${zahlSchreiben(u.gemeldet)}${e} ${tt("bestätigt")}`;
                }).join(" · ")}</span>}
            </li>
            <li data-testid="dka-synthese-zonen">
              <span className="dka-e-label">{tt("Unterschriften, die die Vorlage verlangt")}</span>
              <span className={"wchip " + (stand.digital.offen.length ? "amber" : "green")}>
                {`${stand.digital.unterschrieben} / ${stand.digital.gesamt}`}</span>
              {/* §4 — les obligations manuscrites sont NOMMÉES à part, et un
                  modèle non lu rend `null`, jamais « aucune ». */}
              <span className="dka-e-grund">
                {stand.papierOffen === null
                  ? tt("Handschriftliche Pflichten nicht gemessen")
                  : stand.papierOffen.length
                    ? `${tt("Von Hand noch offen")}: ${stand.papierOffen.map((p) => tt(p.label)).join(" · ")}`
                    : tt("Keine handschriftliche Pflicht ist offen.")}
              </span>
            </li>
          </ul>
        </section>}

      {/* ---- §3.4 : LES QUATRE ÉVÉNEMENTS DE CIRCULATION, SÉPARÉS. Rien n'est
              déduit : un partage DEMANDÉ n'est pas une réception, et une
              ouverture n'est pas une lecture. Ce qui n'a pas été relevé le dit,
              au lieu de se montrer comme « rien n'est parti ». ---- */}
      {umlauf &&
        <section className="dka-block" data-anker="dokument.umlauf" data-testid="dka-umlauf">
          <h4>{tt("Umlauf dieser Fassung")}</h4>
          {!umlauf.gelesen &&
            <p className="dka-hinweis">{tt("Zum Umlauf dieser Fassung wurde nichts festgehalten.")}</p>}
          {umlauf.gelesen &&
            <ul className="dka-liste">
              {[
                [UMLAUF_ART.GESENDET, "In der App versendet", umlauf.gesendet],
                [UMLAUF_ART.GEOEFFNET, "In der App geöffnet", umlauf.geoeffnet],
                [UMLAUF_ART.GETEILT_ANGEFRAGT, "Teilen angefragt", umlauf.geteiltAngefragt],
                [UMLAUF_ART.HERUNTERGELADEN, "PDF heruntergeladen", umlauf.heruntergeladen],
              ].map(([art, label, e]) => (
                <li key={"um-" + art} data-umlauf={art}>
                  <span className="dka-e-label">{tt(label)}</span>
                  {e
                    ? <span className="wchip blue">{berlinDatum(e.am)}</span>
                    : <span className="wchip slate">{tt("nicht beobachtet")}</span>}
                  {e && e.von && <span className="dka-e-grund">{clean(e.von)}</span>}
                </li>
              ))}
            </ul>}
          <p className="dka-leer">
            {tt("Ein angefragtes Teilen belegt keine Zustellung, und ein Öffnen belegt kein Lesen.")}</p>
        </section>}

      {/* ---- §3.2 et §3.5 : LES DEMANDES DE CORRECTION REÇUES. Le choix du
              papier y figure aussi, et il porte sa phrase : il n'est PAS un
              refus de la prestation. ---- */}
      {anfragen !== null && !!anfragen.length &&
        <section className="dka-block" data-anker="dokument.korrekturanfragen" data-testid="dka-korrekturanfragen">
          <h4>{tt("Angeforderte Korrekturen")}{" · " + anfragen.length}</h4>
          <ul className="dka-liste">
            {anfragen.map((a, i) => (
              <li key={"ka-" + i} data-art={a.art}>
                <span className="dka-e-label">{tt(KORREKTUR_ANFRAGE_LABEL[a.art])}</span>
                <span className={"wchip " + (a.aufgabe ? "amber" : "slate")}>
                  {tt(a.aufgabe ? KORREKTUR_ANFRAGE_LAGE.aufgabe : KORREKTUR_ANFRAGE_LAGE.kanal)}</span>
                {a.von && <span className="dka-e-grund">{clean(a.von)}</span>}
                {a.am && <span className="dka-e-grund">{berlinDatum(a.am)}</span>}
                <span className="dka-e-grund">{clean(a.grund)}</span>
                {!!(a.zellen && a.zellen.length) &&
                  <span className="dka-e-grund">
                    {`${tt("Genannte Zellen")}: ${a.zellen.map((z) => `${z.tabelle}/${z.feld}`).join(", ")}`}</span>}
              </li>
            ))}
          </ul>
        </section>}

      {/* ---- Wortlaut 263 ② : LA CORRECTION À LA MAIN, dans le panneau même.
              Elle ne s'ouvre que par le geste, et elle n'écrit qu'à la
              demande : le lot passe par `onKorrigieren`, donc par la porte
              `dokumentAblage.korrigieren` et sa garde. ---- */}
      {bearbeiten && kannKorrigieren &&
        <LnwBearbeiten
          dokument={d} gabarit={G} akteur={akteur} toast={toast}
          onKorrigieren={onKorrigieren}
          onFertig={() => setBearbeiten(false)} />}

      {/* ---- Wortlaut 258 : LE VRAI PDF, dans le panneau même — ni onglet, ni
              voile fixe (un voile se recadre sur un ancêtre transformé,
              n°301). Chaque page est une image peinte par pdf.js depuis la
              pièce que « Diese Datei herunterladen » descend. ---- */}
      {ansicht &&
        <section className="dka-block dka-pdf" data-anker="dokument.pdf-ansicht" aria-label={tt("PDF-Ansicht")}>
          <div className="dka-pdf-kopf">
            <h4>{tt(original ? "Formular im Original" : "PDF-Ansicht")} · {ansicht.anzahl} {tt(ansicht.anzahl === 1 ? "Seite" : "Seiten")}</h4>
            {typeof ansicht.herunterladen === "function" &&
              <button className="btn-prim" disabled={laeuft} onClick={ansichtHerunterladen}
                data-anker="dokument.pdf-ansicht.herunterladen">{fix ? ik("herunter") : "📥 "}{tt("Diese Datei herunterladen")}</button>}
            {/* Wortlaut 475 — la feuille en pleine taille, pinçable, nette. */}
            {Array.isArray(ansicht.seiten) && ansicht.seiten.length > 0 &&
              <button className="btn-prim" disabled={laeuft}
                title={tt("Das Dokument in voller Größe lesen.")}
                onClick={() => setLeser({ zone: signierbar.length === 1 ? signierbar[0].id : null })}
                data-anker="dokument.pdf-ansicht.lesen">{tt("In voller Größe lesen")}</button>}
            {/* Wortlaut 510 : le geste « In der App unterschreiben » vivait
                ici, sous « In voller Größe lesen », à 1 700 px du haut de
                l'écran ; depuis 513 les deux gestes de signature sont en
                tête de l'écran (dokument.unterschrift-leiste), les ancres
                gardées. */}
            <button className="btn-ghost" disabled={laeuft} onClick={() => setAnsicht(null)}
              data-anker="dokument.pdf-ansicht.schliessen">{tt("Ansicht schließen")}</button>
          </div>
          <p className="dka-hinweis">{tt("So sieht die Datei aus, die heruntergeladen oder gesendet wird.")}</p>{Array.isArray(ansicht.gekuerzt) && ansicht.gekuerzt.length > 0 && <div className="dka-hinweis" data-anker="dokument.pdf-ansicht.gekuerzt"><b>{tt("Im Formular gekürzt")}</b><ul>{ansicht.gekuerzt.map((g, i) => <li key={i}>{g.marke ? <b>{g.marke} </b> : null}{tt("Seite")} {g.seite}: {g.text}</li>)}</ul></div>}
          <div className="dka-pdf-seiten">
            {ansicht.seiten.map((s) => (
              <img key={s.nr} className="dka-pdf-seite" src={s.bild} width={s.breite} height={s.hoehe}
                alt={`${tt("Seite")} ${s.nr}`} />
            ))}
          </div>
        </section>}

      {/* ---- À QUI LE DOCUMENT PART (Wortlaut 248). Les personnes viennent
              du PLAN — les Schichten du document, sous leur nom « abgerechnet
              als » —, jamais d'une saisie. Sans fiche, une personne reste
              nommée, sans case : on n'invente pas une adresse.
              Wortlaut 255 — « juste au sakra du schicht ou a qui de droit ..
              comme pour les leistungsnachweis » : ce sont les Sakras de
              chaque Schicht, et l'équipe d'une Schicht qui n'en a pas. La
              pastille dit pourquoi chacun est là. ---- */}
      {leute && (onAppSenden || onTeilen) &&
        <section className="dka-block" data-anker="dokument.empfaenger">
          <h4>{tt("Senden an")}{leute.length ? " · " + leute.length : ""}</h4>
          <p className="dka-hinweis">
            {tt("Wie beim Leistungsnachweis: an die Sakra jeder Schicht; hat eine Schicht keine Sakra, an ihr ganzes Team.")}
          </p>
          {!leute.length &&
            <p className="dka-leer">{tt("Im Plan steht zu diesem Dokument keine Person.")}</p>}
          {!!leute.length &&
            <ul className="dka-liste dka-empf">
              {leute.map((x) => (
                <li key={x.an || x.name}>
                  {x.an
                    ? <label className="dka-empf-zeile">
                      <input type="checkbox" checked={!abgewaehlt.has(x.an)} disabled={laeuft}
                        data-anker="dokument.empfaenger-waehlen" onChange={() => umschalten(x.an)} />
                      <span className="dka-e-label">{x.name}</span>
                    </label>
                    : <span className="dka-e-label">{x.name}</span>}
                  {!!x.funktionen.length && <span className="dka-e-grund">{x.funktionen.join(" · ")}</span>}
                  {x.grund === "sakra" && <span className="wchip blue">{tt("Sakra der Schicht")}</span>}
                  {x.grund === "team" && <span className="wchip slate">{tt("Team ohne Sakra")}</span>}
                  {!x.an && <span className="wchip amber">{tt("ohne Zugang zur App")}</span>}
                </li>
              ))}
            </ul>}
          {/* ============================================================
              01.10.2026 · concept LN digital §3.4 — LE RESPONSABLE DE COLLECTE,
              DISTINCT DES LECTEURS.

              « Le manager choisit un responsable de collecte parmi les personnes
              autorisées et peut ajouter des destinataires en lecture. Recevoir
              le PDF ne donne aucun droit supplémentaire de signature. » Les deux
              listes sont donc séparées à l'écran comme elles le sont dans la
              porte : les cases au-dessus cochent QUI REÇOIT, ce choix-ci dit QUI
              RÉPOND.

              Rien n'est présélectionné : un nom mis là par défaut serait un nom
              que personne n'a choisi. Et sans candidat admissible, l'écran ne
              montre pas une liste vide — il montre la phrase du refus et
              PROPOSE LE PAPIER, comme le concept le demande.
              ============================================================ */}
          {onAppSenden && darfSenden &&
            <div className="dka-sammel" data-anker="dokument.sammelverantwortlicher" data-testid="dka-sammel">
              <h5>{tt("Zuständig für das Einsammeln der Unterschriften")}</h5>
              {sammelKandidaten === null &&
                <p className="dka-hinweis">{tt("Die zuständigen Personen wurden nicht gelesen.")}</p>}
              {Array.isArray(sammelKandidaten) && !sammelKandidaten.length &&
                <p className="dka-warn" data-testid="dka-sammel-fehlt">
                  {tt(DOKUMENT_REFUS.zustaendige_person_fehlt)}</p>}
              {Array.isArray(sammelKandidaten) && !!sammelKandidaten.length &&
                <label className="dka-pad-name">
                  <span>{tt("Zuständige Person")}</span>
                  <JosanWahl className="inp" value={sammel} disabled={laeuft}
                    aria-label={tt("Zuständige Person")}
                    data-anker="dokument.sammelverantwortlicher-waehlen"
                    onChange={(e) => setSammel(e.target.value)}>
                    <option value="">{tt("Noch nicht gewählt")}</option>
                    {sammelKandidaten.map((k) => (
                      <option key={k.name} value={k.name}>
                        {k.name}{k.grund === "schicht" ? ` — ${tt("Sakra der Schicht")}` : k.drole ? ` — ${tt(k.drole)}` : ""}
                      </option>
                    ))}
                  </JosanWahl>
                </label>}
              <p className="dka-leer">
                {tt("Das PDF zu erhalten gibt kein Recht zu unterschreiben: das prüft die Zone selbst.")}</p>
            </div>}
          {sperre &&
            <p className="dka-warn" data-testid="dka-versandsperre">{sperreText}</p>}
        </section>}

      {/* ---- ce qu'il manque, AVANT l'aperçu : on ne découvre pas un trou
              après avoir lu deux pages ---- */}
      <section className="dka-block" data-anker="dokument.offen">
        <h4>{tt("Noch zu ergänzen")}{offen.length ? " · " + offen.length : ""}</h4>
        {!offen.length &&
          <p className="dka-leer">{tt("Nichts offen — alle Angaben dieser Vorlage sind belegt.")}</p>}
        {(planAbgleich || ((fehlt) => fehlt(() => true)))((noch) => !!offen.length &&
          <ul className="dka-liste" data-testid="dka-offen">
            {offen.filter(noch).map((o) => (
              <li key={o.feld + "|" + o.label} className={o.pflicht ? "dka-pflicht" : ""}>
                <span className="dka-e-label">{tt(o.label)}</span>
                {o.pflicht && <span className="wchip red">{tt("Pflicht")}</span>}
                {o.grund && <span className="dka-e-grund">{tt(o.grund)}</span>}{o.pflicht && !o.quittung && bueroLn && onPflichtQuittieren && darfSchreiben && !d.unterschriften.length && <button type="button" className="btn-ghost sm" data-testid="dka-quittieren" disabled={laeuft} onClick={() => quittieren(o)}>{tt(TROU_KNOPF)}</button>}
              </li>
            ))}
          </ul>)}
        {!!pflicht.length &&
          <p className="dka-warn">{tt("Solange Pflichtangaben fehlen, geht das Dokument nicht hinaus.")}</p>}
      </section>

      {/* ---- l'aperçu ---- */}
      <section className="dka-block" data-anker="dokument.vorschau">
        <h4>{tt("Vorschau")}</h4>
        {!!kopfZellen.length &&
          <div className="dka-gitter" data-testid="dka-kopf">
            {kopfZellen.map((k) => {
              const w = feldText(d, k.feld);
              return (
                <div className="dka-zeile" key={"k-" + k.feld}>
                  <span className="dka-label">{tt(k.label || k.feld)}</span>
                  <span className={"dka-wert" + (w === ZU_ERGAENZEN_TEXT ? " offen" : "")}>{tt(w)}</span>
                </div>
              );
            })}
          </div>}
        {abschnitte.map((a, i) => (
          <div className="dka-abschnitt" key={"a-" + i}>
            {a.titel && <h5>{tt(a.titel)}</h5>}
            {a.art === "felder" &&
              <div className="dka-gitter">
                {(a.felder || []).map((f) => {
                  const w = feldText(d, f.feld);
                  return (
                    <div className="dka-zeile" key={"f-" + f.feld}>
                      <span className="dka-label">{tt(f.label || f.feld)}</span>
                      <span className={"dka-wert" + (w === ZU_ERGAENZEN_TEXT ? " offen" : "")}>{tt(w)}</span>
                    </div>
                  );
                })}
              </div>}
            {a.art === "kaesten" &&
              <ul className="dka-kaesten">
                {(a.zeilen || []).map((z) => (
                  <li key={"z-" + z.nr + z.label}>
                    {/* La case se dessine VIDE. Aucun OK n'est fabriqué. */}
                    <span className="dka-box" aria-hidden="true" />
                    {z.nr && <span className="dka-nr">{z.nr}</span>}
                    <span>{tt(z.label)}</span>
                  </li>
                ))}
              </ul>}
            {a.art === "tabelle" && (() => {
              const roh = d.tabellen ? d.tabellen[a.tabelle] : undefined;
              const spalten = (a.spalten || []).filter(Boolean);
              const zeilen = Array.isArray(roh) ? roh : [];
              return (
                <div className="dka-tab-wrap">
                  <table className="dka-tab">
                    <thead><tr>{spalten.map((c) => <th key={"c-" + c.feld}>{tt(c.label)}</th>)}</tr></thead>
                    <tbody>
                      {!zeilen.length &&
                        <tr><td colSpan={spalten.length || 1} className={roh == null ? "dka-wert offen" : ""}>
                          {/* `null` (jamais alimenté) et `[]` (alimenté, vide)
                              ne disent pas la même chose — l'écran non plus. */}
                          {roh == null ? tt(ZU_ERGAENZEN_TEXT) : tt("Keine Zeilen")}
                        </td></tr>}
                      {zeilen.map((r, ri) => {
                        // 30.09.2026 · Wortlaut 263 — L'APERÇU DISAIT UN
                        // MANQUE LÀ OÙ LA FEUILLE EST BLANCHE.
                        //
                        // L'en-tête de cet écran promet que « l'écran et le
                        // papier lisent la MÊME règle ». Ce n'était pas vrai
                        // des tableaux : le moteur PDF connaît TROIS états de
                        // cellule — une valeur, un inconnu (« zu ergänzen »
                        // ambre), et « la maison n'a rien à écrire ici, par
                        // règle » (colonne `art: "frei"`, cellule nommée par
                        // sa ligne `frei: [...]`, ligne vide du vordruck) —,
                        // l'aperçu n'en connaissait que deux. Une feuille
                        // InfraGO de dix lignes s'affichait donc avec des
                        // dizaines de « zu ergänzen » ambre dans les colonnes
                        // du bureau du donneur d'ordre, que personne ici ne
                        // doit remplir : un faux manque, qui fait douter de
                        // tout le reste du document.
                        const ganzLeer = !!(r && typeof r === "object" && r.leer);
                        const freiFelder = r && typeof r === "object" && Array.isArray(r.frei)
                          ? r.frei.map((x) => String(x == null ? "" : x).trim()) : null;
                        return (
                          <tr key={"r-" + ri} className={ganzLeer ? "dka-zeile-leer" : ""}>
                            {spalten.map((c) => {
                              const v = r && typeof r === "object" ? r[c.feld] : null;
                              const nichts = v == null || v === "";
                              const frei = String(c.art || "") === "frei"
                                || (freiFelder && freiFelder.includes(String(c.feld || "")))
                                || (ganzLeer && nichts);
                              if (frei) return <td key={"rc-" + c.feld} className="dka-frei" />;
                              return <td key={"rc-" + c.feld} className={nichts ? "dka-wert offen" : ""}>
                                {nichts ? tt(ZU_ERGAENZEN_TEXT) : String(v)}</td>;
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })()}
            {a.art === "hinweis" && <p className="dka-hinweis">{tt(a.text)}</p>}
          </div>
        ))}
        {!!(G.unterschriften || []).length &&
          <div className="dka-sign" data-testid="dka-sign">
            {stand.zonen.map((z) => (
              <div className="dka-sign-f" key={"u-" + z.id}>
                {/* Wortlaut 260 — au-dessus du trait, RIEN que la signature
                    d'une personne : son trait, son nom, l'heure de son geste. */}
                {z.unterschrift &&
                  <img className="dka-sign-bild" src={z.unterschrift.bild}
                    alt={`${tt("Unterschrift")} · ${z.unterschrift.name}`} />}
                {z.unterschrift &&
                  <small className="dka-sign-wer">
                    {z.unterschrift.geraet ? `${geraetText(z.unterschrift.geraet)} · ` : ""}{unterschriftZeile(z.unterschrift)}
                  </small>}
                <span className="dka-sign-linie" aria-hidden="true" />
                <small>{tt(z.label)}</small>
              </div>
            ))}
            <p className="dka-leer">{tt("Eine Zone trägt nur die Unterschrift ihrer Person — in der App oder auf dem Papier.")}</p>
          </div>}
      </section>

      {/* ---- Wortlaut 260 : ON SIGNE DANS L'APP, ET TOUJOURS AUSSI SUR LE
              PAPIER. Chaque zone dit qui la signe ; la personne connectée ne
              signe que la sienne. Le client signe sur l'appareil de la Sakra,
              son nom tapé. Une zone que l'on ne peut pas signer ici DIT
              pourquoi (règle du 09.08), elle ne se grise pas en silence. ---- */}
      {stand.gesamt > 0 &&
        <section className="dka-block" data-anker="dokument.unterschriften">
          <h4>{tt("Unterschriften")}{` · ${tt("digital")} ${stand.unterschrieben} / ${stand.imApp}`}{stand.zonen.some((z) => z.papier) ? ` · ${tt("Papier")}: ${stand.zonen.filter((z) => z.papier).length}` : ""}{stand.zonen.some((z) => z.zeile) ? ` · ${tt("Zeilen")}: ${stand.zonen.filter((z) => z.zeile).length}` : ""}</h4>{/* AUD-D08-413 (04.11.2026) : le compteur dit ce qu'il compte (KONZEPT §4 : total digital ≠ papier) */}
          <ul className="dka-liste">
            {stand.zonen.map((z) => {
              const { kunde, nein, kann, kannModus } = zoneLage(z);
              const hier = zeichnen && zeichnen.zone === z.id;
              return (
                <li key={z.id} className="dka-zone" data-anker="dokument.unterschrift-zone" data-zone={z.id}>
                  <span className="dka-e-label">{tt(z.label)}</span><span className="wchip slate">{tt(z.papier ? "Papier" : z.zeile ? "Zeile" : "digital")}</span>
                  {z.unterschrift
                    ? <span className="wchip green">{tt("unterschrieben")}</span>
                    : <span className="wchip amber">{tt("offen")}</span>}
                  {z.unterschrift &&
                    <span className="dka-e-grund">
                      {z.unterschrift.geraet ? `${geraetText(z.unterschrift.geraet)} · ` : ""}{unterschriftZeile(z.unterschrift)}
                    </span>}
                  {!z.unterschrift && z.papier &&
                    <span className="dka-e-grund">{tt("Diese Zone wird auf dem Papier unterschrieben.")}</span>}
                  {!z.unterschrift && nein &&
                    <span className="dka-e-grund">
                      {tt(nein.text)}{Array.isArray(nein.personen) && nein.personen.length ? ` (${nein.personen.join(", ")})` : ""}
                    </span>}
                  {kannModus &&
                    <button className="btn-ghost" disabled={laeuft} data-anker="dokument.kundenmodus-oeffnen"
                      title={tt("Das Gerät an den Bauüberwacher geben: er sieht nur dieses Dokument und seine Zone.")}
                      onClick={() => (kundenDirekt ? bauueberwacherLassen(null, fix ? z : null) : mitLauf(async () => { melde(await onKundenModus(z)); }))}>
                      {fix ? ik("unterschrift") : "✍ "}{tt(KUNDENMODUS_GESTE)}</button>}
                  {/* Wortlaut 475 : lire la feuille entière en grand, puis signer
                      depuis le lecteur. Sans feuille chargée, le pad seul, comme avant. */}
                  {kann && !hier && seitenDa &&
                    <button className="btn-prim" disabled={laeuft} data-anker="dokument.unterschrift-lesen"
                      title={tt("Das Dokument in voller Größe lesen und danach unterschreiben.")}
                      onClick={() => { setRefusText(""); setLeser({ zone: z.id }); }}>
                      {tt("Ganz lesen und unterschreiben")}</button>}
                  {kann && !hier &&
                    <button className="btn-ghost" disabled={laeuft} data-anker="dokument.unterschrift-oeffnen"
                      onClick={() => { setRefusText(""); setZeichnen({ zone: z.id, bild: null, kundenName: "" }); }}>
                      {fix ? ik("unterschrift") : "✍ "}{kunde ? tt("Kunde unterschreibt auf diesem Gerät") : tt("In der App unterschreiben")}</button>}
                  {kann && hier &&
                    <div className="dka-pad" data-anker="dokument.unterschrift-pad" ref={padRef}><p className="dka-pad-dok" data-anker="dokument.unterschrift-titel"><b>{tt("Unterschrift")}</b><span>{tt(G.titel)} · {tt(z.label)}</span></p>{/* B-04 v2 : quer ist das Pad eine Vollbild-Ansicht, das ist ihr Kopf (styles/signatur-quer.js) ; hochkant unsichtbar */}
                      {seitenDa &&
                        <button type="button" className="btn-ghost dka-lesen" disabled={laeuft}
                          data-anker="dokument.unterschrift-lesen-im-pad"
                          title={tt("Das Dokument in voller Größe lesen.")}
                          onClick={() => setLeser({ zone: z.id })}>{tt("Vor dem Unterschreiben ganz lesen")}</button>}
                      {kunde &&
                        <label className="dka-pad-name">
                          <span>{tt("Name des Unterzeichners beim Kunden")}</span>
                          <input className="inp" value={zeichnen.kundenName} aria-label={tt("Name des Unterzeichners beim Kunden")}
                            onChange={(e) => { const v = e.target.value; setZeichnen((alt) => (alt ? { ...alt, kundenName: v } : alt)); }} />
                          {/* 01.10.2026 . decision 21-57 n31 . LA BLOCKSCHRIFT EST UNE
                              ATTENTE, PAS UN CONTROLE. Le Vordruck de l'Auftraggeber
                              demande la firme et le nom « in Blockschrift » ; l'app ne
                              sait pas lire une ecriture, et exiger des capitales serait
                              un refus qu'elle ne peut pas fonder. La consigne vit donc
                              A COTE DU CHAMP, et elle dit aussi qu'elle n'est pas
                              verifiee : une phrase qui se tait sur ce point se lit
                              comme une regle de la machine. Mesure du jour : aucune
                              porte ne juge la casse, le seul refus est le nom VIDE
                              (`kunde_ohne_name`). */}
                          <span className="dka-e-grund" data-anker="dokument.blockschrift-hinweis">
                            {tt("Bitte in Blockschrift schreiben, so verlangt es der Vordruck des Auftraggebers. Die App prüft die Schreibweise nicht.")}
                          </span>
                        </label>}
                      {/* 06.10.2026 — Proprietaire : « un pad de signature aux endroits
                          indiqués, comme pour le Übergabeprotokoll ». La feuille de
                          l'original, déjà chargée par cet écran (`ansicht`), porte la
                          case de CETTE zone mise en évidence, et le trait s'y pose.
                          Sans feuille chargée, ou pour un modèle dont les cases ne
                          sont pas relevées, le pad seul, comme avant. */}
                      <VorlageUnterschrift
                        // La page qui PORTE la case : la Baustellenkontrolle signe sur sa page 2.
                        seite={ansicht && Array.isArray(ansicht.seiten) && ansicht.seiten.length
                          ? (ansicht.seiten[feldSeitenIndex(unterschriftFeld(d.vorlage, z.id))] || null) : null}
                        feld={unterschriftFeld(d.vorlage, z.id)} label={z.label} bild={zeichnen.bild} blattFaltbar /* FEHLER 21 : la feuille repliée au départ, seul endroit qui le demande — il manque 95 px (360 × 740) pour le pad et « Unterschrift speichern » */
                        onChange={(bild) => setZeichnen((alt) => (alt ? { ...alt, bild } : alt))} />
                      <div className="dka-pad-akt">
                        {/* S38 : un bouton qui refuse dit POURQUOI, une phrase par cause. */}
                        <button className="btn-prim" disabled={laeuft || !zeichnen.bild || (kunde && !clean(zeichnen.kundenName))}
                          title={laeuft ? tt("Wird gespeichert …")
                            : !zeichnen.bild ? tt("Zuerst im Feld darüber unterschreiben.")
                              : kunde && !clean(zeichnen.kundenName) ? tt("Zuerst den Namen des Unterzeichners beim Kunden eintragen.")
                                : tt("Die Unterschrift für diese Zone speichern.")}
                          data-anker="dokument.unterschrift-speichern" onClick={unterschriftSpeichern}>
                          {tt("Unterschrift speichern")}</button>
                        <button className="btn-ghost" disabled={laeuft} data-anker="dokument.unterschrift-abbrechen"
                          onClick={() => setZeichnen(null)}>{tt("Abbrechen")}</button>
                      </div>
                      {zeichnen.fehler &&
                        <div className="dka-refus" role="alert" data-anker="dokument.unterschrift-fehler">{zeichnen.fehler}</div>}
                    </div>}
                </li>
              );
            })}
          </ul>
          <p className="dka-leer">{tt("Auch auf dem Papier: das PDF drucken, von Hand unterschreiben und unten als unterschriebene Rückgabe hinterlegen.")}</p>
        </section>}

      {/* ---- Wortlaut 475 : LE LECTEUR PLEIN ÉCRAN, le même que le mode
              client. Il dessine la zone choisie et ouvre son pad ; au bureau,
              un grand dialogue. ---- */}
      {leser && seitenDa &&
        <DokumentLeser seiten={ansicht.seiten} datei={ansicht.datei || null}
          titel={original ? "Formular im Original" : "PDF-Ansicht"}
          feld={leserZone ? unterschriftFeld(d.vorlage, leserZone.id) : null}
          zoneLabel={leserZone ? leserZone.label : ""}
          onSchliessen={() => setLeser(null)}
          onUnterschreiben={leserZone && zoneLage(leserZone).kann ? () => {
            setRefusText("");
            setZeichnen((alt) => (alt && alt.zone === leserZone.id ? alt : { zone: leserZone.id, bild: null, kundenName: "" }));
            zumPad.current = true;
          } : null} />}

      {/* ---- Wortlaut 513 : LE LECTEUR AVEC LE PAD DU BAUÜBERWACHER DESSUS.
              La feuille en pleine taille, la case dessinée, le trait qui s'y
              pose pendant qu'il signe ; en allemand d'office (393). Sans
              feuille peinte, le lecteur le dit et le pad reste. ---- */}
      {kundePad &&
        <DokumentLeser seiten={seitenDa ? ansicht.seiten : []} datei={seitenDa ? ansicht.datei || null : null}
          titel={original ? "Formular im Original" : "PDF-Ansicht"} t={ttKunde}
          feld={unterschriftFeld(d.vorlage, kundePad.zone.id)} feldBild={kundePad.bild}
          zoneLabel={kundePad.zone.label}
          onSchliessen={kundeAbbrechen}
          pad={<KundePad zone={kundePad.zone} name={kundePad.name} vorgeschlagen={!!clean(kundenDirekt && kundenDirekt.ansprechpartner)}
            onName={(v) => setKundePad((alt) => (alt ? { ...alt, name: v } : alt))}
            felder={kundePad.felder} angaben={kundePad.angaben}
            onAngabe={(f, v) => setKundePad((alt) => (alt ? { ...alt, angaben: { ...alt.angaben, [f]: v } } : alt))}
            bild={kundePad.bild} onBild={(b) => setKundePad((alt) => (alt ? { ...alt, bild: b, geste: null } : alt))}
            fehler={kundePad.fehler} laeuft={laeuft} onFertig={kundeFertig} />} />}

      {/* ---- le retour signé, et son rapprochement ---- */}
      <section className="dka-block" data-anker="dokument.rueckgabe">
        <h4>{tt("Unterschriebene Rückgabe")}</h4>
        {hatRueckgabe &&
          <div className="dka-rueck" data-testid="dka-rueckgabe">
            <span className="wchip green">{tt("hinterlegt")}</span>
            <span>{clean(d.rueckgabe.name) || tt("Datei")}</span>
            <span className="dka-e-grund">
              {tt("Version")} {d.rueckgabe.version}
              {d.rueckgabe.woche ? " · " + tt("KW") + " " + clean(d.rueckgabe.woche) : ""}
              {d.rueckgabe.am ? " · " + berlinDatum(d.rueckgabe.am) : ""}
            </span>
          </div>}
        {!hatRueckgabe &&
          <p className="dka-leer">{tt("Noch keine Rückgabe hinterlegt. Die App erzeugt keine Unterschrift — die unterschriebene Datei wird hier abgelegt.")}</p>}
        {darfSchreiben && !eingefroren &&
          <>
            <button className="btn-ghost dka-upload" disabled={laeuft} data-anker="dokument.rueckgabe-waehlen" data-testid="dka-rueckgabe-waehlen"
              onClick={() => dateiRef.current && dateiRef.current.click()}>
              {fix ? ik("beleg") : "📎 "}{tt("Unterschriebene Datei hinterlegen")}</button>
            <input ref={dateiRef} type="file" className="dka-datei" onChange={dateiGewaehlt}
              accept="image/*,application/pdf" data-testid="dka-rueckgabe-datei" />
            <p className="dka-leer">
              {tt("Die Datei wird diesem Dokument, dieser Woche und dieser Version zugeordnet.")}</p>
          </>}
      </section>

      {/* ---- les versions chaînées ---- */}
      <section className="dka-block" data-anker="dokument.versionen">
        <h4>{tt("Versionen")} <span className="dka-zahl">({(kette.length ? kette : [d]).length})</span></h4>
        <ol className="dka-versionen" data-testid="dka-versionen">
          {(kette.length ? kette : [d]).map((v, _i, alle) => (   /* P80/G18 (21-F7) : « gilt », Rettungsfassung, et le predecesseur par id */
            <li key={v.id} className={"dka-version" + (v.id === d.id ? " aktuell" : "")}>
              <button className="dka-v-btn" onClick={() => onVersion && onVersion(v.id)} disabled={fix && typeof onVersion !== "function" ? true : undefined} title={fix && typeof onVersion !== "function" ? tt("Andere Versionen lassen sich hier nicht öffnen") : undefined}
                data-anker="dokument.version-oeffnen" data-testid={"dka-version-" + v.version + (alle.filter((x) => x.version === v.version).length > 1 ? "-" + v.id : "")}>
                <b>{tt("Version")} {v.version}</b>{alle.length > 1 && geltendeFassung([...alle].sort(versionsOrdnung)) === v && <span className="wchip green" data-testid="dka-version-gilt">{tt("gilt")}</span>}{alle.filter((x) => x.version === v.version).length > 1 && geltendeFassung([...alle].sort(versionsOrdnung)) !== v && <span className="dka-e-grund" data-testid="dka-version-rettung">{tt("Rettungsfassung")}</span>}
                <span className={"wchip " + chipVon(v.zustand)}>{tt(v.zustand)}</span>
                {v.erstelltAm && <span className="dka-e-grund">{berlinDatum(v.erstelltAm)}</span>}
                {v.vorgaenger && <span className="dka-e-grund">{tt("folgt auf Version")} {(alle.find((x) => x.id === v.vorgaenger) || { version: tt("nicht in dieser Kette") }).version}</span>}{/* P80/G18 : le predecesseur se LIT par son id — « version - 1 » mentait des qu'une Rettungsfassung portait le meme numero */}
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- la trace des états, pour que rien ne s'explique tout seul ---- */}
      {!!(d.verlauf || []).length &&
        <section className="dka-block" data-anker="dokument.verlauf">
          <h4>{tt("Verlauf dieses Dokuments")} <span className="dka-zahl">({d.verlauf.length})</span></h4>
          <ul className="dka-liste">
            {d.verlauf.map((s, i) => (
              <li key={"s-" + i}>
                <span className="dka-e-label">
                  {s.von ? tt(s.von) + " → " : ""}{tt(s.nach)}</span>
                {s.am && <span className="dka-e-grund">{berlinDatum(s.am)}</span>}
                {s.wer && <span className="dka-e-grund">{werWort(s.wer)}</span>}
                {s.grund && <span className="dka-e-grund">{tt(s.grund)}</span>}
              </li>
            ))}
          </ul>
        </section>}
    </div>
  );
}

/** Les états, exportés pour l'écran qui voudrait un filtre — une seule liste,
 *  celle de `objekt.js`, jamais une copie. */
// ============================================================
//  Wortlaut 513 — LE PAD DU BAUÜBERWACHER, posé par le lecteur sous la
//  feuille (à sa droite en paysage). Le nom proposé depuis le Kasten, modifiable
//  d'un tap ; les champs que le modèle demande en plus (InfraGO : la firme) ;
//  le pad du Übergabeprotokoll ; UN bouton, « Fertig », qui dit pourquoi il
//  attend tant qu'il attend. Pas de « Abbrechen » : le ✕ du lecteur rend
//  l'appareil à la Sakra sans signature. Tout en allemand d'office (393).
// ============================================================
const KUNDEN_ANGABE_TEXT = { organisation: "Firma oder Organisation", funktion: "Funktion" };
function KundePad({ zone, name, vorgeschlagen, onName, felder, angaben, onAngabe, bild, onBild, fehler, laeuft, onFertig }) {
  // Clause 393 : l'allemand d'office pour le client ; le nom `tt` est gardé
  // pour que le garde des cinq langues (F4) lise ces phrases comme les autres.
  const tt = ttKunde;
  const nameDa = !!clean(name);
  return (
    <div className="dka-kpad" data-anker="dokument.kunde-pad" data-zone={zone.id} lang="de">
      <label className="dka-kpad-name">
        <span>{tt(BAUUEBERWACHER_TEXT.name)}</span>
        <input className="inp" value={name} autoCapitalize="characters" autoComplete="off"
          aria-label={tt(BAUUEBERWACHER_TEXT.name)} data-anker="dokument.kunde-name" data-vorgeschlagen={vorgeschlagen ? "ja" : "nein"}
          onChange={(e) => onName(e.target.value)} />
        <small className="dka-e-grund" data-anker="dokument.kunde-name-hinweis">
          {vorgeschlagen && nameDa ? tt("Den Namen antippen, um ihn zu ändern.") : tt("Zuerst den Namen des Bauüberwachers eintragen.")}</small>
      </label>
      {(Array.isArray(felder) ? felder : []).map((f) => (
        <label className="dka-kpad-name" key={f}>
          <span>{tt(KUNDEN_ANGABE_TEXT[f] || f)}</span>
          <input className="inp" value={angaben[f] || ""} autoComplete="off" aria-label={tt(KUNDEN_ANGABE_TEXT[f] || f)}
            data-anker="dokument.kunde-angabe" data-feld={f} onChange={(e) => onAngabe(f, e.target.value)} />
        </label>))}
      <SignaturPad onChange={onBild} height={110} t={tt} />
      {fehler && <p className="dka-e-grund" role="alert" data-anker="dokument.kunde-fehler">{fehler}</p>}
      <button className="btn-prim btn-prim-breit dka-kpad-fertig" disabled={laeuft || !bild || !nameDa}
        title={laeuft ? tt("Wird gespeichert …")
          : !bild ? tt("Zuerst im Feld darüber unterschreiben.")
            : !nameDa ? tt("Zuerst den Namen des Bauüberwachers eintragen.")
              : tt("Die Unterschrift speichern und das Gerät an den Sakra zurückgeben.")}
        data-anker="dokument.kunde-fertig" onClick={onFertig}>{tt(BAUUEBERWACHER_TEXT.fertig)}</button>
    </div>
  );
}

export { DOKUMENT_ZUSTAENDE, Z_ARCHIVIERT };
