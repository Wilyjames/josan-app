// ============================================================
//  SAMMLER §13.2 — rassemble ce que les onze contrôles peuvent examiner.
//
//  Règle du module : ce qu'on ne peut pas lire n'est PAS transmis. La
//  diagnose répond alors « nicht geprüft » au lieu de « en ordre » — un
//  contrôle qu'on n'a pas fait ne se raconte pas comme un contrôle
//  réussi. C'est tout l'intérêt : on sait ce qu'on ne sait pas.
// ============================================================
import { BACKUP_KEYS } from "../../lib/backup.js";
import { UI_LOKAL_KEY, LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY, PUSH_INHABER_KEY, KUNDENMODUS_KEY, WOCHENPLAN_DICHTE_KEY, ANMELDE_WELT_KEY, RECHTE_STAND_KEY } from "../../lib/geraete-schluessel.js";
import { MERK_KEY } from "../../lib/navigation/merkliste.js";
import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js"; import { einsatzWeltStand } from "../../lib/einsatzWelt.js"; const SCHICHTEN_MERK = new WeakMap();   // 05.11.2026 · PERF Diagnose : l'auto-contrôle se recalcule à CHAQUE source arrivée (≈ 10 fois à l'ouverture) — les Schichten de toutes les semaines ne se déplient qu'une fois par plan
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";

// ============================================================
//  LES PRÉFIXES QU'UNE CLÉ A LE DROIT DE PORTER.
//
//  AUDIT 08.08 — la liste ne décrivait QUE le KV, alors que son unique
//  appelant (`speicherSnapshot`, DiagnoseView) lui passe les clés du
//  **localStorage** hors démo. Le contrôle dénonçait donc l'app à
//  elle-même : « 74 Schlüssel außerhalb des Schemas », soit le miroir
//  local (`spiegel:*`), son propre journal d'erreurs (`diag:errors`) et
//  le jeton de session Supabase. Vu en production le 08.08.
//
//  Pire : le compte GROSSIT à chaque écriture, puisque chaque magasin
//  touché crée son entrée de miroir — 61 avant la sortie d'usine, 74
//  après. Un orange permanent, qui ne peut pas retomber, et dont on
//  apprend à ne plus tenir compte. C'est exactement ce qu'un garde-fou
//  ne doit jamais devenir.
//
//  La liste couvre donc les DEUX mondes, puisque la source change selon
//  le mode : `MEM` (clés du KV) en démo, `localStorage` sinon.
//
//  RÉCIDIVE 13.09, vue en production : « 🟠 1 Schlüssel außerhalb des
//  Schemas — josan:anzeige ». Même forme, clé neuve. Elle est née le
//  12.09 avec le réglage d'affichage par appareil (`UI_LOKAL_KEY`,
//  lib/ui-schrift.js) ; cette liste, elle, était restée celle du 08.08.
//  L'app dénonçait donc de nouveau l'app, et l'action proposée par le
//  contrôle — « prüfen und umbenennen » — aurait coûté à chacun son
//  thème, sa taille, sa police et sa LANGUE : renommer cette clé, c'est
//  jeter ce qu'elle garde.
//
//  La leçon n'est pas la clé, c'est la liste : écrite à la main, elle
//  prend du retard sur le code à chaque magasin nouveau, et le retard se
//  voit des semaines plus tard, sur l'écran de quelqu'un. Un banc lit
//  désormais le code pour elle — praefixliste-faellt-nicht-hinter-dem-
//  code-zurueck.test.js — et tombe en rouge le jour où une clé s'ajoute
//  sans passer ici.
// ============================================================
export const ERLAUBTE_PREFIXE = [
  // — le KV (démo : la diagnose tourne sur MEM) —
  "state:", "plan:", "app:", "chat:", "file:", "foto:", "backup:", "demo:",
  // — le poste de travail —
  "josan:vorlesen1223",                  // les demandes de lecture du dernier démarrage du téléphone : adresse et corps, jamais une réponse (lib/vorLesen1223.js)
  "spiegel:", "verlauf:", "josan-versionswache", "josan.glocke.warteschlange", "josan.glocke.gesten", /* josan.glocke.gesten (23.12.2026) : les gestes de la cloche faits sans app_config, en attente sur CET appareil · notif-bout-en-bout A11 : la file locale des cloches à renvoyer après 429/5xx (notifications/warteschlange.js) — CET appareil, ne remonte nulle part */ // AUD (04.11.2026) : josan-versionswache = horodatage anti-boucle de la Versionswache (lib/versionsWache.js, cecd00460) ; miroir local d'une clé KV ; verlauf: la file durable du Verlauf (lib/verlauf.js, VERLAUF_OFFEN_KEY, née avec d643574d4) — la clé s'ajoute à la liste, jamais l'inverse
  // 07.10.2026 — le Wochenplan en lignes memorise la DENSITE choisie par le
  // lecteur (clause 379). C'est un reglage d'affichage de CET appareil, au
  // meme titre que le theme : il s'ecrit en local et ne remonte nulle part.
  // Le controle le denoncait parce que la liste ne le connaissait pas ; on
  // ajoute la cle a la liste, jamais l'inverse.
  "josan:wochenplan:", "josan:planfolger:", "josan:geo:", "josan:kaskade:", /* R3.5 : session parquée après un refus du cache géo (lib/geo.js) ; R3.5.1 : reprise des cascades faite une fois par session (lib/kaskadeNachholen.js) */ // R3.4 Perf : signature du dernier passage propre du planFolger sur CET appareil (lib/dokument/planFolger.js)
  "josan-planspiel-qm-bogen", /* 24.12.2026 : le Kontrollbogen que la ville demande d'ouvrir (planspielFassung/direkt/gesten/anschluss.js) */ "josan.zwilling.nachtprobe.v1", /* 24.12.2026 · T3 : la répétition de la nuit, sans nom (zwillingNacht/merken.js) */
  "josan:karte:", /* 24.12.2026 · Z5 : pause d'un service de cartes qui refuse, sur CET appareil (lib/kartenRuhe1224.js) */ "josan:platz:" /* 26.12.2026 (A5) : la hauteur d'une carte en pixels, pour garder sa place (lib/platzHalten1226.js) */, "josan:dateien:", "josan:entwurf:" /* AUDIT 14-H2 : brouillon de la saisie de contrôle, sessionStorage (lib/entwurfWache.js) */, "josan:bestaetigung:", "josan:checkliste:", "josan:letzteRolle", "josan:ma:", /* QCM MSK.A (30.10.2026) : « Heute » et la prochaine mission, petite carte du démarrage allégé (ma/maSchale.js MA_HEUTE_KEY) */ "josan.lohnkosten_ablage.", "josan-mitteilungen-" /* 03.11.2026 : gewählter Bereich der Mitteilungen-Zentrale, gerätelokal (modules/mitteilungen/components/MitteilungenZentrale.jsx) */, "josan:ankunft" /* 04.11.2026 : sessionStorage — Ankunft per Mail-Link (type=recovery/invite, error_code), lib/ankunft.js */, "josan.push.einladung." /* 03.11.2026 : « Später » der Push-Einladung, 14 Tage Ruhe auf DIESEM Gerät, ohne Daten (modules/notifications/components/PushEinladung.jsx) */, "josan.dispoteam." /* 07.11.2026 : DispoTeam modern, nur auf DIESEM Gerät (die Diagnose liest nur die Schlüssel) — gesehene Reaktionen (bis 500 Marken id|Emoji|#Kurzkennung, ohne E-Mail seit m-k 07.11 : modern.js reaktionsMarke/kennungsId, Deckel modern.js gesehenMerken) (modules/dispoteam/modern.js GESEHEN_KEY ; T44 K2 17.11 : Kommentar nachgezogen) und zuletzt benutzte Emojis (modules/dispoteam/emojiTabelle.js ZULETZT_KEY) */, "josan.push.dispoteam." /* 07.11.2026 : clé résiduelle d'appareil, plus écrite — « Später » de l'ancienne invite de la fenêtre Team (josan.push.dispoteam.spaeter, montage retiré, arbitrage C 20261107T054201Z) ; ohne Daten */, /* 29.10.2026 K4-LESEN-LOHN (Koordinator #43 6495140528) : sessionStorage — Sperre nach 403/42501 du dépôt d'ouverture (statistik/lohnkosten.js SPERRE_KEY), sans données de personne ni montant *//* R3.5.5 EXT-27 : die zuletzt angemeldete Rolle auf CET appareil (lib/maSchlank.js, Vorladen bei ma_schlank) */ /* R34 · B5 : « Uhrzeit geändert » déjà vu, par changement, sur CET appareil (bestaetigung/logic.js uhrzeitMarke) */ // 27.10.2026 W4 : dépôts au bucket à rattraper (lib/dateienSpeicher.js, NACHHOLEN_KEY) ; 28.10.2026 R35 : le Zeitraum choisi par personne et Akte (lib/dokument/zeitraumKette.js, ZEITRAUM_MERK_PRAEFIX)
  "spiegelstand:", // version du miroir, utilisée par la reprise hors ligne
  "spiegel-konto", /* T44 C11 (16.11.2026) : la MARQUE du compte dont vient le miroir local (AuthGate.jsx, spiegelKontoPruefen, interrupteur lesen:spiegel_konto_marke AUS). Un uid, pas des données, et elle part avec le miroir au changement de compte. La clé s'ajoute à la liste, jamais l'inverse : la renommer, ce serait rendre le miroir d'un autre compte. */
  "ma.heute", "ma.kopf", // 08.11.2026 · MA-DESIGN : repli de Heute et de l'en-tête MA sur CET appareil (« alt », modules/ma-design/heuteSchalter.js), sans données — la clé s'ajoute à la liste, jamais l'inverse
  "ma.team", // 08.11.2026 · MA-DESIGN (relevé, clé de B1) : repli de l'écran Team sur CET appareil (« alt », modules/maTeamB1/teamSchalter.js), sans données
  "komm.team.wand", "komm.team.ungelesen-markiert", "komm.team.vollbild" /* A 08.11 : plein écran Team au bureau, choix de CET appareil (KommVollbild.jsx), sans données */, // 08.11.2026 · MA-DESIGN (relevé, clés de KOMM, dispoteam/komm/KommTeam.jsx) : fond d'écran choisi et ids des fils marqués non lus, réglages d'affichage de CET appareil, aucun contenu
  "josan:vorlesen1223", // 23.12.2026 · Z4 (relevé par le banc du préfixe) : CET appareil — quelles lectures le dernier démarrage a faites, adresses seules, aucune réponse (lib/vorLesen1223.js, clé perf:ma_vorlesen_1223 AUS)
  "josan:pwa:", "josan:arbeitsunfall:warten:" /* 14.11.2026 · T01 : file d'attente locale de la déclaration d'accident, par uid de session (modules/arbeitsunfall/warteschlange.js SCHLUESSEL) */, "josan:fuhrpark:schaden:warten:", "josan:material:uebergabe:warten:", "josan:psa:unterschrift:warten:", "josan:chat:kanal:warten:", "josan:chat:reaktion:warten:", "josan:profil:warten:", "ln:anforderung_nachholen" /* MA-TELEFON 23.12.2026 : gestes faits sans réseau, par uid de session (lib/warteliste.js ; ln/anforderungSchliessen.js) — effacés dès leur arrivée */, "josan:team-bilder" /* 10.11.2026 · TEAM CONFORT 1 : les photos de groupe déjà reçues, gardées sur CET appareil et bornées (modules/chat/bilderSchlank.js) — la clé s'ajoute à la liste, jamais l'inverse (audit2 restes) */, // 05.11.2026 · E5 : sessionStorage — « App aktualisiert » après le rechargement automatique (modules/pwa/updateHinweis.js), sans données
  "ausstand:",   // file des écritures en attente (hors ligne)
  "projektierung:offen" /* 17.11.2026 : le dernier dossier Projektierung ouvert, identifiant seul, sessionStorage de CET appareil (modules/projektierung/ergebnis.js OFFEN_SCHLUESSEL) — la clé s'ajoute à la liste, jamais l'inverse */, "bautagebuch:", // 12.11.2026 · T48 : les entrées du Bautagebuch en attente / refusées sur CET appareil (modules/bautagebuch/repository.js AUSSTEHEND_LAGER, ABGELEHNT_LAGER) — la clé s'ajoute à la liste, jamais l'inverse
  "diag:",       // journal d'erreurs de l'écran Diagnose
  "v2:",         // drapeaux et brouillons du palier v2
  "planspiel.", "josan:v2:", // 21.12.2026 · h79 (COORD2) : réglages d'affichage du Planspiel sur CET appareil (planspiel.fluss.dimensionen, planspiel.betrieb.bereiche, planspiel.betrieb.letzterBlick — host/planspiel.gen.js) et la marque « Zuordnung bestätigt » de la V2 (v2/anschluss/ZuordnungBestaetigen1220.jsx), sans données — la clé s'ajoute à la liste, jamais l'inverse
  "tagesbericht:entwurf:", // 25.11.2026 · Tagesbericht (relevé A10e, posé par A-ersatz) : brouillons locaux du TagEditor, « tagesbericht:entwurf:<profil>:<datum> » (modules/tagesbericht/entwurfAblage.js ENTWURF_PRAEFIX), 14 jours au plus, CET appareil — la clé s'ajoute à la liste, jamais l'inverse
  "tagesbericht:diktat_online", // 27.11.2026 · Tagesbericht F4b (clé tagesbericht:diktat_online, décision GF) : l'ACCORD au diktat EN LIGNE du navigateur (« ja », modules/tagesbericht/diktatOnline.js), CET appareil, retirable — aucun son, aucun texte ; la clé s'ajoute à la liste, jamais l'inverse
  "tagesbericht:diktat", "tagesbericht:schrift" /* 29.11.2026 · B2 (M3 t39p) : la Schrift du lecteur, CET appareil (modules/tagesbericht/schrift.js SCHRIFT_KEY « tagesbericht:schrift » et GROESSE_KEY « tagesbericht:schriftgroesse », même préfixe) — un réglage d'affichage, sans données ; l'écran Diagnose les comptait « außerhalb des Schemas » */, // 25.11.2026 · Tagesbericht F4 (clé tagesbericht:diktat) : l'ACCORD de la personne à la dictée SUR L'APPAREIL (« ja », modules/tagesbericht/diktat.js DIKTAT_ZUSTIMMUNG_KEY), CET appareil, retirable — aucun son, aucun texte ; la clé s'ajoute à la liste, jamais l'inverse
  "josan:v2:zuordnung-bestaetigt-1220", // 21.12.2026 · C2-ROUGES-SUITE (relevé par le banc du préfixe) : V2, CET appareil — « Zuordnung bestätigen » posé en local ({ "<profil>|<clé>": ISO }, ni nom ni texte ; modules/v2/anschluss/ZuordnungBestaetigen1220.jsx ZUORDNUNG_LS). La clé s'ajoute à la liste, jamais l'inverse.
  "josan:netz-cockpit-1202:", "josan.netz.nachtragen", // 04.12.2026 · M13 (relevé par le banc du préfixe) : NETZ, CET appareil — l'état « offen » | « zu » du Netz-Cockpit (modules/tagesbericht/components/NetzCockpit.jsx WAS_SPEICHER) et la protection « Entscheidung wird nachgetragen » : id de proposition → id de dossier, 14 jours au plus, ni nom ni texte (modules/tagesbericht/netzVorschlaege.js NACHTRAGEN_SPEICHER). La clé s'ajoute à la liste, jamais l'inverse.
  "sb-",         // session Supabase — écrite par la librairie, pas par nous
  LOGIN_SPRACHE_KEY,      // langue choisie sur l'écran de connexion
  PROFIL_OFFLINE_KEY,     // profil minimal mémorisé pour un démarrage hors ligne
  UI_LOKAL_KEY,           // affichage de CET appareil : thème, taille, police, langue
  // RÉCIDIVE 24.09, vue au banc avant la production : la chaîne d'envoi du
  // push est née le jour même avec `josan:push:inhaber` — qui, sur CET
  // appareil, a consenti en dernier — et personne n'est repassé par ici.
  // Troisième fois que la liste prend du retard sur le code ; c'est bien le
  // banc, cette fois, qui l'a dit, et non l'écran de quelqu'un.
  PUSH_INHABER_KEY,       // le dernier compte qui a consenti au push ici
  // 01.10.2026 · L5 — née avec le mode client et inscrite LE MÊME JOUR, pour
  // que la quatrième récidive n'ait pas lieu : le verrou d'un téléphone tendu
  // à un client (concept LN digital §3.5).
  KUNDENMODUS_KEY,        // le mode client est ouvert sur cet appareil
  // 07.10.2026 · Wortlaut 374 — née avec le Wochenplan en lignes : sa densité
  // sur cet appareil. Inscrite par le banc du préfixe, avant toute production.
  WOCHENPLAN_DICHTE_KEY,  // la densité du Wochenplan sur cet appareil
  // 14.10.2026 · URGENCE — née avec la porte à deux mondes et inscrite LE
  // MÊME JOUR : le monde (Mitarbeiter / Disposition) choisi à l'Anmeldung.
  ANMELDE_WELT_KEY,       // le monde choisi à la porte, pour la session en cours
  // 30.10.2026 · K3-FIX-W1M-RECHTE (20-K4) — née avec la table des droits hors
  // ligne et inscrite LE MÊME JOUR.
  RECHTE_STAND_KEY,       // la table des droits lue en dernier, liée au compte
  // 01.10.2026 · L6 — née avec le LN hors ligne et inscrite LE MÊME JOUR : la
  // Mappe du jour, la file des gestes sans réseau et leur panier
  // (lib/geraete-schluessel.js, UNTERWEGS_*).
  "unterwegs:",           // le terrain sans réseau (concept LN digital §8)
  // 02.11.2026 · r363.8 (33d658691, Treffpunkt als Karten-Link) — le cache local des
  // liens-cartes courts résolus par le serveur (lib/kartenlink.js kurzLinkPunkt) : la clé
  // est « geolink:<empreinte> » (cacheSchluessel, lib/geo.js ; le lien n'est jamais dans le
  // nom, n°443), la valeur un simple { lat, lon }. Un cache de CET appareil, il se remplit de
  // nouveau au premier appel manqué. La clé s'ajoute à la liste, jamais l'inverse.
  "geolink:",             // cache local des liens-cartes courts déjà résolus
  // 07.11.2026 · B.t25 (train 25) — née avec notif-bout-en-bout A5 (une cloche hors réseau
  // est rejouée) : la file locale des cloches de CET appareil, en attente de réseau
  // (modules/notifications/warteschlange.js, WS_KEY). La clé s'ajoute à la liste, jamais l'inverse.
  "josan.glocke.warteschlange", // file locale des cloches hors réseau (A5)
  "josan.glocke.rueckzug", "josan.schichtGlockeSoldeOffen", // v8f4 (CTRL bz6o) : file des retraits hors réseau (n°188 E, notifications/warteschlange.js) ; mémo local du solde des cloches de Schicht (n°199, notifications/repository.js SOLDE_MERKER)
  // ============================================================
  //  QUATRIÈME RÉCIDIVE, 08.10.2026, VUE PAR PROPRIETAIRE SUR SON ÉCRAN :
  //  « 🟠 2 Schlüssel außerhalb des Schemas — josan:navigation,
  //  josan:tutorial:angeboten ».
  //
  //  ET LE BANC AURAIT DÛ L'EMPÊCHER. Il existe depuis le 13.09 justement
  //  pour ça, il lit le code au lieu de geler une photo. Il cherchait
  //  pourtant « localStorage.setItem( » par expression régulière, c'est à
  //  dire un NOM, quand ces deux modules reçoivent leur magasin en
  //  PARAMÈTRE et écrivent « speicher.setItem(MERK_KEY, …) ». Le banc
  //  surveillait le nom du magasin, pas le GESTE de ranger.
  //
  //  MESURE DU JOUR, après avoir cherché le geste et non le nom : 38
  //  rangements lui échappaient, sous quatre noms injectés (speicher, s,
  //  lager, magazin), et QUINZE clés vivaient hors schéma. L'écran de
  //  Proprietaire n'en montrait que deux parce qu'il ne juge que les clés
  //  réellement présentes sur SON appareil : les treize autres attendaient
  //  leur tour chez quelqu'un d'autre. Deux des quinze sont de l'ancien
  //  format (josan_demo, josan_tutorial, préfixe « josan_ ») et ne se
  //  bénissent donc pas : elles appartiennent au contrôle des migrations,
  //  qui les suit déjà.
  //
  //  Le banc est élargi au geste dans le même commit : sans lui, cette
  //  liste reprendra du retard au prochain magasin injecté.
  "josan:assistent:",     // l'assistant : ordres, veilles, voix, retours
  "josan:lohn:wochen_zuletzt",   // localStorage : les noms des semaines du dernier calcul de paie (kette1223/lesen.js), ni personne ni montant
  "josan:tutorial:",      // le Tutorial : proposé une fois, progression
  "josan:smart:",         // SMART : les ajournements de cet appareil
  "josan.datencenter.",   // Datencenter : les reports rangés sur CET appareil (modules/datencenter/zurueckstellung.js) ; couvre aussi la clé suivie du profil
  "statistik:",           // la Statistik : période et défizit choisis ici
  MERK_KEY,               // la navigation mémorisée (lib/navigation/merkliste.js)
  // Deux clés uniques dont la constante n'est pas exportée ; elles
  // s'écrivent donc ici en toutes lettres, avec leur adresse. La dérive
  // n'est pas un risque : le banc lit le code, et une clé renommée
  // ressortirait aussitôt hors schéma.
  "josan:platz:",            // localStorage : la hauteur en pixels d'une carte sur CET appareil, une clé par carte et par largeur (lib/platzHalten1226.js), ni nom ni texte
  "josan:plan-satz",         // lib/planung/satzPost.js (SCHLUESSEL)
  "josan-chunk-neuladung",   /* lib/neuladung.js (MARKE) */ "josan:d6:", "material:rueckgaben:", /* 31.10.2026 r363.6 FEHLER 128, localStorage de CET appareil : D6 base de la geste en attente sur plan:index (lib/umzug/d6Anmelden.js BASIS_LS) ; U4/MAT3 retours envoyés / en attente de réseau, par compte (modules/material/rueckgabeTuer.js kontoSchluessel) */
  "josan:zwillingBlase", "josan.push.handy.spaeter", // train 23 (06.11.2026) : localStorage de CET appareil — la bulle du Zwilling (hotfix-schicht, modules/einsatzsteuerung/zwillingBlase.js) et le « plus tard » de l'invitation push (rappels-push, modules/notifications/pushAbdeckung.js)
  // 11.11.2026 · zéro rouge (banc praefixliste) — deux clés écrites par l'app que la liste ne connaissait pas ; vérifiées avant d'être admises :
  "kf-ordnung:",   // localStorage de CET appareil : le dernier choix Tag / KW / Monat d'une liste Kraftstoff (modules/kraftstoff/ordnungMerken.js), valeur normalisée par zeitEinheit, aucune donnée de personne
  // 18.11.2026 (FA Telefon, hf/1129b2) : localStorage de CET appareil — le téléphone de l'Abschnitt 1 tapé une fois, une clé
  //  par compte (« pj:fa1:telefon:<adresse> », modules/projektierung/faTelefon.js), jamais sans compte ; sans ce préfixe la
  //  Diagnose le dénonçait « außerhalb des Schemas » et proposait de le renommer, c'est-à-dire de le perdre.
  "pj:fa1:telefon:",
  "team:entwurf:", // sessionStorage : le brouillon d'un fil de Team (modules/maTeamB1/teamEntwurf.js ENTWURF_PRAEFIX), vit le temps de l'onglet, effacé à l'envoi, rien en Nur-Ansicht — même nature que « josan:entwurf: »
  // 13.12.2026 (Z1 fusion, banc praefixliste) — clés de CET appareil écrites par les lots du jour, lues avant d'être admises (aucune donnée de personne) :
  "zwilling:q1_regelschleife",   // localStorage : le levier lancé et l'écart au départ de la boucle Q1 (q1Konzept/regelschleife.js) ; la mesure vient du serveur
  "n3pi:gemerkt",                // localStorage : le jour où la prévision « Prognose / Ist » a été notée (q2rest/prognoseIstLaden.js), une date seule
  "zwilling.schwellen.verworfen.1213",   // localStorage : les seuils proposés que l'on a écartés (q2rest/schwellenVorschlag.js)
  "zwilling:stau_absicht",       // sessionStorage : l'heure du clic sur la cloche, pour ouvrir « Warum geht es nicht weiter? », lue une fois puis ôté (zwillingNeu/steuerung/stauAbsicht1224.js)
  "zwilling:sim_absicht",        // sessionStorage : l'onglet du Regler à ouvrir, lu une fois (q6/simAbsicht.js)
  "zwilling:projekt_vorlage", "zwilling:netz_reiter",   // sessionStorage, lus une fois puis ôtés (q6/weitere.js setzen/nehmen)
  // 19.12.2026 · PLANSPIEL FIL (#284, banc praefixliste sur l'essai 4fc617b767) — clé de CET appareil écrite par le journal E3 de la ville, lue avant d'être admise :
  "ps1215:seit-blick:",          // localStorage : « zuletzt gesehen » du fil « Seit deinem letzten Blick », une clé par profil (« ps1215:seit-blick:<profil> », planspiel1215/host/seitHost.jsx merkSchluessel) — une heure et les ids du Verlauf déjà vus, ni nom ni texte, jamais envoyée (CV:958) ; la clé s'ajoute à la liste, jamais l'inverse
  // 22.12.2026 · VILLE 1222 (réunion h94) — clés de CET appareil, lues avant d'être admises (ni nom, ni motif, ni montant) :
  "josan:ville_fristen_annahmen",        // localStorage : les minutes supposées du calcul des Fristen (ville-fristen/bestand.js GERAET), des nombres seuls
  "josan:ville_fristen_blick:",          // localStorage : ce que cet appareil a déjà montré, une clé par profil (merkenAus : identifiants, limites, empreintes)
  // 23.12.2026 · PLANSPIEL-FASSUNG (h95, h96) — ce que la page et l'app se passent dans CET onglet, sessionStorage, pris une fois puis ôté :
  // 23.12.2026 · OUVERTURE DE L'APP — localStorage, aucune valeur lue, aucun nom de personne :
  "josan:lese_stufen_1223",               // les NOMS des clés que ce compte ne lit qu'en part ou en entier (lib/leseStufen1223.js)
  "josan:zwilling_katalog_1223",          // profils du compte et codes de règles : lesquelles le serveur lui donne en plus (zwillingNeu/kern/katalogMerk.js)
  "josan-planspiel-fassung",             // le paquet empaqueté de la page, posé après la connexion (planspielFassung/laden.js), ôté par la page dès sa lecture
  "josan-planspiel-geste", "josan-dossier-1225", "wily_beginnt_1225:", "josan:zwilling:loesen:angefangen:",               // « In der App übernehmen » : identifiants du choix, dix minutes au plus ; « …-an » = « 1 », l'app écoute (geste/vertrag.js)
  "josan-planspiel-projekt",             // un geste vers un projet, dix minutes au plus ; « …-an » = « 1 », l'app écoute (projekt/vertrag.js, ProjektEmpfang.jsx)
  "josan-planspiel-fahrt-an",            // « 1 » : l'app écoute ; rien d'autre, ôté en partant (fahrt/vertrag.js, FahrtEmpfang.jsx)
  "josan-planspiel-vorlieben-an",        // « 1 » : l'app écoute les préférences ; rien d'autre, ôté en partant (vorlieben/vertrag.js, VorliebenEmpfang.jsx)
  "josan-planspiel-einstellen",          // « Einstellen » : des réglages, dix minutes au plus ; « …-an » = « 1 » (regeln/vertrag.js)
  "josan-planspiel-bisher-an",           // « 1 » : l'app sait ouvrir les endroits d'avant depuis la ville ; rien d'autre, ôté en partant (einstieg/bisher.js, gesten/anschluss.js)
  "josan-planspiel-qm-an",               // « 1 » : l'app sait ouvrir « Abweichung » et « Nachfassen » pour la ville du QM ; rien d'autre, ôté en partant (gesten/anschluss.js)
  "josan-planspiel-stopp",               // « …-an » = « 1 » : l'app écoute le Stopp d'un Bereich ; rien d'autre, ôté en partant (stopp/vertrag.js, StoppEmpfang.jsx)
  "josan-planspiel-projekt",             // « Als Projekt vorbereiten » : le choix, dix minutes au plus ; « …-an » = « 1 » (projekt/vertrag.js)
  "josan-planspiel-fahrt-an",            // « 1 » : l'app répond à « Passen die Vorschläge noch? » ; rien d'autre (fahrt/vertrag.js)
  "josan-planspiel-vorlieben-an",        // « 1 » : l'app écoute les préférences ; rien d'autre (vorlieben/vertrag.js)
  "josan-planspiel-loesen-an",           // « 1 » : l'app écoute les boutons « jetzt erinnern » de la ville ; rien d'autre (loesen/empfang.js)
  "josan-planspiel-antwort",             // « …-an » = « 1 » : l'app écoute les réponses aux propositions ; « …-stand » = la dernière liste montrée (sortes et nombres, aucun nom) ; les deux ôtés en partant (antwort/vertrag.js, AntwortEmpfang.jsx)
  // 23.12.2026 · S2-HANDELN — ce que la PAGE du Leitwerk garde elle-même en localStorage (public/planspiel-fassung ; le banc ne lisait que src/). Aucun nom, aucun montant :
  "josan-planspiel-besuch", "ps-zuletzt",   // l'heure de la dernière visite, et celle de la dernière lecture vue
  "josan-planspiel-rundgang-",           // « 1 » : l'invitation au Rundgang a été montrée, une clé par profil
  "josan-ps-leitstand-",                 // localStorage : les neuf valeurs du Leitstand d'hier, par profil (leit-instrumente.js), des nombres et des dates, aucun nom
  "josan-ps-kal",                        // « 1 » ou « 0 » : le mois du calendrier est ouvert
  "planspiel:ville_modi_1222:",          // sessionStorage : le mode, les filtres et l'identifiant choisi, repris une fois puis ôtés (ville-modi/zustand.js)
  "planspiel:ville_modi_besuch_1222:",   // localStorage : l'état de chaque service à la dernière visite, une clé par profil (ville-modi/modell.js abdruck : identifiant et couleur)
];
/** Anciennes clés d'avant la bascule KV — leur présence appelle une migration. */
export const LEGACY_PREFIXE = ["josan_", "jw_", "v15_", "plan_"];
const AKTIVE_JOSAN_SCHLUESSEL = new Set([LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY]);

/**
 * @param {object} q les sources déjà chargées par l'écran
 *   { schluessel: [string], istProd, weeks, meldungen, gueltigeZiele,
 *     kosten, syncFehler }
 * Chaque champ absent laisse son contrôle non exécuté.
 */
export function diagnoseDaten(q = {}) {
  const daten = {};
  const schluessel = q.schluessel || null;

  if (schluessel) {
    daten.schluesselListe = schluessel;
    daten.erlaubtePrefixe = ERLAUBTE_PREFIXE;
    // les traces de démo ne comptent que dans les données réelles
    daten.demoSpuren = schluessel.filter((k) => String(k).startsWith("demo:"))
      .map((k) => ({ schluessel: k }));
    daten.istProd = !!q.istProd;
    daten.legacySchluessel = schluessel.filter((k) =>
      !AKTIVE_JOSAN_SCHLUESSEL.has(String(k))
      && LEGACY_PREFIXE.some((p) => String(k).startsWith(p)));
  }

  // les Schichten de toutes les semaines chargées : doublons et
  // contradictions se voient dans le temps, pas dans une seule semaine.
  if (q.weeks) { const merk = Array.isArray(q.weeks) ? SCHICHTEN_MERK.get(q.weeks) : null, stand = einsatzWeltStand();   // même plan (mêmes objets semaine), même monde → même liste ; une copie par appel
    const schichten = []; if (merk && merk.stand === stand && merk.wochen.length === q.weeks.length && merk.wochen.every((w, i) => w === q.weeks[i])) { daten.schichten = merk.schichten.map((s) => ({ ...s })); } else {
    for (const w of q.weeks || []) {
      if (!w || !w.monday) continue;
      for (const e of weekEinsaetzeGemerkt(w) || []) {
        if (!e || !clean(e.name)) continue;
        // weekEinsaetze rend l'INDICE du jour ; la date se calcule depuis
        // le lundi de la semaine — sans elle, deux semaines différentes
        // se ressembleraient et produiraient de faux doublons.
        const d = dayDate(w.monday, e.tag);
        schichten.push({ maName: e.name, datum: d ? isoDay(d) : "",
          von: e.von || "", bis: e.bis || "", baustelle: e.baustelle || "" });
      }
    }
    daten.schichten = schichten; if (Array.isArray(q.weeks)) SCHICHTEN_MERK.set(q.weeks, { stand, wochen: [...q.weeks], schichten: schichten.map((s) => ({ ...s })) }); }
  }

  if (q.meldungen) {
    daten.meldungen = q.meldungen.map((m) => ({ id: m.id, an: m.an }));
    if (q.gueltigeZiele) daten.gueltigeZiele = q.gueltigeZiele;
  }
  if (q.kosten) daten.kosten = q.kosten;
  if (q.syncFehler) daten.syncFehler = q.syncFehler;
  // 17.09.2026 — les trois sources qui manquaient depuis le 08.08 (voir plus bas).
  if (q.referenzen) { daten.referenzen = q.referenzen; daten.vorhandeneIds = q.vorhandeneIds || {}; }
  if (q.rollen) daten.rollen = q.rollen;
  // 24.09.2026 — ⑥ restait « nicht geprüft » À L'ÉCRAN après la bascule de
  // 07:49 (staging, index-C6cFlrZZ) : la vue passait `aktionen`, et cette
  // fonction ne le recopiait pas. Le contrôle et son banc étaient justes ;
  // c'est la chaîne qui perdait la donnée en route.
  if (q.aktionen) {
    daten.aktionen = q.aktionen;
    if (q.aktionenQuelle) daten.aktionenQuelle = q.aktionenQuelle;
  }
  // 24.09.2026 — ⑫ la marque de divergence. Le passage se fait ICI, et pas
  //  seulement dans la vue : c'est exactement par cet oubli que ⑥ est resté
  //  muet à l'écran le matin même de son câblage, alors que le contrôle et
  //  son banc étaient justes. La chaîne compte autant que la pièce.
  if (q.divergenz) daten.divergenz = q.divergenz;

  return daten;
}

/** Toutes les clés attendues par le schéma — sert à repérer ce qui manque
 *  autant que ce qui est en trop. */
export const BEKANNTE_SCHLUESSEL = BACKUP_KEYS;

/** ============================================================
 *  LE JOURNAL D'ERREURS, LU COMME UNE MESURE DE LA SYNCHRO.
 *
 *  13.09.2026 — l'écran ne transmettait le contrôle ⑧ que s'il avait trouvé
 *  au moins une erreur de synchro ; sinon il passait `null`, et la diagnose
 *  répondait « Sync : nicht geprüft ». Or le journal ÉTAIT lu, et il disait
 *  quelque chose : zéro. Zéro est une mesure, pas une absence — le même
 *  raccourci qu'un total de paie qui disparaît quand il vaut 0 €.
 *
 *  La distinction qui reste, elle, est réelle : un journal qu'on n'a PAS pu
 *  lire rend `null`, et le contrôle se dit alors non exécuté. C'est tout
 *  l'intérêt du module — on sait ce qu'on ne sait pas.
 *  ============================================================ */
export function syncFehlerAusJournal(fehler) {
  if (!Array.isArray(fehler)) return null;
  return fehler
    // S109-3 (BUGS-947) : `/409/` sans frontiere de mot reconnaissait le « 409 »
    //  de « Beleg 14093 fehlt », compte alors comme erreur de synchronisation.
    //  Seul un compte de diagnostic etait gonfle, mais c est ce compte qui dit
    //  si la maison va bien.
    .filter((e) => e && /\bsync|\b409\b|conflict/i.test(e.text || e.message || ""))   // 11.11.2026 (audit diagnose-demo) : le journal réel porte `message` (errorLog.pushFehler), jamais `text` — le contrôle ⑧ répondait « sauber » quoi que dise le journal ; `\bsync` : « async » n'est pas une synchro
    .map((e) => ({ schluessel: e.quelle || "—", grund: e.text || e.message }));
}

// ============================================================
//  17.09.2026 — TROIS CONTRÔLES DE PLUS REÇOIVENT ENFIN LEURS DONNÉES.
//
//  Le 13.09, l'écran System-Health annonçait « 6 Prüfung(en) konnten nicht
//  laufen » : Referenzen, Kosten, Meldungen, Aktionen, Sync, Rollen. Sync est
//  réparé le jour même (zéro est une mesure). Restaient cinq contrôles écrits,
//  relus, et jamais appelés — la forme du défaut que cette maison nomme « le
//  déclencheur manquant ». Trois d'entre eux ont une source HONNÊTE, déjà
//  chargée ou déjà employée par un autre écran ; ils entrent ici. Les deux
//  autres restent dits « nicht geprüft », et c'est vrai : les Meldungen sont
//  par profil (aucune vue globale n'existe), et « Aktionen ohne Verlauf »
//  exigerait de rapprocher chaque acte de sa ligne de journal — un chantier,
//  pas un câblage.
//
//  LA RÈGLE QUI COMMANDE TOUT CE BLOC : ne jamais produire un constat que la
//  personne ne pourrait pas défendre à l'écran. Un coût sans chantier n'est un
//  défaut QUE si sa règle effective est « direkt » ; un compte Mitarbeiter n'a
//  pas de rôle de Disposition et ne doit pas être compté « sans rôle » ; une
//  affectation TERMINÉE peut viser un véhicule sorti du parc sans que rien ne
//  soit cassé. Chaque helper porte sa borne, et son banc la fige.
// ============================================================
import { kostenmodell, wirkungFuer } from "../statistik/logic.js";
import { DISPO_ALLOW } from "../../lib/roles.js";
import { kontenStatus, kontenFehlerText } from "../../lib/kontenFehler.js";

/**
 * Les positions de coût, vues par le contrôle ④ (« Kosten ohne Zuordnung »).
 * Le contrôle ne connaît qu'un champ : `baustelle` vide = non attribuée. Ici
 * on ne laisse ce champ vide QUE si la règle EFFECTIVE de la position — celle
 * que la statistique applique vraiment (`wirkungFuer`, plus précis d'abord :
 * la position, puis le modèle réglé, puis le standard) — est « direkt » et
 * qu'aucun chantier ni A-Nr n'est nommé. Une position pauschale n'a pas à
 * nommer de chantier : elle se répartit, et le contrôle la voit attribuée à
 * sa règle, entre chevrons, pour que la liste dise pourquoi.
 * Rend `null` si les positions ne sont pas lisibles : contrôle non exécuté.
 */
export function kostenFuerDiagnose(positionen, einstellungen) {
  if (!Array.isArray(positionen)) return null;
  const modell = kostenmodell(einstellungen || null);
  return positionen.filter(Boolean).map((kp) => {
    const wirkung = wirkungFuer(kp, modell);
    const ziel = clean(kp.baustelle) || clean(kp.zielAnr);
    return {
      id: kp.id,
      betragCt: Math.round((+kp.betrag || 0) * 100),
      baustelle: ziel || (wirkung === "direkt" ? "" : `⟨${wirkung}⟩`),
    };
  });
}

/**
 * r33 · Etappe 3 (Koordination) — LE REFUS DIT SON NOM. Quand `admin-accounts`
 * refuse la liste (403 : le profil ne porte pas `ansicht.diagnose` côté
 * serveur, ou la fonction n'est pas encore déployée), `konten` reste `null` et
 * les deux contrôles qui en dépendent (⑤ Empfänger, ⑪ Rollen) se disaient
 * « nicht geprüft » sans dire POURQUOI. Rend la phrase à afficher, ou `null`
 * quand la liste a été lue.
 */
export function kontenLeseHinweis(error, data = null) {
  if (!error && data && Array.isArray(data.profiles)) return null;
  const st = kontenStatus(error);
  const grund = st === 403
    ? "Keine Berechtigung für die Konten-Liste"
    : st === 0 ? "Konten-Liste nicht erreichbar (keine Verbindung)" : kontenFehlerText(st, "") ;
  return `${grund} (admin-accounts${st ? ", HTTP " + st : ""}) — „Meldungen ohne Empfänger“ und „Rollen“ bleiben nicht geprüft.`;
}

/**
 * Les comptes de la Disposition, vus par le contrôle ⑪ (« Rollen »).
 * Source : la liste que l'écran des accès demande à la fonction de bord
 * `admin-accounts` (action « list ») — la même, pas une seconde vérité.
 * Ne comptent que les comptes `role === "disposition"` : un compte
 * Mitarbeiter n'a pas de `drole` par construction, et le compter « sans
 * rôle » serait un faux rouge sur toute l'entreprise. Les rôles admis sont
 * les clés de la matrice DISPO_ALLOW — l'autorité, pas une liste recopiée.
 * Rend `null` si la liste n'est pas lisible : contrôle non exécuté.
 */
export function rollenFuerDiagnose(profiles) {
  if (!Array.isArray(profiles)) return null;
  const erlaubt = Object.keys(DISPO_ALLOW);
  return profiles
    .filter((p) => p && p.role === "disposition")
    .map((p) => ({
      konto: clean(p.email) || String(p.id || "?"),
      rollen: [p.drole, ...(Array.isArray(p.droles) ? p.droles : [])]
        .map((r) => clean(r)).filter(Boolean)
        .filter((r, i, a) => a.indexOf(r) === i),
      erlaubteRollen: erlaubt,
    }));
}

/**
 * Les références du parc, vues par le contrôle ① (« Verweise ins Leere »).
 * Deux liens et pas davantage, parce que ce sont les deux que l'écran du
 * Fuhrpark tient pour vrais à chaque instant : le DÉTENTEUR courant d'un
 * véhicule (`fahrzeug.mitarbeiterId`) et les affectations OUVERTES
 * (`zuordnung` sans `bis`), chacune vers son véhicule et son salarié. Une
 * affectation terminée peut viser un véhicule sorti du parc sans que rien ne
 * soit cassé : c'est de l'histoire, pas une référence, et on ne la juge pas.
 * Rend `null` si le parc ou les salariés ne sont pas lisibles.
 */
export function referenzenFuerDiagnose({ fahrzeuge, zuordnungen, mitarbeiter }) {
  if (!Array.isArray(fahrzeuge) || !Array.isArray(mitarbeiter)) return null;
  const referenzen = [];
  for (const f of fahrzeuge) {
    if (f && f.id && f.mitarbeiterId)
      referenzen.push({ von: `fahrzeug:${f.id}`, feld: "mitarbeiterId", zielTyp: "mitarbeiter", zielId: f.mitarbeiterId });
  }
  for (const z of (Array.isArray(zuordnungen) ? zuordnungen : [])) {
    if (!z || z.bis) continue;
    if (z.fahrzeugId)
      referenzen.push({ von: `zuordnung:${z.id}`, feld: "fahrzeugId", zielTyp: "fahrzeug", zielId: z.fahrzeugId });
    if (z.mitarbeiterId)
      referenzen.push({ von: `zuordnung:${z.id}`, feld: "mitarbeiterId", zielTyp: "mitarbeiter", zielId: z.mitarbeiterId });
  }
  return {
    referenzen,
    vorhandeneIds: {
      fahrzeug: fahrzeuge.filter((f) => f && f.id).map((f) => f.id),
      mitarbeiter: mitarbeiter.filter((m) => m && m.id).map((m) => m.id),
    },
  };
}

/**
 * Les cloches et leurs adresses, vues par le contrôle ⑤ (« Meldungen ohne
 * Empfänger »).
 *
 * 24.09.2026 — CE CONTRÔLE SE DISAIT « NICHT GEPRÜFT » DEPUIS TOUJOURS, et le
 * motif écrit dans l'écran était « la cloche est par profil : pas de vue
 * globale ici ». C'était vrai de l'API du dépôt, dont `list(who)` ne rend que
 * ce qui revient à UNE personne. Ce n'était pas vrai du magasin : les cloches
 * vivent toutes dans un SEUL tableau, `state:notifv2`, et chacune porte son
 * adresse. La vue globale existait, elle n'était pas demandée.
 *
 * Rend `null` dès que la liste n'est pas un tableau : non exécuté, jamais vert.
 */
export function meldungenFuerDiagnose(rohe) {
  if (!Array.isArray(rohe)) return null;
  return rohe.filter(Boolean).map((n) => ({ id: n.id, an: clean(n.an) }));
}

/**
 * Les adresses qu'une cloche peut porter sans tomber dans le vide.
 *
 * LE VOCABULAIRE EST CELUI DE `notifications/logic.js#passtZuWho`, et il a
 * cinq formes, pas une de plus : le tronc commun `dispo`, un profil de la
 * Disposition `dispo:<drole>`, tous les salariés `ma:*`, un salarié nommé
 * `ma:<id>`, un compte nommé `konto:<id>`. Les rôles admis sont les clés de
 * `DISPO_ALLOW`, l'autorité de la maison, pas une liste recopiée ici.
 *
 * POURQUOI LES DEUX SOURCES SONT EXIGÉES, et c'est le cœur de cette fonction.
 * Si les comptes n'étaient pas lisibles et qu'on répondait quand même, toute
 * adresse `konto:<id>` serait comptée comme n'atteignant personne : le
 * contrôle accuserait l'app d'un défaut qui n'existe pas, sur la seule foi
 * d'une lecture manquée. Un contrôle qui crie à tort finit désarmé. On préfère
 * donc « nicht geprüft » à un rouge inventé — la règle du module, appliquée à
 * l'endroit précis où elle coûte quelque chose.
 */
export function gueltigeZieleFuerDiagnose({ mitarbeiter, konten }) {
  if (!Array.isArray(mitarbeiter) || !Array.isArray(konten)) return null;
  const ziele = ["dispo", "ma:*"];
  for (const rolle of Object.keys(DISPO_ALLOW)) ziele.push("dispo:" + rolle);
  for (const m of mitarbeiter) if (m && m.id) ziele.push("ma:" + m.id);
  for (const k of konten) if (k && k.id) ziele.push("konto:" + k.id);
  return ziele.filter((z, i, a) => a.indexOf(z) === i);
}

/**
 * Les portes écrivantes et leur trace, vues par le contrôle ⑥ (« Aktionen
 * ohne Verlauf »).
 *
 * LA SOURCE EST UNE MESURE DÉJÀ FAITE, et c'est volontaire. Le registre du
 * Gate Sweep (`src/diagnose/gate-sweep.json`) juge chaque porte du dépôt sur
 * onze contrôles, dont AUDIT : « ce geste laisse-t-il une ligne au Verlauf ».
 * Refaire ce jugement ici donnerait une seconde vérité, et deux vérités qui
 * divergent valent moins qu'une. On lit donc la sienne, et on dit d'où elle
 * vient et de quand — un écran qui tairait la date ferait passer une photo
 * pour un direct.
 *
 * 24.09.2026 — ORDRE DE PROPRIETAIRE : « toutes les portes doivent être mesurées ».
 * La première version de cette fonction ÉCARTAIT les portes dont le contrôle
 * AUDIT est « ohne » — sept ce jour-là, des quittances de lecture, une cloche
 * et trois primitives de stockage. Les écarter revenait à faire disparaître la
 * question au lieu d'y répondre. Elles sont désormais RENDUES, avec
 * `hatVerlauf: null` et le code de leur dispense dans `befreit` ; le contrôle
 * les compte, les nomme, et rougit sur toute porte qui n'aurait ni verdict ni
 * dispense écrite. Aucune porte ne sort plus du compte en silence.
 *
 * Les dispenses ne sont pas les miennes : elles viennent de la liste BEKANNT
 * du banc n°158, et deux d'entre elles ont été tranchées par Proprietaire lui-même
 * (Q8 : une LECTURE ne va pas au Verlauf universel). Ce collecteur ne les
 * accorde pas, il les TRANSMET avec leur code, pour qu'elles restent lisibles
 * et contestables.
 *
 * Rend `null` si le registre n'est pas lisible ou ne porte aucune porte
 * écrivante : contrôle non exécuté, jamais vert par défaut.
 */
export function aktionenFuerDiagnose(registre) {
  const tore = registre && Array.isArray(registre.tore) ? registre.tore : null;
  if (!tore) return null;
  const schreibend = tore.filter((t) => t && t.schreibend);
  if (!schreibend.length) return null;
  return schreibend.map((t) => {
    const audit = (t.kontrollen || {}).AUDIT || null;
    const stand = audit ? audit.stand : null;
    return {
      id: clean(t.porte) || "?",
      typ: clean(t.modul) || "?",
      hatVerlauf: stand === "gruen" ? true : (stand === "rot" ? false : null),
      befreit: stand === "gruen" || stand === "rot" ? null : (clean(audit && audit.grund) || ""),
    };
  });
}

/** D'où vient le verdict du contrôle ⑥, et de quand. Rend "" si le registre
 *  ne le dit pas : mieux vaut pas de mention qu'une mention inventée. */
export function aktionenQuelleFuerDiagnose(registre) {
  if (!registre) return "";
  const wann = clean(registre.erzeugtAm).slice(0, 10);
  const woher = clean(registre.quelle) || "Gate Sweep";
  return wann ? `${woher}, ${wann}` : woher;
}

/**
 * La marque de divergence, vue par le contrôle ⑫.
 *
 * CE QU'EST UNE MARQUE DE DIVERGENCE. Quand un geste lourd — sortie d'usine,
 * restauration, cascade de suppression — n'atteint pas le second étage (les
 * tables), la maison POSE une marque : elle déclare savoir que le magasin et
 * les tables ne disent plus la même chose. Lever cette marque exige un motif
 * signé par un humain, par conception du serveur : c'est un humain qui
 * affirme que les deux étages se sont rejoints, jamais un programme.
 *
 * 24.09.2026, DÉCISION DE PROPRIETAIRE. Mesuré le 17.09 par la porte SQL sur les
 * DEUX mondes : une marque OUVERTE depuis le 12.09, posée par la migration
 * elle-même, jamais levée — et `divergenz_offen()`, la fonction qui la
 * révèle, ouverte à tout compte connecté mais appelée par AUCUN fichier de
 * `src/`. La maison écrivait un avertissement que personne ne lisait.
 *
 * ON LIT LA TABLE PLUTÔT QUE `divergenz_offen()`, et c'est délibéré : la
 * fonction rend un booléen, et un booléen ne dit ni depuis quand ni pourquoi.
 * Un écran qui afficherait « divergence ouverte » sans le motif ni la date
 * n'aiderait personne à décider ; il inviterait même à lever la marque sans
 * savoir ce qu'on signe. La table porte les deux.
 *
 * La PLUS ANCIENNE des marques ouvertes est celle qui compte : c'est depuis
 * elle que la maison diverge. Rend `null` si la liste n'est pas lisible —
 * contrôle non exécuté, jamais vert par défaut.
 */
export function divergenzFuerDiagnose(marken) {
  if (!Array.isArray(marken)) return null;
  const offen = marken.filter((m) => m && !m.aufgehoben_am);
  if (!offen.length) return { offen: false, anzahl: 0, seit: "", geste: "", wer: "", grund: "" };
  const aelteste = offen.slice().sort((a, b) =>
    String(a.gesetzt_am || "").localeCompare(String(b.gesetzt_am || "")))[0];
  return {
    offen: true,
    anzahl: offen.length,
    seit: (() => { const g = clean(aelteste.gesetzt_am); return /^\d{4}-\d{2}-\d{2}$/.test(g) ? g : (berlinTag(g) || g.slice(0, 10)); })(),   // AUDIT-FIX modB 08.12 (B08) : le jour de Berlin, pas celui d'UTC (23:30Z = lendemain à Berlin)
    geste: clean(aelteste.geste),
    wer: clean(aelteste.wer),
    grund: clean(aelteste.grund).replace(/^Le werksreset n.a pas atteint les tables\s*:\s*/i, "Der Werksreset hat die Tabellen nicht erreicht: ").replace(/^La restauration n.a pas atteint les tables\s*:\s*/i, "Die Wiederherstellung hat die Tabellen nicht erreicht: "),   // 11.11.2026 : les deux motifs français que le client écrivait (demo/global.js, lib/backup.js) se lisent en allemand, comme celui de la cascade (lib/diagnose.js, AUD-D19-G1-003)
  };
}
