// ============================================================
//  F4 · 29.09.2026 — L'OBJET DOKUMENT, POUR TOUT CE QUI SORT DE LA MAISON.
//  (Concept de professionnalisation du 28.09, clause 219 du Wortlaut, F4.)
//
//  LE FAIT MESURÉ, phrase cinq du diagnostic : « Les documents qui sortent de
//  la maison n'ont pas d'objet dans l'application. La Baustellen-Checkliste
//  porte 98 champs dont 67 sans source ; sur 38 fiches réelles, 0 case OK
//  cochée sur 1 102, 0 signature, 0 valeur IST, section B jamais remplie. Le
//  numéro AKTE n'existe nulle part. Les LNW n'ont ni objet, ni numéro, ni
//  version, ni retour signé. »
//
//  CE FICHIER EST PUR. Aucune I/O, aucun import de module métier : il décrit
//  ce QU'EST un document sortant, et rien de ce qui l'écrit. `ablage.js` est
//  la porte qui lit et écrit, `pdf.js` le moteur qui l'imprime — même partage
//  que `akte.js` / son repository, et que `schichtId.js` / `woche.js`.
//
//  CE QU'IL RATTACHE, ET À QUOI (F1). Le document porte trois amarres, et
//  aucune n'est positionnelle :
//   · `akte` — le numéro de dossier du chantier, celui que `lib/akte.js`
//     émet (`AKTE-<année>-<0001>`, rattaché par nom / A-Nummer / Projekt-Nr,
//     jamais par le Kunde). C'est la VALEUR qui entre ici, pas le module : un
//     fichier pur qui importerait le registre des AKTE deviendrait un second
//     émetteur de numéros, et deux compteurs redistribueraient un numéro déjà
//     parti sur une Checkliste (clauses 209 et 217).
//   · `sids` — les Schichten couvertes, par les identifiants persistants de
//     `lib/schichtId.js` (`s1-…` posés à la création, `s0-…` dérivés tant
//     qu'une semaine ancienne n'a pas été réécrite) et JAMAIS par
//     `semaine|index du bloc|jour` : une duplication de Kasten décalerait
//     alors le document d'un cran, comme elle décalait les LN et les photos.
//   · `baustelle` — la clé `<wtag>|<bi>` du Kasten, celle que le Postfach,
//     LN-Management et Kraftstoff emploient DÉJÀ. Elle sert à retrouver le
//     document dans le dossier du chantier, pas à l'identifier : son identité,
//     ce sont `id` et `wurzel`.
//
//  LES QUATRE RÈGLES QUE CE MODÈLE REND IMPOSSIBLES À OUBLIER.
//
//  ① UN CHAMP INCONNU RESTE INCONNU. Il n'entre pas dans `felder` avec une
//     valeur d'exemple, un zéro, un « OK » ni une date déduite : il entre dans
//     `zuErgaenzen`, et le PDF imprime « zu ergänzen » à sa place (F2 : « un
//     champ inconnu reste à renseigner, jamais OK, 0, fait, signé ou utilisé
//     par déduction »). `dokumentFeld` rend donc TOUJOURS `{ bekannt, wert,
//     schicht, herkunft }` : le lecteur ne peut pas confondre « vide » et
//     « absent ». Et `null` n'est pas `[]` : `felder` absent (le document n'a
//     jamais été alimenté) ne se lit pas comme `felder` vide (il l'a été, et
//     rien n'est venu) — `normDokument` garde la différence.
//
//  ② TOUTE VALEUR PORTE SA COUCHE (F2 : plan, befund, beleg). Le plan prépare
//     un document, il ne prouve pas la réalisation. Une valeur sans couche
//     n'est pas acceptée comme certitude : `feldSetzen` refuse une couche
//     inconnue, et `pdf.js` imprime la couche à côté de la valeur quand le
//     gabarit le demande.
//
//  ③ L'APPLICATION NE FABRIQUE JAMAIS UNE SIGNATURE. Par le geste manuel,
//     l'état « unterschrieben » n'est atteignable QUE si une pièce de retour
//     est déposée (`rueckgabe`) : le refus `keine_unterschrift_ohne_rueckgabe`
//     existe pour ça, et il dit son motif.
//     30.09.2026 · Wortlaut 260 — « Oui, tous », puis « mais on doit aussi
//     pouvoir signer sur la version papier ». Une SECONDE route mène à
//     « unterschrieben » : chaque zone du gabarit signée DANS L'APP par SA
//     personne, d'un trait tracé par elle, à l'heure de son geste
//     (`unterschriften[]`, `lib/dokument/unterschrift.js`). La règle ne
//     faiblit pas : l'app ne signe toujours à la place de personne. Une zone
//     que personne n'a signée sort VIDE du PDF ; le papier reste un chemin
//     entier (imprimer, signer, déposer la pièce de retour).
//
//  ④ APRÈS SIGNATURE OU ACCEPTATION, ON NE RÉÉCRIT PAS — ON RELIE. Un document
//     figé (`istEingefroren`) refuse toute écriture ; la régénération passe par
//     `neueVersion`, qui pose `vorgaenger` et garde `wurzel`. Une version déjà
//     signée reste identique, mot pour mot (update 3 : « la version déjà signée
//     reste identique »).
//
//  UN REFUS DIT SON MOTIF (règle de la maison du 09.08). Aucune fonction de ce
//  fichier ne rend `false` nu : elle rend `null` quand c'est permis, et sinon
//  un objet `{ code, text, ...détails }` dont le `code` est nommé dans
//  `DOKUMENT_REFUS` et le `text` est de l'allemand d'écran.
// ============================================================

import { lnNummerFuerKopf } from "./lnNummerKopf1204.js";   // M10-C5 pt 53 (clé ln:nummer_kopf_1204, AUS)

/** Version du MODÈLE (pas du gabarit) : elle change quand la forme de l'objet
 *  change, pour qu'un document écrit par une version ancienne se reconnaisse. */
export const DOKUMENT_MODELL_VERSION = 1;

/** Ce que le PDF imprime là où la maison ne sait pas. Jamais un exemple. */
export const ZU_ERGAENZEN_TEXT = "zu ergänzen";

// ------------------------------------------------------------
//  LES SEPT ÉTATS, DANS L'ORDRE EXACT DU CONCEPT (F4).
// ------------------------------------------------------------
export const Z_ENTWURF = "Entwurf";
export const Z_ZU_ERGAENZEN = "zu ergänzen";
export const Z_GESENDET = "gesendet";
export const Z_ZURUECK = "zurück erhalten";
export const Z_UNTERSCHRIEBEN = "unterschrieben";
export const Z_ABGELEHNT = "abgelehnt";
export const Z_ARCHIVIERT = "archiviert";

export const DOKUMENT_ZUSTAENDE = [
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK,
  Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
];

/** Les états où plus RIEN ne se réécrit : la régénération crée une version. */
export const EINGEFRORENE_ZUSTAENDE = [Z_UNTERSCHRIEBEN, Z_ARCHIVIERT];

/** Les états d'où l'objet ne bouge plus du tout. */
export const ENDZUSTAENDE = [Z_ARCHIVIERT];

/**
 *  LES TRANSITIONS AUTORISÉES, et elles seules.
 *
 *  Pourquoi « abgelehnt » ne revient pas à « Entwurf » : un document refusé a
 *  déjà quitté la maison. Le corriger, c'est produire une version NEUVE reliée
 *  (`neueVersion`), pas rajeunir celle qui est partie — sinon deux papiers
 *  différents portent le même numéro et la même version chez deux lecteurs.
 */
export const DOKUMENT_UEBERGAENGE = {
  [Z_ENTWURF]:        [Z_ZU_ERGAENZEN, Z_GESENDET, Z_ARCHIVIERT],
  [Z_ZU_ERGAENZEN]:   [Z_ENTWURF, Z_GESENDET, Z_ARCHIVIERT],
  [Z_GESENDET]:       [Z_ZURUECK, Z_ABGELEHNT, Z_ARCHIVIERT],
  [Z_ZURUECK]:        [Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT],
  [Z_UNTERSCHRIEBEN]: [Z_ARCHIVIERT],
  [Z_ABGELEHNT]:      [Z_ARCHIVIERT],
  [Z_ARCHIVIERT]:     [],
};

/** Les couches de vérité de F2. Une valeur sans couche n'est pas une preuve. */
export const F2_SCHICHTEN = ["plan", "befund", "beleg"];

// ------------------------------------------------------------
//  LES MOTIFS DE REFUS. Chacun a son code et sa phrase allemande : un écran
//  qui refuse montre la phrase, un banc qui mesure lit le code.
// ------------------------------------------------------------
export const DOKUMENT_REFUS = {
  unbekannter_zustand:   "Unbekannter Zustand",
  gleicher_zustand:      "Der Zustand ist bereits gesetzt",
  endzustand:            "Das Dokument ist abgeschlossen und ändert sich nicht mehr",
  kein_uebergang:        "Dieser Übergang ist nicht vorgesehen",
  pflichtfelder_offen:   "Pflichtangaben fehlen — das Dokument kann so nicht hinausgehen",
  keine_unterschrift_ohne_rueckgabe:
    "Ohne hinterlegte Rückgabe wird keine Unterschrift angenommen",
  // DOK-SCHLANK B (#43 6533064417) — « neueVersion nur bei echter
  // Inhaltsänderung ». Mesuré en Prod : 674 des 880 versions dépassées sont
  // nées en une semaine sans qu'un contenu ait bougé.
  inhalt_unveraendert:   "Der Inhalt ist unverändert — es entsteht keine neue Version",
  eingefroren:           "Unterschriebene und archivierte Dokumente werden nicht überschrieben",
  // l-revue-b (11.11.2026) — LA PIÈCE A QUITTÉ LA MAISON. Son propre code,
  // distinct d'« eingefroren » : le document n'est pas CLOS (il peut encore
  // être signé, refusé, corrigé par une version neuve) — il est PARTI, et ce
  // qui est parti ne se réécrit pas sous le même numéro de version (§6.1).
  schon_unterwegs:       "Das Dokument ist bereits unterwegs — dafür braucht es eine neue Fassung",
  unbekannte_schicht:    "Unbekannte Wahrheitsschicht",
  kein_feldname:         "Ohne Feldnamen",
  // Le refus de DROIT a son propre code : le confondre avec « eingefroren »
  // dirait à un profil sans droit que le document est clos, ce qui est faux et
  // l'enverrait chercher une version neuve au lieu d'une autorisation. Le
  // message exact de la matrice (`torwache.js`, qui nomme le rôle et le
  // domaine) voyage à côté, dans `grund` : il est fabriqué à l'exécution et ne
  // peut donc pas être traduit d'avance, alors que cette phrase-ci l'est.
  keine_berechtigung:    "Keine Berechtigung für dieses Dokument",
  // Le document demandé n'est pas dans le magasin : ce n'est ni un droit ni un
  // état, c'est une référence qui ne pointe sur rien.
  unbekanntes_dokument:  "Dieses Dokument gibt es nicht",
  // Wortlaut 248 : un envoi dans l'app sans personne qui ait accès à l'app
  // n'est pas un envoi — il se refuse, et il le dit.
  keine_empfaenger:      "Keine Person mit Zugang zur App ausgewählt.",
  // Wortlaut 260 : la signature dans l'app. Chaque refus nomme ce qui manque
  // — une zone, un trait, une personne, son droit sur CE document.
  zone_unbekannt:        "Diese Unterschriftszone gibt es auf diesem Dokument nicht.",
  zone_nur_papier:       "Diese Zone wird auf dem Papier unterschrieben.",
  zone_schon_unterschrieben: "Diese Zone ist bereits unterschrieben.",
  // 08.10.2026 · Wortlaut 452 : le plan a changé après cette version ; signer
  // ferait signer un état dépassé. La version neuve se tire d'abord.
  fassung_vom_plan_ueberholt: "Der Wochenplan wurde nach dieser Fassung geändert. Unterschrieben wird erst die neue Fassung mit dem letzten Stand.",
  ohne_person:           "Ohne angemeldete Person wird nicht unterschrieben.",
  ohne_strich:           "Ohne gezeichnete Unterschrift wird nichts gespeichert.",
  nicht_zustaendig:      "Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft.",
  kunde_ohne_name:       "Für die Unterschrift des Kunden fehlt sein Name.",
  // 01.10.2026 . décision 21-57 n°23 (DROIT) — UN REFUS QUI NOMME SA SORTIE.
  // La liste des hôtes de la signature du client ne s'étend pas : qui tient
  // l'appareil pendant qu'un client signe est une question de droit. Mais quand
  // AUCUNE personne portant un code 150, 175, 325 ou 350 n'est sur les Schichten
  // du document, le refus générique « cette zone, seule la personne concernée
  // la signe » est une impasse : il ne dit ni pourquoi personne ne convient, ni
  // ce qui reste ouvert. Celui-ci nomme les deux. « Un refus sans porte de
  // sortie est une impasse ; un refus qui nomme sa sortie est une règle. »
  // 01.10.2026 . décision 21-57 n°26 — L ARCHIVAGE, ET SON MOTIF.
  // « Un document qui sort de la maison ne s'efface pas, il se range » : le
  // motif n'est pas une politesse, c'est ce que le Verlauf gardera quand
  // quelqu un demandera, dans six mois, pourquoi cette feuille a quitté la
  // liste courante. Sans lui, l archivage serait une disparition sans cause.
  archiv_ohne_grund:     "Ohne Grund wird kein Leistungsnachweis archiviert.",
  schon_archiviert:      "Dieser Leistungsnachweis ist bereits archiviert.",
  kein_sakra_auf_den_schichten:
    "Auf den Schichten dieses Dokuments steht niemand mit einem Code 150, 175, 325 oder 350 — nur diese Personen halten das Gerät, wenn der Kunde unterschreibt. Die Unterschrift auf dem Papier bleibt offen.",
  pflicht_vor_unterschrift: "Solange Pflichtangaben fehlen, wird nicht unterschrieben.", freigabe_vor_unterschrift: "Erst nach der Freigabe durch das LN-Management wird unterschrieben — diese Fassung ist noch ein Entwurf.", ohne_zuordnung: "Erst zuordnen: ohne Baustelle und Leistungszeitraum wird ein Leistungsnachweis nicht angenommen.",   // P76 · QCM K10.6b, K10.3b (sous dokument:unterschrift_nach_freigabe, ln:annehmen_nach_zuordnung)
  nicht_freigegeben:     "Diese Fassung ist noch nicht zur Unterschrift freigegeben.",   // AUD-D08-401 (04.11.2026)
  vor_der_leistung:      "Vor dem ersten Tag des Leistungszeitraums wird der Leistungsnachweis nicht unterschrieben.",   // AUD-D08-420 (04.11.2026)
  nicht_mehr_unterschreibbar: "Dieses Dokument wird nicht mehr unterschrieben: es ist abgeschlossen, abgelehnt oder schon vollständig unterschrieben.",
  inhalt_unterschrieben: "Eine unterschriebene Fassung wird nicht überschrieben — eine Änderung entsteht als neue, verkettete Version.", nur_kopf: "Das Dokument ist nicht vollständig geladen — bitte erneut öffnen und dann speichern.",   // nur_kopf : K3-SCHALTER-D2, kopfWache.js
  // 01.10.2026 · Q-B1 ⑥ — UNE FASSUNG N'A QU'UNE SUITE. Deux versions neuves
  // tirées de la même feuille feraient une chaîne qui bifurque : deux « v2 »,
  // et personne ne saurait laquelle fait foi. Le refus nomme la suite qui
  // existe déjà ; c'est d'elle qu'on repart.
  schon_nachfolger:      "Auf diese Fassung folgt bereits eine neuere Version: es wird keine zweite angelegt. Bitte in der neueren Version weiterarbeiten.",
  // 30.09.2026 · Wortlaut 263 ② — LA CORRECTION À LA MAIN PAR LE
  // LEISTUNGSNACHWEIS-MANAGER. Chaque refus nomme ce qu'il n'a pas trouvé :
  // une table, une ligne, une ligne du vordruck qui reste vide.
  unbekannte_tabelle:    "Diese Tabelle gibt es auf diesem Dokument nicht.",
  unbekannte_zeile:      "Diese Zeile gibt es in dieser Tabelle nicht.",
  leerzeile_bleibt_leer: "Die Leerzeile nach einem Tag gehört zum Vordruck und bleibt leer.",
  unbekanntes_feld:      "Dieses Feld gibt es auf diesem Vordruck nicht.",
  unbekannte_spalte:     "Diese Spalte gibt es auf diesem Vordruck nicht.",
  spalte_nicht_korrigierbar:
    "Diese Spalte füllt das Büro des Auftraggebers aus oder unterschreibt der Mitarbeiter selbst — sie bleibt leer.",
  keine_aenderung:       "Nichts geändert — es wird nichts geschrieben.",
  unbekannte_aenderung:  "Diese Art von Änderung kennt das Dokument nicht.",
  kein_leistungsnachweis:
    "Diese Vorlage ist kein Leistungsnachweis — sie wird hier nicht bearbeitet.",
  // 30.09.2026 · Wortlaut 263 ⑥ — le retour au Leistungsnachweis-Manager.
  ohne_unterschrift_kein_rueckweg:
    "Ohne Unterschrift geht nichts an den Leistungsnachweis-Manager zurück.",
  //  BUGS-947/S050-8 — UN ÉCHEC DU RETOUR N'EST PAS UNE SIGNATURE MANQUANTE.
  //  Le `catch` de `unterschreiben` rendait `ohne_unterschrift_kein_rueckweg`
  //  pour TOUTE panne du chemin de retour (le tirage du PDF, la cloche), alors
  //  que la signature venait d'être enregistrée : le motif envoyait chercher
  //  une signature qui était là. Un refus dit SON motif, pas celui du voisin.
  //  Le texte est la phrase TAILLÉE pour ce cas : elle dit les deux faits à la
  //  fois — la signature est enregistrée, le retour a échoué. `extra.grund`
  //  porte la cause technique, et `extra.unterschrift` reste le fait rangé.
  //  Les cinq traductions ont été routées à la coordination (rapport §2.1) et
  //  posées dans `src/i18n.auto.js` sur `bugs947/coordination` (664fe5fd1) :
  //  `tt()` rend donc cette clé dans les six langues.
  rueckweg_fehlgeschlagen:
    "Die Unterschrift ist gespeichert, aber der Rückweg ist fehlgeschlagen.",
  // 01.10.2026 · Wortlaut 312 — qui peut rendre le document au manager.
  rueckweg_nur_beteiligte:
    "Nur wer dieses Dokument erhalten oder unterschrieben hat, kann es an den Leistungsnachweis-Manager zurückgeben.",
  keine_manager_empfaenger:
    "Kein Profil trägt die Ansicht „Leistungsnachweise“ — es gibt niemanden, an den zurückgemeldet werden kann.",
  // 30.09.2026 · Wortlaut 266 (L3) — LE LEISTUNGSNACHWEIS-POSTFACH. La
  // Zuordnung unique, le Papier-LN, le contrôle du manager et la clôture
  // documentaire d'une semaine. Chaque refus nomme ce qui manque.
  keine_zuordnung:
    "Ohne Baustelle und ohne Leistungszeitraum wird nichts zugeordnet.",
  zeitraum_unschluessig:
    "Der Leistungszeitraum ist nicht schlüssig: das Ende liegt vor dem Anfang.",
  // La collision de révision. Le concept l'écrit en toutes lettres : « une
  // collision demande une nouvelle lecture, et un nouvel essai identique
  // reprend le résultat du même geste ». Le refus PORTE la révision trouvée,
  // pour que l'écran puisse relire sans deviner.
  revision_kollision:
    "Der Stand hat sich inzwischen geändert — bitte neu lesen und noch einmal bestätigen.",
  keine_datei:
    "Ohne hinterlegte Datei entsteht kein Papier-Leistungsnachweis.",
  schon_angenommen:
    "Diese Fassung ist bereits angenommen — eine erneute Annahme schreibt nichts.",
  nichts_zu_pruefen:
    "Zu dieser Fassung liegt noch nichts vor, was geprüft werden könnte.",
  zuordnung_fehlt:   // AUD-D08-402 (04.11.2026)
    "Ohne bestätigte Baustelle und bestätigten Leistungszeitraum wird nichts angenommen — bitte zuerst zuordnen.",
  nicht_angenommen:   // AUD-D08-403 (04.11.2026)
    "Diese Fassung ist nicht angenommen — es gibt keine Annahme zurückzunehmen.",
  ohne_genannten_mangel:
    "Ohne genannten Mangel wird keine Korrektur angefordert.",
  keine_kalenderwoche:
    "Ohne Kalenderwoche wird nichts abgeschlossen.",
  deckung_offen:
    "Diese Woche lässt sich nicht abschließen: es bleiben Erwartungen offen, die keine genannte Ausnahme deckt.",
  deckung_nicht_gemessen:
    "Die Deckung dieser Woche ist nicht gemessen — ohne Messung wird nichts abgeschlossen.",
  ausnahme_ohne_grund:
    "Eine Ausnahme ohne genannten Grund ist keine Ausnahme.",
  woche_nicht_abgeschlossen:
    "Diese Woche ist nicht abgeschlossen — es gibt nichts wieder zu öffnen.",
  woche_schon_abgeschlossen:
    "Diese Woche ist bereits abgeschlossen — der Abschluss wird nicht zweimal geschrieben.",
  // 01.10.2026 · L3b (Wortlaut 266, concept Postfach §7 et §8) — le radar des
  // LN attendus et la file. Chaque refus nomme ce qui manque, et sa sortie.
  erwartung_ohne_schicht:
    "Ohne Schicht wird keine Erwartung bestätigt.",
  erwartung_ohne_grund:
    "Ohne genannten Grund wird keine Erwartung bestätigt oder zurückgenommen.",
  erwartung_schon_bestaetigt:
    "Diese Erwartung ist bereits bestätigt — es wird nichts zweimal geschrieben.",
  erwartung_nicht_bestaetigt:
    "Diese Erwartung ist nicht vom Manager bestätigt — es gibt nichts zurückzunehmen.",
  ausnahme_schon_gesetzt:
    "Für diese Schicht ist bereits eine Ausnahme genannt.",
  ausnahme_nicht_gesetzt:
    "Für diese Schicht ist keine Ausnahme genannt — es gibt nichts zurückzunehmen.",
  ohne_aufgabe:
    "Ohne Aufgabe wird keine Priorität gesetzt.",
  prioritaet_unbekannt:
    "Diese Priorität kennt das Postfach nicht: hoch, normal oder niedrig.",
  prioritaet_ohne_grund:
    "Ohne genannten Grund wird keine Priorität geändert.",
  prioritaet_unveraendert:
    "Diese Priorität ist bereits gesetzt — es wird nichts geschrieben.",
  // ============================================================
  //  CONVERGENCE DU 01.10 AVEC L'AGENT L3 (Wortlaut 266).
  //
  //  Deux de mes motifs doublaient les siens, et deux codes pour un fait sont
  //  deux verites : `revision_veraltet` disait ce que `revision_kollision` dit
  //  deja, `korrektur_ohne_grund` ce que `ohne_genannten_mangel` dit deja, et
  //  `freigabe_pflichtangaben_offen` ce que `pflichtfelder_offen` dit depuis F4.
  //  Les siens sont dans v2-socle : ce sont ceux de la maison. Les miens sont
  //  partis, et les portes du palier 2 emploient les siens.
  // ============================================================
  // ============================================================
  //  01.10.2026 · Wortlaut 263, palier 2 du concept LN digital — LE DOSSIER
  //  DE CONFIANCE. Chaque refus nomme CE QU'IL A MESURÉ, et aucun ne dit
  //  « geht nicht » : la libération explicite se refuse sur quatre
  //  vérifications nommées (§3.3), le dossier distribué se corrige par une
  //  version suivante (§3.3, §6.1), une preuve serveur manquante se dit, et
  //  « Zuständige Person fehlt » propose le papier (§3.4).
  // ============================================================
  freigabe_funktion_ohne_zuordnung:
    "Einer Zeile fehlt die Funktion des Vordrucks — ohne sie wird nicht freigegeben.",
  freigabe_ohne_pdf_mass:
    "Das PDF wurde nicht gemessen — ohne Maß wird keine Fassung freigegeben.",
  freigabe_pdf_laeuft_ueber:
    "Text läuft über: die gemessenen Angaben passen so nicht auf das Blatt.",
  freigabe_ohne_unterschriftsplatz:
    "Einer Unterschriftszone fehlt ihr Platz auf dem Blatt.",
  freigabe_zone_ohne_person:
    "Für eine Unterschriftszone ist keine berechtigte Person da.",
  freigabe_ohne_papierweg:
    "Für eine handschriftliche Pflicht fehlt der Weg über das Papier.",
  freigabe_nicht_erteilt:
    "Diese Fassung ist nicht zur Unterschrift freigegeben.",
  freigabe_schon_erteilt:
    "Diese Fassung ist bereits zur Unterschrift freigegeben.",
  zustaendige_person_fehlt:
    "Zuständige Person fehlt — eine berechtigte Person wählen oder auf Papier weitergeben.",
  sammelverantwortlicher_nicht_berechtigt:
    "Diese Person darf die Unterschriften zu diesem Dokument nicht einsammeln.",
  ereignis_ohne_kennung:
    "Ohne Ereignis-Kennung des Geräts wird keine Unterschrift angenommen.",
  korrektur_unbekannte_art:
    "Diese Art von Korrekturanfrage kennt das Dokument nicht.",
  umlauf_unbekannte_art:
    "Diesen Vorgang des Umlaufs kennt das Dokument nicht.",
  umlauf_ohne_person:
    "Ohne Person wird kein Vorgang des Umlaufs festgehalten.",
  umlauf_ohne_zeit:
    "Ohne Zeitpunkt wird kein Vorgang des Umlaufs festgehalten.",
  // ============================================================
  //  01.10.2026 · L5, concept LN digital §3.5 — LE MODE CLIENT. Pendant que
  //  le téléphone est dans la main du client, la porte ne juge pas seulement
  //  la zone : elle juge aussi qu'on est resté DANS le document présenté,
  //  dans la zone du client et sur l'appareil du Sakra qui a ouvert le mode.
  //  Chaque refus nomme lequel des trois a manqué.
  // ============================================================
  kein_kundenfeld:
    "Dieses Dokument hat keine Zone, die der Kunde unterschreibt.",
  kundenmodus_anderes_dokument:
    "Im Kundenmodus ist nur das vorgelegte Dokument offen.",
  kundenmodus_nur_kundenzone:
    "Im Kundenmodus wird nur die Zone des Kunden unterschrieben.",
  kundenmodus_anderer_gastgeber:
    "Der Kundenmodus gehört zum Gerät des Sakra, der ihn geöffnet hat.",
  // Les Schichten du document ne sont pas lues : dire « personne n'y porte le
  // code » serait un inconnu montré comme un fait. On dit qu'on ne sait pas,
  // et que le papier reste ouvert (décision 23 : le refus nomme sa sortie).
  kundenmodus_schichten_ungelesen:
    "Die Schichten dieses Dokuments sind noch nicht gelesen — wer das Gerät für den Kunden halten darf, ist noch unbekannt. Die Unterschrift auf dem Papier bleibt offen.",
};

// ------------------------------------------------------------
//  30.09.2026 · Wortlaut 266 — LES DÉCISIONS POSÉES SUR UNE VERSION.
//
//  Le concept refuse un état de stockage neuf pour « Bereit zur
//  Unterschrift » : « elle ne crée pas discrètement un nouvel état de
//  stockage ». Et il exige pourtant que le contrôle du manager soit une
//  « décision explicite avec auteur et date ». Les deux tiennent ensemble
//  d'une seule façon : une décision est un FAIT inscrit SUR la version, à
//  côté de son état, jamais un huitième mot dans `DOKUMENT_ZUSTAENDE`.
//
//  Cinq sortes, et pas une de plus (la cinquième est arrivée le 01.10 avec le
//  retrait de la libération, §3.3 du concept LN digital — voir plus bas) :
//   · `zuordnung`  — le rangement a changé (avant/après, motif, écran) ;
//   · `freigabe`   — « Bereit zur Unterschrift », la libération du manager ;
//   · `angenommen` — l'acceptation, qui NOMME la version et les preuves
//     examinées (« l'acceptation identifie la version et les preuves
//     examinées ») ;
//   · `korrektur_angefordert` — le manque précis demandé.
//
//  Une décision ne s'efface pas : une acceptation à réexaminer reste
//  inscrite, et le réexamen se LIT de ce qui s'est passé après elle. C'est
//  la règle du concept : « une acceptation affectée est à réexaminer », pas
//  « une acceptation affectée disparaît ».
// ------------------------------------------------------------
export const D_ZUORDNUNG = "zuordnung";
export const D_FREIGABE = "freigabe";
export const D_ANGENOMMEN = "angenommen";
export const D_KORREKTUR = "korrektur_angefordert";
/**
 *  01.10.2026 · concept LN digital §3.3 — LA CINQUIÈME SORTE : LE RETRAIT DE
 *  LA LIBÉRATION.
 *
 *  « Une modification ultérieure du brouillon RETIRE cette libération. » Il
 *  fallait donc pouvoir dire que « Bereit zur Unterschrift » ne vaut plus — et
 *  la règle du Wortlaut 266 l'interdit d'une seule façon : « une décision ne
 *  s'efface pas ». Effacer l'entrée aurait fait disparaître du dossier le fait
 *  qu'un manager avait, un jour, à telle heure, libéré ce contenu-là.
 *
 *  Le retrait est donc une DÉCISION de plus, ajoutée à la suite, avec son
 *  auteur, son heure, sa version et son motif. « Bereit zur Unterschrift » se
 *  lit alors de la DERNIÈRE des deux : une libération suivie d'un retrait ne
 *  vaut plus, un retrait suivi d'une nouvelle libération vaut de nouveau. La
 *  liste reste en ajout seul, et l'histoire est entière.
 */
export const D_FREIGABE_ZURUECK = "freigabe_zurueckgenommen";
export const DOKUMENT_ENTSCHEIDUNG_ARTEN = Object.freeze([
  D_ZUORDNUNG, D_FREIGABE, D_FREIGABE_ZURUECK, D_ANGENOMMEN, D_KORREKTUR,
]);

/** Une décision NORMALISÉE. Sans sorte connue, sans auteur ou sans heure,
 *  ce n'est pas une décision : elle ne se garde pas. Le motif reste
 *  facultatif ici (la porte, elle, l'exige là où le concept l'exige) ;
 *  `beweise` est la liste des preuves examinées, et `null` n'y est PAS `[]`
 *  — « aucune preuve examinée » et « on n'a pas dit lesquelles » ne se
 *  confondent pas.
 *
 *  01.10.2026 · concept LN digital §3.2 et §3.5 — DEUX CHAMPS DE PLUS, et ils
 *  ne servent qu'à la demande de correction :
 *   · `anfrageArt` — QUI demande à QUI. Le manager demande au terrain
 *     (Wortlaut 266 §4) ; le terrain dit « Angaben stimmen nicht » au manager
 *     (§3.2) ; le client demande depuis le mode client (§3.5) ; et
 *     « Auf Papier unterschreiben » est un CHOIX DE CANAL, qui n'ouvre aucune
 *     tâche de correction (« Demander le papier ne signifie pas refuser la
 *     prestation »). La direction n'est pas devinable du reste de l'entrée, et
 *     une tâche posée au mauvais acteur ne serait jamais faite.
 *   · `zellen` — les cellules NOMMÉES (§3.2 : « nommer les cellules
 *     concernées »). `null` = le demandeur n'en a nommé aucune, il parle du
 *     document ; `[]` = il a ouvert la liste et n'en a coché aucune. Les deux
 *     ne se lisent pas pareil, et la demande vaut dans les deux cas.
 */
/**
 *  02.10.2026 — LA LIBÉRATION DE CETTE VERSION, en un seul endroit.
 *
 *  La DERNIÈRE décision de la paire (libération, retrait) posée sur la
 *  version courante, si c'est une libération ; sinon `null`. Une libération
 *  rangée sur une autre version ne vaut pas pour celle-ci.
 *
 *  Pourquoi ici et non dans `vertrauen.js` : `vertrauen.js` importe déjà
 *  `unterschrift.js`, et la signature doit maintenant savoir si la version est
 *  libérée. Posée dans `objekt.js`, que les deux importent, la règle a deux
 *  lecteurs et une seule écriture, sans cycle. `freigabeStand` la lit.
 */
export function letzteFreigabe(dokument) {
  const d = dokument && Array.isArray(dokument.entscheidungen) ? dokument : normDokument(dokument);
  if (!d || !Array.isArray(d.entscheidungen)) return null;
  const paar = d.entscheidungen
    .map(entscheidungEintrag).filter(Boolean)
    .filter((e) => (e.art === D_FREIGABE || e.art === D_FREIGABE_ZURUECK) && e.version === d.version);
  const letzte = paar.length ? paar[paar.length - 1] : null;
  return letzte && letzte.art === D_FREIGABE ? letzte : null;
}

export function entscheidungEintrag(e) {
  if (!e || typeof e !== "object") return null;
  const art = txt(e.art);
  if (!DOKUMENT_ENTSCHEIDUNG_ARTEN.includes(art)) return null;
  const am = txt(e.am);
  const von = txt(e.von);
  if (!am || !von) return null;
  const zel = Array.isArray(e.zellen) ? e.zellen.filter((z) => z != null) : null;
  return {
    art, am, von,
    version: Number(e.version) > 0 ? Number(e.version) : null,
    grund: txt(e.grund) || null,
    beweise: Array.isArray(e.beweise) ? e.beweise.map(txt).filter(Boolean) : null,
    vorher: e.vorher && typeof e.vorher === "object" ? { ...e.vorher } : null,
    nachher: e.nachher && typeof e.nachher === "object" ? { ...e.nachher } : null,
    schirm: txt(e.schirm) || null,
    anfrageArt: txt(e.anfrageArt) || null, ...(txt(e.grundCode) ? { grundCode: txt(e.grundCode) } : {}),   // B-06 (K1E-08) : le code du motif, seulement s'il a été choisi — une demande ancienne en texte libre reste telle quelle
    zellen: zel === null ? null : zel.map((z) => ({
      tabelle: txt(z && z.tabelle) || null,
      //  BUGS-947/S052-7 — `Number(null)` et `Number("")` valent ZÉRO, donc
      //  une cellule sans ligne nommée désignait la LIGNE 0 : une demande de
      //  correction « sur ce tableau, pas sur une ligne » devenait une demande
      //  sur sa première ligne. `undefined` donnait `NaN` et tombait bien sur
      //  `null`, ce qui rendait les deux cas incohérents entre eux.
      zeile: z && z.zeile !== null && z.zeile !== ""
        && Number.isInteger(Number(z.zeile)) ? Number(z.zeile) : null,
      feld: txt(z && z.feld) || null,
    })),
  };
}

/** Un refus NOMMÉ. `null` n'est jamais un refus : c'est l'autorisation. */
export const refus = (code, extra) => ({
  code,
  text: DOKUMENT_REFUS[code] || String(code),
  ...(extra && typeof extra === "object" ? extra : {}),
});

/** 07.10.2026 · Wortlaut 410 ① — LA DATE D'UNE CORRECTION À LA MAIN.
 *  `{ am, von }` : l'heure ISO du geste et la personne, posées par la porte
 *  (`dokumentAblage.korrigieren`), jamais lues d'une horloge ici. Sans heure
 *  lisible, rien n'est posé : une correction ancienne reste « sans date », et
 *  le lecteur le dit au lieu d'inventer un jour. */
const stempelVon = (st) => {
  if (!st || typeof st !== "object") return null;
  const am = typeof st.am === "string" && !Number.isNaN(Date.parse(st.am)) ? st.am.trim() : null;
  if (!am) return null;
  const von = typeof st.von === "string" && st.von.trim() ? st.von.trim() : null;
  return { am, von };
};

const txt = (v) => String(v == null ? "" : v).trim();
const istZustand = (z) => DOKUMENT_ZUSTAENDE.includes(z);

// ------------------------------------------------------------
//  LA FORME NORMALE D'UN DOKUMENT.
//
//  `normDokument` ne REMPLIT rien : elle range. Un champ absent reste absent
//  (`null`), une liste absente reste `null`, une liste vide reste `[]` — la
//  différence entre « on n'a jamais regardé » et « on a regardé, il n'y a
//  rien » est le cœur de F2, et un repli `|| {}` l'effacerait (garde-fou qui
//  cache le manque, mesuré le 24.09).
// ------------------------------------------------------------
const listeOderNull = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : null);
const objektOderNull = (v) => (v && typeof v === "object" && !Array.isArray(v) ? { ...v } : null);

/** 01.10.2026 · L5, §3.5 — le seul mot que `modus` connaît sur une signature. */
export const UNTERSCHRIFT_MODUS_KUNDE = "kundenmodus";

/**
 *  30.09.2026 · Wortlaut 260 — UNE SIGNATURE DONNÉE DANS L'APP.
 *    { zone, name, maId, zeit, bild, geraet, von }
 *  `bild` est le trait lui-même (PNG en data URL, tel que SignaturPad le rend) ;
 *  `zeit` l'heure du geste ; `name` celui du compte connecté, ou le nom TAPÉ du
 *  client quand il signe sur l'appareil de la Sakra — `geraet` le dit alors, et
 *  `von` nomme le compte qui tenait l'appareil. Une entrée sans zone, sans nom,
 *  sans heure ou sans trait n'est pas une signature : elle ne se garde pas.
 */
export function unterschriftEintrag(u) {
  if (!u || typeof u !== "object") return null;
  const bild = txt(u.bild);
  const e = {
    zone: txt(u.zone), name: txt(u.name), maId: txt(u.maId) || null, ...(txt(u.konto) ? { konto: txt(u.konto) } : {}),   // T41 (12.11) : le compte du signataire (signaturKonto.js) ; absent = aucune clé, comme hier
    zeit: txt(u.zeit), bild: bild.startsWith("data:image/") ? bild : "",
    geraet: txt(u.geraet) || null, von: txt(u.von) || null,
    // 01.10.2026 · concept LN digital §6.2 — LES TROIS PREUVES SERVEUR, et
    // elles sont NOMMÉES ici : un champ que `normDokument` ne nomme pas
    // disparaît à la première transition (la leçon payée par `ausgabe`).
    //  · `ereignisId` — l'identifiant que le client du geste a donné. Il rend
    //    le nouvel essai idempotent : le même identifiant retrouve le même
    //    événement, il ne fabrique pas une seconde signature (§6.3).
    //  · `empfangAm` — l'heure de RÉCEPTION à la porte, nommée À PART de
    //    `zeit` (l'heure de l'appareil). Les deux ne sont pas la même chose,
    //    et aucune des deux n'est présentée comme un horodatage certifié
    //    (§6.2 : « L'app ne présente pas ces heures comme un horodatage
    //    certifié »).
    //  · `inhaltEmpreinte` — l'empreinte du contenu PRÉSENTÉ, c'est-à-dire du
    //    PDF libéré. Elle sert à détecter une différence de contenu ; elle
    //    n'authentifie personne (§6.2). C'est celle de l'`ausgabe`, pas un
    //    second hachage (nachtrag 3).
    ereignisId: txt(u.ereignisId) || null,
    empfangAm: txt(u.empfangAm) || null,
    inhaltEmpreinte: txt(u.inhaltEmpreinte) || null,
    // §4 et §6.2 — LES DONNÉES DÉCLARÉES PAR LE CLIENT, et elles seules. Le
    // nom tapé vit déjà dans `name` ; `angaben` porte la fonction et
    // l'organisation QUE LE CLIENT A ÉCRITES, quand le modèle les demande.
    // Aucune organisation déduite (§4 : « aucune organisation déduite ») :
    // sans donnée déclarée, `angaben` reste `null` et la case reste papier.
    angaben: kundenAngaben(u.angaben),
    // 01.10.2026 · L5, §3.5 — LE CHEMIN DU GESTE. « kundenmodus » quand le
    // client a signé dans le mode protégé, où la porte a jugé le document, la
    // zone, l'hôte ET exigé l'identifiant d'événement. `null` sinon : la
    // signature d'un compte de la maison, ou celle du client prise par
    // l'exception d'avant le mode (§3.5 : « une exception explicite »). Le
    // dossier sait ainsi lequel des deux chemins il porte, sans le déduire.
    modus: txt(u.modus) === UNTERSCHRIFT_MODUS_KUNDE ? UNTERSCHRIFT_MODUS_KUNDE : null,
  };
  return e.zone && e.name && e.zeit && e.bild ? e : null;
}

/** Les données que le CLIENT a déclarées lui-même, rangées sans rien
 *  compléter. `null` quand il n'a rien déclaré — et `null` n'est pas un objet
 *  vide : « il n'a rien écrit » ne se lit pas comme « il a écrit du vide ». */
export function kundenAngaben(a) {
  if (!a || typeof a !== "object" || Array.isArray(a)) return null;
  const e = {
    name: txt(a.name) || null,
    funktion: txt(a.funktion) || null,
    organisation: txt(a.organisation) || null,
  };
  return e.name || e.funktion || e.organisation ? e : null;
}

export function normDokument(d) {
  if (!d || typeof d !== "object") return null;
  return {
    id: txt(d.id),
    wurzel: txt(d.wurzel) || txt(d.id),
    vorgaenger: txt(d.vorgaenger) || null, ...(txt(d.folgeVon) ? { folgeVon: txt(d.folgeVon) } : {}),   // P75 · QCM D4 : der Folge-LN zeigt auf die signierte Fassung (folgeLn.js) ; nur wenn gesetzt (AUS ln:folge_ln : nie gesetzt)
    version: Number(d.version) > 0 ? Number(d.version) : 1,
    modellVersion: Number(d.modellVersion) > 0 ? Number(d.modellVersion) : DOKUMENT_MODELL_VERSION,
    vorlage: txt(d.vorlage),
    vorlageVersion: txt(d.vorlageVersion),
    // OF-1 (03.12) · la variante de gabarit FIGÉE à la signature bureau (« infrago_buero ») ; nommée
    // SEULEMENT quand elle est posée (absente = l'objet d'aujourd'hui, clé ln:projekt_buero_1203 AUS à l'octet).
    ...(txt(d.variante) ? { variante: txt(d.variante) } : {}), ...(txt(d.lnNummer) ? { lnNummer: txt(d.lnNummer) } : {}), ...(txt(d.lnProjekt) ? { lnProjekt: txt(d.lnProjekt) } : {}), ...(d.lnProjekt && typeof d.lnSchicht === "string" ? { lnSchicht: txt(d.lnSchicht) } : {}),   // OF-1 : le numéro du LN Büro (attribué à la naissance, gardé par les versions) ; absent = aujourd'hui
    akte: txt(d.akte) || null,
    // 29.09.2026 · Wortlaut 246 — L'A-NUMMER D'UNE CHECKLISTE. Une Checkliste
    // appartient à UNE A-Nummer, et deux A-Nummern d'une même AKTE font deux
    // chaînes. Le champ est NOMMÉ ici : un champ que cette fonction ne nomme
    // pas disparaît à la première transition (voir `ausgabe` plus bas).
    anr: txt(d.anr) || null,
    baustelle: txt(d.baustelle) || null, ...(Array.isArray(d.baustellen) && d.baustellen.some((b) => txt(b)) ? { baustellen: [...new Set(d.baustellen.map(txt).filter(Boolean))] } : {}),   // C2-ROUGES p15 (fix:dokument_baustellen_1222) : les Kästen d'un LN de grappe, nommés SEULEMENT quand ils sont posés (AUS : jamais posés → l'objet d'hier)
    // 30.09.2026 · Wortlaut 266 (§5) — LE CLIENT DU RANGEMENT. « Le Kunde
    // provient de la relation chantier/client confirmée ; une divergence est
    // montrée et traitée explicitement. » Il est NOMMÉ ici, sinon il
    // disparaîtrait à la première transition, comme `ausgabe` l'a fait.
    kunde: txt(d.kunde) || null,
    sids: listeOderNull(d.sids),
    zeitraum: objektOderNull(d.zeitraum),
    felder: objektOderNull(d.felder),
    tabellen: objektOderNull(d.tabellen),
    zuErgaenzen: listeOderNull(d.zuErgaenzen),
    zustand: istZustand(d.zustand) ? d.zustand : Z_ENTWURF,
    erstelltAm: txt(d.erstelltAm) || null,
    erstelltVon: txt(d.erstelltVon) || null,
    geaendertAm: txt(d.geaendertAm) || null,
    rueckgabe: objektOderNull(d.rueckgabe),
    // LE DERNIER TIRAGE : { dateiId, name, am, von, seiten, ueberlaeufe }.
    // Il est dans le MODÈLE et non à côté, et c'est une correction payée par le
    // banc : `normDokument` reconstruit l'objet champ par champ, et un champ
    // qu'elle ne nomme pas DISPARAÎT à la première transition. Le PDF tiré
    // survivait donc à l'export et mourait à l'envoi — la pièce restait dans
    // le magasin d'octets, plus rien ne pointait dessus, et le Datencenter
    // montrait un document parti sans papier.
    ausgabe: objektOderNull(d.ausgabe),
    // ============================================================
    //  01.10.2026 · concept LN digital, palier 2 — QUATRE CHAMPS NOMMÉS SUR LA
    //  VERSION, ET AUCUN MAGASIN NEUF (nachtrag 2).
    //
    //  CE QUI N'EST PAS ICI, ET POURQUOI. La LIBÉRATION et la DEMANDE DE
    //  CORRECTION avaient d'abord leur propre champ. Elles n'en ont plus : ce
    //  sont des DÉCISIONS, et `entscheidungen` (Wortlaut 266, agent L3) les
    //  porte déjà avec leur auteur, leur heure, leur version et leur motif.
    //  Deux endroits pour un même fait auraient divergé au premier correctif,
    //  et l'un des deux aurait fini par mentir. `vertrauen.js` les LIT de cette
    //  liste ; il n'en garde aucune copie.
    //
    //  CE QUI EST ICI, en revanche, n'existe nulle part ailleurs — et tout y
    //  est AUSSI au Verlauf, avec son code d'action. Ces champs existent parce
    //  qu'un fait doit se relire VITE : un badge d'écran ne va pas chercher
    //  dans un journal de dix mille lignes. Ni table, ni clé KV neuve.
    //
    //   · `verteilt` — la version PARTIE (§3.3, §6.1) :
    //     `{ am, von, dateiId, empreinte, weg }`. Dès qu'elle est posée, le
    //     contenu de cette version est arrêté : une correction produit la
    //     version suivante, chaînée, même sans signature. C'est plus tôt que
    //     `inhaltGesperrt`, qui attend la première signature.
    //   · `sammelverantwortlicher` — la personne qui RÉPOND de la collecte des
    //     signatures (§3.4), distincte des lecteurs. `{ name, maId, drole,
    //     grund }`, et `name` est une PERSONNE (n°159), jamais un libellé de
    //     profil. Nommé ici, sinon il disparaîtrait au premier changement
    //     d'état — c'est-à-dire exactement au moment de l'envoi qui le choisit.
    //   · `umlauf` — les QUATRE faits de circulation (§3.4, §5), chacun
    //     observé et jamais déduit. `null` = on n'a rien relevé ; `[]` = on a
    //     relevé et il n'y a rien eu. Les deux ne se lisent pas pareil.
    //   · `rueckmeldung` — le retour au manager, UNE fois par LN/version
    //     (§3.6) : un nouvel essai le retrouve au lieu d'en créer un second.
    // ============================================================
    verteilt: objektOderNull(d.verteilt),
    sammelverantwortlicher: objektOderNull(d.sammelverantwortlicher),
    umlauf: listeOderNull(d.umlauf),
    rueckmeldung: objektOderNull(d.rueckmeldung),
    // Wortlaut 260 — les signatures données dans l'app. NOMMÉES ici, sinon
    // elles disparaîtraient à la première transition, comme `ausgabe` l'a fait.
    unterschriften: (Array.isArray(d.unterschriften) ? d.unterschriften : [])
      .map(unterschriftEintrag).filter(Boolean),
    // Wortlaut 266 — L'ARRIVÉE D'UN PAPIER-LN : d'où la pièce vient, quand
    // elle a été reçue, par qui. `null` tant que rien n'est dit : un document
    // né de la préparation n'a pas d'« arrivée », et lui en fabriquer une
    // ferait passer une naissance pour une réception.
    eingang: objektOderNull(d.eingang),
    // Wortlaut 266 — les décisions posées sur CETTE version. Nommées ici
    // pour la même raison que `ausgabe` et `unterschriften` : un champ que
    // cette fonction ne nomme pas disparaît à la première transition.
    entscheidungen: (Array.isArray(d.entscheidungen) ? d.entscheidungen : [])
      .map(entscheidungEintrag).filter(Boolean),
    verlauf: listeOderNull(d.verlauf) || [],
  };
}

/** Le contenu est-il attesté ? Dès qu'une zone est signée, la fiche ne se
 *  réécrit plus : une signature porte sur CE contenu-là (Wortlaut 260). Les
 *  zones encore ouvertes, elles, se signent toujours. */
export const inhaltGesperrt = (dok) => {
  const d = normDokument(dok);
  return !!d && (EINGEFRORENE_ZUSTAENDE.includes(d.zustand) || d.unterschriften.length > 0);
};

/**
 *  UN DOCUMENT NEUF. Rien n'est déduit : `jetzt` et `erstelltVon` viennent de
 *  l'appelant (la porte), jamais d'un `new Date()` caché ici — un fichier pur
 *  qui lit l'horloge rendrait ses bancs dépendants du jour (« bancs figés par
 *  la date », 16.09).
 */
export function neuesDokument({
  id, vorlage, vorlageVersion, akte = null, anr = null, baustelle = null, sids = null,
  zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null,
  jetzt = null, erstelltVon = null, baustellen = null,   // C2-ROUGES p15 : posé par nachfuehren seulement sous fix:dokument_baustellen_1222
} = {}) {
  const d = normDokument({
    id, wurzel: id, vorgaenger: null, version: 1,
    modellVersion: DOKUMENT_MODELL_VERSION,
    vorlage, vorlageVersion, akte, anr, baustelle, sids, zeitraum,
    felder, tabellen, zuErgaenzen, baustellen,
    zustand: Z_ENTWURF,
    erstelltAm: jetzt, erstelltVon, geaendertAm: jetzt,
    rueckgabe: null, verlauf: [],
  });
  // L'état de départ SE LIT de la liste « à compléter », il ne se décrète pas :
  // un brouillon dont il manque une pièce obligatoire s'annonce « zu ergänzen »
  // dès sa naissance, avant que quiconque l'ouvre.
  return { ...d, zustand: offenePflicht(d).length ? Z_ZU_ERGAENZEN : Z_ENTWURF };
}

// ------------------------------------------------------------
//  LES CHAMPS, ET LEUR COUCHE.
// ------------------------------------------------------------
/**
 *  Ce que la maison sait d'un champ. TOUJOURS la même forme, et `bekannt` dit
 *  la vérité : un lecteur ne peut pas prendre un vide pour une valeur.
 */
export function dokumentFeld(dok, name) {
  const inconnu = { bekannt: false, wert: null, schicht: null, herkunft: null };
  const n = txt(name);
  if (!n || !dok || typeof dok !== "object") return inconnu;
  // M10-C5 pt 53 (clé ln:nummer_kopf_1204, AUS = hier) : un en-tête « lnNr » vide se lit comme le numéro F/K/L/M du LN
  const nrKopf = lnNummerFuerKopf(dok, n); const nrFeld = { bekannt: true, wert: nrKopf, schicht: null, herkunft: "lnNummer" };
  const F = dok.felder;
  if (!F || typeof F !== "object") return nrKopf ? nrFeld : inconnu;
  const f = F[n];
  if (f == null) return nrKopf ? nrFeld : inconnu;
  // Une valeur nue (le module a écrit `felder.akte = "AKTE-2026-0001"`) est
  // acceptée, mais SANS couche : elle ne vaut pas preuve, et `schicht` le dit.
  if (typeof f !== "object") {
    const v = typeof f === "string" ? f.trim() : f;
    return v === "" || v == null ? (nrKopf ? nrFeld : inconnu) : { bekannt: true, wert: v, schicht: null, herkunft: null };
  }
  const v = typeof f.wert === "string" ? f.wert.trim() : f.wert;
  if (v == null || v === "") return nrKopf ? nrFeld : inconnu;
  return {
    bekannt: true, wert: v,
    schicht: F2_SCHICHTEN.includes(f.schicht) ? f.schicht : null,
    herkunft: f.herkunft == null ? null : f.herkunft,
  };
}

/** Le texte à IMPRIMER pour un champ : sa valeur, ou « zu ergänzen ». */
export function feldText(dok, name) {
  const f = dokumentFeld(dok, name);
  return f.bekannt ? String(f.wert) : ZU_ERGAENZEN_TEXT;
}

/**
 *  Poser une valeur AVEC sa couche. Refus nommés : sans nom de champ, sans
 *  couche connue, ou sur un document figé.
 */
export function feldSetzen(dok, name, wert, schicht, herkunft = null, stempel = null) {
  const n = txt(name);
  if (!n) return { refus: refus("kein_feldname") };
  if (!F2_SCHICHTEN.includes(schicht)) {
    return { refus: refus("unbekannte_schicht", { schicht: schicht == null ? null : String(schicht) }) };
  }
  const d = normDokument(dok);
  if (!d) return { refus: refus("kein_feldname") };
  if (istEingefroren(d)) return { refus: refus("eingefroren", { zustand: d.zustand }) };
  // Wortlaut 260 : une zone signée atteste CE contenu — il ne bouge plus.
  if (inhaltGesperrt(d)) return { refus: refus("inhalt_unterschrieben", { unterschriften: d.unterschriften.length }) };
  const st = stempelVon(stempel);
  const felder = { ...(d.felder || {}), [n]: { wert, schicht, herkunft, ...(st || {}) } };
  // Le champ renseigné sort de la liste « à compléter » : deux vérités sur la
  // même page (« il manque X » en tête, X imprimé plus bas) est exactement le
  // défaut du damier du Nachweis (09.08).
  //
  //  BUGS-947/S053-1 — MAIS UN CHAMP VIDÉ N'EST PAS UN CHAMP RENSEIGNÉ. La
  //  liste se vidait de ce champ QUELLE QUE SOIT la valeur, `null` et la chaîne
  //  vide comprises. Or `dokumentFeld` (l.710) ne lit qu'une valeur non vide :
  //  le champ redevenait INCONNU pour tout le monde, et il sortait pourtant de
  //  la seule liste que lit `offenePflicht`. Un champ OBLIGATOIRE efface ne
  //  bloquait donc plus le passage à GESENDET — un faux vert exactement de la
  //  forme que le damier du Nachweis avait déjà coûté.
  //
  //  Ce que cette correction ne fait PAS, et ne peut pas faire d'ici : REMETTRE
  //  dans la liste un champ qui en était déjà sorti à un geste précédent. Il
  //  faudrait le gabarit pour savoir qu'il est obligatoire, et `feldSetzen` ne
  //  le reçoit pas. C'est aussi la règle que la maison s'est donnée
  //  (`ablage.js` l.661 : « la liste zu ergänzen n'invente rien de plus
  //  qu'avant le geste »).
  const leer = wert == null || (typeof wert === "string" && wert.trim() === "");
  const reste = leer ? (d.zuErgaenzen || [])
    : (d.zuErgaenzen || []).filter((z) => txt(z && z.feld) !== n);
  return { dokument: { ...d, felder, zuErgaenzen: reste } };
}

// ------------------------------------------------------------
//  LES CELLULES D'UN TABLEAU — 30.09.2026 · Wortlaut 263 ②.
//
//  « une fois que le leistungsnachweis a ete vorbereitet par l app..le
//  leistungsnachweis manager peut modifier manuellement toutes les infos »
//  (Proprietaire, 30.09, vers 17h40). TOUTES : les champs de tête, mais aussi
//  chaque cellule de chaque feuille — heure, pause, lettre de fonction,
//  remarque, colonnes de matériel — et la table du matériel.
//
//  POURQUOI LA COUCHE NE VIT PAS DANS LA CELLULE. Une case de `tabellen` est
//  lue TELLE QUELLE par le moteur PDF (`r[c.feld]`) et par l'aperçu : y ranger
//  `{ wert, schicht, herkunft }` comme le fait `felder` imprimerait
//  « [object Object] » sur une feuille qui part chez le donneur d'ordre. La
//  valeur reste donc nue, et la PROVENANCE de chaque case corrigée vit à côté,
//  sur la ligne, sous `quellen` : `{ <feld>: { schicht, herkunft } }`. Une
//  ligne sans `quellen` n'a jamais été corrigée à la main — ce n'est pas la
//  même chose qu'une ligne corrigée puis remise à l'état du plan.
//
//  TROIS GESTES, ET ILS NE DISENT PAS LA MÊME CHOSE.
//   · une VALEUR : la case porte ce que le manager a écrit, avec sa couche
//     (« befund » : constaté sur le terrain) et son origine ;
//   · `null` : la case RETOURNE À L'INCONNU — elle reprend « zu ergänzen »,
//     et sa provenance disparaît avec elle. C'est l'annulation d'une
//     correction, pas une affirmation ;
//   · la chaîne VIDE : le manager déclare qu'il n'y a RIEN à écrire là. La
//     case entre alors dans `frei` de sa ligne, donc elle s'imprime BLANCHE
//     et non « zu ergänzen » — la troisième case du moteur PDF, celle de la
//     règle et non du manque. Le geste est humain, daté au Verlauf par la
//     porte, et sa provenance reste inscrite : ce n'est pas un inconnu
//     déguisé en fait.
//
//  CE QUE CE FICHIER NE SAIT PAS. Quelle colonne appartient au bureau du
//  donneur d'ordre (SVS, NK, ÜZ …), quelle colonne chaque salarié signe de sa
//  main : cela se lit sur le GABARIT, et ce fichier n'en connaît aucun.
//  `lib/dokument/korrektur.js` le juge, et la porte l'appelle avant celle-ci.
//  Ce qui est tenu ICI, c'est la ligne vide du vordruck (règle 4 des trois
//  manuels, clause 230) : elle se reconnaît sur la LIGNE (`leer`), pas sur le
//  gabarit, et elle ne se remplit jamais.
// ------------------------------------------------------------

/** Ce que la maison sait d'une CELLULE. Même promesse que `dokumentFeld` :
 *  `bekannt` dit la vérité, et `frei` distingue « rien à écrire ici, par
 *  règle » de « on ne sait pas ». */
export function dokumentZelle(dok, tabelle, zeile, feld) {
  const inconnu = { bekannt: false, wert: null, schicht: null, herkunft: null, frei: false, leer: false };
  const t = txt(tabelle);
  const f = txt(feld);
  if (!t || !f || !dok || typeof dok !== "object") return inconnu;
  const T = dok.tabellen;
  const roh = T && typeof T === "object" ? T[t] : undefined;
  if (!Array.isArray(roh)) return inconnu;
  const i = zeilenIndex(zeile);
  if (i === null || i >= roh.length) return inconnu;
  const r = roh[i];
  if (!r || typeof r !== "object") return inconnu;
  const leer = r.leer === true;
  const frei = Array.isArray(r.frei) ? r.frei.map(txt).includes(f) : false;
  const q = r.quellen && typeof r.quellen === "object" && !Array.isArray(r.quellen) ? r.quellen[f] : null;
  const herkunft = q && typeof q === "object" ? (q.herkunft == null ? null : q.herkunft) : null;
  const schicht = q && typeof q === "object" && F2_SCHICHTEN.includes(q.schicht) ? q.schicht : null;
  const v = typeof r[f] === "string" ? r[f].trim() : r[f];
  if (v == null || v === "") return { ...inconnu, frei, leer, schicht, herkunft };
  return { bekannt: true, wert: v, schicht, herkunft, frei, leer };
}

/**
 *  Poser une CELLULE à la main, avec sa couche et son origine. Refus nommés :
 *  sans nom de table ou de colonne, sans couche connue, sur un document figé,
 *  sur un contenu déjà attesté par une signature (la correction passe alors
 *  par `neueVersion`), sur une table ou une ligne qui n'existe pas, et sur la
 *  ligne vide qui suit chaque jour.
 */
export function zelleSetzen(dok, tabelle, zeile, feld, wert, schicht, herkunft = null, stempel = null) {
  const t = txt(tabelle);
  const f = txt(feld);
  if (!t || !f) return { refus: refus("kein_feldname") };
  if (!F2_SCHICHTEN.includes(schicht)) {
    return { refus: refus("unbekannte_schicht", { schicht: schicht == null ? null : String(schicht) }) };
  }
  const d = normDokument(dok);
  if (!d) return { refus: refus("kein_feldname") };
  if (istEingefroren(d)) return { refus: refus("eingefroren", { zustand: d.zustand }) };
  // Wortlaut 260 : une zone signée atteste CE contenu — il ne bouge plus.
  if (inhaltGesperrt(d)) return { refus: refus("inhalt_unterschrieben", { unterschriften: d.unterschriften.length }) };
  const T = d.tabellen;
  const roh = T && Object.prototype.hasOwnProperty.call(T, t) ? T[t] : undefined;
  // `null` n'est pas `[]` : une table jamais alimentée et une table vide ne se
  // corrigent ni l'une ni l'autre, mais le refus dit laquelle des deux.
  if (!Array.isArray(roh)) {
    return { refus: refus("unbekannte_tabelle", { tabelle: t, gelesen: roh === undefined ? null : "keine Liste" }) };
  }
  const i = zeilenIndex(zeile);
  if (i === null || i >= roh.length) {
    return { refus: refus("unbekannte_zeile", { tabelle: t, zeile: zeile == null ? null : String(zeile), zeilen: roh.length }) };
  }
  const alt = roh[i] && typeof roh[i] === "object" ? roh[i] : null;
  if (!alt) return { refus: refus("unbekannte_zeile", { tabelle: t, zeile: String(i), zeilen: roh.length }) };
  if (alt.leer === true) return { refus: refus("leerzeile_bleibt_leer", { tabelle: t, zeile: i }) };

  const freiAlt = Array.isArray(alt.frei) ? alt.frei.map(txt) : null;
  const ohne = (liste) => (liste || []).filter((x) => x !== f);
  const quellen = alt.quellen && typeof alt.quellen === "object" && !Array.isArray(alt.quellen)
    ? { ...alt.quellen } : {};
  const zeileNeu = { ...alt };

  if (wert === null) {
    delete zeileNeu[f];
    delete quellen[f];
    if (freiAlt) zeileNeu.frei = ohne(freiAlt);
  } else {
    const v = typeof wert === "string" ? wert.trim() : wert;
    const nichts = v === "" || v == null;
    zeileNeu[f] = nichts ? "" : v;
    quellen[f] = { schicht, herkunft: herkunft == null ? null : herkunft, ...(stempelVon(stempel) || {}) };
    const basis = ohne(freiAlt || []);
    zeileNeu.frei = nichts ? [...basis, f] : basis;
    if (!freiAlt && !zeileNeu.frei.length) delete zeileNeu.frei;
  }
  if (Object.keys(quellen).length) zeileNeu.quellen = quellen;
  else delete zeileNeu.quellen;

  const liste = roh.slice();
  liste[i] = zeileNeu;
  return { dokument: { ...d, tabellen: { ...(d.tabellen || {}), [t]: liste } } };
}

// ------------------------------------------------------------
//  « ZU ERGÄNZEN » — la liste de ce que la maison NE SAIT PAS.
// ------------------------------------------------------------
/** Une entrée de la liste : le champ, son libellé, s'il est obligatoire, et
 *  POURQUOI il manque. Un manque sans motif ne se corrige pas. */
export const zuErgaenzenEintrag = ({ feld, label, pflicht = false, grund = "", quittung = null }) => ({
  feld: txt(feld), label: txt(label) || txt(feld), pflicht: !!pflicht, grund: txt(grund), ...(quittung && typeof quittung === "object" && txt(quittung.motiv) ? { quittung: { von: txt(quittung.von) || null, am: txt(quittung.am) || null, motiv: txt(quittung.motiv) } } : {}), // W2 · 26.10.2026 : la quittance du LN-Manager (dokument/quittung.js) voyage avec son entrée
});

/** 23.12.2026 (P4-LN-AUTO) : un LN BÜRO n'a pas de Sakra (le LN-Management signe, puis le Bauüberwacher). « Sakra » n'y manque donc
 *  pas. Lu ici, jamais effacé : la liste écrite sur la fiche reste, et un LN ordinaire garde sa règle. */
const SAKRA_FELD = /^sakra(_\d{4}-\d{2}-\d{2})?$/;
const ohneSakra = (d) => txt(d.vorlage) === "LNW-INFRAGO" && (txt(d.variante) === "infrago_buero" || !!txt(d.lnProjekt));
/** Les manques encore ouverts, obligatoires d'abord. */
export function offeneErgaenzungen(dok) {
  const d = normDokument(dok);
  if (!d || !d.zuErgaenzen) return [];
  return d.zuErgaenzen
    .map((z) => zuErgaenzenEintrag(z || {}))
    .filter((z) => (z.feld || z.label) && !(SAKRA_FELD.test(z.feld) && ohneSakra(d)))
    .sort((a, b) => (b.pflicht - a.pflicht) || a.label.localeCompare(b.label));
}

/** Ceux qui BLOQUENT la sortie. */
export const offenePflicht = (dok) => offeneErgaenzungen(dok).filter((z) => z.pflicht && !z.quittung); // W2 : un point QUITTANCÉ (motif, Verlauf) ne ferme plus l'envoi — dokument/quittung.js

// ------------------------------------------------------------
//  LES TRANSITIONS.
// ------------------------------------------------------------
export const istEingefroren = (dok) =>
  !!dok && EINGEFRORENE_ZUSTAENDE.includes(normDokument(dok) ? normDokument(dok).zustand : null);

/**
 *  Peut-on passer de `von` à `nach` ? `null` = oui. Sinon un refus NOMMÉ.
 *  `dok` est facultatif : sans lui on ne juge que la grammaire des états ;
 *  avec lui on juge aussi les pièces (pflicht ouverts, rückgabe déposée).
 */
export function uebergangPruefen(von, nach, dok = null) {
  if (!istZustand(von)) return refus("unbekannter_zustand", { zustand: von == null ? null : String(von) });
  if (!istZustand(nach)) return refus("unbekannter_zustand", { zustand: nach == null ? null : String(nach) });
  if (von === nach) return refus("gleicher_zustand", { zustand: von });
  if (ENDZUSTAENDE.includes(von)) return refus("endzustand", { zustand: von });
  if (!DOKUMENT_UEBERGAENGE[von].includes(nach)) return refus("kein_uebergang", { von, nach });

  if (nach === Z_GESENDET) {
    const offen = offenePflicht(dok);
    if (offen.length) {
      return refus("pflichtfelder_offen", { felder: offen.map((o) => o.label) });
    }
  }
  // ③ : l'application ne fabrique jamais une signature.
  if (nach === Z_UNTERSCHRIEBEN) {
    const d = normDokument(dok);
    const r = d && d.rueckgabe;
    if (!r || !txt(r.dateiId)) return refus("keine_unterschrift_ohne_rueckgabe");
  }
  return null;
}

/** Applique la transition, ou rend le refus. Jamais les deux, jamais ni l'un
 *  ni l'autre. L'horodatage et l'auteur viennent de l'appelant. */
export function zustandSetzen(dok, nach, { jetzt = null, von = null, grund = "" } = {}) {
  const d = normDokument(dok);
  if (!d) return { refus: refus("unbekannter_zustand", { zustand: null }) };
  const nein = uebergangPruefen(d.zustand, nach, d);
  if (nein) return { refus: nein };
  const schritt = {
    von: d.zustand, nach, am: jetzt || null,
    wer: txt(von) || null, grund: txt(grund) || null,
  };
  return { dokument: { ...d, zustand: nach, geaendertAm: jetzt || d.geaendertAm, verlauf: [...d.verlauf, schritt] } };
}

// ------------------------------------------------------------
//  LE RETOUR SIGNÉ — une PIÈCE DÉPOSÉE, rapprochée.
//
//  F4 : « le retour signé est une pièce déposée, rapprochée au bon document, à
//  la bonne semaine, à la bonne version ». Le triplet est donc obligatoire, et
//  `rapprochungPasst` le vérifie AVANT que l'état bouge : une photo déposée sur
//  la version 1 pendant que la version 2 circule ne signe pas la version 2.
// ------------------------------------------------------------
export const rueckgabeEintrag = ({ dateiId, name = "", woche = "", version = null, am = null, von = null, empreinte = null }) => ({
  dateiId: txt(dateiId), name: txt(name), woche: txt(woche),
  version: Number(version) > 0 ? Number(version) : null,
  am: txt(am) || null, von: txt(von) || null,
  // 01.10.2026 · Q-B1 ⑥ — l'EMPREINTE de la pièce déposée (SHA-256 de ses
  // octets), pesée par la porte. C'est elle qui reconnaît le même dépôt
  // rejoué. `null` = pas pesée (pas de WebCrypto) : elle ne se compare à rien.
  empreinte: txt(empreinte) || null,
});

/** Le rapprochement colle-t-il ? `null` = oui, sinon un refus nommé. */
export function rapprochungPasst(dok, eintrag) {
  const d = normDokument(dok);
  const e = rueckgabeEintrag(eintrag || {});
  if (!d) return refus("unbekannter_zustand", { zustand: null });
  if (!e.dateiId) return refus("keine_unterschrift_ohne_rueckgabe");
  // La VERSION doit être dite et être celle du document : sans elle, la pièce
  // se rapprocherait de n'importe quelle version de la chaîne.
  if (e.version == null || e.version !== d.version) {
    return refus("kein_uebergang", { von: `Version ${d.version}`, nach: `Version ${e.version == null ? ZU_ERGAENZEN_TEXT : e.version}` });
  }
  return null;
}

/** Dépose la pièce de retour. N'AVANCE PAS l'état : c'est un geste humain qui
 *  décide ensuite « unterschrieben » ou « abgelehnt ». */
export function rueckgabeHinterlegen(dok, eintrag, { jetzt = null } = {}) {
  const nein = rapprochungPasst(dok, eintrag);
  if (nein) return { refus: nein };
  const d = normDokument(dok);
  return { dokument: { ...d, rueckgabe: rueckgabeEintrag({ ...eintrag, am: eintrag.am || jetzt }), geaendertAm: jetzt || d.geaendertAm } };
}

// ------------------------------------------------------------
//  L'EMPREINTE DU CONTENU — UNE SEULE, POUR TOUT LE MONDE.
//
//  DOK-SCHLANK B (#43 6533064417, mesure de Prod du 30.10) : sur 880 versions
//  dépassées, 674 sont nées dans la seule semaine du 26.10 par le défaut du
//  planFolger — sans qu'un contenu ait bougé. « Veraltet » veut dire « le
//  contenu a changé », pas « le plan a été enregistré plus tard » (décision du
//  Inhaber, R35, 27.10).
//
//  CE QUI COMPTE COMME CONTENU : l'AKTE, la période, les champs, les tableaux
//  et la liste « zu ergänzen ». Rien d'autre — ni l'heure, ni qui a écrit, ni
//  le rang de version : ce sont des faits SUR la version, pas son contenu.
//  Les deux côtés passent par `normDokument` avant d'être pesés : un champ que
//  la forme normale complète ne doit pas passer pour un changement.
//
//  Elle vivait en DEUX exemplaires — `fassungInhalt.js#inhaltVon` pour la
//  porte `nachfuehren`, et nulle part pour `neueVersion`, qui ne regardait
//  rien. Deux copies d'une règle finissent par différer ; celle-ci est
//  désormais ici, et `fassungInhalt.js` l'importe.
// ------------------------------------------------------------
/** L'empreinte du contenu d'une fiche. Égalité d'empreinte = même contenu. */
export function inhaltSpur(dok) {
  const d = normDokument(dok);
  if (!d) return "";
  return JSON.stringify([d.akte || null, d.zeitraum || null, d.felder, d.tabellen, d.zuErgaenzen]);
}

// ------------------------------------------------------------
//  LES VERSIONS CHAÎNÉES.
// ------------------------------------------------------------
/**
 *  Une version NEUVE reliée à celle-ci. `wurzel` ne bouge jamais : c'est par
 *  elle que la chaîne se retrouve, même si la version 1 est archivée.
 *  La version de départ n'est PAS modifiée (F4 : « toute régénération crée une
 *  version neuve reliée, jamais une réécriture »).
 */
export function neueVersion(dok, { id, jetzt = null, von = null, grund = "", felder = null, tabellen = null, zuErgaenzen = null, nurBeiAenderung = null, freigabeMitnehmen = true } = {}) {   // P76 · QCM K10.16b : `freigabeMitnehmen: false` (ablage.js, AN dokument:freigabe_je_fassung) — la Freigabe ne passe plus à vN+1
  const d = normDokument(dok);
  if (!d) return { refus: refus("unbekannter_zustand", { zustand: null }) };
  if (!txt(id)) return { refus: refus("kein_feldname") };
  // DOK-SCHLANK B — LA SECONDE SERRURE. `nachfuehren` compare DÉJÀ le contenu
  // avant d'arriver ici (fassungInhalt.js#fassungKandidatGleich) ; cette garde
  // ne la remplace pas, elle la DOUBLE, pour que retirer la première ne
  // suffise pas à refaire naître 674 versions vides. Elle est OPTIONNELLE :
  // `versionAnlegen` (un clic humain sur « Neue Version ») et la régénération
  // de F4 (« toute régénération crée une version neuve reliée ») gardent leur
  // comportement — on ne leur impose pas une règle qu'elles n'ont pas demandée.
  // `nurBeiAenderung` porte l'AKTE et la période du candidat, sans quoi une
  // chaîne dont le numéro d'AKTE naît après la version précédente serait
  // refusée alors que quelque chose a bien changé.
  if (nurBeiAenderung) {
    const ctx = typeof nurBeiAenderung === "object" ? nurBeiAenderung : {};
    const kandidat = normDokument({
      ...d,
      akte: txt(ctx.akte) || d.akte || null,
      zeitraum: ctx.zeitraum === undefined ? d.zeitraum : (ctx.zeitraum || null),
      felder: felder === null ? d.felder : felder,
      tabellen: tabellen === null ? d.tabellen : tabellen,
      zuErgaenzen: zuErgaenzen === null ? d.zuErgaenzen : zuErgaenzen,
    });
    if (inhaltSpur(kandidat) === inhaltSpur(d)) {
      return { refus: refus("inhalt_unveraendert", { id: d.id, version: d.version }) };
    }
  }
  const neu = normDokument({
    ...d,
    id: txt(id),
    wurzel: d.wurzel || d.id,
    vorgaenger: d.id,
    version: d.version + 1,
    modellVersion: DOKUMENT_MODELL_VERSION,
    felder: felder === null ? d.felder : felder,
    tabellen: tabellen === null ? d.tabellen : tabellen,
    zuErgaenzen: zuErgaenzen === null ? d.zuErgaenzen : zuErgaenzen,
    zustand: Z_ENTWURF,
    erstelltAm: jetzt, erstelltVon: txt(von) || null, geaendertAm: jetzt,
    // Une version neuve n'hérite NI de la pièce signée de la précédente NI de
    // son tirage : c'est un autre papier, il n'a été ni imprimé ni signé. Lui
    // laisser le PDF de la version d'avant ferait circuler l'ancien document
    // sous le nouveau numéro de version.
    rueckgabe: null,
    ausgabe: null,
    // …ni de ses signatures (Wortlaut 260) : elles portaient sur l'autre contenu.
    unterschriften: [],
    // …ni de ses DÉCISIONS (Wortlaut 266) : une libération, une acceptation
    // ou une correction demandée portaient sur la version précédente. Les
    // reprendre ferait passer un contenu que personne n'a relu pour un
    // contenu accepté. L'ORIGINE, elle, suit la chaîne : `eingang` dit d'où
    // le dossier vient, pas ce qu'on a décidé de lui (`...d` le garde).
    entscheidungen: [],
    // 01.10.2026 · concept LN digital §6.1 — NI LA DISTRIBUTION, NI LA
    // CIRCULATION, NI LE RETOUR, NI LE RESPONSABLE DE COLLECTE.
    //
    // Le fait d'avoir été DISTRIBUÉE appartient à la version qui est partie :
    // c'est elle que quelqu'un tient, et son PDF reste rangé sous son
    // `dateiId` (« un PDF déjà transmis reste retrouvable tel qu'il est
    // parti »). Les quatre faits de circulation sont ceux de cette version-là,
    // et le retour au manager celui de la version rendue. La LIBÉRATION, elle,
    // ne figure plus ici : c'est une DÉCISION, et `entscheidungen: []`
    // (au-dessus) la laisse déjà derrière — une seule liste pour un fait.
    verteilt: null,
    umlauf: null,
    rueckmeldung: null,
    // §6.3 — « Une modification d'affectation après l'envoi déclenche une
    // vérification du responsable et des droits. » Une version neuve repart
    // donc SANS responsable de collecte : il se choisit à son envoi, sur les
    // Einsätze tels qu'ils sont alors, et non par héritage d'un plan d'avant.
    sammelverantwortlicher: null,
    verlauf: [{ von: null, nach: Z_ENTWURF, am: jetzt || null, wer: txt(von) || null, grund: txt(grund) || null }],
  });
  // R35 · 28.10.2026 (Koordinator, décision 1) — LA LIBÉRATION SUIT QUAND AUCUNE
  // PFLICHTANGABE N'A BOUGÉ. Une version neuve (le plan a changé) perdait la
  // libération du LN-Management : le MA retombait sur « pflicht_vor_unterschrift »
  // devant un LN que personne n'avait à relibérer. Quand les Pflichtangaben
  // ouvertes de vN et de vN+1 sont EXACTEMENT les mêmes (champ, libellé, motif),
  // la libération passe sur vN+1, au nom de qui l'a donnée, et le Verlauf le dit.
  // Une Pflichtangabe changée demande une libération neuve (la phrase du refus
  // nomme qui libère : unterschriftSpeichern.js#FREIGABE_DURCH_LN).
  const frei = letzteFreigabe(d);
  // OF-1 (03.12) : un LN Büro (variante figée) repart SANS signature (plus haut) et donc sans Freigabe : la
  // Freigabe d'un LN Büro suit la signature bureau, jamais une reprise. Sans variante : la règle d'hier.
  if (freigabeMitnehmen && frei && !d.variante && offenePflicht(neu).length && pflichtSpur(d) === pflichtSpur(neu)) {   // P76 · QCM K10.16b : AUS (défaut) = la reprise d'hier
    const text = `Freigabe übernommen aus v${d.version}`;
    neu.entscheidungen = [{ ...frei, version: neu.version, grund: frei.grund ? `${text} — ${frei.grund}` : text }];
    neu.verlauf = [...neu.verlauf, { von: Z_ENTWURF, nach: Z_ENTWURF, am: jetzt || null, wer: frei.von, grund: text }];
  }
  return { dokument: { ...neu, zustand: offenePflicht(neu).length ? Z_ZU_ERGAENZEN : Z_ENTWURF } };
}

/** Les Pflichtangaben ouvertes d'un document, sous une forme comparable. */
function pflichtSpur(dok) {
  return JSON.stringify(offenePflicht(dok).map((z) => [txt(z.feld), txt(z.label), txt(z.grund)]));
}

/** La chaîne complète d'une racine, de la version 1 à la dernière. */
export function versionsKette(liste, wurzel) {
  const w = txt(wurzel);
  if (!w || !Array.isArray(liste)) return [];
  return liste
    .map(normDokument).filter(Boolean)
    .filter((d) => (d.wurzel || d.id) === w)
    .sort(versionsOrdnung);   // 29.10.2026 : à version égale, ordre fixe (versionsOrdnung, fin de fichier)
}

/** La version qui FAIT FOI aujourd'hui : la plus récente qui n'est ni
 *  archivée ni refusée ; à défaut, la plus récente tout court (une chaîne
 *  entièrement close a quand même un dernier mot). */
export function aktuelleVersion(liste, wurzel) {
  const kette = versionsKette(liste, wurzel);
  if (!kette.length) return null;
  // 29.10.2026 (Koordinator #36 6497736891) : UNE règle pour « aktuell », partagée avec ablage.nachfuehren
  return geltendeFassung(kette);
}

// ============================================================
//  29.10.2026 · UNE RÈGLE POUR « AKTUELL » (Koordinator #36 6497736891,
//  analyse PRÜFER-5 6497720709). Après la Rettung des documents, une chaîne
//  peut porter DEUX fassungen sur la même `version`. Le tri par version seul
//  gardait l'ordre d'entrée — l'ordre du tableau sur le chemin KV, `order by
//  id` sur le chemin serveur — et les deux chemins nommaient une « aktuelle »
//  différente ; `nachfuehren` (ablage.js) prenait sa base par sa propre règle,
//  sans regarder le zustand. Désormais : un ordre fixe, le même partout, et
//  une seule façon de dire quelle fassung fait foi.
// ============================================================

/** L'ordre d'une chaîne : version, puis erstelltAm, puis id. Total et
 *  indépendant de l'ordre d'entrée (chemin KV = chemin serveur). */
export function versionsOrdnung(a, b) {
  return ((a && a.version) || 1) - ((b && b.version) || 1)
    || vgl(txt(a && a.erstelltAm), txt(b && b.erstelltAm))
    || vgl(txt(a && a.id), txt(b && b.id));
}

/** Parmi une chaîne TRIÉE par versionsOrdnung : la plus récente qui n'est ni
 *  archivée ni refusée ; à défaut la plus récente tout court ; null si vide. */
export function geltendeFassung(kette) {
  if (!Array.isArray(kette) || !kette.length) return null;
  const lebend = kette.filter((d) => d.zustand !== Z_ARCHIVIERT && d.zustand !== Z_ABGELEHNT);
  const aus = lebend.length ? lebend : kette;
  return aus[aus.length - 1];
}
/** 29.10.2026 (Koordinator #36 6498153114 ④) : comparaison par unités de code (`<`/`>`), pas localeCompare — le même ordre sur chaque appareil. */
function vgl(x, y) { return x < y ? -1 : x > y ? 1 : 0; }

// l-revue-b · n°48 — repliée en fin de fichier (règle de forme s-lib37) ; déclaration de fonction : remontée, utilisable plus haut.
/**
 *  l-revue-b (11.11.2026) · n°48 — L'INDICE D'UNE LIGNE, jugé en UN endroit.
 *
 *  Une ligne est un INDICE, ou elle n'est pas : un entier ≥ 0, ou son écriture
 *  en chiffres (l'écran envoie parfois `"1"`). Rend `null` pour tout le reste.
 *
 *  POURQUOI CE CORPS EXISTE. Les deux lectures de la maison faisaient
 *  `Number(zeile)` — et `Number("")`, `Number(null)`, `Number(false)`,
 *  `Number([])` valent **0**. Une demande qui ne nommait PAS sa ligne
 *  désignait donc la PREMIÈRE ligne de la feuille. `korrekturPruefenAlle` en
 *  faisait un ordre d'écriture silencieux sur les heures d'un salarié nommé
 *  (mesuré sur un vrai FWD) ; ici, un `0` au lieu d'un refus.
 *
 *  La BORNE de la table n'est pas jugée ici : `zeilenIndex` dit la FORME, et
 *  l'appelant dit l'EXISTENCE (`i >= roh.length`), parce qu'il est le seul à
 *  savoir combien de lignes il a. Mais la forme, elle, n'a qu'un corps : deux
 *  copies d'une règle finissent par différer.
 */
export function zeilenIndex(v) {
  if (typeof v === "number") return Number.isInteger(v) && v >= 0 ? v : null;
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}
