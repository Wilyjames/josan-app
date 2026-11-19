// ============================================================
//  DOCTRINE — UNE RESTAURATION EST UN RETOUR DANS LE TEMPS, UNE PURGE SE
//  REJOUE APRÈS (Proprietaire, décision n°24 du 05.09.2026, S39 « Backup et droit
//  à l'effacement »).
//
//  LA QUESTION POSÉE. Un homme demande l'effacement de ses données ; la
//  maison l'efface. Trois semaines plus tard, une restauration ramène la
//  photo d'AVANT — et l'homme effacé est de retour. Fallait-il refuser la
//  restauration, filtrer la photo, ou tenir un registre des purges ?
//
//  CE QUI EST TRANCHÉ, ET QUI VAUT POUR TOUT CE FICHIER :
//   · une restauration REND l'état de la photo, entièrement et sans
//     exception. Elle ne trie pas, elle ne filtre pas, elle ne « saute »
//     personne : une photo qui ment sur un point ne vaut plus rien sur
//     aucun autre, et un état à demi rendu n'est l'état d'aucun jour ;
//   · une purge n'est donc PAS annulée par une restauration : elle est
//     ANTÉRIEURE à l'état rendu, comme tout le reste du monde de la photo.
//     Elle SE REJOUE APRÈS — c'est le geste d'effacement qu'on rejoue, pas
//     la restauration qu'on ampute ;
//   · celui qui restaure doit donc SAVOIR qu'il vient de remonter le temps :
//     l'écran de restauration le rappelle en une phrase (DiagnoseView,
//     section « Datensicherung »), et cette phrase se lit dans la langue du
//     lecteur — `tt()` — parce qu'elle s'adresse à quelqu'un, pas au dépôt.
//
//  CE QUE CETTE DOCTRINE N'AUTORISE PAS : effacer sans trace. La purge se
//  rejoue parce qu'elle est un GESTE, tracé au Verlauf comme tout geste ;
//  sans sa ligne, personne ne saurait quoi rejouer.
// ============================================================
//  Sauvegarde & restauration complète du KV (Wortlaut : « restauration »).
//  Réservé à l'Administrator (cockpit Diagnose). Rassemble TOUT l'état de
//  l'application (données de planification + tous les sidecars state:*),
//  produit un fichier JSON téléchargeable et sait le réinjecter à l'identique.
//
//  Le backup est une PHOTO du KV : aucune donnée n'est envoyée ailleurs — le
//  fichier reste chez l'utilisateur (téléchargement local du navigateur).
//
//  02.09.2026 — LES 32 AGENTS ONT MESURÉ DIX DÉFAUTS DANS CE FICHIER, et
//  Proprietaire a tranché les règles le même soir. Ce qui change, en une ligne
//  chacun, avec la clef du registre :
//   · la photo dit de quel MONDE elle vient, et une photo de la démo ne rentre
//     jamais dans le réel (Q43, K-1525) ;
//   · la porte relit la VERSION du fichier et refuse un `keys` qui n'est pas
//     un objet (Q04, R26 ⒭⒮) ;
//   · une photo du VIDE n'écrase jamais une photo pleine — ni au reset des
//     tableaux, ni au Werksreset (R26 ⒜⒝⒞) ;
//   · la remise à zéro des tableaux garde le DROIT à congé et les PAPIERS
//     (Q46, Q47), et ne jette plus les champs qu'elle ne connaît pas (⒩) ;
//   · la sauvegarde du Werksreset a un chemin de retour, et le refus ne
//     ment plus (R26 ⒟⒠⒡) ;
//   · l'effacement des protocoles prend sa sauvegarde et laisse sa trace
//     (R26 ⒫⒬) ;
//   · la restauration REND l'état de la photo : ce qui est né après part,
//     les blobs s'écrivent avant leurs index, et une restauration coupée dit
//     où elle s'est arrêtée (SPEICHER ⑭⑯, R26 ⒢⒣⒤⒥).
//
//  03.09.2026 — LE BANC R26 REJOUÉ : DEUX DES DIX N'ÉTAIENT PAS REFERMÉS.
//   · « la plus pleine reste » se mesurait sur le NOMBRE de clés non nulles —
//     or un reset écrit des formes VIDES, jamais `null` : la photo du vide
//     comptait plus de clés que la pleine (16 → 72) et gagnait quand même.
//     La comparaison pèse désormais le CONTENU (R26 ⒜⒝⒞) ;
//   · l'effacement des protocoles laissait sa trace sur l'écran d'AUDIT et
//     rien sur l'écran du JOURNAL qu'il venait de vider (R26 ⒬).
//
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : LES DEUX BOUTONS DE LA CARTE
//  « Zurücksetzen » EXIGENT LA MÊME CHOSE. « Alle System- und
//  Materialprotokolle endgültig leeren » demande désormais un MOTIF
//  obligatoire (blancs compris refusés, comme la remise à zéro globale) et
//  son audit nomme la PERSONNE — plus jamais « Administrator » par défaut,
//  qui est un rôle et non quelqu'un (n°159). Voir `adminProtokolleLoeschen`.
// ============================================================
import { sGet, sSet, sSeriell, DEMO, istGlobalDemo, istKollision, sFelder } from "./storage.js"; import { neueElementSid, neueTechnischeId } from "./elementSid.js"; import { ersetzenMitLoeschGeste } from "./dokument/loeschGeste.js"; import { frischGelesen, sGetPraefix } from "./storage.js"; import { leseFehlerFuer } from "./leseFehler.js";   // H3 · tours 3-5 : le filet creux (fin du fichier)
// 03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : le « qui » de l'audit se mesure avec la
// règle de la maison (n°159, verlauf.js l.91) — un RÔLE n'est jamais un auteur.
// 05.09.2026, S100 : `verlaufListe` — la trace du geste EXISTE depuis la ronde
// ABC ; ce qui manquait était son LECTEUR (`letzteBackupSpur`, plus bas).
// 08.10.2026 · clause 480 — l'archive du journal s'écrit par tranches de jour
// (`verlauf.js`), une FAMILLE de clefs dont le nombre de membres n'est écrit
// nulle part : la sauvegarde et la sortie d'usine la demandent à la source.
import { logEreignis, akteurPerson, verlaufAkteur, verlaufListe,
  archivScheiben, EVENTLOG_ARCHIV_STAND_KEY,
  // 12.10.2026 · n°484 — la fenêtre vive du journal est elle aussi en tranches
  // de jour : même famille, même traitement qu'au 08.10 pour l'archive.
  liveScheiben, EVENTLOG_STAND_KEY, EVENTLOG_TAG_PRAEFIX, EVENTLOG_ARCHIV_TAG_PRAEFIX } from "./verlauf.js";
// 12.09.2026 : la forme de reference du tiroir des finances (kostenmodell est
// une LISTE, margeZiel vaut 20) — pour que les replis de la remise a zero ne
// s ecartent pas de ce que le reste de l app attend.
import { FIN_DEF } from "./geld.js";
// R25 (03.09) : la clé photo d'un accès Disposition — la règle vit dans
// roles.js, on ne la ré-écrit pas ici.
import { dpAvatarId } from "./roles.js"; import { fileindexIds } from "./fileindex.js"; import { lesungenGefallenSeitLaden } from "./lesungGefallen.js";   // F12a : l'index a porté des chaînes ET des objets { id, name }
import { rechtOderStandard } from "./rechteSpeicher.js"; import { perfSchalterAn } from "./imLeerlauf.js";   // SAUVEGARDE-PERF (19.11.2026) : fin du fichier · W4 · 27.10.2026 : droits nommés (role_permissions)

// Sidecars state:* connus (miroir des *_KEY des modules). Un state:* inconnu
// (nouveau module) n'est pas perdu : sammleBackup complète avec plan:* + app:*.
export const STATE_KEYS = [
  "state:abschluss", "state:personalakte", "state:anschlaege", "state:anschlag_lesungen", "state:antraege",
  "state:anwesen", "state:baustelle_delete_audit", "state:baustellenfotos", "state:brett", "state:brettack",
  "state:conf", "state:conf2", "state:dateien_status",
  // 05.09.2026, S77 — l'archive des pièces d'une Baustelle supprimée
  // (`dateien/repository.js#baustelleArchivieren`). Elle porte des ORIGINAUX
  // que la cascade ne détruit plus : hors de cette liste, une restauration
  // les laisserait derrière elle — exactement la perte que S77 refuse.
  "state:dateien_archiv",
  "state:dispomsgs", "state:dispoprofiles",
  "state:elkontrolle", "state:erinner", "state:eventlog", "state:eventlog_archiv", "state:finanzen", "state:fuelreq", "state:fuelwk",
  "state:fuhrpark", "state:hinweise", "state:ist", "state:koordination", "state:ln",
  "state:lohn", "state:lohnabschluss", "state:lohnkonfig",
  // 13.09.2026 — le cout du travail par chantier, depose pour les profils de
  // pilotage (modules/statistik/lohnkosten.js). Une photo qu'on ne sauvegarde
  // pas se perd sans bruit : la restauration n'ecrase pas ce qu'elle ne
  // contient pas, elle laisse l'ancien.
  "state:lohnkosten", "state:material", "state:msgs",
  "state:notation", "state:notifstatus", "state:notifv2", "state:planungsfaelle", "state:psaq",
  "state:qualis", "state:rechnreg", "state:rechnungzuordnung", "state:erloeszuordnung", "state:sakrakanal",
  "state:showroom", "state:sonstige_antraege", "state:statistik",
  // 30.09.2026 — phases E et F du concept (clause 219) : les Befunde de la
  // Wirtschaft (E1) et les décisions de logement (F2) sont des SAISIES : elles
  // se sauvegardent et partent à la sortie d'usine, comme les Anträge.
  "state:statistik_befunde", "state:unterkunft_entscheidungen",
  // 01.10.2026 · S5 — LE REGISTRE DES NICHTKONFORMITÄTEN (concept DB, R13,
  // déclaration due le 13.10 : `lib/audit/nichtkonformitaeten.js`). Il porte
  // les manquements, leur évaluation, leurs causes, leurs mesures et la
  // vérification de leur efficacité. Sa place est ICI, dans les deux portées,
  // et pas dans la seule sauvegarde, parce que c'est du SAISI et non du
  // paramétré : une maison remise à zéro n'hérite pas des manquements d'une
  // autre, et une restauration qui ne le rendrait pas laisserait des dossiers
  // déclarés fermés par des preuves disparues.
  "state:nichtkonformitaeten", "state:nachfassen",  // 22.10.2026 · SIM5 (§0 bis l.280) — LA RELANCE DU QM. Le geste « Nachfassen » porte son auteur et son heure : c est du SAISI, pas du parametre. Sa place est donc ICI, dans les DEUX portees — un banc de la maison me l a appris en rougissant (« magasin jamais photographie -> module vide en demo globale ») et la regle est ecrite dix lignes plus haut : une photo qu on ne sauvegarde pas se perd sans bruit, la restauration laisse l ancien. Ajoute EN FIN DE LIGNE : backup.js porte des centaines de citations LAUF-4 par ligne, une insertion les aurait toutes decalees.
  // 08.10.2026 · clause 396 — LES AUDIT-MAPPEN (`data/repositories/auditMappe.js`).
  // Un périmètre tiré avec sa graine, des constats à la main avec leur auteur,
  // la Gleissicherung saisie pour la préparation : c'est du SAISI. Il se
  // sauvegarde (une restauration qui le perdrait ferait recommencer une
  // préparation de plusieurs jours) ET il part à la sortie d'usine.
  "state:auditmappen",
  // 08.10.2026 · clause 454 — LES DOSSIERS DE JOSAN (`modules/smart/dossierRepository.js`).
  // Chaque dossier porte une décision humaine, son auteur et son heure : c est
  // du SAISI, il se sauvegarde et la démo le photographie.
  "state:dossiers",
  // 01.10.2026 · S3 — LES DOSSIERS DES HANDLUNGSKETTEN (`lib/ketten/`).
  // Chaque dossier porte les OUI des humains, avec leur auteur, leur heure et
  // leur rang, et le résultat conservé de chaque étape. C'est du SAISI : il se
  // sauvegarde ET il part à la sortie d'usine. Le laisser hors de la portée du
  // reset ferait hériter une maison neuve d'accords que personne n'y a donnés ;
  // le laisser hors de la sauvegarde perdrait la seule trace disant QUI a
  // autorisé un remplacement, alors que les effets, eux, survivraient dans le
  // plan et dans les cloches.
  "state:ketten",
  // 01.10.2026 · S6 — LES LEÇONS DE L'ERFAHRUNGSGEDÄCHTNIS (`lib/erfahrung/`).
  // Une leçon est écrite par un humain, avec sa portée, sa source et ses
  // clôtures motivées : c'est du SAISI. Elle se sauvegarde (une restauration
  // qui la perdrait ferait réapparaître à la préparation des pièges que
  // l'équipe croit couverts) ET elle part à la sortie d'usine (une maison
  // neuve n'hérite pas des leçons d'une autre).
  "state:lehren",
  // 07.10.2026 · SMART v2, lot H — LE DICTIONNAIRE DE LA MAISON
  // (`modules/smart/woerterbuchRepository.js`). Un mot, sa définition et qui
  // l a proposé sont du SAISI : une restauration qui le perdrait rendrait
  // muets des écrans qui expliquent leur propre vocabulaire, et personne ne
  // verrait qu il manque — une clé absente ne fait pas de bruit. Il part
  // aussi à la sortie d usine : une maison neuve n hérite pas du
  // vocabulaire d une autre, exactement comme pour les leçons au-dessus.
  "state:woerterbuch",
  "state:tankbelegzuordnung", "state:verf", "state:verwaltung", "state:wa", "state:warueck",
  // Audit 23.07 : index incrémentaux (pas d'API de listage de clés) — ils
  // permettent au backup d'emporter chat:konv:* et file:*.
  "state:chatindex", "state:fileindex",
  // 05.09.2026, S33 bord (2) — le JOURNAL DES CASCADES INACHEVÉES
  // (`lib/kaskade-journal.js`). Il est ici, dans la portée du RESET, et non
  // dans la seule portée de sauvegarde, pour deux raisons opposées et
  // également vraies :
  //  · une sauvegarde doit l'emporter — décision 24 de Proprietaire, « une
  //    restauration est un retour dans le temps, la purge se rejoue après » :
  //    une suppression coupée au milieu doit pouvoir se finir après coup ;
  //  · un Werksreset doit le vider — sinon la première ouverture qui suit
  //    rejouerait une cascade pour un chantier que le reset vient d'effacer.
  "state:kaskade_journal",
];

// ============================================================
//  AUDIT 06.08 (JOSAN-P1-009) — CE QUE LA SAUVEGARDE DOIT PORTER.
//
//  `STATE_KEYS` a deux emplois qui ne se recouvrent PAS :
//   · la PORTÉE DU RESET — ce que `dashboardsZuruecksetzen` vide ;
//   · la PORTÉE DE LA SAUVEGARDE — ce que `sammleBackup` emporte.
//
//  Les confondre a produit un mensonge : le Werksreset écrit
//  « La sauvegarde COMPLÈTE — l'acte est réversible » (demo/global.js),
//  puis vide `state:durchfuehrung`, `state:datencenter`, `state:lnklaerung`,
//  `state:buero`, `state:nachweis`, `state:fahrgemeinschaft` et les
//  occupations/paiements de `state:unterkunft` — SEPT magasins que la
//  sauvegarde ne contenait pas. L'acte n'était pas réversible.
//
//  Huit autres modules n'étaient pas sauvegardés non plus, sans être
//  détruits : Projekte, Nachträge, Kundenkataloge, Monatsabschluss,
//  Büro-Konfig/Abschluss, Lohn-Klärungen, LN-Anfragen. Un export puis une
//  restauration produisait un état MIXTE — les semaines d'hier, les projets
//  d'aujourd'hui — ce qui est pire qu'une perte franche : indétectable.
//
//  Ces clés rejoignent donc la SAUVEGARDE, et elle seule. Ce qu'un reset
//  détruit reste décidé par `STATE_KEYS` : le comportement ne change pas.
// ============================================================
export const ZUSATZ_BACKUP_KEYS = [
  "state:monatsabschluss", "state:datencenter", "state:durchfuehrung",
  // 12.09.2026 — les seuils des Auffälligkeiten de la Dokumentation (décision ⑥) : réglés par la GF, ils se sauvegardent.
  "state:dokumentation_regeln", "state:gfleitlinien",   // 13.11.2026 · gf38 L5 — la vision de la GF : se sauvegarde, le reset n'y touche pas.
  "state:dokumentationen",
  // 29.09.2026 — F1, le registre des dossiers AKTE (lib/akte.js) : ses
  // entrées se sauvegardent ici ; son COMPTEUR vit dans
  // `state:dokumentationen.zaehler` (clés « akte|<année> »), déjà sauvegardé
  // et déjà survivant à la sortie d'usine.
  "state:akten",
  // 29.09.2026 — F4, LES DOCUMENTS QUI SORTENT DE LA MAISON
  // (`lib/dokument/ablage.js`). Une Checkliste envoyée, un LNW revenu signé,
  // une Kontrolle préparée : chaque fiche porte son état, sa version, son
  // prédécesseur et le rapprochement de sa pièce de retour. Perdre cette
  // clé, ce serait garder les OCTETS (les `file:*` sont indexés à part) et
  // perdre CE QUE CHACUN EST : quelle version est partie, laquelle est
  // revenue signée, ce qui restait à compléter. Elle se sauvegarde donc.
  "state:dokumente",
  // 01.10.2026 · K1 — LE REGISTRE DES DOCUMENTS ET SES ZEIGER (clause 267,
  // `modules/datencenter/registerRepository.js`). Le registre tient l'IDENTITÉ
  // d'un document : sa racine, ses versions, ses fichiers avec leur empreinte,
  // et les Zeiger que les Abteilungen posent dessus. Perdre ces deux clés, ce
  // serait garder les pièces et perdre ce qu'elles PROUVENT et pour qui : un
  // Zeiger clos avec son motif, une réunion de copies (défaut C1), une
  // empreinte pesée au dépôt. Elles se sauvegardent toutes les deux,
  // séparément, parce que ce sont deux magasins et deux files.
  "state:dokumentregister", "state:dokumentregister_zeiger",
  // 01.10.2026 · K2 : L'HISTOIRE DU CATALOGUE DES EXIGENCES
  // (`modules/datencenter/katalogRepository.js`). Le catalogue se calcule ;
  // son HISTOIRE, elle, ne se recalcule pas : la perdre, ce serait ne plus
  // pouvoir dire avec quelle version d'une règle une décision passée a jugé.
  "state:dokumentkatalog",
  // 30.09.2026 — Wortlaut 266 (L3) : LA CLÔTURE DOCUMENTAIRE D'UNE SEMAINE
  // (`modules/ln/postfachRepository.js`). Une décision datée, signée et
  // motivée, avec ses exceptions nommées ; la perdre, ce serait perdre la
  // preuve qu'une semaine a été examinée et ce qu'on a accepté d'y laisser
  // ouvert. Elle se sauvegarde, et la sortie d'usine la vide : c'est de la
  // saisie, comme les documents juste au-dessus.
  "state:ln_postfach",
  // 30.09.2026 — phases E et F (clause 219) : les Konditionen datées du Lohn
  // (E2, update 10) et les sept paramètres de la décision de logement (F2,
  // clause 224) sont des RÉGLAGES de la maison : ils se sauvegardent et
  // survivent à la sortie d'usine, comme les seuils de la Dokumentation.
  "state:lohnkonditionen", "state:unterkunft_entscheidung_regeln",
  // 30.09.2026 · Wortlaut 270 ④ — la QM-Freigabe des modèles
  // (`modules/projekte/qmFreigabe.js`) : qui a libéré quelle version, et
  // quand. C'est un RÉGLAGE de la maison, comme les deux clés ci-dessus : il
  // se sauvegarde et survit à la sortie d'usine. Une restauration sans elle
  // rendrait des Kontrollbögen que plus aucun ne pourrait envoyer.
  "state:qm_freigaben",
  // 29.09.2026 — UPDATE 17 (clause 226), le sidecar du Zeitbefund
  // (`modules/zeitbefund/repository.js`). Il ne porte AUCUN fait que les
  // quatre clés d'hier portent déjà — il porte ce qu'elles ne savent pas
  // dire : la PROVENANCE de chaque valeur (qui, quand, par quel canal) et les
  // CORRECTIONS avec leur catégorie, leur texte et leur « gesehen ». Perdre
  // cette clé, ce serait garder les heures et perdre qui les a déclarées :
  // une présence sans auteur ne se conteste pas, et une correction sans
  // catégorie ne se relit pas six mois plus tard.
  "state:zeitbefunde",
  // 30.09.2026 · D5 — LE REGISTRE DES RELANCES DE TÂCHES (F6, D2 :
  // `modules/todo/repository.js`). Il ne porte aucune tâche : il porte ce qui
  // a DÉJÀ été relancé, une ligne par tâche et par jour, et c'est la seule
  // chose qui empêche une relance de repartir à chaque ouverture d'écran.
  // Perdre cette clé, ce serait rendre toutes les relances neuves d'un coup :
  // chaque porteur recevrait, le lendemain d'une restauration, la cloche de toutes
  // ses tâches en retard. Sauvegarde SEULE : au Werksreset, les tâches partent.
  "state:aufgabenerinnerung",
  "state:lnklaerung", "state:lnanfragen", "state:buero", "state:nachweis",
  "state:buerokonfig", "state:bueroabschluss", "state:lohnklaerung",
  // 22.10.2026 — ISTZEITEN, sœurs de lohnklaerung : corrections AZK (ordre 1, 23 h) et Sonderfälle du plancher 8 h (volet 4, 15 h 05) — perdues à la restauration, des soldes AZK et des paies se réécriraient en silence.
  "state:azkkorrektur", "state:lohnsonderfall", "state:azkeinstellungen", "state:lohneinstellungen",   // 30.10.2026 · K1-AZK : les réglages de l'AZK (Soll, Startsaldo, Grenzen) — perdus, les soldes changeraient
  "state:fahrgemeinschaft", "state:unterkunft", "state:distanzmatrix", "state:bareme", "state:steuerfaelle",
  // Konzept 07.08 : les quatre clés sœurs du module Unterkunft…
  "state:unterkunft_zuordnungen", "state:unterkunft_vertraege",
  "state:unterkunft_zahlungen", "state:unterkunft_regeln",
  // …et celles du module Fahrgemeinschaft.
  "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften",
  "state:fahrgemeinschaft_regeln", "state:fahrgemeinschaft_probleme", "state:unterkunft_probleme",   // 12.11.2026 · T03 : les signalements Unterkunft (cas)
  // Konzept Statistik 07.08 : décisions suivies (§K) et seuils réglables (§H).
  "state:statistik_entscheidungen", "state:statistik_wirtschaftregeln",
  "state:projekte", "state:nachtraege", "state:kundenkataloge",
  // n°370 (28.08) — LES TAUX HORAIRES ONT DÉMÉNAGÉ, LA SAUVEGARDE SUIT.
  //  `loehne`, `zuschlaege` et `funktionsZusaetze` ont quitté `app:stammdaten`
  //  pour `state:lohnsaetze`, du bon côté de la serrure de la paie. Sans cette
  //  ligne, une restauration rendrait une entreprise SANS AUCUN TAUX HORAIRE —
  //  précisément la panne que le 13.08 refusait de troquer contre la faille.
  //  Elle entre dans la SAUVEGARDE et pas dans `STATE_KEYS` : les taux se
  //  PARAMÈTRENT, un reset ne les efface pas — exactement comme quand ils
  //  vivaient dans `app:stammdaten`, que le reset ne touche pas non plus.
  "state:lohnsaetze",
  // V10 · le journal de la Sentinelle (concept 6.3) : des CONSTATS, pas
  // des réglages — la sauvegarde l'emporte (l'histoire fait partie de la
  // photo), le reset le garde hors de STATE_KEYS comme les autres
  // journaux : ce qu'un reset détruit ne change pas ici.
  "state:sentinelle",
  // 04.09.2026, ronde 7 — LA CORBEILLE DES PHOTOS DE CHANTIER
  //  (`dateien/repository.js:52`, FOTOS_PAPIERKORB_KEY). Elle est née cette
  //  ronde-ci et le banc d'étanchéité de la démo l'a vue tout de suite
  //  (`agenten-r25-dichtigkeit` : « magasin jamais photographié → module vide
  //  en démo globale »). Une corbeille absente de la photo, c'est une
  //  restauration qui rend la maison SANS ses pièces supprimées : le
  //  `wiederherstellen` de la veille n'a plus rien à rendre, et une preuve
  //  mise de côté disparaît pour de bon au premier import. Elle entre dans la
  //  SAUVEGARDE et PAS dans `STATE_KEYS` — comme les autres mémoires de
  //  rattrapage : ce qu'un reset détruit ne change pas ici.
  "state:baustellenfotos_papierkorb",
  // 04.09.2026, ronde ABC — DEUX MAGASINS NÉS CE MATIN, VUS PAR LE BANC
  //  D'ÉTANCHÉITÉ AVANT D'AVOIR SERVI (`agenten-r25-dichtigkeit` : « magasin
  //  jamais photographié → module vide en démo globale »). Même raison, mot
  //  pour mot, que la corbeille des photos de chantier juste au-dessus :
  //   · `state:fahrgemeinschaft_papierkorb` (fahrgemeinschaft/repository.js) —
  //     une corbeille absente de la photo, c'est un `wiederherstellen` qui n'a
  //     plus rien à rendre après le premier import ;
  //   · `state:lohnfreigabe` (lohn/repository.js) — la Freigabe par salarié :
  //     QUI a libéré quelle paie, et quand. Une restauration sans elle rendrait
  //     des bulletins dont plus personne ne pourrait dire s'ils sont libérés.
  //  Toutes deux entrent dans la SAUVEGARDE et PAS dans `STATE_KEYS` : ce
  //  qu'un reset détruit ne change pas ici.
  "state:fahrgemeinschaft_papierkorb", "state:lohnfreigabe", "state:urlaubkuerzung",   // B5 13.11.2026 : la décision du Lohnmanager sur la réduction du droit à l'Urlaub (lohn/urlaubKuerzungRepository.js) — même place que la Freigabe, même raison
  // 05.09.2026 · DÉCISION 28 — LE DÉPÔT DES FICHIERS DE PAIE SORTIS
  //  (`dateien/lohnexport.js`, LOHNEXPORT_KEY). Il est né à 16 h et les deux
  //  gardes l'ont vu le soir même, avant qu'il n'ait servi une seule fois :
  //  `interaktion.backup-portee` (« un magasin non sauvegardé se perd sans
  //  bruit ») et `agenten-r25-dichtigkeit` (« magasin jamais photographié →
  //  module vide en démo globale »).
  //
  //  C'est le registre de ce qui a QUITTÉ la maison : mois, type, auteur,
  //  horodatage, empreinte — et la pièce qu'un second export du même mois a
  //  remplacée, « archivée, jamais détruite ». Hors de la photo, une
  //  restauration rendrait une paie dont plus personne ne pourrait dire quel
  //  fichier est parti chez le Steuerberater, ni quand, ni par quelle main —
  //  et le Datencenter perdrait sa source § 13 d'un coup.
  //
  //  Même place que `state:lohnfreigabe` juste au-dessus, née la même semaine
  //  et du même service : dans la SAUVEGARDE, et PAS dans `STATE_KEYS` — ce
  //  qu'un reset des tableaux détruit ne change pas ici.
  "state:lohnexporte",
  "state:lohnabzug_fuhrpark",   // T07 (13.11.2026) : les retenues Fuhrpark décidées par le Lohn (lohn/fuhrparkAbzug.js) — même place que `state:lohnfreigabe` : dans la SAUVEGARDE, pas dans `STATE_KEYS`
  // 08.10.2026 · chaîne 14, clause 480 : LE COMPTEUR DE L'ARCHIVE PAR
  //  TRANCHES (`lib/verlauf.js`, EVENTLOG_ARCHIV_STAND_KEY). Les tranches de
  //  jour entrent dans la photo par `archivScheiben` (sammleBackup) ; leur
  //  compteur, lui, est une clef unique et se range ici. Hors de la photo, une
  //  restauration rendrait les tranches de la sauvegarde avec le compteur de
  //  la maison écrasée, et le seuil d'alerte compterait une autre archive.
  //  Dans la SAUVEGARDE, PAS dans `STATE_KEYS` : la sortie d'usine et
  //  l'effacement des protocoles le remettent à zéro par leur propre passe.
  "state:eventlog_archiv_stand",
  // 12.10.2026 · n°484 — ET LE COMPTEUR DE LA FENÊTRE VIVE, pour la même
  // raison, mot pour mot : les tranches de la fenêtre entrent dans la photo
  // par `liveScheiben` (sammleBackup) ; leur compteur est une clef unique et
  // se range ici. Hors de la photo, une restauration rendrait les tranches de
  // la sauvegarde avec le compteur de la maison écrasée, et la borne se
  // croirait déjà atteinte sur une fenêtre désormais vide.
  "state:projektierung_index", "state:projektierung_regelwerk", /* 16.11.2026 · Projektierung : l'index des dossiers (leur famille projektierung:dossier:* suit par lui, comme chat:konv:*) et les réglages de la maison ; le reset n'y touche pas */ "state:eventlog_stand", "state:wa_ohne",   // 06.11.2026 · LAUF 4 ma-erreichbarkeit tour 10 (MJ4) : state:wa_ohne, la liste des orphelines à l'envoi, compagne de state:wa (planSenden.js, 20261113432940 au 39, ex-20261106150500) — hors de la photo, une restauration rendrait les heures d'envoi SANS leurs listes (l'orpheline devenue livrable passerait pour reçue) ; sauvegarde seule, pas STATE_KEYS : la sortie d'usine remet state:wa à zéro, une liste sans clé d'envoi ne dit plus rien
];

/** Tout ce qu'une photo du KV doit emporter. */
export const BACKUP_KEYS = [...STATE_KEYS, ...ZUSATZ_BACKUP_KEYS];

export const BACKUP_VERSION = 2;
export const ADMIN_RESET_AUDIT_KEY = "state:admin_reset_audit";
export const AUTO_RESET_BACKUP_KEY = "backup:admin_reset:latest";
// R26 ⒟⒡ (02.09) : la photo du Werksreset vivait sous une clé que ce fichier
// ne connaissait pas — aucun chemin de retour ne la citait. Elle est nommée
// ici, où vivent les chemins de retour ; demo/global.js l'importe.
export const WERKSRESET_BACKUP_KEY = "backup:werksreset:latest";
/** 04.09.2026 — l'état de l'application JUSTE AVANT la dernière restauration.
 *  C'est la seule chose qui manquait pour qu'une restauration soit un geste
 *  réversible et non une porte à sens unique. */
export const VOR_WIEDERHERSTELLUNG_KEY = "backup:vor_wiederherstellung:latest";
/** 05.09.2026, S94 (« das gebaute Foto, die Platte voll ») — LA COUPURE QUI SE
 *  DIT ENCORE APRÈS LE TOAST. `backupWiederherstellen` jetait déjà une erreur
 *  qui NOMME l'étape atteinte (la clé cassée, ce qui est écrit, ce qui reste),
 *  et l'écran n'en faisait qu'un toast — un toast s'efface, et un F5 sur une
 *  maison à moitié restaurée ne trouvait plus rien qui le dise. C'est la
 *  signature d'échec nommée par S94 : « la restauration coupée qui laisse
 *  l'écran muet ». La coupure se DÉPOSE donc ici, sous une clé `backup:*` —
 *  hors de `BACKUP_KEYS`, donc jamais photographiée ni restaurée — et la
 *  Diagnose la rend en bandeau jusqu'à ce qu'une restauration aboutisse.
 *  Elle ne REFUSE rien : c'est une mémoire, pas une garde. */
export const WIEDERHERSTELLUNG_ABBRUCH_KEY = "backup:wiederherstellung_abbruch";
/** 25.09.2026 — LE CHEMIN DE RETOUR PERDU EN SILENCE.
 *
 *  MESURÉ (séquence de fin du 25.09, trois passages de restauration sur le
 *  staging) : aucun bouton « ↩ Letzte Wiederherstellung rückgängig » après le
 *  geste, aux trois passages. Ce n'est pas la restauration qui l'efface —
 *  `VOR_WIEDERHERSTELLUNG_KEY` est une clé `backup:*`, hors de `BACKUP_KEYS`,
 *  donc l'instantané survit au geste — et l'écran ne désarme pas
 *  `schnappschuss`. Il reste son écriture, qui dépose une photo ENTIÈRE de la
 *  maison : elle tombait, et son échec ne se lisait que dans un
 *  `console.warn`. La restauration continuait sans filet, sans un mot.
 *
 *  C'EST EXACTEMENT LE DÉFAUT QUE S94 A RÉPARÉ POUR SA SŒUR, la restauration
 *  coupée : « un toast s'efface, et un F5 sur une maison à moitié restaurée ne
 *  trouvait plus rien qui le dise ». Le raisonnement vaut ici mot pour mot, et
 *  il valait plus encore : un filet absent ne se voit par AUCUN symptôme, le
 *  bouton manquant étant précisément ce qui manque.
 *
 *  Le motif se dépose donc ici, sous une clé `backup:*` — hors de
 *  `BACKUP_KEYS`, donc jamais photographiée ni restaurée, sinon une
 *  restauration ressusciterait un marqueur périmé. La Diagnose le rend sur la
 *  carte de la Datensicherung, à la place qu'aurait prise la ligne ↩ : là où
 *  quelqu'un cherche son chemin de retour, il lit pourquoi il n'y en a pas.
 *  Elle ne REFUSE rien : c'est une mémoire, pas une garde. */
export const RUECKWEG_VERLOREN_KEY = "backup:rueckweg_verloren";
/** 25.09.2026 — LE FILET S ECRIT EN MORCEAUX, PARCE QU EN UN BLOC IL NE PASSE PAS.
 *
 *  MESURÉ sur le staging, à travers la ligne que la carte porte désormais :
 *  « ⚠ Kein Rückweg zur letzten Wiederherstellung: 10:02 — canceling statement
 *  due to statement timeout ». Ni collision, ni quota : le DÉLAI de Postgres.
 *  `sammleBackup()` rend la maison ENTIÈRE — état, semaines, et les blobs des
 *  pièces —, et on la déposait en UNE ligne de `app_state`. Sur une maison de
 *  campagne, cette écriture-là dépasse le délai, et tombe toujours.
 *
 *  LA RESTAURATION, ELLE, PASSE : elle écrit les mêmes données en ~265
 *  écritures d une clé chacune. Le filet fait donc désormais pareil — une
 *  ligne par clé, sous ce préfixe, puis l INDEX EN DERNIER. L ordre n est pas
 *  un détail : c est la règle que la maison applique déjà aux blobs et à leur
 *  index (« jamais une référence morte »). Un filet coupé au milieu n a pas
 *  d index, donc il se lit comme ABSENT — et non comme un retour qui mentirait.
 *
 *  Les morceaux d un filet d avant qui ne sont plus nommés par l index ne
 *  gênent pas : rien ne les lit. Ils seront réécrits au filet suivant. */
const VOR_WH_TEIL = (k) => `backup:vor_wiederherstellung:t:${k}`;

/** Dépose le filet en morceaux. JETTE si l index ne passe pas : sans index,
 *  il n y a pas de filet, et l appelant doit le savoir. */
async function vorWiederherstellungAblegen(bk) {
  const keys = (bk && bk.keys) || {};
  const noms = Object.keys(keys);
  // S041-8 — L INDEX D AVANT NOMMAIT UN FILET MELANGE. Les morceaux portent
  // des noms FIXES (`VOR_WH_TEIL(k)`) : ils ECRASENT ceux du filet precedent.
  // Si une ecriture tombait au milieu, l ancien index restait debout et
  // nommait desormais un melange — des morceaux neufs pour les clefs deja
  // reecrites, les anciens pour le reste — et `vorWiederherstellungVoll`
  // rendait ce melange comme un etat coherent de la maison. C est le contraire
  // exact de ce que la note du dessus promet (« un filet coupe au milieu n a
  // pas d index, donc il se lit comme ABSENT »).
  //
  // L index part donc EN PREMIER. Pendant l ecriture des morceaux il n y a
  // plus de chemin de retour, et c est la verite ; l appelant qui echoue le
  // DIT (`rueckwegVerloren`, backupWiederherstellen l.1588ff) au lieu de
  // montrer un retour qui mentirait.
  const altKopf = await h3FiletKopfLesen();   // H3 · tour 2 (fin du fichier) : le filet d'AVANT reste debout tant que le neuf n'est pas posé
  const gen = h3FiletGeneration(); await inWellen(noms, 12, (k) => sSet(h3FiletTeil(gen, k), keys[k] === undefined ? null : keys[k]));   /* l-f12 : des noms NEUFS, que rien ne nomme avant la bascule — ils partent par vagues de 12 */   // H3 : des morceaux à noms NEUFS — ils n'écrasent plus ceux du filet d'avant
  const kopf = { ...(bk || {}) }; delete kopf.keys;   // l index ne porte pas la maison
  await sSet(VOR_WIEDERHERSTELLUNG_KEY, { ...kopf, teile: noms, gen }); await h3AlteTeileLeeren(altKopf, gen);   // H3 : l'index bascule en dernier, puis les morceaux d'avant partent
}

/** LE FILET ENTIER, pour le retour. Lit l index, puis chaque morceau.
 *  Un filet de l ANCIENNE forme (une seule ligne portant `keys`) se lit tel
 *  quel : une maison déjà en service ne perd pas son chemin de retour parce
 *  que la forme a changé. */
export async function vorWiederherstellungVoll(unsicher = null) {   // l-f12 : `unsicher` (Set) reçoit les clés dont le morceau n'a pas été lu frais — le retour arrière les juge
  const b = await sGet(VOR_WIEDERHERSTELLUNG_KEY, null); if (unsicher && !frischGelesen(VOR_WIEDERHERSTELLUNG_KEY)) unsicher.add(VOR_WIEDERHERSTELLUNG_KEY);
  if (!b || typeof b !== "object") return null;
  if (b.keys) return b;                                  // ancienne forme
  if (!Array.isArray(b.teile)) return null;
  const keys = {};
  { const werte = await inWellen(b.teile, 12, (k) => { const tk = b.gen ? h3FiletTeil(b.gen, k) : VOR_WH_TEIL(k); return sGet(tk, null).then((v) => { if (unsicher && !frischGelesen(tk)) unsicher.add(k); return v; }); }); b.teile.forEach((k, i) => { keys[k] = werte[i]; }); }   // l-f12 : par vagues, même ordre   // H3 · tour 2 : un filet par génération (fin du fichier)
  const kopf = { ...b }; delete kopf.teile;           // le tout rendu porte `keys`, pas la liste
  return { ...kopf, keys };
}
// ============================================================
//  05.09.2026 · DÉCISION n°24 (S39) — LA RESTAURATION EFFAÇAIT LA LIGNE QUI
//  DIT CE QU'IL FAUT REJOUER.
//
//  L'EN-TÊTE DE CE FICHIER POSE LA DOCTRINE, ET ELLE SE MORDAIT LA QUEUE :
//  « la purge se rejoue parce qu'elle est un GESTE, tracé au Verlauf comme
//  tout geste ; sans sa ligne, personne ne saurait quoi rejouer » (l.25-27).
//  Or `state:eventlog` est dans `STATE_KEYS` : la restauration REND le journal
//  de la photo, donc elle EFFACE toutes les lignes écrites depuis — y compris
//  la ligne `dokument_endgueltig_geloescht` de la purge qu'elle vient de
//  défaire. On ressuscitait le document ET on effaçait la preuve qu'il avait
//  été effacé sur demande. Personne, le lendemain, ne pouvait savoir quoi
//  rejouer : ni le dossier, ni la date, ni qui l'avait décidé.
//
//  CE QUI NE CHANGE PAS, et c'est le cœur de la décision : la restauration
//  ne trie pas, ne filtre pas, ne « saute » personne. L'état rendu est celui
//  de la photo, entièrement. On n'ampute pas la restauration — on RETIENT ce
//  qu'elle défait, et on l'écrit dans la ligne du geste lui-même
//  (`backup_wiederhergestellt`), qui s'écrit APRÈS le journal restauré et qui
//  survit donc à l'écrasement. Celui qui relit la restauration lit, sur la
//  même ligne, ce qu'il doit rejouer.
//
//  CE QU'ON RETIENT, ET RIEN D'AUTRE : les effacements DÉFINITIFS — ceux qui
//  exercent un droit (Art. 17 DSGVO, `dokumentEndgueltigLoeschen`,
//  verwaltung/repository.js l.694). Une suppression ordinaire va à la
//  corbeille : la restauration la défait comme elle défait tout le reste du
//  monde de la photo, et personne n'a de devoir légal à la rejouer. Confondre
//  les deux noierait la seule liste qui compte.
// ============================================================
const EVENTLOG_KEY = "state:eventlog";
/** Les codes de Verlauf qui exercent un droit à l'effacement — ceux dont le
 *  rejeu après une restauration est un DEVOIR, pas un choix. Un code neuf
 *  entre ici ET dans `verlauf/aktionen.js#AKTION_LABEL`, jamais ailleurs. */
export const LOESCHRECHT_AKTIONEN = ["dokument_endgueltig_geloescht"];
/** Les effacements définitifs que la photo NE CONNAÎT PAS — donc ceux que la
 *  restauration est en train de défaire. Pure, sans I/O : le banc l'éprouve
 *  sans base ni réseau.
 *  @param jetzt        `state:eventlog` d'aujourd'hui
 *  @param ausDerPhoto  `keys["state:eventlog"]` de la photo (peut manquer)
 *  @returns [{ id, ts, aktion, ref, akteur, name }] — jamais le contenu de la
 *           pièce : la liste dit QUOI rejouer, elle ne ressuscite rien. */
export function loeschungenNachDerPhoto(jetzt, ausDerPhoto, aktionen = LOESCHRECHT_AKTIONEN) {
  const codes = new Set(aktionen);
  // Une photo SANS journal ne connaît rien, une photo au journal vide non
  // plus : les deux cas tombent au même endroit, sans exception à écrire.
  const bekannt = new Set((Array.isArray(ausDerPhoto) ? ausDerPhoto : [])
    .map((e) => e && e.id).filter(Boolean));
  return (Array.isArray(jetzt) ? jetzt : [])
    .filter((e) => e && codes.has(e.aktion) && !(e.id && bekannt.has(e.id)))
    .map((e) => ({
      id: e.id || null, ts: e.ts || null, aktion: e.aktion,
      ref: e.ref == null ? null : e.ref,
      akteur: e.akteur || null,
      // Le dossier concerné quand la trace le nomme — jamais le nom du fichier
      // ni son contenu (Art. 9 : le sensible ne remonte pas au Verlauf).
      name: (e.details && (e.details.mitarbeiter || e.details.name)) || null,
    }));
}
/** 05.09.2026, S13 (« ein geschlossener Monat, den man aufbrechen will ») —
 *  LE GESTE LE PLUS LOURD DE LA PAIE N'AVAIT AUCUN FILET.
 *
 *  MESURÉ (S13, cellule « Backup » du tableau d'impact : « 1 sauvegarde avant
 *  reouverture · où on le lit : Speicher > Backup · point de restauration daté
 *  du 05.10 11:00 »). Trois gestes de la maison photographient avant d'agir —
 *  la remise à zéro des tableaux (`AUTO_RESET_BACKUP_KEY`), le Werksreset
 *  (`WERKSRESET_BACKUP_KEY`) et la restauration elle-même
 *  (`VOR_WIEDERHERSTELLUNG_KEY`). ROUVRIR UN MOIS DE PAIE CLOS ne
 *  photographiait rien : les heures, les taux et les suppléments de tout un
 *  mois redevenaient modifiables pour tous les hommes, et il n'existait aucun
 *  chemin de retour vers l'état sur lequel quelqu'un s'était déjà appuyé (une
 *  paie versée, un fichier DATEV parti chez le Steuerberater).
 *
 *  CE QUE LA PHOTO N'EST PAS. Elle ne remplace pas le `schnappschuss` du mois :
 *  celui-ci porte les CHIFFRES arrêtés (Brutto, versé) et sert à MONTRER
 *  l'écart ; celle-ci porte l'ÉTAT DE LA MAISON et sert à REVENIR. Les deux
 *  survivent à la réouverture — l'en-tête de `modules/abschluss/repository.js`
 *  le promet depuis toujours pour la première. */
export const VOR_MONAT_OEFFNEN_KEY = "backup:vor_monat_oeffnen:latest";

/** Le monde d'où vient une photo : la démo globale OU la démo locale. */
const aktuelleWelt = () => ((istGlobalDemo() || DEMO) ? "demo" : "real");

// Formes vides attendues par les lecteurs legacy et les repositories v2.
// Ne jamais enregistrer `null` lors d'un reset : plusieurs vues utilisent
// directement .filter/.map sur ces valeurs au demarrage.
const RESET_DEFAULTS = {
  "state:abschluss": {}, "state:anschlaege": { items: [] }, "state:anschlag_lesungen": {},
  "state:antraege": [], "state:anwesen": {},
  "state:baustelle_delete_audit": [], "state:conf2": {}, "state:notifv2": [],
  "state:baustellenfotos": {},
  "state:brett": [], "state:brettack": {}, "state:conf": {}, "state:dateien_status": {},
  "state:dateien_archiv": {},
  "state:dispomsgs": [], "state:elkontrolle": {}, "state:erinner": {}, "state:eventlog": [], "state:eventlog_archiv": [], "state:finanzen": {},
  "state:fuelreq": { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [] },
  "state:fuelwk": {},
  "state:fuhrpark": { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [] },
  "state:hinweise": {}, "state:ist": {},
  // 08.10.2026 · clause 396 — la forme vide des Audit-Mappen : la liste
  // existe, et elle est VIDE. « Aucune Mappe n a été ouverte » est un fait.
  "state:auditmappen": [],
  // 08.10.2026 · clause 454 — la forme vide des dossiers : une liste vide.
  "state:dossiers": [],
  // 01.10.2026 · S3 — la forme vide des dossiers de chaîne : la liste existe,
  // et elle est VIDE. « Aucune chaîne n'a été ouverte » est un fait ; `null`
  // serait un inconnu, et la porte le lit déjà comme tel (`sGet(KETTEN_KEY, null)`).
  "state:ketten": [],
  // 01.10.2026 · S6 — la forme vide des leçons : la liste existe, et elle est
  // VIDE. « Aucune leçon n'a été écrite » est un fait ; `null` serait un
  // inconnu, et la porte le lit déjà comme tel (`sGet(LEHREN_KEY, null)`).
  "state:lehren": [],
  // 07.10.2026 · lot H — la forme vide du dictionnaire : la liste existe, et
  // elle est VIDE. « Aucun mot n a été proposé » est un fait ; `null` serait
  // un inconnu, et la porte le lit déjà comme tel (`sGet(WOERTERBUCH_KEY, null)`).
  "state:woerterbuch": [],
  "state:koordination": { todos: [], ziele: [], berichte: [] },
  "state:ln": {}, "state:lohn": [], "state:lohnabschluss": {}, "state:lohnkonfig": {},
  // 30.09.2026 · Wortlaut 266 — la forme vide du Postfach : la liste existe,
  // et elle est VIDE. « Aucune semaine n'a été close » est un fait ; `null`
  // aurait été un inconnu, et la lecture s'en serait défendue toute seule.
  "state:ln_postfach": { kwAbschluesse: [] },
  "state:msgs": [], "state:notation": { bewertungEreignisse: [], stellungnahmen: [] },
  "state:notifstatus": {}, "state:planungsfaelle": [], "state:psaq": {}, "state:qualis": [],
  "state:rechnreg": { stand: "", rows: [] }, "state:rechnungzuordnung": {}, "state:erloeszuordnung": {},
  "state:sakrakanal": { messages: [] }, "state:showroom": [],
  "state:sonstige_antraege": { antraege: [], checkins: [] },
  "state:statistik": { zuordnungen: {}, eigeneKosten: [] },
  "state:tankbelegzuordnung": {}, "state:verf": {},
  "state:chatindex": [], "state:fileindex": [],
  "state:personalakte": { dokumente: {}, medizinischZugriffe: [] },   // n°403 : fichiers, notes, accès médicaux — à part
  "state:verwaltung": { dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [], urlaubKonto: {}, maFunktionen: {}, medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [] },
  "state:wa": {}, "state:warueck": [],
};

const resetDefault = (key) => JSON.parse(JSON.stringify(RESET_DEFAULTS[key] ?? {}));

// ============================================================
//  04.09.2026, ronde ABC — LA PHOTO QUI PARTAIT SANS UN MOT (liste B, bloc
//  « Argent » : « sammleBackup / backupHerunterladen sans Verlauf ni cloche »).
//
//  CE QUI ÉTAIT MESURÉ. `backupHerunterladen` copie l'INTÉGRALITÉ du KV —
//  la paie, les Personalakten, les accès médicaux, les photos, les Konten —
//  dans un fichier qui quitte l'application par le disque de celui qui a
//  cliqué. Aucune ligne de Verlauf, aucune cloche : rien, nulle part, ne
//  disait qu'une copie complète de l'entreprise était sortie, ni qui l'avait
//  prise, ni quand. Les trois gestes VOISINS de la même carte (remise à zéro,
//  effacement des protocoles, Werksreset) écrivent tous leur ligne — celui qui
//  EMPORTE la donnée était le seul muet, et c'est le seul dont la trace ne
//  peut pas se reconstituer après coup : les autres laissent l'app changée,
//  celui-ci ne laisse rien du tout.
//
//  CE QUE ÇA FAIT, ET CE QUE ÇA NE FAIT PAS. La trace ne REFUSE rien : elle
//  n'est pas une garde, l'administrateur a le droit de sauvegarder sa maison.
//  Elle nomme le geste (`backup_erstellt`, domaine `system`), son poids et son
//  monde, et elle sonne à la chefin — c'est elle qui répond de la donnée qui
//  sort. Best-effort des deux côtés : une cloche cassée ne fait pas rater une
//  sauvegarde, sinon la trace deviendrait la panne.
//
//  LA PHOTO ELLE-MÊME reste muette par défaut : `sammleBackup()` est aussi
//  l'outil des filets automatiques (avant un reset, avant un Werksreset, avant
//  une restauration). Tracer là ferait quatre lignes pour un geste et mettrait
//  la ligne DANS la photo suivante. La trace se DEMANDE (`spur: true`), et
//  seul le geste humain la demande.
// ============================================================
/** La trace du geste : une ligne de Verlauf et la cloche à la chefin.
 *  PRIVÉE À CE FICHIER, exprès : ce n'est pas une porte (elle n'écrit aucune
 *  donnée de la maison, elle raconte le geste d'à côté) et la garde G8 compte
 *  les portes exportées. La porte, celle qui a un écran, est
 *  `backupHerunterladen`. */
async function backupSpur({ bk, wer, quelle = "download" } = {}) {
  const person = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null;
  const gewicht = backupGewicht(bk);
  try {
    await logEreignis({ domaene: "system", aktion: "backup_erstellt", akteur: person,
      vorher: null, nachher: (bk && bk.schluessel) + " Schlüssel",
      details: { schluessel: (bk && bk.schluessel) || 0, wochen: (bk && bk.wochen) || 0,
        gewicht, welt: (bk && bk.welt) || null, erstelltAm: (bk && bk.erstelltAm) || null, quelle } });
  } catch { /* best effort — la sauvegarde a déjà eu lieu */ }
  try {
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    await notificationsRepository.sende({
      an: "dispo:chefin", typ: "backup_erstellt", prioritaet: "info",
      titel: "Vollbackup erstellt",
      text: `${(bk && bk.schluessel) || 0} Schlüssel · ${(bk && bk.wochen) || 0} Wochen`
        + (person ? ` — ${person}` : ""),
      ziel: { view: "verlauf" } });
  } catch (e) { console.warn("[backup] Glocke", e); }
  return { akteur: person, gewicht };
}

// ============================================================
//  05.09.2026, S100 — LA PHOTO PARTAIT, ET L'ÉCRAN L'OUBLIAIT EN TROIS
//  SECONDES.
//
//  MESURÉ (S100, remesure voie5 du 05.09, acte « Clic réel sur Backup
//  herunterladen ») : le clic part, la photo se prend — et la SEULE preuve
//  offerte à celui qui l'a demandée est un toast. Le relevé pris 1,8 s après
//  le clic a trouvé le toast VIDE, et la mesure est restée « inconcluante » :
//  ni succès ni échec. Un F5, ou trente secondes, et il ne reste RIEN sur
//  l'écran qui dise qu'une copie complète de la maison est sortie ce soir.
//
//  Le tableau d'impact du scénario le demande en toutes lettres :
//  « Backup | photo A prise 18:05 | où on le lit : `DiagnoseView` | valeur
//  attendue : DATE de A affichée, PAS LA CLÉ » — et la signature d'échec
//  qu'il nomme est « le toast final qui nomme `backup:werksreset:latest` ».
//
//  LA TRACE EXISTAIT DÉJÀ (`backupSpur`, ronde ABC du 04.09 : ligne de
//  Verlauf + cloche à la chefin) : c'est encore la famille (ii) — un fait
//  écrit que personne ne relit. On n'écrit donc AUCUNE clé de plus : on rend
//  au Verlauf le lecteur qui lui manquait. La règle de choix est pure et
//  bancable (`letzteBackupSpurAus`) ; la porte, elle, ne fait que lire.
//
//  CE QU'ELLE REFUSE. Les filets automatiques (`quelle` ≠ "download" : avant
//  un reset, avant un Werksreset, avant une restauration) ne sont la photo de
//  PERSONNE — les afficher comme telle ferait croire qu'un humain a sauvegardé
//  quand personne ne l'a fait. Et une photo prise dans le monde DEMO ne prouve
//  rien du monde réel : elle ne compte pas.
// ============================================================

/** La dernière photo VOLONTAIRE, choisie dans un journal d'événements.
 *  Règle pure — aucun magasin, aucun DOM : le banc la lit telle quelle.
 *  @param log  entrées de Verlauf, dans n'importe quel ordre
 *  @returns `{ ts, wer, schluessel, wochen }` ou `null` */
export function letzteBackupSpurAus(log) {
  let treffer = null;
  for (const e of (Array.isArray(log) ? log : [])) {
    if (!e || e.domaene !== "system" || e.aktion !== "backup_erstellt") continue;
    const d = e.details || {};
    if (String(d.quelle || "") !== "download") continue;   // le geste humain, pas les filets
    if (d.welt === "demo" || e.demo) continue;             // la démo ne photographie pas la maison
    const ts = String(e.ts || d.erstelltAm || "");
    if (!ts) continue;
    if (!treffer || ts > treffer.ts) {
      treffer = { ts, wer: e.akteur || null,
        schluessel: Number(d.schluessel) || 0, wochen: Number(d.wochen) || 0 };
    }
  }
  return treffer;
}

/** Ce que l'écran de diagnostic affiche sous les boutons de sauvegarde :
 *  QUAND la dernière photo volontaire a été prise, et PAR QUI. Best effort —
 *  un journal illisible ne casse pas l'écran, il rend simplement « aucune ». */
export async function letzteBackupSpur() {
  try { return letzteBackupSpurAus(await verlaufListe("system")); }
  catch { return null; }
}

// ============================================================
//  05.09.2026, S94 — LE GESTE LE PLUS LOURD ÉTAIT LE SEUL SANS CLOCHE.
//
//  CE QUI ÉTAIT MESURÉ. La ronde ABC (04.09) avait donné sa trace ET sa cloche
//  au geste qui EMPORTE la donnée (`backupSpur`, cloche à la chefin). La
//  RESTAURATION — qui n'emporte rien mais REMPLACE toute la maison, efface ce
//  qui est né après la photo et peut rendre un mois, une paie, un dossier à un
//  état d'hier — n'écrivait qu'une ligne de Verlauf : personne n'était PRÉVENU.
//  Le tableau d'impact de S94 le demande en toutes lettres : « cloche de
//  restauration chez master et chefin, motif Wiederherstellung ».
//
//  UNE SEULE ADRESSE, ET C'EST LA DOCTRINE. `dispo:master` n'existe pas et ne
//  doit pas naître : Proprietaire a tranché le 11.08 (n°59, notifications/logic.js
//  `SIEHT_ALLE_DISPO`) — « l'Administrator VOIT TOUT ; on ne l'adresse pas
//  pour autant, c'est une règle de LECTURE, pas d'émission ». La cloche part
//  donc à `dispo:chefin`, la seule qui répond de la donnée, et l'Administrator
//  la voit par sa règle de lecture : une cloche émise, deux cloches lues —
//  exactement les « 1 chacune » du tableau, sans inventer une adresse que la
//  maison refuse (`pruefeEmpfaenger` : une adresse inconnue n'atteint
//  PERSONNE).
//
//  BEST EFFORT, comme sa sœur : une cloche cassée ne fait pas rater une
//  restauration, sinon la trace deviendrait la panne.
// ============================================================
async function wiederherstellungGlocke({ titel, text, prioritaet = "wichtig", typ, wer } = {}) {
  const person = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null;
  try {
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    await notificationsRepository.sende({
      an: "dispo:chefin", typ, prioritaet, titel,
      text: `${text}${person ? ` — ${person}` : ""}`,
      ziel: { view: "verlauf" } });
  } catch (e) { console.warn("[backup] Glocke Wiederherstellung", e); }
  return person;
}

/** Rassemble une photo complète du KV : Stammdaten + index/semaines + sidecars.
 *  `spur: true` — le geste HUMAIN : il laisse sa ligne et sonne à la chefin.
 *  Sans lui (les filets automatiques), la photo reste muette. */
export async function sammleBackup({ spur = false, wer = null, quelle = "sammeln", h3Notiz = null } = {}) {   // H3 · tour 6 : h3Notiz = les issues des lectures de CET appel (fin du fichier)
  const keys = {};
  // Données de planification (per-week) + Stammdaten.
  const index = h3L(h3Notiz, "plan:index", await sGet("plan:index", null));   // H3 · tour 6 : issue jugée à la lecture
  keys["plan:index"] = index;
  keys["app:stammdaten"] = h3L(h3Notiz, "app:stammdaten", await sGet("app:stammdaten", null));   // H3 · tour 6
  keys["app:ui"] = h3L(h3Notiz, "app:ui", await sGet("app:ui", null));   // H3 · tour 6
  const lies = (k) => sGet(k, null).then((v) => h3L(h3Notiz, k, v)), wellen = (ks, breite) => inWellen(ks, breite, lies, h3Notiz);   // l-f12 (11.11) : les lectures partent par VAGUES JUGÉES (fin du fichier, `inWellen`) — le lecteur groupé ne groupe que ce qui part au même instant
  { const tags = Array.isArray(index) ? index : [...(index || [])], werte = await wellen(tags.map((tag) => "plan:week:" + tag), 24);   // H3 · tours 5-6 : issue de la lecture notée sur-le-champ (fin du fichier)
    tags.forEach((tag, i) => { keys["plan:week:" + tag] = werte[i]; }); }
  // 03.09.2026, agents (R26 · transversal CONCURRENCE) — LA PHOTO PROMETTAIT
  //  DES SEMAINES QU'ELLE NE PORTAIT PAS. L'index est lu d'abord, les semaines
  //  ensuite : entre les deux, un AUTRE écrivain peut supprimer une semaine
  //  (`plan:week:KW40` → null) sans que cette lecture-ci relise l'index. La
  //  photo partait alors avec `plan:index = ["KW33","KW40"]` et
  //  `keys["plan:week:KW40"] = null` — et la restauration écrivait l'index
  //  SANS écrire la semaine (une valeur nulle hors de BACKUP_KEYS n'est pas
  //  écrite) : le monde rendu portait une référence morte, exactement ce que
  //  la loi du territoire interdit (« les blobs avant les index »). Le même
  //  soin existait déjà pour `file:` et `chat:konv:` (l'index y garde ses
  //  entrées mortes mais les blobs ne sont pas inventés) ; ici l'index EST
  //  restauré, donc il doit être vrai. Mesuré : banc
  //  `agenten-axe-r26-a1a15-die-batterie-des-reviers.test.js` ㉓.
  //  Ce que la garde ne fait PAS : deviner. Une semaine absente au moment de
  //  la photo n'est pas dans la photo — l'index dit la même chose.
  if (Array.isArray(index)) {
    const echt = index.filter((tag) => keys["plan:week:" + tag] != null);
    if (echt.length !== index.length) {
      keys["plan:index"] = echt;
      for (const tag of index) if (keys["plan:week:" + tag] == null) delete keys["plan:week:" + tag];
    }
  }
  // Tous les sidecars — BACKUP_KEYS, pas STATE_KEYS : la portée d'une
  // sauvegarde est plus large que celle d'un reset (voir ZUSATZ_BACKUP_KEYS).
  const ohneKopie = await kvAusGlocke(); { const ks = BACKUP_KEYS.filter((k) => !(ohneKopie && k === "state:notifv2")), werte = await wellen(ks, 24); ks.forEach((k, i) => { keys[k] = werte[i]; }); }   // K4-NOTIF-KV-AUS : unter kvAus ist die Kopie nicht mehr gepflegt — sie kommt nicht in die Sicherung (die Glocken stehen in der Tabelle)

  // 08.10.2026 · clause 480 — LES TRANCHES DE JOUR DU JOURNAL ARCHIVÉ.
  // Même recette que `chat:konv:*` et `file:*` plus bas : une famille dont les
  // membres naissent en cours de route n'a pas sa place dans une liste écrite
  // à la main. `state:eventlog_archiv` reste dans BACKUP_KEYS (l'archive des
  // temps anciens, figée) ; ce qui s'écrit depuis le 08.10 vit ici.
  // UNE LECTURE TRONQUÉE OU TOMBÉE ARRÊTE LA PHOTO : une sauvegarde qui se
  // dit complète sans l'être est pire qu'une sauvegarde refusée, parce que
  // c'est à la RESTAURATION qu'on découvrirait le trou.
  {
    const { zeilen, abgeschnitten } = await archivScheiben();
    if (abgeschnitten) {
      throw new Error("Sicherung abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze "   // F12b : le Master lit ce refus dans son toast — en allemand
        + "des Servers (" + zeilen.length + " Tagesabschnitte gelesen) — es wurde keine Sicherung erstellt.");
    }
    for (const z of zeilen) keys[z.key] = z.wert;
    // n°484 — ET LES TRANCHES DE LA FENÊTRE VIVE, pour la même raison, mot
    // pour mot : une tranche hors de la photo serait un journal perdu à la
    // restauration, et une sauvegarde qui se dit complète sans l'être est
    // pire qu'une sauvegarde refusée.
    const live = await liveScheiben();
    if (live.abgeschnitten) {
      throw new Error("Sicherung abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze "   // F12b
        + "des Servers (" + live.zeilen.length + " Tagesabschnitte gelesen) — es wurde keine Sicherung erstellt.");
    }
    for (const z of live.zeilen) keys[z.key] = z.wert;
  }

  // Audit 23.07 — un backup « complet » perdait chats, pièces jointes et
  // avatars : on les emporte via les index incrémentaux + les ids Stammdaten.
  // l-f12 (11.11) : même ordre des clés qu'avant, quel que soit l'ordre des
  // réponses ; une valeur absente n'entre pas dans la photo (comme avant).
  const mitnehmen = async (ks, breite) => {
    const werte = await wellen(ks, breite);   // H3 · tours 5-6 : chaque lecture reste jugée (`lies`)
    ks.forEach((k, i) => { if (werte[i] != null) keys[k] = werte[i]; });
  };
  await mitnehmen((keys["state:chatindex"] || []).map((konvId) => "chat:konv:" + konvId), 12);
  // Les pièces et les vignettes sont des blobs : vagues plus étroites.
  // F12a : une ligne { id, name } se lit par son id — plus de
  // « file:[object Object] », la pièce est emportée.
  await mitnehmen(fileindexIds(keys["state:fileindex"]).map((fileId) => "file:" + fileId), 6); await mitnehmen(fileindexIds(keys["state:projektierung_index"]).map((id) => "projektierung:dossier:" + id), 6);   // 16.11.2026 · Projektierung : un dossier par clé, emporté par son index
  await mitnehmen(((keys["app:stammdaten"] && keys["app:stammdaten"].mitarbeiter) || []).map((m) => "foto:" + m.id), 12);
  // R25 (03.09.2026, agents) — MÊME TROU QUE DANS LA PHOTOGRAPHIE DE LA DÉMO :
  //  sous `foto:` vivent DEUX familles, les Mitarbeiter (`foto:<ma.id>`,
  //  ci-dessus) et les accès Disposition (`foto:` + `dpAvatarId(email)`, qui
  //  rend `d:<email>`). Seule la première était emportée : une restauration
  //  rendait toute la Disposition sans vignette, sans qu'aucun message ne le
  //  dise. `state:dispoprofiles` (déjà dans `keys`, via STATE_KEYS) est leur
  //  index — l'écran Disposition y inscrit chaque accès dès l'entrée
  //  (roles.js `dispoEintragFaellig`), et la photo ne se téléverse que depuis
  //  KontoView, donc après cette inscription.
  const fotoKeys = [];
  for (const em of Object.keys(keys["state:dispoprofiles"] || {})) {
    const k = "foto:" + dpAvatarId(em);   // (forme gardée : le générateur du Gate Sweep, scripts/v10/lauf4/basis-tabelle.mjs, lit cette ligne — ses fichiers de jour restent identiques)
    fotoKeys.push(k);
  } await mitnehmen(fotoKeys, 12);   // H3 · tours 5-6

  const projiziert = Object.keys(keys).filter((k) => keys[k] != null && alsTeilGelesen(k)).sort(); const nichtLeer = Object.entries(keys).filter(([, v]) => v != null);   // r35 : une part n'est pas une valeur (fin du fichier)
  const bk = {
    app: "josan-cockpit",
    typ: "backup",
    version: BACKUP_VERSION,
    // Q43 (02.09) : la photo DIT de quel monde elle vient. Sans ce mot, une
    // sauvegarde prise pendant la démo était restaurable dans la production —
    // et le reset de septembre aurait pu être défait par un fichier de test.
    welt: aktuelleWelt(),
    erstelltAm: new Date().toISOString(),
    // le compte annoncé est celui des semaines RÉELLEMENT emportées (ci-dessus)
    wochen: (keys["plan:index"] || []).length,
    schluessel: nichtLeer.length, projiziert,
    keys,
  };
  // La ligne est écrite APRÈS la photo — sinon elle serait DANS la photo, et
  // chaque sauvegarde emporterait la trace de la précédente.
  if (spur) await backupSpur({ bk, wer, quelle });
  return bk;
}

/** Nom de fichier horodaté pour le téléchargement. */
export function backupDateiname(erstelltAm) {
  const d = erstelltAm ? new Date(erstelltAm) : new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `josan-backup_${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.json`;
}

/** Déclenche le téléchargement du backup dans le navigateur (donnée locale).
 *  C'est LE geste humain : il laisse sa ligne de Verlauf et sonne à la chefin
 *  (voir `backupSpur`) — une copie complète de l'entreprise quitte l'app. */
export async function backupHerunterladen({ wer = null } = {}) {
  const bk = await h3FotoSicher((h3Notiz) => sammleBackup({ h3Notiz, quelle: "download" }), "Sicherung abgebrochen: Stand"); await backupSpur({ bk, wer, quelle: "download" });   // R24-01 (M1.r24, 11.11) : une lecture tombée pendant la photo ARRÊTE le geste — une photo creuse, restaurée, viderait le magasin non lu
  const txt = JSON.stringify(bk, null, 2);
  if (typeof document === "undefined") return bk; // hors navigateur (tests)
  const blob = new Blob([txt], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = backupDateiname(bk.erstelltAm);
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return bk;
}

// ============================================================
//  R26 ⒜⒝⒞ (02.09) — UNE PHOTO DU VIDE N'ÉCRASE JAMAIS UNE PHOTO PLEINE.
//  Le geste rejoué (le navigateur rame, l'admin reclique) photographiait
//  l'app DÉJÀ VIDÉE par-dessus la seule photo récupérable, et la
//  restauration rendait ensuite une app vide en affichant un succès. On
//  compare ce que la photo neuve PORTE à ce que la photo en place porte :
//  la plus pleine reste. Rend la photo qui fait foi, et dit si elle est neuve.
//
//  03.09.2026, agents (R26 ⒜⒝⒞) — LA MESURE COMPTAIT LES BOÎTES, PAS LEUR
//  CONTENU. Ce qui est remplacé : la comparaison sur `schluessel`, « les clés
//  non nulles » — écrite le 02.09 dans ce même bloc. Or une remise à zéro
//  n'écrit JAMAIS `null` : elle écrit la FORME VIDE (`[]`, `{}`,
//  `{ inventar: [], qrEinzelKategorien: {}, … }`, cf. RESET_DEFAULTS et
//  LEER_WERT), et ces formes-là comptent comme des clés pleines. Mesuré sur
//  le jeu du banc R26 : `schluessel` passe de **16 avant à 72 après un
//  Werksreset** et de **16 à 55 après `dashboardsZuruecksetzen`** — la photo
//  du vide gagnait donc TOUJOURS, et le filet du second clic était exactement
//  aussi troué qu'avant la décision. On pèse désormais les FEUILLES : un
//  magasin vide pèse 0 quelle que soit sa forme.
// ============================================================
/** Le poids réel d'une valeur : le nombre de feuilles qu'elle porte.
 *  `[]`, `{}`, `null` et `{ a: [], b: {} }` pèsent 0 ; un blob (une longue
 *  chaîne base64) pèse 1 comme n'importe quelle autre feuille — on compare
 *  des photos entre elles, pas des octets. */
function inhaltsGewicht(v, tiefe = 0) {
  if (v == null) return 0;
  if (tiefe > 12) return 1;                       // garde-fou de profondeur
  if (Array.isArray(v)) { let n = 0; for (const x of v) n += inhaltsGewicht(x, tiefe + 1); return n; }
  if (typeof v === "object") { let n = 0; for (const x of Object.values(v)) n += inhaltsGewicht(x, tiefe + 1); return n; }
  return 1;
}

/** Ce qu'une photo porte vraiment. `-1` pour ce qui n'est pas une photo. */
export function backupGewicht(bk) {
  // 04.09.2026 (session, apres la ronde 7) : le VERLAUF (state:eventlog) ne pese pas. La ronde 7 a fait ecrire
  // une ligne de Verlauf a chaque remise a zero ; le journal grandit a chaque geste, si bien que la photo d une
  // app VIDEE + une ligne de plus pesait PLUS que la photo pleine — et le second clic ecrasait la premiere
  // (banc R26 ⒝⒞). Le poids compare les DONNEES, pas le journal qui les raconte.
  if (!(bk && typeof bk === "object" && !Array.isArray(bk))) return -1;
  // 12.10.2026 · n°484 : le journal n'est plus UNE clef (la fenêtre vive
  // s'écrit par tranches de jour, avec son compteur). Ce que cette mesure
  // écarte est le JOURNAL, quelle que soit la forme où il dort — sinon le
  // poids d'une photo se remettrait à grandir à chaque geste, et le défaut que
  // la ronde 7 a payé reviendrait par la porte des tranches.
  const keys = bk.keys && typeof bk.keys === "object"
    ? Object.fromEntries(Object.entries(bk.keys).filter(([k]) => !String(k).startsWith("state:eventlog")))
    : bk.keys;
  return inhaltsGewicht(keys, 1);
}

// ============================================================
//  LA PHOTOGRAPHIE DU SECOND ETAGE (12.09.2026).
//
//  CE QUI A CHANGE AUJOURD HUI. Jusqu a ce matin, « la donnee » et « les clefs
//  du magasin » etaient la meme chose : photographier les clefs photographiait
//  la maison. Vingt migrations ont deverse cette donnee dans deux cent
//  vingt-cinq tables, et la photo, elle, n a pas bouge.
//
//  CE QUE CELA COUTERAIT SI ON N Y TOUCHAIT PAS. Une photo prise aujourd hui,
//  restauree demain, rendrait un monde a DEUX ETAGES CONTRADICTOIRES : le
//  magasin revenu a l instant de la photo, les tables restees a l instant
//  d apres. Et la carte de l ecran promet l inverse, mot pour mot : « der Stand
//  der Momentaufnahme kommt vollstaendig zurueck, ohne Ausnahme ». Une promesse
//  qu on ne tient plus est pire qu une promesse qu on n a jamais faite.
//
//  POURQUOI UNE REFERENCE ET NON LES LIGNES. La photo automatique deposee avant
//  une remise a zero n emporte pas les lignes des tables : elle emporte l ID de
//  la sauvegarde serveur et le compte par table. Les lignes restent en base, ou
//  elles sont deja durables. Emporter des milliers de lignes dans une clef du
//  magasin ferait grossir sans fin une photo qui doit rester legere, et le
//  magasin est precisement ce dont on cherche a sortir.
//
//  ET QUAND LE SERVEUR NE REPOND PAS. La fonction ne LEVE pas, elle REND son
//  echec avec son motif. C est l appelant qui decide, et il n a pas le meme
//  jugement selon le geste : une sauvegarde manuelle peut se contenter du
//  premier etage en le DISANT, une sortie d usine ne le peut pas, parce qu elle
//  detruit ensuite. Un echec avale ici rendrait les deux gestes menteurs.
// ============================================================
export async function tabellenFotografieren({ art = "manuell", wer = null, grund = null, quelle = null } = {}) {
  // Le monde de demonstration n a pas de tables a lui : il s isole par un
  // prefixe de clef, et un prefixe ne s applique pas a une table. Photographier
  // les tables pendant une demonstration photographierait le REEL et le
  // rangerait dans la photo de la demonstration.
  if (DEMO || istGlobalDemo()) return { uebersprungen: "demo", tabellen: 0, zeilen: 0 };
  try {
    const { supabase } = await import("../supabase.js");
    if (!supabase) return { fehler: "kein Server", tabellen: 0, zeilen: 0 };
    const { data: id, error: e1 } = await supabase.rpc("sicherung_ablegen", {
      p_art: art, p_inhalt: {}, p_welt: "real",
      p_wer: wer || null, p_quelle: quelle || null, p_grund: grund || null,
    });
    if (e1 || !id) return { fehler: (e1 && e1.message) || "keine Sicherungs-Id", tabellen: 0, zeilen: 0 };
    const { data, error: e2 } = await supabase.rpc("sicherung_tabellen_schreiben", { p_sicherung_id: id });
    if (e2) return { fehler: e2.message, sicherungId: id, tabellen: 0, zeilen: 0 };
    return { sicherungId: id, tabellen: (data && data.tabellen) || 0, zeilen: (data && data.zeilen) || 0 };
  } catch (e) {
    return { fehler: String((e && e.message) || e), tabellen: 0, zeilen: 0 };
  }
}

/** Rendre les tables telles que la photo les portait. REMPLACE, n ajoute pas :
 *  une restauration est un retour dans le temps, pas une fusion. Meme contrat
 *  que ci-dessus, l echec se REND au lieu de lever. */
export async function tabellenWiederherstellen(sicherungId, { bestaetigt = false } = {}) {   // T25 v3 (12.11) : `bestaetigt` = le OUI de la personne (mois rouverts / Freigaben retirées), envoyé au serveur SEULEMENT s'il est donné
  if (!sicherungId) return { fehler: "keine Sicherungs-Id", tabellen: 0, zeilen: 0 };
  if (DEMO || istGlobalDemo()) return { uebersprungen: "demo", tabellen: 0, zeilen: 0 };
  try {
    const { supabase } = await import("../supabase.js");
    if (!supabase) return { fehler: "kein Server", tabellen: 0, zeilen: 0 };
    const { data, error } = await supabase.rpc("wiederherstellung_tabellen", bestaetigt ? { p_sicherung_id: sicherungId, p_bestaetigt: true } : { p_sicherung_id: sicherungId });
    if (error) return { fehler: error.message, tabellen: 0, zeilen: 0 };
    return { tabellen: (data && data.tabellen) || 0, zeilen: (data && data.zeilen) || 0 };
  } catch (e) {
    return { fehler: String((e && e.message) || e), tabellen: 0, zeilen: 0 };
  }
}

/** Ce que les tables de saisie portent encore, mesure et non devinee. Sert a
 *  ce que chaque geste DISE son second etage au lieu de le taire. */
export async function betriebsdatenZaehlen() {
  if (DEMO || istGlobalDemo()) return { uebersprungen: "demo", zeilen: 0 };
  try {
    const { supabase } = await import("../supabase.js");
    if (!supabase) return { fehler: "kein Server", zeilen: 0 };
    const { data, error } = await supabase.rpc("betriebsdaten_zaehlen");
    if (error) return { fehler: error.message, zeilen: 0 };
    return data || { zeilen: 0 };
  } catch (e) {
    return { fehler: String((e && e.message) || e), zeilen: 0 };
  }
}

export async function sicherungAblegen(key, neu) {
  const alt = await sGet(key, null);
  const altG = backupGewicht(alt);
  const neuG = backupGewicht(neu);
  if (alt && altG > neuG) return { backup: alt, neu: false, behalten: true };
  await sSet(key, neu);
  return { backup: neu, neu: true, behalten: false };
}

/** Remise à zéro de tous les tableaux opérationnels. Le planning, les semaines,
 * les Stammdaten, les profils Disposition et les réglages UI restent intacts.
 * Le matériel conserve son inventaire et ses réglages QR, mais son activité est
 * vidée. Chaque opération est écrite dans un audit séparé qui n'est jamais
 * effacé par cette fonction. */
// ============================================================
//  17.10.2026 (BUGS-947 · train 4, W1) — LE DROIT SE DEMANDE A LA PORTE.
//  Les trois pouvoirs d'admin de ce fichier (remise a zero des tableaux,
//  effacement des protocoles, restauration d'une photo qui ecrase tout)
//  n'etaient gardes que par l'ECRAN : App.jsx n'ouvre DiagnoseView qu'au
//  master (l.5967). « Le bouton peut se cacher, le magasin doit refuser » —
//  la porte demande desormais le role a CHAQUE appel, comme `nurMaster` du
//  monde demo (demo/global.js). L'acteur (`wer`) reste la PERSONNE pour la
//  trace (n°159) ; `rolle` est le DROIT, et les deux ne se confondent pas.
// ============================================================
const nurMaster = (rolle) => {
  if (!rechtOderStandard("sonder.werksreset", rolle, ["master"])) throw new Error("Nur der Administrator (Master) darf das.");   // W4 · 27.10.2026 : `sonder.werksreset`
};

export async function dashboardsZuruecksetzen({ wer, grund, rolle = null, clientRequestId = null } = {}) {
  nurMaster(rolle);
  const g = String(grund || "").trim();
  if (!g) throw new Error("Grund ist Pflicht");
  // 18.10.2026 · train 4 — LE MÊME RESET NE S'AUDITE PAS DEUX FOIS (même
  // clef de formulaire que `adminProtokolleLoeschen` dessous, règle 19) : le
  // rejeu du même geste repassait toute la purge et posait une seconde entrée
  // d'audit pour un seul acte humain. La même clef sur la dernière entrée est
  // le même geste ; un appelant sans clef garde le comportement d'hier.
  const ruf = String(clientRequestId || "").trim() || null;
  if (ruf) {
    const audit = await dashboardResetAudit();
    const letzte = [...audit].reverse().find((x) => x && x.ruf === ruf && x.aktion === "dashboards_zurueckgesetzt");   // LOT C (B7) : la même clef, où qu'elle soit dans la liste — plus seulement en dernier
    if (letzte && letzte.ruf === ruf && letzte.aktion === "dashboards_zurueckgesetzt")
      return { ...letzte, unveraendert: true }; // la porte rend l'entrée, comme à la fin
  }
  // La photo automatique permet à l'admin de revenir exactement à l'état
  // précédent, même si aucun fichier n'a été téléchargé manuellement — et
  // depuis le 02.09, un second clic ne l'écrase plus avec une photo du vide.
  // 12.09.2026 : les deux étages se photographient ensemble. Ce geste ne vide
  //  pas les tables, mais sa photo doit pouvoir rendre le monde ENTIER, sinon
  //  une annulation rendrait un magasin d'hier devant des tables d'aujourd'hui.
  const tabellenFoto = await tabellenFotografieren({
    art: "admin_reset", wer, grund: g, quelle: "dashboards_zuruecksetzen",
  });
  const kvFoto = await h3FotoSicher((h3Notiz) => sammleBackup({ h3Notiz }), "Zurücksetzen abgebrochen: Stand");   // R24-01 (M1.r24, 11.11) : une lecture tombée pendant la photo ARRÊTE le geste — une photo creuse, restaurée, viderait le magasin non lu (ici : AVANT le premier vidage)
  if (tabellenFoto && tabellenFoto.sicherungId) kvFoto.tabellenSicherungId = tabellenFoto.sicherungId;
  // S041-2 — L ECHEC DU PREMIER ETAGE NE SE DISAIT NULLE PART.
  // `tabellenFotografieren` REND son echec au lieu de lever (contrat du
  // fichier) ; on continuait donc avec la seule photo du magasin, sans un mot.
  // Une annulation de ce reset rendra le magasin et PAS les tables, et la
  // marque de divergence ne tombera qu a ce moment-la — bien trop tard pour
  // celui qui a appuye. Le motif voyage donc avec la photo ET dans l audit.
  const tabellenFehler = (tabellenFoto && !tabellenFoto.sicherungId && tabellenFoto.fehler)
    ? String(tabellenFoto.fehler) : null;
  if (tabellenFehler) kvFoto.tabellenFehler = tabellenFehler;
  const { backup, behalten } = await sicherungAblegen(AUTO_RESET_BACKUP_KEY, kvFoto);
  // Bloc 27b (audit P12) : l'HISTORIQUE des resets précédents doit survivre —
  // on le lit AVANT le vidage, sinon chaque reset effaçait la trace du
  // précédent et l'audit ne montrait jamais que le dernier acte.
  const auditVorher = await dashboardResetAudit();
  // Q47 (02.09) : la Personalakte porte les FICHIERS des papiers et le journal
  // des accès médicaux — les papiers survivent, elle survit avec eux.
  // Q45 · 02.09.2026 — décision de Proprietaire, les 245 : `state:qualis` (le
  // CATALOGUE des qualifications) rejoint les clés gardées. Ce qui est
  // remplacé : la portée « décidée et écrite » de l'AUDIT 06.08
  // (JOSAN-P1-009), « ce qu'un reset détruit reste décidé par STATE_KEYS » —
  // qualis y était et repartait à []. La règle du lieu est celle de
  // modules/demo/global.js:140 : ce qui se PARAMÈTRE reste (kundenkataloge,
  // dispoprofiles, qualis, lohnkonfig) ; même règle que le droit à congé et
  // les papiers (Q46, Q47). Le Werksreset gardait déjà qualis ; l'autre
  // bouton du même écran l'emportait.
  const behaltenKeys = new Set(["state:dispoprofiles", "state:lohnkonfig", "state:personalakte", "state:qualis"]); const notifVorher = await notifVorherLesen();   // W2 27.10 : voir notifRueckzugNachziehen
  let anzahl = 0; let mitDaten = 0; const stabil = (v) => (Array.isArray(v) ? "[" + v.map(stabil).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((s) => JSON.stringify(s) + ":" + stabil(v[s])).join(",") + "}" : JSON.stringify(v === undefined ? null : v));   // F9 (M4 T41, 14.11.2026) — `anzahl` compte les Bereiche TRAVERSÉS : il vaut la même chose à chaque appui, et la ligne de Verlauf l'annonçait pourtant comme « N Bereiche MIT DATEN », faux dès le second appui. `mitDaten` compte ceux qui ont vraiment changé. `stabil` compare deux états sans se faire prendre par l'ordre des clefs (une remise à zéro réécrit par étalement) : un JSON.stringify nu dirait « ça a changé » à chaque fois.
  const fehlgeschlagen = []; const ohneKopie = await kvAusGlocke(); for (const k of STATE_KEYS) { try { if (ohneKopie && k === "state:notifv2") continue;   /* K4-NOTIF-KV-AUS : unter kvAus keine Kopie — die Glocken zieht notifRueckzugNachziehen in der Tabelle zurück */   // EXT-26 3.5.5 (OFFEN n°1) « atomar oder vollständig » : pas de transaction côté client ni de migration dans ce lot → le reset va JUSQU'AU BOUT ; une clé qui refuse (droit, réseau, collision) ne coupe plus la boucle au milieu (avant : suivantes pleines, ni audit ni Verlauf), elle est nommée à l'audit et au Verlauf et le geste finit en erreur qui le dit (la photo d'avant reste le retour)
    if (behaltenKeys.has(k)) {
      // gardé tel quel — mais jamais laissé à null : les vues font .filter/.map
      if ((await sGet(k, null)) == null) await sSet(k, resetDefault(k));
      continue;
    }
    const vorherRoh = stabil(await sGet(k, null)); if (k === "state:material") {
      const m = await sGet(k, {});
      await sSet(k, { ...(m || {}), inventar: (m && m.inventar) || [], qrEinzelKategorien: (m && m.qrEinzelKategorien) || {},
        bewegungen: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
    } else if (k === "state:fuhrpark") {
      const s = await sGet(k, {});
      await sSet(k, { ...(s || {}), fahrzeuge: s?.fahrzeuge || [], einstellungen: s?.einstellungen || {},
        versicherungen: s?.versicherungen || [], zuordnungen: [], ereignisse: [], kfzKosten: [] });
    } else if (k === "state:verwaltung") {
      // Q46 + Q47 (02.09), la même règle que le Werksreset : ce qui se
      // PARAMÈTRE reste, ce qui se SAISIT part. Le droit à congé (anspruch,
      // uebertrag) et les papiers (maDokumente) restent ; les jours pris, les
      // formations, les coûts et les commandes PSA de test partent. Et les
      // champs que ce bloc ne connaît pas ne sont plus jetés (⒩) : `...s`.
      const s = await sGet(k, {});
      const urlaubKonto = {};
      for (const [maId, kt] of Object.entries((s && s.urlaubKonto) || {}))
        urlaubKonto[maId] = (kt && typeof kt === "object" && !Array.isArray(kt))
          ? { ...kt, genommen: 0, gebuchteAntraege: {} } : kt;
      await sSet(k, { ...(s || {}), dokumentTypen: s?.dokumentTypen || [], maFunktionen: s?.maFunktionen || {},
        psaArtikel: s?.psaArtikel || [], maDokumente: s?.maDokumente || [], schulungen: [], kostenPositionen: [],
        urlaubKonto, urlaubFreigaben: {}, medizinischZugriffe: [], psaBestellungen: [] });
    } else if (k === "state:finanzen") {
      // 12.09.2026 — DEUX REPLIS ETAIENT FAUX, ET LE PREMIER CASSAIT L'ECRAN.
      //  `kostenmodell` est une LISTE partout ailleurs (`FIN_DEF`, geld.js
      //  l.14) et se parcourt avec `forEach` (geld.js l.473). Le repli ecrivait
      //  un OBJET vide : sur une maison qui n'a jamais pose de forfait, la
      //  remise a zero posait `{}`, et `kostenmodellRechnen` levait au premier
      //  calcul — l'ecran des finances se vidait a l'affichage. Le garde-fou
      //  `|| []` n'y pouvait rien : il rattrape le vide, pas un objet.
      //  Et `margeZiel` sans repli devenait `undefined` au lieu des 20 % de la
      //  maison : l'objectif de marge revenait « non defini » apres une remise
      //  a zero qui pretend garder les reglages.
      const s = await sGet(k, {});
      await sSet(k, { ...(s || {}),
        margeZiel: Number.isFinite(Number(s?.margeZiel)) ? s.margeZiel : FIN_DEF.margeZiel,
        matpreise: s?.matpreise || {},
        kostenmodell: Array.isArray(s?.kostenmodell) ? s.kostenmodell : [],
        reglinks: s?.reglinks || {},
        rechnungen: [], ausgaben: [], regZeit: {} });
    } else await ersetzenMitLoeschGeste(k, resetDefault(k));   // EXT-26 3.5.4 (Listen-Wache) : antraege / ln / sonstige_antraege — le vidage s'annonce (sans quoi le reset s'arrêtait à moitié)
    if (stabil(await sGet(k, null)) !== vorherRoh) mitDaten++; anzahl++;   // F9 : ce magasin portait des données, et elles sont parties
  } catch (e) { console.warn("[reset] " + k, e); fehlgeschlagen.push(k); } }
  const eintrag = { id: neueTechnischeId("admin-reset-"), sid: neueElementSid(), aktion: "dashboards_zurueckgesetzt", wer: String(wer || "Administrator"),
    grund: g, ts: new Date().toISOString(), bereiche: anzahl, mitDaten, backupAm: backup.erstelltAm,
    ...(ruf ? { ruf } : {}),
    ...(behalten ? { backupBehalten: true } : {}),
    ...(tabellenFehler ? { tabellenFehler } : {}), ...(fehlgeschlagen.length ? { fehlgeschlagen } : {}) };   // S041-2 ; EXT-26 3.5.5
  // Les protocoles font partie des contenus opérationnels demandés à vider —
  // MAIS la trace de CETTE remise à zéro doit survivre : sinon l'écran d'audit
  // reste vide et plus personne ne peut dire qui a effacé quoi, ni pourquoi.
  // (AUDIT 24.07, scénario Administrator : l'entrée était construite puis
  // jetée par le vidage qui la suivait.)
  await sSeriell(ADMIN_RESET_AUDIT_KEY, async () => { const a = await sGet(ADMIN_RESET_AUDIT_KEY, null); await sSet(ADMIN_RESET_AUDIT_KEY, [...(Array.isArray(a) ? a : auditVorher), eintrag]); });   // l-f12 (11.11) : relu AU MOMENT d'écrire, dans la file du magasin — la ligne d'un geste concurrent (autre onglet, second Administrator) n'est plus écrasée
  // 04.09.2026, ronde 7 — LA REMISE À ZÉRO DES TABLEAUX ÉTAIT MUETTE AU
  // VERLAUF (audit SZENARIEN, ligne 133 : « `dashboardsZuruecksetzen`
  // n'appelle jamais logEreignis, contrairement à `adminProtokolleLoeschen`
  // (backup.js:481) : le geste vit dans un audit à part rendu en
  // DiagnoseView.jsx:785-786 et n'apparaît PAS sur l'écran du Verlauf —
  // manque exactement ce que S95 exige »).
  //  CE QUE ÇA COÛTAIT : le geste vide TOUS les tableaux opérationnels — les
  //  Bewegungen du matériel, les Kostenpositionen, les Rechnungen, les
  //  Schulungen. Celui qui ouvre le Verlauf le lendemain voit des listes
  //  vides et RIEN qui dise que quelqu'un les a vidées. L'audit existe, mais
  //  il vit sur un autre écran, réservé au master : les deux boutons de la
  //  même carte effacent la même mémoire, et un seul le disait au journal.
  //  Écrit APRÈS le vidage — sinon la ligne partirait avec le reste, comme
  //  chez son voisin (l.512).
  try {
    await logEreignis({ domaene: "system", aktion: "dashboards_zurueckgesetzt",
      akteur: akteurPerson(wer) || akteurPerson(verlaufAkteur()) || "System",
      grund: eintrag.grund, ref: ADMIN_RESET_AUDIT_KEY,
      vorher: mitDaten + " Bereiche mit Daten", nachher: "zurückgesetzt",   // F9 : le chiffre MESURÉ, pas le nombre de passages
      details: { bereiche: anzahl, mitDaten, backup: AUTO_RESET_BACKUP_KEY,
        backupAm: backup.erstelltAm, backupBehalten: !!behalten,
        ...(tabellenFehler ? { tabellenFehler } : {}), ...(fehlgeschlagen.length ? { fehlgeschlagen } : {}) } });
  } catch { /* best effort — l'entrée d'audit ci-dessus reste la preuve */ }
  // 05.09.2026, S95 (« Der Knopf »Tabellen«: was er nimmt, was er niemals
  //  nimmt ») — LA REMISE À ZÉRO DES TABLEAUX NE SONNAIT CHEZ PERSONNE.
  //  CE QUI ÉTAIT MESURÉ : le tableau d'impact de S95 exige, ligne
  //  « Notifications », « cloche de reset chez chefin — 1 cloche ». Les DEUX
  //  gestes voisins sonnent déjà : le Werksreset (`modules/demo/global.js`,
  //  « la chefin répond de l'entreprise : le jour où la maison repart de
  //  zéro, elle ne l'apprend pas par un écran qu'elle n'ouvre pas ») et
  //  jusqu'au simple téléchargement d'une photo (`backupHerunterladen`,
  //  l.239-246, « Vollbackup erstellt »). Celui-ci — qui vide TOUS les
  //  tableaux opérationnels de la maison — était le seul muet. La chefin
  //  apprenait la disparition des Bewegungen, des Kostenpositionen, des
  //  Rechnungen et des Schulungen en ouvrant une liste vide, ou jamais :
  //  l'audit vit sur `DiagnoseView`, écran EXCLUSIF du master (roles.js :
  //  « diagnose » est absent de `chefin`), et le Verlauf ne se lit que si on
  //  pense à l'ouvrir.
  //  ÉCRIT APRÈS LE VIDAGE, pour la même raison que la ligne de Verlauf
  //  juste au-dessus : `state:notifv2` est dans `STATE_KEYS` — une cloche
  //  posée avant serait partie avec le reste.
  //  L'ID EST DÉRIVÉ de l'entrée d'audit (règle de la maison, cf. la cloche
  //  du Postfach : « une cloche par pièce, jamais deux ») : une réémission à
  //  l'identique rend l'entrée d'origine avec sa date de naissance.
  //  Best effort — une cloche cassée ne défait pas un reset déjà fait.
  await notifRueckzugNachziehen(notifVorher, "reset"); try {
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    await notificationsRepository.sende({
      id: "reset:" + eintrag.id,
      an: "dispo:chefin", typ: "dashboards_zurueckgesetzt", prioritaet: "hoch",
      titel: "Dashboards zurückgesetzt",
      text: `${eintrag.wer} — ${eintrag.grund} · ${mitDaten} Bereiche`,
      ziel: { view: "verlauf" } });
  } catch (e) { console.warn("[reset] Glocke", e); }
  if (fehlgeschlagen.length) throw new Error(`Zurücksetzen unvollständig: ${fehlgeschlagen.length} Bereich(e) nicht geschrieben (${fehlgeschlagen.join(", ")}). Alle anderen sind zurückgesetzt; das automatische Backup liegt vor. Bitte erneut ausführen.`); return eintrag;
}

export async function dashboardResetAudit() {
  const a = await sGet(ADMIN_RESET_AUDIT_KEY, []);
  return Array.isArray(a) ? a : [];
}

/** La dernière photo automatique, d'où qu'elle vienne : remise à zéro des
 *  tableaux OU Werksreset — la plus récente des deux fait foi, et dit sa
 *  source (R26 ⒟ : la photo du Werksreset n'avait aucun chemin de retour). */
export async function letztesResetBackup() {
  const [a, w] = await Promise.all([sGet(AUTO_RESET_BACKUP_KEY, null), sGet(WERKSRESET_BACKUP_KEY, null)]);
  const kandidaten = [[a, AUTO_RESET_BACKUP_KEY], [w, WERKSRESET_BACKUP_KEY]]
    .filter(([b]) => b && typeof b === "object")
    .sort((x, y) => String(y[0].erstelltAm || "").localeCompare(String(x[0].erstelltAm || "")));
  if (!kandidaten.length) return null;
  const [backup, quelle] = kandidaten[0];
  return { ...backup, quelle };
}

/** La photo prise juste avant la dernière restauration — ou `null`. */
/** La photo prise juste avant la dernière restauration — ou `null`.
 *
 *  25.09.2026 : elle rend L INDEX, pas la maison. L écran n a besoin que de la
 *  DATE (`erstelltAm`) pour rendre sa ligne ↩ et son bouton ; assembler ~265
 *  morceaux à chaque ouverture de la Diagnose serait payer la maison entière
 *  pour afficher un horodatage. Le retour, lui, prend `vorWiederherstellungVoll`.
 *  Les deux formes sont reconnues : `keys` (une seule ligne, avant ce jour) ou
 *  `teile` (les morceaux). */
export async function vorWiederherstellungBackup() {
  const b = await sGet(VOR_WIEDERHERSTELLUNG_KEY, null);
  if (!b || typeof b !== "object") return null;
  return (b.keys || Array.isArray(b.teile)) ? b : null;
}

/** S13 — LE FILET DE LA RÉOUVERTURE D'UN MOIS CLOS. Photographie la maison et
 *  la dépose sous `VOR_MONAT_OEFFNEN_KEY`, en nommant le mois, le motif et la
 *  personne : sans ces trois-là, un point de restauration daté ne dit pas de
 *  QUOI il est le retour.
 *
 *  Elle passe par `sicherungAblegen` comme ses trois sœurs : une photo plus
 *  pauvre n'écrase jamais une photo plus pleine (R26 ⒜⒝⒞) — le second clic
 *  d'un navigateur qui rame ne détruit pas le seul chemin de retour.
 *
 *  Elle NE TRACE PAS d'elle-même (`sammleBackup` sans `spur`) : c'est un filet
 *  automatique, pas la photo de quelqu'un — la ligne de Verlauf du geste est
 *  celle de la réouverture, et elle nomme cette photo par sa date. */
export async function monatOeffnenSicherung({ monat, grund = null, wer = null } = {}) {
  const bk = await h3FotoSicher((h3Notiz) => sammleBackup({ h3Notiz }), "Sicherung abgebrochen: Stand");   // R24-01 (M1.r24, 11.11) : une lecture tombée pendant la photo ARRÊTE le geste — une photo creuse, restaurée, viderait le magasin non lu
  const person = akteurPerson(wer) || null;
  const { backup, neu, behalten } = await sicherungAblegen(VOR_MONAT_OEFFNEN_KEY, {
    ...bk,
    anlass: "monat_oeffnen",
    monat: String(monat || "").trim() || null,
    grund: String(grund || "").trim() || null,
    wer: person,
  });
  return { backup, neu, behalten };
}

/** Le point de restauration posé avant la dernière réouverture d'un mois clos
 *  — ou `null`. */
export async function vorMonatOeffnenBackup() {
  const b = await sGet(VOR_MONAT_OEFFNEN_KEY, null);
  return (b && typeof b === "object" && b.keys) ? b : null;
}

/** ANNULER la dernière restauration. Motif obligatoire, comme tout geste de la
 *  maison qui touche l'ensemble des données : il entre au Verlauf universel,
 *  avec l'instant de la photo qu'on remet.
 *
 *  Elle re-photographie avant de remonter (`schnappschuss` reste vrai) : le
 *  geste est donc une BASCULE — on peut revenir sur son annulation. Ce qui ne
 *  se perd jamais, c'est l'un des deux états. */
export async function letzteWiederherstellungRueckgaengig({ wer, grund, rolle = null } = {}) {
  const g = String(grund || "").trim();
  if (!g) throw new Error("Grund ist Pflicht");
  // Le RETOUR prend le filet ENTIER (index plus morceaux), là où la carte se
  // contente de l index : c est ici, et ici seulement, qu on paie la maison.
  const unsicher = new Set(), backup = await vorWiederherstellungVoll(unsicher); if (unsicher.size) { const l = [...unsicher]; throw new Error(`Stand vor der Wiederherstellung nicht vollständig lesbar (${l.slice(0, 5).join(", ")}${l.length > 5 ? " …" : ""}) — es wurde nichts zurückgespielt.`); }   // l-f12 (11.11) : un morceau du filet dont la lecture tombe revenait null = « magasin vide » ; le retour le vidait
  if (!backup) throw new Error("Kein Stand vor einer Wiederherstellung vorhanden — es gibt nichts rückgängig zu machen.");
  // S041-4 — LE RETOUR ETAIT ANONYME. `backupWiederherstellen` prend `wer` et
  // s en sert pour le journal, pour la memoire du chemin de retour perdu
  // (`RUECKWEG_VERLOREN_KEY`) et pour les marques de divergence ; appele sans
  // lui, ces trois traces portaient `null` ou le repli « Wiederherstellung »,
  // alors que l appelant connait la personne.
  const r = await backupWiederherstellen(backup, { wer, rolle });
  try {
    await logEreignis({ domaene: "system", aktion: "backup_wiederherstellung_rueckgaengig",
      akteur: String(wer || "").trim() || null, grund: g,
      vorher: "wiederhergestellter Stand", nachher: "Stand vor der Wiederherstellung",
      details: { geschrieben: r.geschrieben, standVom: backup.erstelltAm || null } });
  } catch { /* best effort — le retour a déjà eu lieu */ }
  return r;
}

export async function letztesResetBackupWiederherstellen({ rolle = null } = {}) {
  const backup = await letztesResetBackup(); { const l = [AUTO_RESET_BACKUP_KEY, WERKSRESET_BACKUP_KEY].filter((k) => !frischGelesen(k)); if (l.length) throw new Error(`Wiederherstellung abgebrochen: Die automatische Sicherung war nicht lesbar (${l.join(", ")}) — es wurde nichts zurückgespielt.`); }   // l-f12 (11.11) : « la plus récente des deux fait foi » — si SA lecture tombe, on ne restaure pas l'autre à sa place
  if (!backup) throw new Error("Keine automatische Sicherung vorhanden — weder von einer Zurücksetzung noch vom Werksreset.");
  return backupWiederherstellen(backup, { rolle });
}

/** Pouvoir admin explicite : efface les journaux/protocoles sans toucher aux
 * Stammdaten, réglages ou Einsatzplanung.
 * R26 ⒫⒬ (02.09) : cette fonction ne prenait AUCUNE sauvegarde — son
 * commentaire décrivait celle d'une autre fonction — et n'écrivait rien
 * nulle part. Elle photographie d'abord (même filet que la remise à zéro,
 * même règle : une photo du vide n'écrase pas une photo pleine), et laisse
 * une entrée d'audit, la seule qui reste après le vidage.
 * R26 ⒬ (03.09) : …et l'acte d'effacement OUVRE le journal neuf, comme le
 * Werksreset ouvre le sien (modules/demo/global.js, « l'acte fondateur »). */
export async function adminProtokolleLoeschen({ wer, grund, rolle = null, clientRequestId = null } = {}) {
  // 17.10.2026 (train 4, W1) — le droit AVANT le motif : un appelant sans
  // droit n'apprend pas ce que la porte exige (meme garde que ses voisines).
  nurMaster(rolle);
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : LE MOTIF EST OBLIGATOIRE, BLANCS
  // COMPRIS, comme chez le voisin `dashboardsZuruecksetzen` (l.288-289).
  // Ce qui est remplacé : `grund: String(grund || "").trim() || null` — le
  // motif était FACULTATIF et l'écran ne le demandait même pas. Mesuré sur le
  // banc : après un clic, l'audit portait `grund: null` et personne ne pouvait
  // dire POURQUOI les journaux avaient disparu. Les deux boutons de la même
  // carte effacent la même mémoire ; ils exigent désormais la même phrase.
  // Le refus est jeté AVANT la photo : un geste refusé ne bouge rien.
  const g = String(grund || "").trim();
  if (!g) throw new Error("Grund ist Pflicht");
  // 18.10.2026 · train 4 — LE MÊME EFFACEMENT NE S'AUDITE PAS DEUX FOIS. Le
  // rejeu (double clic, F5) du même geste repassait toute la purge et posait
  // une SECONDE entrée d'audit « protokolle_geloescht » pour un seul acte
  // humain (mesuré au banc : state:admin_reset_audit grandit au rejeu). La
  // clef du formulaire tranche (l'idiome de la maison, règle 19) : la même
  // clef sur la dernière entrée est le même geste, on rend l'acte déjà fait.
  // Un appelant sans clef garde le comportement d'hier.
  const ruf = String(clientRequestId || "").trim() || null;
  if (ruf) {
    const audit = await dashboardResetAudit();
    const letzte = [...audit].reverse().find((x) => x && x.ruf === ruf && x.aktion === "protokolle_geloescht");   // LOT C (B7) : idem
    if (letzte && letzte.ruf === ruf && letzte.aktion === "protokolle_geloescht")
      return { geloescht: true, eintrag: letzte, unveraendert: true };
  }
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : L'AUDIT NOMME LA PERSONNE, JAMAIS
  // « Administrator » PAR DÉFAUT. Ce qui est remplacé : `String(wer ||
  // "Administrator")`. « Administrator » est un RÔLE — le n°159 l'a compté
  // 100 fois dans la case « qui » d'un journal de 310 entrées où 64 seulement
  // nommaient quelqu'un. La garde existe déjà dans la maison : `akteurPerson`
  // efface ce qui n'est pas une personne (rôle, objet, identifiant brut) et
  // `verlaufAkteur()` porte l'acteur de session. On l'emploie ici pour que
  // l'écran d'AUDIT et l'écran du VERLAUF nomment le même être humain.
  // CHOIX SECONDAIRE, le plus prudent (non tranché) : quand aucun nom n'est
  // connu, on écrit « System » — le mot que la maison emploie déjà pour dire
  // « personne ne s'est nommé » (verlauf.js l.122). On ne refuse pas le geste
  // à un compte sans nom (ce serait retirer un droit en silence) et on
  // n'invente aucun être humain : la case dit franchement qu'elle est vide.
  const person = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null;
  const { backup, behalten } = await sicherungAblegen(AUTO_RESET_BACKUP_KEY, await h3FotoSicher((h3Notiz) => sammleBackup({ h3Notiz }), "Löschen abgebrochen: Stand"));   // R24-01 (M1.r24, 11.11) : une lecture tombée pendant la photo ARRÊTE le geste — une photo creuse, restaurée, viderait le magasin non lu
  // Q48 · 02.09.2026 — décision de Proprietaire, les 245 : l'AUDIT DES REMISES À
  // ZÉRO survit à l'effacement des protocoles. Ce qui est remplacé : le
  // `await sSet(ADMIN_RESET_AUDIT_KEY, [])` de cette fonction, justifié
  // jusqu'ici par le Wortlaut n°41 (« même les Protokolle » du jeu de test).
  // Les journaux d'exploitation partent ; la trace de QUI a remis l'app à
  // zéro et POURQUOI reste — c'est exactement ce que l'audit du 24.07 avait
  // fait survivre au vidage dans `dashboardsZuruecksetzen` (l.245-248), et
  // RESET-SEPTEMBER.md le dit : « un journal qu'on efface ne prouve plus rien ».
  const auditVorher = await dashboardResetAudit();
  // JOSAN-V2-R11 — LA GARDE PARLAIT APRES LE MENAGE.
  // Les deux refus « journal a moitie vide » vivaient APRES le vidage de
  // `state:eventlog` et `state:eventlog_archiv` : quand ils partaient, une
  // partie du journal etait deja effacee, et le `throw` emportait en plus
  // l'entree d'audit et la ligne de Verlauf. Un refus qui a deja detruit n'est
  // pas un refus. Les deux lectures et les deux controles passent donc AVANT
  // la premiere ecriture : ou tout part, ou rien ne part.
  const archiv = await archivScheiben();
  if (archiv.abgeschnitten) {
    throw new Error("Löschen abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze "   // F12b : en effacer une partie laisserait un journal à moitié vide sans le dire
      + "des Servers (" + archiv.zeilen.length + " Tagesabschnitte gelesen) — "
      + "es wurde nichts gelöscht.");
  }
  const live = await liveScheiben();
  if (live.abgeschnitten) {
    throw new Error("Löschen abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze "   // F12b
      + "des Servers ("
      + live.zeilen.length + " Tagesabschnitte gelesen) — "
      + "es wurde nichts gelöscht.");
  }
  const zaehleEintraege = (v) => (Array.isArray(v) ? v.length : 0); let geloeschteEintraege = zaehleEintraege(await sGet("state:eventlog", [])) + zaehleEintraege(await sGet("state:eventlog_archiv", [])); await sSet("state:eventlog", []);   // F9 (Befund 09) : les entrées effacées se comptent AVANT le vidage, par les mêmes portes que l'app (fenêtre vive, archive, tranches et anciennes clefs) — après, il n'y a plus rien à compter. C'est ce chiffre que porte la cloche de la chefin : ce qui a DISPARU, jamais un plafond ni un arrondi.
  await sSet("state:eventlog_archiv", []);
  // 08.10.2026 · clause 480 — ET LES TRANCHES DE JOUR, SINON L'EFFACEMENT
  // MENT. Depuis que l'archive s'écrit par tranches (`verlauf.js`), vider la
  // seule ancienne clef laisserait debout tout ce qui a été journalisé depuis
  // le 08.10 : l'écran d'historique se rouvrirait plein après un geste qui
  // promet le vide. Le compteur repart à zéro avec elles, sinon le seuil
  // d'alerte se croirait déjà franchi sur une archive désormais vide.
  // Ce geste reste celui qu'il était : un effacement DEMANDÉ par un
  // administrateur, avec son motif, après une sauvegarde, et tracé juste en
  // dessous. Ce n'est pas une purge d'ancienneté — la maison n'en fait pas.
  {
    geloeschteEintraege += archiv.zeilen.reduce((n, z) => n + zaehleEintraege(z.wert), 0); for (const z of archiv.zeilen) await sSet(z.key, []);   // F9 : les tranches d'archive comptent aussi
    await sSet(EVENTLOG_ARCHIV_STAND_KEY, { anzahl: 0, stand: new Date().toISOString() });
    // n°484 — ET LES TRANCHES DE LA FENÊTRE VIVE, sinon l'effacement ment de
    // la même façon : l'écran d'historique se rouvrirait plein après un geste
    // qui promet le vide. Le compteur repart à zéro avec elles.
    geloeschteEintraege += live.zeilen.reduce((n, z) => n + zaehleEintraege(z.wert), 0); for (const z of live.zeilen) await sSet(z.key, []);   // F9 : et les tranches de la fenêtre vive
    await sSet(EVENTLOG_STAND_KEY, { anzahl: 0, stand: new Date().toISOString() });
  }
  await sSeriell("state:material", async () => { const m = await sGet("state:material", {}); // 27.10.2026 · audit material n°13 — DANS la file du magasin, relu dedans : une Ausgabe en vol n'est plus écrasée, et ne défait plus la purge
    await sSet("state:material", { ...(m || {}), audit: [] }); });
  const eintrag = { id: neueTechnischeId("admin-protokolle-"), sid: neueElementSid(), aktion: "protokolle_geloescht", wer: person || "System",
    grund: g, ts: new Date().toISOString(), backupAm: backup.erstelltAm,
    ...(ruf ? { ruf } : {}),
    ...(behalten ? { backupBehalten: true } : {}) };
  await sSeriell(ADMIN_RESET_AUDIT_KEY, async () => { const a = await sGet(ADMIN_RESET_AUDIT_KEY, null); await sSet(ADMIN_RESET_AUDIT_KEY, [...(Array.isArray(a) ? a : auditVorher), eintrag]); });   // l-f12 (11.11) : relu AU MOMENT d'écrire, dans la file du magasin — la ligne d'un geste concurrent (autre onglet, second Administrator) n'est plus écrasée
  // R26 ⒬ · 03.09.2026, agents — L'EFFACEMENT DU JOURNAL ÉTAIT MUET.
  //  Mesuré : après `adminProtokolleLoeschen()`, `state:eventlog` vaut `[]` et
  //  l'écran d'historique s'ouvre VIDE ET INNOCENT — rien n'y dit que
  //  quelqu'un vient de l'effacer, ni qui, ni quand. L'audit ci-dessus vit sur
  //  un AUTRE écran (`state:admin_reset_audit`) : celui qui ouvre le Verlauf
  //  ne le voit pas. Le Werksreset, lui, écrit son acte fondateur juste après
  //  son ménage. Même geste ici : la PREMIÈRE entrée du journal neuf est celle
  //  de son effacement. RESET-SEPTEMBER.md : « un journal qu'on efface ne
  //  prouve plus rien ». Écrit APRÈS le vidage, sinon il partirait avec.
  try {
    await logEreignis({ domaene: "system", aktion: "protokolle_geloescht", akteur: wer,
      grund: eintrag.grund, ref: ADMIN_RESET_AUDIT_KEY,
      details: { backup: AUTO_RESET_BACKUP_KEY, backupAm: backup.erstelltAm, backupBehalten: !!behalten } });
  } catch { /* best effort — l'entrée d'audit ci-dessus reste la preuve */ }
  try { const { notificationsRepository } = await import("../modules/notifications/repository.js"); await notificationsRepository.sende({ id: "protokolle:" + eintrag.id, an: "dispo:chefin", typ: "protokolle_geloescht", prioritaet: "hoch", titel: "Protokolle gelöscht", text: `${eintrag.wer} — ${eintrag.grund} · ${geloeschteEintraege} Einträge`, ziel: { view: "verlauf" } }); } catch (e) { console.warn("[protokolle] Glocke", e); }   /* F9 (Befund 09, K4 → M4, klasse A « silence ») — L'EFFACEMENT DES JOURNAUX NE SONNAIT CHEZ PERSONNE, alors que la carte voisine du même écran Diagnose sonne (l.1206-1214) : les deux boutons effacent la même mémoire opérationnelle. La chefin apprenait la disparition du journal en ouvrant un écran VIDE ET INNOCENT, ou jamais — DiagnoseView est exclusif du master. Écrit APRÈS le vidage : state:notifv2 est dans STATE_KEYS. L'id dérive de l'entrée d'audit (une cloche par pièce, jamais deux). Best effort : une cloche cassée ne défait pas un effacement déjà fait. */ return { geloescht: true, eintrag };
}

const istKlarObjekt = (v) => v != null && typeof v === "object" && !Array.isArray(v);

// ============================================================
//  03.09.2026, agents (R26 · A5 « les bords » / transversal INTÉGRITÉ) —
//  LA PORTE NE REGARDAIT QUE L'ENVELOPPE, JAMAIS LA FORME DU CONTENU.
//
//  Ce qui est complété : `backupPruefen` vérifiait `app`, `typ`, `version`,
//  `welt` et que `keys` soit un objet — puis `backupWiederherstellen`
//  écrivait CHAQUE valeur de `keys` VERBATIM dans le KV. Une photo fabriquée
//  à la main, portant le bon numéro de version, installait donc n'importe
//  quoi sous n'importe quelle clé : `state:verwaltung = "kaputt"`,
//  `state:verwaltung.urlaubKonto = []`, `plan:index = {}`.
//
//  MESURÉ sur le banc (`agenten-axe-r26-a5-form-der-photo.test.js`) : après
//  une telle restauration, `sGet("state:verwaltung")` rendait la chaîne, et
//  le premier lecteur de l'app (`s.maDokumente.filter(...)`,
//  `Object.entries(s.urlaubKonto)`) casse au boot suivant — écran blanc,
//  et le toast avait déjà dit « ✓ Wiederhergestellt ».
//
//  LA GARDE : la maison connaît déjà la FORME VIDE de chacune de ses clés
//  (`RESET_DEFAULTS`, écrit pour la même raison : « ne jamais enregistrer
//  `null` — plusieurs vues font .filter/.map »). On s'en sert comme d'un
//  gabarit : là où la maison attend une LISTE, la photo doit porter une
//  liste ; là où elle attend un OBJET, un objet — au premier niveau et au
//  second (les magasins mixtes : `urlaubKonto`, `maDokumente`, `fahrzeuge`…).
//  Ce que la garde NE fait PAS : juger les VALEURS. Un `anspruch: 9999` est
//  une donnée d'entreprise, pas une forme — le refuser serait retirer à
//  l'administrateur le droit de restaurer sa propre photo.
//  Les clés hors gabarit (blobs `file:`/`chat:konv:`/`foto:`, les
//  `ZUSATZ_BACKUP_KEYS` dont la maison n'écrit pas de forme vide) passent :
//  on ne refuse jamais sur une forme qu'on n'a pas écrite quelque part.
// ============================================================
/** La forme attendue d'une clé du KV, d'après le gabarit des formes vides.
 *  Rend "liste", "objekt" ou null (forme inconnue de la maison). */
export function erwarteteForm(k) {
  if (k === "plan:index" || k === "state:chatindex" || k === "state:fileindex") return "liste";
  if (k === "app:stammdaten" || k === "app:ui" || k.startsWith("plan:week:")) return "objekt";
  if (Object.prototype.hasOwnProperty.call(RESET_DEFAULTS, k))
    return Array.isArray(RESET_DEFAULTS[k]) ? "liste" : "objekt";
  return null;
}

/** Le premier défaut de FORME d'une photo, dit en clair — ou null. */
export function backupFormFehler(keys) {
  const nenn = (f) => (f === "liste" ? "Liste" : "Objekt");
  for (const [k, v] of Object.entries(keys || {})) {
    if (v == null) continue;                       // absent de la photo : traité ailleurs
    const form = erwarteteForm(k);
    if (!form) continue;
    const ok = form === "liste" ? Array.isArray(v) : istKlarObjekt(v);
    if (!ok) return `Backup beschädigt: „${k}“ hat die falsche Form (erwartet: ${nenn(form)}).`;
    // Second niveau — les magasins mixtes, ceux dont un champ porte une
    // liste ou un objet que les écrans parcourent directement.
    const gabarit = RESET_DEFAULTS[k];
    if (form !== "objekt" || !istKlarObjekt(gabarit)) continue;
    for (const [feld, leer] of Object.entries(gabarit)) {
      const soll = Array.isArray(leer) ? "liste" : (istKlarObjekt(leer) ? "objekt" : null);
      if (!soll) continue;                         // champ scalaire du gabarit : pas de forme à tenir
      const w = v[feld];
      if (w == null) continue;                     // champ absent : la vue retombe sur sa forme vide
      const okF = soll === "liste" ? Array.isArray(w) : istKlarObjekt(w);
      if (!okF) return `Backup beschädigt: „${k}.${feld}“ hat die falsche Form (erwartet: ${nenn(soll)}).`;
    }
  }
  return null;
}

/** Valide qu'un objet est bien un backup Josan exploitable. */
export function backupPruefen(obj, { leerVerbieten = false } = {}) {
  if (!obj || typeof obj !== "object") return "Ungültige Datei (kein JSON-Objekt).";
  if (obj.app !== "josan-cockpit" || obj.typ !== "backup") return "Keine Josan-Backup-Datei.";
  if (!obj.keys || typeof obj.keys !== "object" || Array.isArray(obj.keys)) return "Backup ohne Daten (keys fehlt oder hat die falsche Form).";
  // Q04 / R26 ⒭ (02.09) : la version était écrite dans chaque fichier et jamais
  // relue. Une photo d'un autre format (les taux horaires avant le n°370, les
  // clés sœurs d'Unterkunft) ou d'un format FUTUR entrait sans un mot.
  if (obj.version == null) return "Backup ohne Versionsnummer — keine Josan-Backup-Datei dieses Formats.";
  if (+obj.version !== BACKUP_VERSION) return `Backup-Version ${obj.version}, erwartet ${BACKUP_VERSION} — diese Datei stammt aus einem anderen Stand der App.`;
  // Q43 (02.09) : une photo de la DÉMO ne rentre pas dans le réel.
  if (obj.welt === "demo" && aktuelleWelt() !== "demo")
    return "Diese Sicherung stammt aus der DEMO — sie darf nicht in die echte Welt zurück.";
  // 03.09.2026, agents (R26 · A5) : …et la FORME de ce que la photo porte.
  const formFehler = backupFormFehler(obj.keys);
  if (formFehler) return formFehler;
  // ============================================================
  //  04.09.2026, ronde ABC — UNE PHOTO DU VIDE NE SE RESTAURE PAS (liste B,
  //  bloc « Argent » : « Aus Datei wiederherstellen ne refuse pas une photo
  //  vide — backupPruefen ne pèse rien »).
  //
  //  CE QUI ÉTAIT MESURÉ. La maison sait DÉJÀ peser une photo : `backupGewicht`
  //  existe depuis le 03.09 et sert au filet du second clic (« la plus pleine
  //  reste », R26 ⒜⒝⒞). Mais la porte d'entrée manuelle, elle, ne pesait rien :
  //  un fichier bien formé et parfaitement VIDE — la sauvegarde prise juste
  //  après un Werksreset, celle d'une session de démo qu'on vient de vider,
  //  celle d'un onglet qui n'avait rien chargé — passait toutes les
  //  vérifications, et `backupWiederherstellen` REMETTAIT À VIDE tous les
  //  magasins du périmètre (la règle SPEICHER ⑭ : « ce qui est vide dans la
  //  photo est remis à vide »). Le toast disait alors « ✓ Wiederhergestellt »
  //  et l'entreprise avait disparu. C'est exactement l'accident contre lequel
  //  le filet automatique protège d'un côté, et que la porte manuelle laissait
  //  entrer de l'autre.
  //
  //  LE REFUS EST NOMMÉ : il dit que le fichier est vide, pas « invalide » —
  //  celui qui l'a sous les yeux doit pouvoir aller chercher le bon. Et il ne
  //  juge QUE le zéro absolu : une petite entreprise, une photo maigre, une
  //  restauration partielle voulue restent le droit de l'administrateur.
  //
  //  IL NE VAUT QUE POUR LA PORTE MANUELLE (`leerVerbieten`), ET C'EST VOULU.
  //  Trois chemins de retour de la maison restaurent une photo que l'app a
  //  prise ELLE-MÊME : le filet du reset, celui du Werksreset, et surtout
  //  l'ANNULATION d'une restauration — dont la doctrine dit en toutes lettres
  //  « l'annulation doit ramener l'instant d'AVANT, fût-il plus maigre »
  //  (l.679 ci-dessus). Un monde légitimement vide — une entreprise qui vient
  //  de sortir d'usine, une démo qu'on remet à zéro — est un état comme un
  //  autre ; refuser d'y revenir enlèverait à l'administrateur son chemin de
  //  retour au nom de sa protection. Le danger n'est pas le vide : c'est le
  //  FICHIER INCONNU que quelqu'un ouvre depuis son disque en croyant y
  //  retrouver son entreprise. C'est là, et là seulement, que la porte pèse.
  // ============================================================
  if (leerVerbieten && backupGewicht(obj) === 0)
    return "Diese Sicherung ist LEER (kein einziger Datensatz) — sie würde alle Bereiche leeren. Bitte die richtige Datei wählen.";
  return null;
}

// ============================================================
//  05.09.2026, correcteur — LE REFUS PARTAIT SANS LAISSER DE LIGNE
//  (scénario S93, « Kein Foto der Demo kommt je ins Echte » ; signature
//  d'échec écrite dans le scénario : « aucune trace des refus dans le
//  Verlauf », impact attendu « Verlauf : 5 lignes — 2 backups, 3 refus »).
//
//  CE QUI ÉTAIT MESURÉ. Les gestes qui ABOUTISSENT laissent tous leur ligne :
//  `backup_erstellt` (la photo qui sort), `backup_wiederhergestellt` (la photo
//  qui rentre), et même la coupure au milieu d'une restauration
//  (`…_abgebrochen`). Le REFUS, lui, n'en laissait aucune : `backupPruefen`
//  rendait une phrase, `DiagnoseView` la posait dans un toast, et le toast
//  s'éteignait. Or c'est précisément le refus qui doit se relire après coup —
//  quelqu'un a présenté à la porte d'entrée de la maison un fichier venu de la
//  DÉMO, d'un autre format, ou vide, et plus rien nulle part ne disait qu'il
//  l'avait tenté, ni qui, ni combien de fois. Le bord du scénario (« Proprietaire
//  retente le même refus deux fois ») ne se voyait pas davantage.
//
//  CE QUE ÇA FAIT, ET CE QUE ÇA NE FAIT PAS. La trace ne REFUSE rien et ne
//  répare rien : le refus est déjà rendu par `backupPruefen`, il reste entier
//  et intact. Elle nomme le geste (`backup_wiederherstellung_abgelehnt`,
//  domaine `system`), porte le motif EXACT dans `grund` — la colonne que
//  `VerlaufView` affiche en clair (« 💬 … ») — et emporte dans `details` ce
//  que le fichier prétendait être (son monde, sa version, son poids, sa date)
//  pour qu'on puisse dire APRÈS COUP de quelle photo il s'agissait. Elle ne
//  sonne AUCUNE cloche : la cloche de la chefin répond de la donnée qui SORT
//  (`backupSpur`) ou qui RENTRE (`wiederherstellungGlocke`) ; un fichier
//  refusé n'a rien fait sortir ni entrer.
//
//  ELLE N'ÉCRIT AUCUNE DONNÉE DE LA MAISON — c'est la cellule « Speicher :
//  0 écriture pendant les 3 refus » du même scénario. Une ligne de journal,
//  et rien d'autre. Best-effort comme ses sœurs : un journal cassé ne
//  transforme pas un refus en panne.
// ============================================================
/** La trace d'un refus de restauration : la ligne que le toast ne laissait pas.
 *  `grund` — le motif rendu par `backupPruefen` (ou la phrase du JSON illisible).
 *  `obj` — le fichier présenté, s'il a pu être lu ; sert à dire ce qu'il portait.
 *  Rend ce qui a été écrit, ou `null` s'il n'y avait aucun motif à écrire. */
export async function backupAbgelehnt({ grund, datei = null, wer = null, obj = null } = {}) {
  const motiv = String(grund || "").trim();
  if (!motiv) return null;                      // pas de motif : rien à raconter
  const person = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null;
  const photo = obj && typeof obj === "object" && !Array.isArray(obj) ? obj : null;
  const details = {
    grund: motiv,
    datei: datei ? String(datei) : null,
    welt: (photo && photo.welt) || null,
    version: photo && photo.version != null ? photo.version : null,
    // le poids réel de ce qu'on a voulu faire entrer : `0` dit « photo du
    // vide », `-1` dit « ce n'était même pas une photo »
    gewicht: photo ? backupGewicht(photo) : -1,
    erstelltAm: (photo && photo.erstelltAm) || null,
  };
  try {
    // `wer` part BRUT, comme chez `adminProtokolleLoeschen` : c'est
    // `logEreignis` qui sépare la PERSONNE du RÔLE (n°159, verlauf.js l.121-124).
    // Le filtrer ici ferait perdre la colonne `rolle` — « Administrator » ne
    // deviendrait pas un auteur, il disparaîtrait tout court.
    await logEreignis({ domaene: "system", aktion: "backup_wiederherstellung_abgelehnt",
      akteur: (wer != null && String(wer).trim()) ? wer : verlaufAkteur(),
      grund: motiv, details });
  } catch { /* best effort — le refus a déjà eu lieu, il tient sans sa ligne */ }
  return { akteur: person, grund: motiv, details };
}

/** Les blobs d'abord, leurs index ensuite, l'index du plan en dernier : un
 *  lecteur qui arrive au milieu ne trouve jamais une référence morte. */
const schreibOrdnung = (k) => {
  if (k.startsWith("file:") || k.startsWith("chat:konv:") || k.startsWith("foto:") || k.startsWith("projektierung:dossier:")) return 0;
  if (k === "state:fileindex" || k === "state:chatindex" || k === "state:projektierung_index") return 2;
  if (k.startsWith("plan:week:")) return 3;
  if (k === "plan:index") return 4;
  return 1;
};

/** Réinjecte un backup dans le KV et REND L'ÉTAT DE LA PHOTO.
 *
 *  SPEICHER ⑭ / R26 ⒤⒥ (02.09) : « ne pas écraser avec du vide » sautait tout
 *  magasin vide au moment de la photo — ce qui était né APRÈS survivait, et le
 *  résultat n'était l'état d'aucun instant. Désormais un magasin du périmètre
 *  qui est vide dans la photo est REMIS à vide, et une semaine absente de
 *  l'index restauré est retirée.
 *  SPEICHER ⑯ / R26 ⒣ : les blobs s'écrivent avant leurs index, et une
 *  restauration coupée jette une erreur qui dit combien a été écrit, sur quelle
 *  clé elle a cassé et ce qui reste — l'appelant peut reprendre ou revenir. */
/** Les motifs des marques de divergence. Hors des objets d'appel, pour que le
 *  banc de traduction ne les prenne pas pour des libellés d'écran. */
const MOTIF_PHOTO_SANS_TABLES = "Die Sicherung enthielt keine Tabellen: Der Speicher steht wieder auf dem Stand der Sicherung, die Tabellen sind auf dem späteren Stand geblieben.";   // F12c : lu à l'écran de la Diagnose — allemand, comme le motif de la cascade (04.11)
const MOTIF_TABLES_REFUSEES = "Die Wiederherstellung hat die Tabellen nicht erreicht: ";

export async function backupWiederherstellen(obj, { schnappschuss = true, wer = null, rolle = null, ohneRueckweg = false, monateBestaetigt = false } = {}) {   // H3 (06.11.2026) : `ohneRueckweg`, fin du fichier
  // 17.10.2026 (train 4, W1) — le geste le plus lourd du fichier demande le
  // droit a chaque appel, avant meme de juger la photo.
  nurMaster(rolle);
  const fehler = backupPruefen(obj);
  if (fehler) throw new Error(fehler); const t25Bestaetigt = await t25Tor.monateVorher(obj, monateBestaetigt);   // T25 v3 (12.11, propriétaire 13:55Z) : AVANT toute écriture, la liste des mois rouverts et des Freigaben retirées ; sans OUI, on s'arrête (fin du fichier)
  // 04.09.2026, agents (audit ENTSCHEIDUNGEN — « seul recours = backup global,
  // DiagnoseView.jsx:769 » ; SZENARIEN S39) — UNE RESTAURATION S'ANNULE.
  // Elle écrasait TOUTE l'application et rechargeait la page : si la photo
  // était la mauvaise (le mauvais jour, le mauvais poste), il n'existait plus
  // aucun chemin de retour — l'état d'avant n'était nulle part. La maison
  // photographie déjà avant une remise à zéro (`dashboardsZuruecksetzen`) et
  // avant un Werksreset ; le geste le plus lourd des trois ne le faisait pas.
  // Il le fait maintenant, et `letzteWiederherstellungRueckgaengig()` remonte.
  // Ici on écrit SANS passer par `sicherungAblegen` : sa règle « une photo
  // plus légère n'écrase pas une plus lourde » protège une sauvegarde de
  // secours, mais elle rendrait cet instantané-ci FAUX — l'annulation doit
  // ramener l'instant d'AVANT, fût-il plus maigre, pas un instant plus ancien.
  let rueckwegVerloren = null;
  if (schnappschuss) {
    try {
      // S041-5 — LE FILET NE PORTAIT QUE LE MAGASIN. Sans
      // `tabellenSicherungId`, `letzteWiederherstellungRueckgaengig` rend le
      // magasin d avant devant les tables d apres — le monde a deux etages
      // contradictoires que la note du dessous decrit, et la marque de
      // divergence tombe (l.1883ff) sans que rien n ait pu l eviter. Le geste
      // le plus lourd de la maison photographie donc les DEUX etages, comme
      // `dashboardsZuruecksetzen` le fait depuis le 12.09.
      const filet = await h3FotoSicher((h3Notiz) => sammleBackup({ h3Notiz }));   // H3 · tours 3-6 (fin du fichier) : une lecture tombée PENDANT la photo d'avant = pas de filet
      const fotoVor = await tabellenFotografieren({
        art: "vor_wiederherstellung", wer, quelle: "backup_wiederherstellen",
      });
      if (fotoVor && fotoVor.sicherungId) filet.tabellenSicherungId = fotoVor.sicherungId;
      else if (fotoVor && fotoVor.fehler) filet.tabellenFehler = String(fotoVor.fehler);
      await vorWiederherstellungAblegen(filet);
      // Le filet est posé : un motif d'échec d'avant n'a plus rien à dire. On
      // n'écrit que s'il y en avait un (même retenue que la coupure S94).
      try { if (await sGet(RUECKWEG_VERLOREN_KEY, null)) await sSet(RUECKWEG_VERLOREN_KEY, null); }
      catch { /* best effort */ }
    } catch (e) {
      const grund = String((e && e.message) || e).slice(0, 300);
      rueckwegVerloren = grund;
      console.warn("[backup] Schnappschuss vor der Wiederherstellung", e);
      // H3 (06.11.2026) — la mémoire de la perte ne s'écrit plus ICI : la
      // restauration s'arrête d'abord (plus bas, `h3OhneRueckweg`), et ne
      // laisse une marque de perte que si elle passe vraiment, sur la seconde
      // confirmation (`ohneRueckweg`). Un geste arrêté n'a rien perdu.
      // (La mémoire puis la ligne, best-effort, comme avant.)
      // ET PAS SA LIGNE DE VERLAUF ICI. Le banc l'a montré tout de suite : une
      // ligne écrite AVANT le plan est écrasée par le journal de la photo,
      // quelques instants plus tard — c'est la doctrine de S94, « ce qui est né
      // après la photo part », et c'est pourquoi la ligne de la restauration
      // elle-même s'écrit APRÈS les clés. Celle-ci suit la même règle : elle
      // part avec `backup_wiederhergestellt`, plus bas. La MÉMOIRE, elle, vit
      // hors de la photo et n'a pas ce souci.
    }
  }
  if (rueckwegVerloren) await h3OhneRueckweg(rueckwegVerloren, { ohneRueckweg, wer });   /* H3 : sans filet, arrêt AVANT la première écriture */ const keys = obj.keys || {}; const notifVorher = await notifVorherLesen(); const ohneKopie = await kvAusGlocke();   /* K4-NOTIF-KV-AUS */   // W2 27.10 : voir notifRueckzugNachziehen
  // Décision n°24 (S39) — CE QUE CETTE RESTAURATION VA DÉFAIRE, retenu AVANT
  // que le journal de la photo n'écrase celui d'aujourd'hui. La liste voyage
  // ensuite dans la ligne du geste, écrite après le plan (voir plus bas).
  // Best effort : une lecture du journal qui tombe ne fait pas tomber une
  // restauration — mais on le DIT, on ne l'avale pas.
  let zuWiederholen = [];
  try { zuWiederholen = loeschungenNachDerPhoto(await sGet(EVENTLOG_KEY, []), keys[EVENTLOG_KEY]); }
  catch (e) { console.warn("[backup] Löschungen seit der Momentaufnahme nicht lesbar", e); }
  const neuerIndex = Array.isArray(keys["plan:index"]) ? keys["plan:index"] : [];
  // Les semaines d'AUJOURD'HUI qui ne sont pas dans la photo : elles partent.
  const alterIndex = await sGet("plan:index", []);
  const wegfallende = !Array.isArray(keys["plan:index"]) ? [] : (Array.isArray(alterIndex) ? alterIndex : []).filter((t) => !neuerIndex.includes(t));   // R24-02 (M1.r24, 11.11) : sans plan:index dans la photo (photo partielle, lecture tombée), aucune semaine n'est touchée — « elle ne devine rien »

  const plan = []; const { projiziert, uebersprungen } = projektionUeberspringen(obj, keys); const geschuetzt = Object.keys(keys).filter(nieAusDerPhoto).sort();   // r35 : une part ne s'écrit pas (fin du fichier) · l-f12 : `geschuetzt` — ce qu'une photo ne réécrit jamais (fin du fichier, `nieAusDerPhoto`)
  for (const [k, v] of Object.entries(keys)) {
    if (k === "plan:index" || projiziert.has(k) || nieAusDerPhoto(k)) continue;
    if (v == null) {
      // vide dans la photo : les magasins du périmètre repartent à vide, le
      // reste (blobs, semaines non listées) n'existe simplement pas
      if (BACKUP_KEYS.includes(k)) plan.push([k, STATE_KEYS.includes(k) ? resetDefault(k) : null]);
      continue;
    }
    plan.push([k, v]);
  }
  for (const t of wegfallende) plan.push(["plan:week:" + t, null]);
  // 08.10.2026 · clause 480 — LES TRANCHES DU JOURNAL QUI N'ÉTAIENT PAS DANS
  // LA PHOTO. Même raisonnement que les semaines « wegfallende » juste au
  // dessus. Tant que l'archive vivait dans UNE clef, la restauration la
  // remplaçait d'un bloc et ce qui était plus récent que la photo partait
  // avec. En tranches, une tranche née APRÈS la photo n'est nommée nulle part
  // dans la photo : sans cette passe elle survivrait, et l'archive restaurée
  // porterait des entrées postérieures à l'instant qu'elle prétend rendre.
  // On les VIDE, on ne les détruit pas : une clef remise à `[]` se lit « ce
  // jour n'a rien », qui est le fait, là où `null` dirait « je ne sais pas ».
  try {
    const { zeilen, abgeschnitten } = await archivScheiben();
    if (abgeschnitten) {
      console.warn("[backup] tranches du journal archivé au-delà du plafond de "
        + "lecture : certaines ne seront pas remises à l'état de la photo");
    }
    for (const z of zeilen) if (!(z.key in keys)) plan.push([z.key, []]);
    // n°484 : et celles de la fenêtre vive, même raisonnement.
    const live = await liveScheiben();
    if (live.abgeschnitten) {
      console.warn("[backup] tranches de la fenêtre vive au-delà du plafond de "
        + "lecture : certaines ne seront pas remises à l'état de la photo");
    }
    for (const z of live.zeilen) if (!(z.key in keys)) plan.push([z.key, []]);
  } catch (e) {
    console.warn("[backup] tranches du journal archivé non lues ; "
      + "celles qui sont postérieures à la photo restent en place", e);
  }
  if ("plan:index" in keys) plan.push(["plan:index", neuerIndex]);
  plan.sort((a, b) => schreibOrdnung(a[0]) - schreibOrdnung(b[0]));

  // ============================================================
  //  05.09.2026, S94 — LE BLOB NÉ APRÈS LA PHOTO NE PARTAIT PAS AVEC ELLE.
  //
  //  MESURÉ (banc `agenten-szenario-94-…`, avant réparation) : une pièce
  //  déposée à 08:20, donc APRÈS la photo de 08:05, disparaissait bien de
  //  `state:fileindex` — l'écran des Dateien montrait de nouveau 3 pièces —
  //  mais son BLOB `file:f4` restait au magasin. Le tableau d'impact de S94
  //  demande « 3 blobs + 3 lignes d'index » : on lisait 4 blobs pour 3 lignes.
  //  Et il n'existe AUCUNE API de listage de clés : plus rien, jamais, ne
  //  pouvait ni retrouver ni effacer ce blob — il occupait le quota (la
  //  cellule « Speicher ») et gardait au magasin une pièce que la maison
  //  croyait revenue à son état de 08:05 (une photo de chantier, un
  //  justificatif : ce n'est pas rien qu'un octet).
  //
  //  LA RÈGLE EST CELLE DES SEMAINES, MOT POUR MOT (SPEICHER ⑭, juste
  //  au-dessus) : ce qui est né après la photo part. Les index sont le SEUL
  //  chemin vers les blobs (`state:fileindex`, `state:chatindex`, et pour les
  //  vignettes les deux registres que `sammleBackup` parcourt) — on compare
  //  donc l'index d'AUJOURD'HUI à celui de la photo, exactement comme
  //  `wegfallende` compare les deux `plan:index`.
  //
  //  L'ORDRE EST L'INVERSE DE CELUI DE L'ÉCRITURE, ET C'EST VOULU. Un blob
  //  s'écrit AVANT son index (« jamais une référence morte ») ; il s'efface
  //  donc APRÈS lui : ces suppressions s'insèrent juste après les index de
  //  fichiers/chats (`schreibOrdnung` 2) et AVANT les semaines et
  //  `plan:index`, qui restent les dernières données écrites (règle du banc
  //  R26 ⑮, « l'index du plan tout à la fin »). Une coupure au milieu laisse
  //  au pire un blob orphelin que personne ne nomme — jamais un index qui
  //  nomme un blob absent.
  //
  //  ELLE NE DEVINE RIEN : une famille dont la photo ne porte PAS l'index
  //  n'est pas touchée (photo partielle, fichier étranger), et une clé que la
  //  photo porte est écrite, jamais effacée.
  // ============================================================
  const totBlobs = [];
  // S041-7 — UNE PHOTO DE PROFIL NEE APRES LA PHOTO SURVIVAIT.
  // `soll` est la liste des PORTEURS (ids de Mitarbeiter, acces Disposition) ;
  // pour les fichiers et les conversations c est la bonne question, parce que
  // l index de la photo nomme les blobs eux-memes. Pour `foto:` non : le
  // porteur existait DEJA dans la photo, seule l IMAGE est nee depuis. Elle
  // passait donc la garde et restait debout apres un retour dans le temps.
  // `sammleBackup` (l.809) ecrit `foto:<id>` des que l image existe : pour
  // cette famille, « la photo porte la clef » est la question exacte et
  // complete, et `nurKeys` la pose.
  const blobsDerFamilie = (aktuell, ausDerPhoto, praefix, nurKeys = false) => {
    const soll = new Set(fileindexIds(ausDerPhoto));   // F12a : lignes-chaînes ET lignes-objets { id, name } — sans quoi une photo à lignes-objets ne reconnaissait aucune pièce et la faisait partir
    for (const id of fileindexIds(aktuell)) {
      const k = praefix + id;
      if (k in keys) continue;
      if (!nurKeys && soll.has(String(id))) continue;
      totBlobs.push(k);
    }
  };
  if ("state:fileindex" in keys)
    blobsDerFamilie(await sGet("state:fileindex", []), keys["state:fileindex"], "file:");
  if ("state:chatindex" in keys)
    blobsDerFamilie(await sGet("state:chatindex", []), keys["state:chatindex"], "chat:konv:"); if ("state:projektierung_index" in keys) blobsDerFamilie(await sGet("state:projektierung_index", []), keys["state:projektierung_index"], "projektierung:dossier:");   // 16.11.2026 · Projektierung : un dossier né après la photo part avec la restauration, comme un fil de chat
  if ("app:stammdaten" in keys) {
    const jetzt = ((await sGet("app:stammdaten", null) || {}).mitarbeiter || []).map((m) => m && m.id).filter(Boolean);
    const dann = (((keys["app:stammdaten"] || {}).mitarbeiter) || []).map((m) => m && m.id).filter(Boolean);
    blobsDerFamilie(jetzt, dann, "foto:", true);
  }
  if ("state:dispoprofiles" in keys) {
    const jetzt = Object.keys(await sGet("state:dispoprofiles", {}) || {}).map((em) => dpAvatarId(em));
    const dann = Object.keys(keys["state:dispoprofiles"] || {}).map((em) => dpAvatarId(em));
    blobsDerFamilie(jetzt, dann, "foto:", true);
  }
  if (totBlobs.length) {
    const erstePlanKlasse = plan.findIndex(([k]) => schreibOrdnung(k) >= 3);
    plan.splice(erstePlanKlasse === -1 ? plan.length : erstePlanKlasse, 0,
      ...totBlobs.map((k) => [k, null]));
  }

  let n = 0;
  const geschriebeneKeys = [];
  for (const [k, v] of plan.filter(([k0]) => !(ohneKopie && k0 === "state:notifv2"))) {   // K4-NOTIF-KV-AUS : unter kvAus wird die Kopie nicht zurückgeschrieben
    try { await ersetzenMitLoeschGeste(k, v); }   // EXT-19 (3.5.2) : state:dokumente — la geste de suppression retire ce que la photographie n'a pas
    catch (e0) {
      // ============================================================
      //  25.09.2026 — UNE COLLISION SUR UNE CLÉ QUE LA PHOTO REMPLACE
      //  N'EST PAS LA COLLISION QUE LE n°428 PROTÈGE.
      //
      //  MESURÉ sur le staging (rejeu de `master-backup-restaurer`, horloge
      //  10:04) : « Wiederherstellung abgebrochen — state:notifv2, 171 von
      //  265 Schlüsseln geschrieben, 94 ausstehend ». La clé des cloches.
      //
      //  LE MÉCANISME. Le n°428 (`storage.js:446`) refuse localement toute
      //  écriture d'une clé que le serveur a déjà refusée et que RIEN n'a
      //  relue depuis : écrire alors, c'est écrire un état périmé sans
      //  condition. Seule une lecture lève la garde (`storage.js:313`). Et
      //  `mitWiederholung` (`storage.js:1262-1272`) ne relit pas — il efface
      //  la version, ce qui rend la garde VRAIE : ses dix reprises sont donc
      //  toutes refusées d'avance. C'est voulu pour une saisie : elle attend
      //  un geste (`ausstandBestaetigen`) plutôt que de passer par-dessus
      //  l'autre onglet.
      //
      //  POURQUOI CE N'EST PAS LE CAS ICI, et pourquoi le n°428 ne bouge pas
      //  d'un pouce ailleurs : une restauration ne FUSIONNE pas, elle
      //  REMPLACE. La valeur qu'elle écrit n'est pas une saisie périmée, c'est
      //  la photo — elle allait écraser ce que l'autre écrivain a mis, quoi
      //  qu'il ait mis, et c'est précisément ce que l'humain a demandé avec le
      //  mot WIEDERHERSTELLEN. Relire avant de réécrire ne perd donc rien que
      //  la garde protégeait. La garde reste entière pour toutes les autres
      //  écritures de la maison ; seule la restauration, inconditionnelle par
      //  définition, la lève POUR SES PROPRES CLÉS.
      //
      //  ET C'EST BORNÉ : UNE relecture, UNE reprise, pour CETTE clé. Une
      //  seconde collision coupe comme avant — le bandeau de S94 garde son
      //  travail, et une clé que le serveur refuse deux fois n'est pas une
      //  course, c'est un fait qu'il faut lire.
      // ============================================================
      let e = e0;
      if (istKollision(e0)) {
        try {
          await sGet(k, null);          // la lecture lève la garde du n°428
          await ersetzenMitLoeschGeste(k, v);
          e = null;
        } catch (e2) { e = e2; }
      }
      if (e === null) { geschriebeneKeys.push(k); n++; continue; }
      const err = new Error(`Wiederherstellung bei „${k}“ abgebrochen — ${geschriebeneKeys.length} von ${plan.length} Schlüssel geschrieben. ${(e && e.message) || ""}`.trim());
      err.geschrieben = geschriebeneKeys.length; err.fehlgeschlagen = k;
      err.verbleibend = plan.length - geschriebeneKeys.length; err.keys = geschriebeneKeys.slice();
      err.ursache = e;
      try { await logEreignis({ domaene: "system", aktion: "backup_wiederherstellung_abgebrochen", ref: k,
        akteur: String(wer || "").trim() || null,
        details: { geschrieben: err.geschrieben, verbleibend: err.verbleibend, erstelltAm: obj.erstelltAm || null } }); } catch { /* best effort */ }
      // S94 — LA COUPURE SE DÉPOSE : le toast s'efface, elle non. Best effort
      // des deux côtés (c'est souvent le disque plein qui vient de casser
      // l'écriture — une mémoire qui ne s'écrit pas ne fait pas une seconde
      // panne), et la cloche part au même titre : une restauration à moitié
      // faite est un fait de maison, pas un incident d'écran.
      try {
        await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, {
          ts: new Date().toISOString(), schluessel: k, geschrieben: err.geschrieben,
          verbleibend: err.verbleibend, gesamt: plan.length,
          erstelltAm: obj.erstelltAm || null, welt: obj.welt || null,
          wer: akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null,
          meldung: (e && e.message) || null,
        });
      } catch (e2) { console.warn("[backup] Abbruch-Merker", e2); }
      await wiederherstellungGlocke({
        titel: "Wiederherstellung abgebrochen",
        text: `bei „${k}" — ${err.geschrieben} von ${plan.length} Schlüsseln geschrieben`,
        prioritaet: "kritisch", typ: "backup_wiederherstellung_abgebrochen", wer,
      });
      throw err;
    }
    geschriebeneKeys.push(k); n++;
  }
  await notifRueckzugNachziehen(notifVorher, "backup", Array.isArray(keys["state:notifv2"]) ? keys["state:notifv2"] : []); try { await logEreignis({ domaene: "system", aktion: "backup_wiederhergestellt",
    akteur: String(wer || "").trim() || null,
    details: { geschrieben: n, wochen: neuerIndex.length, entfernteWochen: wegfallende.length, erstelltAm: obj.erstelltAm || null, welt: obj.welt || null,
      // Décision n°24 : la restauration a REMIS ces pièces effacées sur
      // demande, et le journal qui les nommait vient d'être écrasé par celui
      // de la photo. Cette ligne-ci, écrite après, est la seule qui les porte
      // encore : elle dit ce qui reste à rejouer. Absente quand il n'y a rien
      // à rejouer — un champ vide sur toutes les restaurations du monde
      // rendrait celle qui compte illisible.
      ...(zuWiederholen.length ? { zuWiederholendeLoeschungen: zuWiederholen } : {}) } }); }
  catch { /* best effort */ }
  // …et si le filet n'a pas pu être posé, SA ligne part maintenant, pour la
  // même raison que celle du dessus : écrite plus tôt, le journal de la photo
  // l'aurait effacée. Le dossier garde la trace, pas seulement l'écran.
  if (rueckwegVerloren) {
    try {
      await logEreignis({ domaene: "system", aktion: "backup_rueckweg_verloren",
        akteur: String(wer || "").trim() || null, grund: rueckwegVerloren,
        details: { erstelltAm: obj.erstelltAm || null, welt: obj.welt || null } });
    } catch { /* best effort */ }
  }
  // La restauration a ABOUTI : la coupure d'avant n'a plus rien à dire. On ne
  // l'efface QUE si elle existe — une écriture inutile après `plan:index`
  // n'aurait rien à faire dans le témoin d'écriture d'une restauration saine.
  try {
    if (await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null)) await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
  } catch { /* best effort */ }
  await wiederherstellungGlocke({
    titel: "Wiederherstellung",
    text: `${n} Schlüssel · ${neuerIndex.length} Wochen`
      + (obj.erstelltAm ? ` — Stand vom ${new Date(obj.erstelltAm).toLocaleString("de-DE")}` : "")
      // Décision n°24 : la chefin apprend au même instant qu'un droit à
      // l'effacement vient d'être défait, et combien de fois. Le détail est
      // sur la ligne de Verlauf que la cloche pointe déjà (ziel: verlauf).
      + (zuWiederholen.length
        ? ` — ${zuWiederholen.length} Löschung(en) auf Wunsch sind wieder da und müssen erneut ausgeführt werden`
        : ""),
    prioritaet: "wichtig", typ: "backup_wiederhergestellt", wer,
  });
  // ============================================================
  //  LE SECOND ÉTAGE (12.09.2026).
  //
  //  CE QUE CE GESTE PROMETTAIT, et ne tenait plus. La carte de l'écran dit,
  //  mot pour mot : « der Stand der Momentaufnahme kommt vollstaendig zurueck,
  //  ohne Ausnahme ». Jusqu'à ce matin c'était vrai, parce que la maison tenait
  //  dans des clefs. Depuis les migrations, la même donnée vit aussi dans deux
  //  cent vingt-cinq tables, et tout ce qui précède n'en touche aucune.
  //
  //  CE QU'UNE RESTAURATION RENDAIT ALORS : un monde à DEUX ÉTAGES
  //  CONTRADICTOIRES. Le magasin revenu à l'instant de la photo, les tables
  //  restées à l'instant d'après. Pire, l'asymétrie est ACTIVE et non pas
  //  seulement passive : le plan ci-dessus EFFACE du magasin les semaines, les
  //  fichiers et les conversations nés après la photo, pendant que leur ligne
  //  jumelle reste debout dans la table. Un patron qui restaure la veille parce
  //  que quelqu'un a saccagé le planning aurait donc récupéré son planning et
  //  gardé, invisible, tout le reste de la journée saccagée.
  //
  //  ET LE GESTE NE LE DISAIT NULLE PART : ni le journal, ni la cloche, ni le
  //  message d'écran. Celui qui restaure repartait persuadé d'avoir rendu la
  //  maison entière, parce que l'application le lui avait écrit.
  //
  //  CE QUI EST FAIT ICI. Si la photo porte une référence de tables, elles sont
  //  rendues PAR REMPLACEMENT — vidées puis réinsérées, jamais fusionnées :
  //  une restauration est un retour dans le temps, et un ajout laisserait
  //  debout ce qui est né depuis. Si la photo n'en porte pas, parce qu'elle est
  //  d'avant aujourd'hui, la restauration REFUSE de se dire complète : elle le
  //  dit dans son retour, et la marque de divergence reste ouverte.
  // ============================================================
  let tabellen = { uebersprungen: "keine Tabellen in der Momentaufnahme" };
  const sicherungId = obj && obj.tabellenSicherungId;
  if (sicherungId) {
    tabellen = await tabellenWiederherstellen(sicherungId, { bestaetigt: t25Bestaetigt });
  } else if (!DEMO && !istGlobalDemo()) {
    try {
      const { supabase } = await import("../supabase.js");
      await supabase.rpc("divergenz_setzen", {
        p_geste: "wiederherstellung", p_wer: wer || "Wiederherstellung",
        // Le motif se lit dans l'écran d'administration, et un motif qu'on ne
        //  comprend pas ne se lève jamais : il est donc en allemand (F12c, 11.11).
        //  IL PASSE PAR UNE VARIABLE, et ce n'est pas de la coquetterie. Le banc
        //  de traduction balaie les champs nommés « grund: » parce que c'est
        //  ainsi que la maison nomme un libellé d'écran. Celui-ci est un
        //  paramètre d'appel au serveur, jamais affiché par la fonction de
        //  traduction ; écrit en clair, il ferait rougir un contrôle utile pour
        //  une raison fausse, et un contrôle qui crie à tort finit désarmé.
        p_grund: MOTIF_PHOTO_SANS_TABLES,
      });
    } catch { /* la marque est un appui ; son échec ne change pas le constat */ }
  }
  if (tabellen && tabellen.fehler && !DEMO && !istGlobalDemo()) {
    try {
      const { supabase } = await import("../supabase.js");
      await supabase.rpc("divergenz_setzen", {
        p_geste: "wiederherstellung", p_wer: wer || "Wiederherstellung",
        p_grund: MOTIF_TABLES_REFUSEES + tabellen.fehler,
      });
    } catch { /* idem */ }
  }
  // Le retour gagne un CHAMP, il n'en perd aucun : `geschrieben` est relu par
  // l'écran et mesuré par un banc.
  // `rueckwegVerloren` voyage avec le resultat : l ecran qui vient de jouer le
  // geste doit pouvoir le DIRE tout de suite, sans relire le magasin.
  return { geschrieben: n, wochen: neuerIndex.length, entfernteWochen: wegfallende.length, tabellen, rueckwegVerloren, uebersprungen, geschuetzt };
}

/** La coupure déposée par la dernière restauration interrompue — `null` quand
 *  la dernière restauration a abouti. Lue par la Diagnose (bandeau). */
/** Le motif du chemin de retour perdu, ou `null`. Sœur de
 *  `abgebrocheneWiederherstellung` : une mémoire, lue par la Diagnose. */
export async function verlorenerRueckweg() {
  const r = await sGet(RUECKWEG_VERLOREN_KEY, null);
  return (r && typeof r === "object" && r.grund) ? r : null;
}

export async function abgebrocheneWiederherstellung() {
  const a = await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
  // ANNEXE 014 : une coupure LUE n est plus un bandeau. Elle reste ecrite
  // (`quittierterAbbruch`), elle ne reclame plus l ecran.
  return (a && typeof a === "object" && !a.quittiert) ? a : null;
}

/** L'administrateur a lu la coupure et fait le nécessaire : le bandeau part.
 *  Ce n'est PAS une réparation — la maison reste dans l'état où la coupure
 *  l'a laissée ; c'est l'accusé de lecture, et rien d'autre.
 *
 *  ANNEXE 014 — L ACCUSE DE LECTURE EFFACAIT CE QU IL ACCUSAIT, SANS CONTROLE
 *  ET SANS SIGNATURE.
 *
 *  Il posait `null` sur la clef : apres lui, plus rien dans la maison ne
 *  disait qu une restauration s etait coupee au milieu, ni quand, ni sur
 *  quelle clef, ni qui l avait lu. C etait le seul geste de ce fichier a ne
 *  porter ni acteur ni trace, quand ses trois voisins (effacement des
 *  protocoles, remise a zero, annulation d une restauration) en portent deux.
 *  Un fait grave ne s efface pas PARCE QU ON L A LU.
 *
 *  IL NE DEVIENT PAS UNE GARDE, ET NE RECLAME TOUJOURS AUCUN MOTIF : ce n est
 *  pas une reparation, c est une lecture. Mais la lecture se SIGNE et la
 *  coupure SURVIT, marquee `quittiert: {am, wer}`. Le bandeau part — c est le
 *  travail du geste, et `abgebrocheneWiederherstellung` le tient en rendant
 *  `null` pour une coupure quittancee. La sauvegarde et la Diagnose, elles,
 *  gardent le fait et son accuse de lecture.
 *
 *  LE LECTEUR EXISTE AVANT L ECRITURE (piege du lot L04) :
 *  `abgebrocheneWiederherstellung` ci-dessous lit `quittiert`, et
 *  `quittierterAbbruch` le rend a qui veut le fait entier. */
export async function wiederherstellungAbbruchQuittieren({ wer } = {}) {
  const vorher = await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
  if (!vorher || typeof vorher !== "object") {
    // Rien d ouvert : on ne fabrique pas un accuse de lecture pour une coupure
    // qui n existe pas (F2 : aucune valeur inventee).
    await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
    return true;
  }
  await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, {
    ...vorher,
    quittiert: { am: new Date().toISOString(),
      wer: akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null },
  });
  return true;
}

/** La coupure quittancee, avec son accuse de lecture — ou `null`. Soeur de
 *  `abgebrocheneWiederherstellung`, qui ne rend que ce qui est ENCORE ouvert :
 *  ici on rend le fait qu une restauration s est coupee ET qu un
 *  administrateur l a lu, pour la Diagnose et pour la sauvegarde. */
export async function quittierterAbbruch() {
  const a = await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
  return (a && typeof a === "object" && a.quittiert) ? a : null;
}


// ------------------------------------------------------------
//  27.10.2026 · W2 (Glocke) — UNE RÉÉCRITURE D'UN BLOC DE `state:notifv2`
//  RETIRE AUSSI SES CLOCHES DE LA TABLE.
//  MESURÉ (Staging, lecture seule) : 132 cloches émises par le client, non
//  lues, ouvertes dans `notifications` mais absentes du KV. La remise à zéro
//  des tableaux de bord et la restauration réécrivent `state:notifv2` d'un
//  bloc : ce qui disparaît du KV quitte aussi la table, par la porte gardée
//  `zurueckziehenAlle` (en mode tables : la table, puis un KV où ces ids ne
//  sont déjà plus — rien n'y est écrit). Ajouté en fin de fichier : les
//  lignes citées par le registre LAUF 4 ne bougent pas.
//  Best effort — une cloche restée ouverte ne défait pas un reset déjà fait.
// ------------------------------------------------------------
async function notifVorherLesen() {
  try { if ((await import("../data/backendFlag.js")).kvAus("notifications")) return await (await import("../modules/notifications/repository.js")).notificationsRepository.meldungenVomTyp(); return await sGet("state:notifv2", []); } catch { return []; }   // E 29.10 : unter kvAus ist die Tabelle die Quelle
}
async function notifRueckzugNachziehen(vorher, was, ohneKopieNachher = []) {
  try {
    const { kvVerschwundeneIds } = await import("../modules/notifications/logic.js");
    const weg = (await kvAusGlocke()) ? kvVerschwundeneIds(vorher, ohneKopieNachher) : kvVerschwundeneIds(vorher, await sGet("state:notifv2", []));   // K4-NOTIF-KV-AUS : unter kvAus « nachher » ohne die Kopie : Reset = leer, Wiederherstellung = die Glocken der Sicherung
    if (!weg.length) return;
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    for (let i = 0; i < weg.length; i += 50) await notificationsRepository.zurueckziehenAlle(weg.slice(i, i + 50));
  } catch (e) { console.warn(`[${was}] Glocken in der Tabelle nicht zurückgezogen`, e); }
}

// ============================================================
//  r35 (27.10.2026, Koordination) — UNE PART N'EST PAS UNE VALEUR. Une clé que
//  ce compte ne lit qu'en projection (app_state_eigen_lesen : Dispo sans le
//  menu, Mitarbeiter, QM-Akte…) entre dans la photo telle qu'il la voit ; la
//  restaurer remplacerait la valeur entière par la part. La photo le DIT
//  (`projiziert`, sammleBackup), la restauration les saute en le disant
//  (backupWiederherstellen) — ni leur part, ni une remise à vide.
//  En fin de fichier : ce fichier est cité par ligne (LAUF 4, kontrollen ⑦).
// ============================================================
/** La clé n'a-t-elle été lue qu'en part (projection) ? Le magasin d'équipe le sait (supabase.js). */
function alsTeilGelesen(k) {
  try { return typeof window !== "undefined" && !!window.storage
    && typeof window.storage.alsTeilGelesen === "function" && !!window.storage.alsTeilGelesen(k); } catch { return false; }
}
/** Les clés que la photo ne porte qu'en PART : elles ne s'écrivent pas, et elles sont NOMMÉES. */
function projektionUeberspringen(obj, keys) {
  const projiziert = new Set(Array.isArray(obj.projiziert) ? obj.projiziert : []);
  const uebersprungen = [...projiziert].filter((k) => k in keys).sort()
    .map((k) => ({ key: k, grund: "nur als Projektion gesichert — der volle Wert bleibt unverändert" }));
  return { projiziert, uebersprungen };
}
/** K4-NOTIF-KV-AUS · 29.10.2026 — read_from["notifications:kv"] = "aus" : die
 *  Kopie `state:notifv2` wird weder gelesen noch geschrieben (Entscheid
 *  Koordinator #43 6494647487). In der Demo ist kvAus nie gesetzt (keine Team-Karte) ; globale Demo : nie. */
async function kvAusGlocke() {
  try { return !istGlobalDemo() && (await import("../data/backendFlag.js")).kvAus("notifications"); } catch { return false; }
}

// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — SANS FILET, PAS DE RESTAURATION. En fin de fichier : les lignes
//  au-dessus sont citées par numéro.
//  Le geste est confirmé comme RÉVERSIBLE (« der Weg zurück bleibt also
//  offen »). Avant, quand la photo d'avant ne se posait pas, la restauration
//  continuait : toutes les clés de la photo écrites, les semaines absentes de
//  la photo mises à null, et l'état d'aujourd'hui perdu sans retour. Elle
//  s'arrête maintenant avant sa première écriture, et le dit. Elle ne passe
//  sans filet que sur une seconde confirmation explicite, `ohneRueckweg: true`
//  — la perte est alors nommée comme avant (résultat, mémoire
//  `RUECKWEG_VERLOREN_KEY`, ligne de Verlauf).
// ============================================================
export const WIEDERHERSTELLUNG_OHNE_RUECKWEG = "Wiederherstellung abgebrochen: Der aktuelle Stand konnte vorher nicht gesichert werden, es gäbe keinen Weg zurück";
async function h3OhneRueckweg(grund, { ohneRueckweg = false, wer = null } = {}) {
  if (!ohneRueckweg) {
    const e = new Error(`${WIEDERHERSTELLUNG_OHNE_RUECKWEG} (${grund}). Es wurde nichts überschrieben.`);
    e.verweigert = true; e.rueckwegVerloren = grund;
    throw e;
  }
  // Tour 3, condition du coordinateur — SANS FILET, PAS DE RETOUR DU TOUT. Le
  // filet d'une restauration PRÉCÉDENTE est resté debout (tour 2) ; le laisser
  // nommé ici ferait proposer un « retour » vers un état plus ancien que celui
  // qu'on écrase — un retour qui effacerait ce qui est né entre-temps. L'index
  // tombe AVANT la première écriture ; s'il ne tombe pas, rien n'est écrit.
  const altIndex = await sGet(VOR_WIEDERHERSTELLUNG_KEY, null);
  if (altIndex || !frischGelesen(VOR_WIEDERHERSTELLUNG_KEY) || leseFehlerFuer(VOR_WIEDERHERSTELLUNG_KEY)) await sSet(VOR_WIEDERHERSTELLUNG_KEY, null);
  try { await sSet(RUECKWEG_VERLOREN_KEY, { grund, zeit: new Date().toISOString(), wer: String(wer || "").trim() || null }); }
  catch { /* best effort */ }
}

// ============================================================
//  H3 · tour 2 de la relecture (06.11.2026) — LE FILET D'AVANT NE TOMBE PLUS
//  AVEC LE NEUF. `vorWiederherstellungAblegen` vidait D'ABORD l'index du filet
//  précédent, puis écrivait les morceaux sous des noms FIXES : une pose qui
//  tombait sur un morceau laissait l'index à null et les morceaux d'avant
//  écrasés — le retour de la restauration PRÉCÉDENTE était perdu, et le refus
//  neuf (« Es wurde nichts überschrieben ») mentait. Les morceaux s'écrivent
//  désormais sous une GÉNÉRATION neuve ; l'index (qui nomme sa génération)
//  bascule en dernier, et seulement alors les morceaux d'avant sont vidés.
//  Une pose coupée laisse donc le filet d'avant ENTIER (S041-8 tient : un
//  index ne nomme jamais un mélange), et quelques morceaux orphelins que rien
//  ne lit. Un filet de l'ancienne forme (morceaux sans génération) se lit
//  toujours ; il est vidé à la bascule suivante.
// ============================================================
function h3FiletGeneration() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function h3FiletTeil(gen, k) { return `backup:vor_wiederherstellung:g:${gen}:t:${k}`; }
async function h3FiletKopfLesen() {
  try { const b = await sGet(VOR_WIEDERHERSTELLUNG_KEY, null); return b && typeof b === "object" && Array.isArray(b.teile) ? b : null; }
  catch { return null; }
}
async function h3AlteTeileLeeren(alt, gen) {
  if (alt && alt.gen !== gen) {
    await inWellen(Array.isArray(alt.teile) ? alt.teile : [], 12, async (k) => {   // l-f12 : par vagues de 12
      try { await sSet(alt.gen ? h3FiletTeil(alt.gen, k) : VOR_WH_TEIL(k), null); } catch { /* best effort : un morceau orphelin ne ment pas, rien ne le lit */ }
    });
  }
  // Tour 3 — LE BALAYEUR. Les morceaux d'une pose COUPÉE ne sont nommés par
  // aucun index : rien ne les vidait, une ligne par clé de la photo restait
  // au serveur à chaque restauration refusée. Après une bascule réussie, tout
  // morceau d'une AUTRE génération part. Best effort : un orphelin ne ment pas.
  try {
    const r = await sGetPraefix(H3_FILET_PRAEFIX);
    for (const z of (r && r.zeilen) || []) {
      if (z && z.key && !z.key.startsWith(`${H3_FILET_PRAEFIX}${gen}:`)) { try { await sSet(z.key, null); } catch { /* le suivant */ } }
    }
  } catch { /* sans liste, on n'invente rien */ }
}
const H3_FILET_PRAEFIX = "backup:vor_wiederherstellung:g:";

// ============================================================
//  H3 · tour 3 de la relecture (06.11.2026) — LE FILET CREUX.
//  `sammleBackup` lit par `sGet`, qui ne jette jamais : une clé dont la lecture
//  tombait pendant la photo d'avant entrait au filet comme `null` (ou comme la
//  copie ancienne de l'onglet). Le filet se posait, la restauration se disait
//  réversible, et le retour EFFAÇAIT ensuite cette clé. Chaque clé du filet
//  doit avoir été lue au serveur (`frischGelesen`, présente ou absente) et sans
//  Lesefehler ; sinon la photo n'est pas un filet : on jette, et la porte
//  `h3OhneRueckweg` arrête la restauration (ou la seconde confirmation la
//  laisse passer, la perte nommée). Hors mode équipe, rien ne change.
// ============================================================
//  TOUR 4 — LE BON DISCRIMINANT, ET TOUTES LES FORMES.
//  (1) `frischGelesen` confondait « lue par préfixe » et « pas lue » : les
//  tranches du journal viennent de `sGetPraefix`, qui ne pose aucune version —
//  toute maison avec plus d'un jour d'histoire était refusée, lectures saines
//  comprises, et poussée vers la restauration SANS retour. Le discriminant est
//  le Lesefehler lui-même, que `sGet` pose sur toute lecture tombée.
//  (2) `sammleBackup` RETIRE de la photo les clés dont la lecture n'a rien
//  rendu (semaines, fils, fichiers, photos) : regarder `filet.keys` ne voyait
//  pas ces trous, et le retour EFFAÇAIT la semaine. On regarde donc TOUT
//  Lesefehler né pendant la photo, quelle que soit la clé, plus ceux des clés
//  du filet ; et une session morte pendant la photo (le 401 ne passe pas par
//  le Lesefehler) arrête aussi. Un faux refus dit sa clé ; un faux filet, non.
//  TOUR 5 — LE 401 ET LES CLÉS RETIRÉES, CLÉ PAR CLÉ. Le drapeau de session
//  morte retombe à la lecture réussie suivante (`sitzungWiederDa`) : un 401
//  sur une semaine, lue tôt, n'était plus vu en fin de photo, la semaine
//  sortait de la photo, et le retour l'EFFAÇAIT (relecteur, V1/V1bis). Chaque
//  clé que `sammleBackup` TENTE de lire est maintenant notée (`h3V`, tour 6 : `h3L`), qu'elle
//  reste dans la photo ou qu'elle en sorte ; chacune doit avoir été lue au
//  serveur (`frischGelesen` : présente ou absente — le 401 et toute lecture
//  tombée effacent la version, storage.js:492). Ce seul critère suffit : le
//  Lesefehler (posé et effacé avec la version) n'en était qu'une ceinture, et
//  regardé pour TOUTE clé il refusait sur une lecture de fond tombée ailleurs,
//  en nommant une fausse cause. Le drapeau de session n'est plus lu.
//  TOUR 6 — JUGER CHAQUE CLÉ AU MOMENT DE SA LECTURE. Le tour 5 jugeait
//  `frischGelesen` en FIN de photo ; une clé tombée puis relue avec succès par
//  un AUTRE lecteur avant la fin de la photo (écran du planning, Echtzeit,
//  session ou réseau revenus) retrouvait sa version, rien ne refusait, et le
//  retour EFFAÇAIT la semaine (relecteur t5, X1-401 / X1-503). Chaque lecture
//  de `sammleBackup` passe maintenant son résultat par `h3L`, sur la même
//  ligne que le `sGet` : l'issue (`frischGelesen` juste après la lecture) est
//  notée avant qu'un autre lecteur ait pu passer. Les notes vivent dans un
//  objet PAR APPEL (`h3Notiz`), plus dans une variable de module : deux
//  photos qui se chevauchent ne se volent plus leurs notes (X2). Une clé du
//  filet qui n'est pas passée par `h3L` (les tranches du journal, lues par
//  préfixe et sans version, exemptées) est jugée en fin de photo, comme avant.
async function h3FotoSicher(lesen, was = "Stand vor der Wiederherstellung") {   // R24-01 : `was` — le même juge pour le fichier téléchargé et les photos d'avant vidage
  const notiz = { versucht: new Set(), unsicher: new Set() };
  const filet = await lesen(notiz);
  const unsicher = new Set(notiz.unsicher);
  // Seules les tranches du journal, lues par préfixe, n'ont jamais de version.
  const parPraefixe = (k) => k.startsWith(EVENTLOG_TAG_PRAEFIX) || k.startsWith(EVENTLOG_ARCHIV_TAG_PRAEFIX);
  for (const k of Object.keys((filet && filet.keys) || {})) if (!notiz.versucht.has(k) && !parPraefixe(k) && !frischGelesen(k)) unsicher.add(k);
  const l = [...unsicher];
  if (l.length) throw Object.assign(new Error(`${was} nicht vollständig lesbar (${l.slice(0, 5).join(", ")}${l.length > 5 ? " …" : ""})`), { h3Unsicher: l.slice() });   // F8 (14.11.2026, jeton M4) · REMPLACEE, JAMAIS INSEREE. Le refus de R24-01 est INCHANGE : meme classe, meme message, mot pour mot. Il porte en plus le NOM des cles non sures, pour que la ligne de Verlauf du refus puisse les nommer au lieu de recopier un texte (lib/kaskadeFotoH3.js#unsichereSchluessel).
  return filet;
}
// L'issue d'une lecture, notée sur-le-champ : `frischGelesen` dit si CETTE
// lecture a été servie par le serveur (présente ou absente) ; le 401 et toute
// lecture tombée effacent la version (storage.js:492). Sans notes, rien.
function h3L(notiz, k, v) { if (notiz) { notiz.versucht.add(k); if (!frischGelesen(k)) notiz.unsicher.add(k); } return v; }   /* l-f12 (11.11.2026) — LIRE PAR VAGUES : `breite` lectures partent ensemble, la vague suivante attend la fin de celle-ci ; le résultat garde l'ordre de `liste`. Borné exprès : des blobs en rafale feraient tomber la borne de lecture. VAGUE JUGÉE (`notiz`) : le juge h3L regarde l'état de la clé à la FIN de sa lecture ; en vague, une relecture réussie par un autre écran peut passer entre la chute et ce regard. Dès qu'une lecture est tombée pendant la vague (compteur collant de lib/lesungGefallen.js : 401 comme 503), toute la vague est RELUE une clé après l'autre — le jugement d'avant, mot pour mot — et une clé dont la valeur relue diffère de celle de la vague est notée non sûre : la photo ne porte jamais une valeur de repli prise pour une lecture. */ async function inWellen(liste, breite, lesen, notiz = null) { const aus = []; for (let i = 0; i < liste.length; i += breite) { const teil = liste.slice(i, i + breite), vor = lesungenGefallenSeitLaden(), werte = await Promise.all(teil.map((x) => lesen(x))); if (lesungenGefallenSeitLaden() !== vor) for (let n = 0; n < teil.length; n++) { const v = await lesen(teil[n]); if (notiz && JSON.stringify(v) !== JSON.stringify(werte[n])) notiz.unsicher.add(teil[n]); werte[n] = v; } aus.push(...werte); } return aus; }   /* l-f12 : CE QU'UNE PHOTO NE RÉÉCRIT JAMAIS — l'audit des remises à zéro (« il survit », Q48 / r363.7) et les filets `backup:*` de la maison (le filet de CE geste, la coupure, les sauvegardes automatiques). `sammleBackup` ne les emporte pas ; un fichier d'un ancien état, ou retouché, qui les porte vidait le journal et remplaçait le chemin de retour qu'on venait de poser. Rien n'est effacé : la clé est sautée, et le retour la nomme (`geschuetzt`). */ function nieAusDerPhoto(k) { return k === ADMIN_RESET_AUDIT_KEY || String(k).startsWith("backup:"); }   /** R24-01 : LA PHOTO JUGÉE, pour les appelants d'ailleurs (photo d'avant une suppression) — refuse si une lecture est tombée pendant la photo. */ export function sammleBackupSicher(opt = {}, was = "Sicherung abgebrochen: Stand") { return h3FotoSicher((h3Notiz) => sammleBackup({ ...opt, h3Notiz }), was); }

// ============================================================
//  T25 v3 (12.11.2026, M2.chef-lib-a ; décision du propriétaire 13:55Z) — UNE RESTAURATION NE ROUVRE
//  RIEN SANS LE DIRE. Une photo d'avant une clôture rouvre des mois de bureau et retire des Freigaben de
//  paie. Le serveur (20261112431310) le mesure SANS RIEN ÉCRIRE (`wiederherstellung_pruefen`) et refuse la
//  restauration sans confirmation. Ici, AVANT la première écriture de `backupWiederherstellen` :
//    · rien à confirmer, ou pas de tables dans la photo, ou monde démo : on continue, comme avant ;
//    · une liste : on s'arrête par une erreur qui la porte (`monateWiederOffen`) ; l'écran la montre
//      (modules/diagnose/wiederherstellungRueckfrage.js) et ne relance qu'après un OUI explicite, par
//      `monateBestaetigt: true` ou par `monateWiederOeffnenBestaetigen(id)` (OUI pour CETTE photo seulement) ;
//    · serveur sans la porte (431310 pas encore posée) : on continue, comme avant ;
//    · toute autre erreur de la vérification : on s'arrête, rien n'est écrit.
// ============================================================
export const WIEDERHERSTELLUNG_MONATE_FRAGE = "Wiederherstellung angehalten: Diese Sicherung öffnet geschlossene Monate wieder oder nimmt Lohnfreigaben zurück";
let t25BestaetigtFuer = null;   // l'id de la photo pour laquelle la personne a dit OUI (une seule à la fois)
export function monateWiederOeffnenBestaetigen(sicherungId) { t25BestaetigtFuer = sicherungId || null; }
const t25Tor = {   // train 35 (gate-sweep GARDE) : la vérification T25 est une MÉTHODE d'objet local — korpusVon la lit en entier dans le corps de backupWiederherstellen, hors de la borne des fonctions d'appui (16), qu'on ne monte pas
  async monateVorher(obj, monateBestaetigt) { const id = obj && obj.tabellenSicherungId;
  if (!id || DEMO || istGlobalDemo()) return false;
  if (monateBestaetigt || (t25BestaetigtFuer && t25BestaetigtFuer === id)) return true;
  const { supabase } = await import("../supabase.js");
  if (!supabase) return false;
  const { data, error } = await supabase.rpc("wiederherstellung_pruefen", { p_sicherung_id: id });
  if (error) {
    const c = String(error.code || "");
    if (c === "PGRST202" || c === "42883") return false;   // porte absente : base d'avant 431310
    throw Object.assign(new Error("Wiederherstellung angehalten: Prüfung nicht möglich (" + (error.message || c) + ")"), { cause: error });
  }
  if (!data || !data.bestaetigung_noetig) return false;
  const m = (data.monate_geoeffnet || []).map((x) => x.monat);
  const f = (data.freigaben_entfernt || []).map((x) => x.monat + " · " + (x.name || x.mitarbeiter_ref));
  throw Object.assign(new Error(WIEDERHERSTELLUNG_MONATE_FRAGE + (m.length ? " — Monate: " + m.join(", ") : "") + (f.length ? " — Lohnfreigaben: " + f.join(", ") : "")),
    { monateWiederOffen: data, sicherungId: id });
  },
};

// ============================================================
//  SAUVEGARDE-PERF, train 45 (19.11.2026, M6.perf) — L'ÉCRAN DATENSICHERUNG NE
//  TÉLÉCHARGE PLUS LES PHOTOS POUR EN AFFICHER LA DATE.
//
//  Ordre du propriétaire (16.11, 04:18Z) : « plus de sauvegarde, ça rend
//  l'app lente ». À l'ouverture de la Diagnose, trois photos ENTIÈRES de la
//  maison étaient relues (`backup:admin_reset:latest`, `backup:werksreset:latest`,
//  `backup:vor_monat_oeffnen:latest`) : chacune porte TOUTES les clés de
//  BACKUP_KEYS, les semaines, les fils, les pièces et les vignettes. L'écran
//  n'en montre que la date, le mois, le motif et la personne. Même remède que
//  `vorWiederherstellungBackup` (25.09.2026) : l'index, pas la maison.
//
//  AUS (défaut) : rien ne change, les lecteurs d'avant sont appelés.
//  EIN : les têtes seules (`sFelder`) ; la photo entière n'est lue qu'au clic
//  « wiederherstellen ». Aucune photo n'est prise, retirée ni modifiée.
//  Une tête inconnue (démo, poste seul, lecture tombée) relit la photo entière,
//  comme avant : jamais un écran qui dit « aucune photo » alors qu'il y en a une.
// ============================================================
export const SICHERUNG_NUR_KOPF_SCHALTER = "perf:sicherung_nur_kopf_1119";
export function sicherungNurKopfAn() { return perfSchalterAn(SICHERUNG_NUR_KOPF_SCHALTER); }
const FOTO_KOPF_FELDER = ["typ", "erstelltAm", "monat", "grund", "wer", "anlass"];
/** La tête d'une photo : `null` (pas de photo), `undefined` (on ne sait pas), ou { …champs, kopf: true }. */
async function fotoKopf(key) {
  const f = await sFelder(key, FOTO_KOPF_FELDER);
  if (f === undefined || f === null) return f;
  return { ...f, kopf: true };
}

/** EIN : comme `letztesResetBackup`, la tête seule (date, source). */
export async function letztesResetBackupKopf() {
  const [a, w] = await Promise.all([fotoKopf(AUTO_RESET_BACKUP_KEY), fotoKopf(WERKSRESET_BACKUP_KEY)]);
  if (a === undefined || w === undefined) return letztesResetBackup();
  const kandidaten = [[a, AUTO_RESET_BACKUP_KEY], [w, WERKSRESET_BACKUP_KEY]]
    .filter(([b]) => b && typeof b === "object")
    .sort((x, y) => String(y[0].erstelltAm || "").localeCompare(String(x[0].erstelltAm || "")));
  if (!kandidaten.length) return null;
  const [kopf, quelle] = kandidaten[0];
  return { ...kopf, quelle };
}

/** EIN : comme `vorMonatOeffnenBackup`, la tête seule (date, mois, motif, personne).
 *  Une photo de `sammleBackup` porte `typ: "backup"` et ses `keys` : la tête juge par `typ`. */
export async function vorMonatOeffnenBackupKopf() {
  const k = await fotoKopf(VOR_MONAT_OEFFNEN_KEY);
  if (k === undefined) return vorMonatOeffnenBackup();
  return (k && k.typ === "backup") ? k : null;
}

/** La photo ENTIÈRE pour le geste : une tête se relit au clic, une photo entière passe telle quelle. */
export async function vorMonatOeffnenBackupVoll(gesehen) {
  return (gesehen && gesehen.kopf === true) ? vorMonatOeffnenBackup() : gesehen;
}
