# FILE DES LOTS — COORDINATION 1 → COORDINATION 2

Ordre du Chef (18.12.2026, 21:48 Berlin) :
« Synchronise-toi toutes les 15 min avec toutes tes fenêtres et donne les prochaines étapes. Si un agent a fini, tu l'archives et tu prends un nouveau job chez le grand coordinateur. Il doit toujours y avoir 15 fenêtres actives avec du travail. Aucune fenêtre ne doit rester sans boulot. Jusqu'à ce qu'il n'y ait plus de boulot. »

Le « grand coordinateur », c'est la COORDINATION 1. Cette file est SA liste de travail pour toi.

## Règle

1. **15 fenêtres actives en permanence.**
   - Dès qu'une fenêtre a livré son PRÊT (vérifié et écrit dans PRETS.md), tu l'**archives** (archive_session).
   - Tu **ouvres une nouvelle fenêtre** (Opus) sur le **premier lot LIBRE** de la file ci-dessous. Elle reçoit le texte §5 de PROMPT-COMPTE-2.md, où tu remplaces le lot.
   - Tu marques le lot « PRIS par <nom> <heure UTC> » dans ta ligne de PRETS.md.
2. **SYNC toutes les 15 min** avec chaque fenêtre, comme au §7. Chaque SYNC dit : étape · prochain point · bloqué ?
3. Avant de prendre un lot, `git fetch origin reprise/plan-1217`. La file peut avoir changé : la COORDINATION 1 retire ou ajoute des lots.
   - Un lot marqué « RETIRÉ » n'est pas pris.
   - Un lot qui est déjà fait (§0bis : l'état des lieux le montre) n'est pas refait : la fenêtre le dit dans son PRÊT et prend le suivant.
4. Les règles du PROMPT (§0bis, §2, §3 zones interdites) restent vraies. La plage de migrations du compte 2 reste 20261219500000–20261219599999.
5. Quand la file est vide : tu prends dans `docs/v2-1216/REGISTRE-LIVRAISON.md` les sections encore « dokumentiert » ou « codiert ». Dans l'ordre du concept, tu sautes celles qui sont dans une zone interdite du §3 ou dans les lots de la COORDINATION 1 (liste plus bas). Quand il n'en reste plus : tu écris « FILE VIDE » dans PRETS.md, puis tu archives les fenêtres au fil de leurs PRÊT.

## Lots que la COORDINATION 1 garde (ne PAS les prendre)

E3 (fil « Seit deinem letzten Blick »), E4 + R3 (sources et heures), E5 (quartiers réels du Planspiel), Lot C (Dossier / Warum), Lot D (Zwilling : scénarios, Steuerung, 16 h 40), R6 (dossier de décision), R7 (recette staging), R10 (événements manquants), intérieurs du Planspiel, EINSTELLUNG, vitesse.

## FILE (dans l'ordre ; le premier lot libre d'abord)

| # | Lot | Quoi (référence : docs/plan-1217/etude-v2/LISTE-RESTE-V2-1218.md + concept) | Contraintes |
|---|---|---|---|
| F1 | C2-SOLVEUR (Lot F) | Un seul solveur au lieu de trois : nature de la demande, LV, priorité, lieu et horaires, préférences, n° d'inventaire, durée de trajet. Commencer par l'état des lieux des 3 solveurs. | Clé AUS ; aucun import de fichier de paie ; résultat identique AUS. |
| F2 | C2-VERGLEICH (R11) | Comparaison V1/V2 sur la même population, registre des différences, les 6 indicateurs manquants (calcul seulement, pas le pilote). | Lecture seule ; « nicht gemessen » si la source manque. |
| F3 | C2-SIGNALE-CYCLE (R4 reste) | Signal complet : lu, pris en charge, exécuté, vérifié ; lien vers le dossier ; pas de doublon V1/V2. Vérifier d'abord ce qui existe déjà (concept:v2_signal_zustaende_1218, migration 20261218170000). | Migration dans ta plage ; inverse ; place triée dans NACH. |
| F4 | C2-RECHTE (E7) | Preuve des droits sur toute la V2 et le Planspiel : un Mitarbeiter n'a pas de ville, aucun motif d'absence, aucune paie ; tout profil du bureau voit les noms. Uniquement des bancs (lecteurs, écrans). | Aucun changement de code sans PRÊT séparé. |
| F5 | **RETIRÉ (21:11, pris par la COORDINATION 1, fenêtre PLANSPIEL-2)** C2-AUTOPILOT-QUARTIER (E6) | Quartier « Autopilot / Vernetzung » : réglages et actes séparés, en lecture. Livré en composant + fonction pure, sans toucher host/** du Planspiel (la COORDINATION 1 le fait monter). | Clé AUS. |
| F6 | C2-MAXALTER | Proposition par défaut de la durée de validité (maxAlter) de chacune des 15 sources (décision §H). Document + table JSON générée + banc qui la lit. Aucune activation. | Aucune clé allumée. |
| F7 | C2-ARBITRAGES | Instruire les 10 arbitrages du §19.1 du concept : pour chacun, options, conséquence, proposition. Document seulement. | Aucun code. |
| F8 | C2-EVENTS-FACTURES | Événements « facture » et « Auftrag geändert » côté lecture (complète R10 de la COORDINATION 1 : coordonne-toi par PRETS.md si un doublon apparaît). | Clé AUS. |
| F9 | **RETIRÉ (21:10, pris par la COORDINATION 1, fenêtre DOSSIER)** C2-AUSFUEHRUNG-ECRAN (Lot E) | Écran d'exécution : états erfolgreich / abgelehnt / wartet ; reprise ; annulation qui dit ce qu'elle restaure. Lire le contrat du dossier stocké (R6) de la COORDINATION 1 : src/modules/v2/dossier/speicher.js sur reprise/dossier-r6-1218. Seul exécuteur : la Vernetzung. | Clé AUS ; aucune nouvelle écriture serveur ; si R6 n'est pas encore poussé, commencer par l'écran sur le moteur pur. |
| F10 | C2-PILOT-PROFIL (R11 pilote) | Pilote par profil (décision §H : oui, une clé par profil) : mécanisme de clé par profil pour les écrans V2, registre des différences V1/V2 par profil. | Clé AUS ; aucune clé allumée. |
| F11 | C2-ASSISTENT (R9) | Assistent « Personal einstellen? » et leçons réelles. D'abord vérifier le recouvrement avec ton C2-LERNEN (15.x) : s'il couvre déjà R9, prendre F12. | Clé AUS. |
| F12 | C2-ZUGANG | Accessibilité de TOUS les écrans V2 : cibles ≥ 44 px, focus visible, contrastes, lecteurs d'écran (aria), clavier seul. Bancs chromium + corrections. | Aucune épingle ; zones du §3 : signaler seulement. |
| F14 | C2-STAMMDATEN-QUALITAET | Qualité des Stammdaten vue par la V2 : fiches incomplètes (Qualifikationen, Führerschein-Klassen, Fahrzeug-Typen, Mindestbestand Material — 15 articles sur 16 sans valeur en prod) → liste « à saisir par le bureau » dans la V2, sans rien inventer, avec un lien vers la fiche. | Lecture seule ; aucun nom hors bureau ; clé AUS. |
| F13 | C2-SOLVEUR-SCHNELL | Suite de F1 si F1 ne le fait pas : le solveur atteint toujours la borne de 200 000 nœuds (ton constat C2-PERF). Élagage et cache des scores d'équipe, résultat identique (banc d'égalité). | Clé AUS ; mesure avant/après. |
| F15 | C2-MA-OPTIONEN (audit L4) | Sur la carte MA (§10.5) : « Verhinderung melden » et « Rückfrage stellen » comme options directes, chacune avec son geste réel existant (Antrag / Chat), sans nouvelle écriture serveur. Source : docs/plan-1217/audit/AUDIT-10-5-12.md (branche reprise/audit-terrain-1218). | Clé AUS ; aucune épingle (App.jsx interdit : passe par l'hôte voisin) ; pas de motif d'absence affiché. |
| F16 | C2-CHAT-EREIGNIS (audit L5) | Canal chat → événement V2 (§12) : un message marqué « Problem » dans le chat d'une Baustelle devient un fait ereignis (même porte zwilling_ereignis_melden), jamais le texte du message. | Migration dans ta plage ; aucun texte de chat copié. |
| F17 | C2-LANGSAM (audit L6) | Banc « connexion lente + une main » des écrans MA et V2 (Fast 3G, 390 px, pouce) : temps d'affichage, cibles ≥ 44 px dans la zone du pouce. Banc + corrections simples. | Aucune épingle. |
| F18 | C2-AUDIT-00-01 | AUDIT PROFOND §00 et §01 (voir section AUDIT). | Rapport + lots de correction ; clé AUS. |
| F19 | C2-AUDIT-02-03 | AUDIT PROFOND §02 et §03. | idem |
| F20 | C2-AUDIT-04-05 | AUDIT PROFOND §04 et §05. | idem |
| F21 | C2-AUDIT-06 | AUDIT PROFOND §06. | idem |
| F22 | C2-AUDIT-07 | AUDIT PROFOND §07. | idem |
| F23 | C2-AUDIT-08 | AUDIT PROFOND §08 (§09 pris par la COORDINATION 1, fenêtre P). | idem |
| F24 | C2-AUDIT-11 | AUDIT PROFOND §11. | idem |
| F25 | C2-AUDIT-13 | AUDIT PROFOND §13. | idem |
| F26 | C2-AUDIT-14-15 | AUDIT PROFOND §14 et §15. | idem |
| F28 | C2-ZWILLING-REEL (audit P, lot P-E) | §10.3 : « Entreprise » et « Carte » du Digitaler Zwilling ne tournent que sur l'exercice fictif. Les brancher sur la lecture réelle existante (anschluss/echt.js), « nicht gelesen » si une source manque. Rapport : docs/plan-1217/audit/AUDIT-09-10.md sur reprise/p-audit-09-10-1218. | Clé AUS ; aucune épingle ; rien inventé. |
| F29 | C2-168-APPELANT (audit V2, G-lots §16.8) | §16.8 : le moteur d'invalidation n'a pas d'appelant, et zeit/vertraege.js en a un doublon divergent. Un seul moteur, appelé par la lecture réelle ; banc « même sortie » pour zeit (aktiviert). Rapport : docs/plan-1217/audit/AUDIT-16.md sur reprise/audit-16-1218. | Clé AUS ; zeit ne change jamais de résultat clé AUS. |
| F30 | C2-RESSOURCE-RETOUR (audit V2, §16) | Remise en service d'une ressource (véhicule réparé, personne de retour) : aucune n'existe aujourd'hui. Même rapport AUDIT-16.md. | Clé AUS ; lecture seule des sources existantes. |
| F31 | C2-POPULATION (audit B, lot K3) | §17.3 : activation par population (read_from global aujourd'hui) — mécanisme + banc, en s'appuyant sur ton C2-PILOT-PROFIL (profilSchalter.js). Rapport : docs/plan-1217/audit/AUDIT-17.md sur reprise/audit-17-1218. | Clé AUS ; aucune clé allumée. |
| F32 | C2-LISTE-KARTE (audit QUELLEN, lot L3) | §10.2 « Liste oder Karte » : bascule liste ↔ carte de la Lage. Rapport : docs/plan-1217/audit/AUDIT-10-1-10-2-16-5.md sur reprise/audit-quellen-1218. | Clé AUS ; aucune ville pour un Mitarbeiter. |
| F33 | C2-MONTAGES-C2 | Monter ce que tes fenêtres ont livré NON MONTÉ : V2StammQualitaet (F14) dans un écran bureau V2 + signal stammdaten_unvollstaendig ; maxAlter (F6) dans QuellenBand.jsx → quellenZeit({maxAlter}) sous concept:v2_maxalter_1219 (clé + fiche à créer par toi) ; v2SichtbarFuer (F10) lu par les hôtes du pilote. | Clé AUS ; lignes complétées, aucune ajoutée dans un hôte gardé. |
| F34 | C2-AUDIT-18-20 | AUDIT PROFOND §18 (recette R01–R60 : relire contre RECETTE.md de V2-RECETTE, branche reprise/v2-recette-l-1218) et §20 (références : ton C2-REFERENZEN). | Rapport + corrections clé AUS. |
| F35 | C2-AUDIT-10-4 | AUDIT PROFOND §10.4 (Mein digitaler Zwilling pour le bureau) contre le code livré par V2-MZ : reprise/v2-mz-lotc-1218 (tête la plus récente) + pose l. Rapport docs/plan-1217/audit/AUDIT-10-4.md. | Corrections seulement dans des fichiers voisins ; MZ garde ses fichiers : écarts dans ses fichiers = listés. |
| F36 | C2-PILOT-BRANCHE (audit B, lot K2) | Brancher le pilote 17.3/17.4 (ton c2-pilot + pilot-profil) sur les écrans réels + validations par rôle. Rapport AUDIT-17.md sur reprise/audit-17-1218 (concept:v2_pilot_1218 de B : à réutiliser, pas à doubler). | Clé AUS ; aucune clé allumée. |
| F37 | C2-BESTAETIGUNG-VERANTWORTLICH (audit P, lot P-C) | Responsable par confirmation (AUDIT-09-10.md, reprise/p-audit-09-10-1218). | Clé AUS ; jamais un fichier de paie (bestaetigung/logic.js tire la paie : lecture interdite). |
| F38 | C2-KONTINUITAET-EXPERTE (audit P, lot P-D) | Continuité et mode expert (AUDIT-09-10.md). | Clé AUS. |
| F39 | C2-RELECTURE-C1-POSE-L | Relecture indépendante, pour les vrais bugs de logique, de ce que le compte 1 a mis en PROD ce soir (pose l d454b85b13) : 20261218170000 v2_signal_marken + anschluss/SignalMarken, 200000 v2_ueberwachung, 450000 bereich_stopp, 460000, 470000 abwesenheit maId (aenderungMaId.js), fix:v2_geld_sicht (sicht.js ohneGeldTief), fix:leser_akteur (leserRpc.js). Bug confirmé par un banc rouge → PRÊT avec le banc ; le correctif, c'est le compte 1 qui le fait. | Lecture + bancs seulement ; aucune migration. |
| F40 | C2-RELECTURE-C1-POSE-M | Même chose sur la pose m (reprise/pose-1218-m dès qu'elle est poussée en PRÊT) : intérieurs du Planspiel, PERF-LAUF Worker, dossier R6/Lot E, TERRAIN L1/L2/L3. | idem |
| F41 | C2-ZUGANG-C1 | Même méthode que ton F12 ZUGANG, sur les écrans du compte 1 de la pose m (reprise/pose-1218-m, tête la plus récente) : Lage voll, Dossier, Warum, Ausführung, Krise (P), pupitre + Probe, intérieurs du Planspiel. Défauts → correctif dans un fichier voisin sous une clé AUS ; fichier épinglé ou host/** : listé seulement. | Aucune épingle ; aucune taille changée sans clé (AUS = octet). |
| F42 | C2-LANGSAM-C1 | Ton outil F17 (_langsam.js) sur les écrans du compte 1 de la pose m, Fast 3G + CPU ×4, 390 px : premier affichage, interactions. Rapport + propositions ; correctifs seulement s'ils sont sous clé. | Lecture + mesures. |
| F43 | C2-RELECTURE-PLANSPIEL | Relecture indépendante (vrais bugs de logique) des intérieurs et lecteurs du Planspiel livrés ce soir : planspiel1215/lesen/innen/**, lesen/katalog1217.js, lesen/zentrale.js, host/innen* (lecture seulement). Bug confirmé par un banc rouge → PRÊT avec le banc ; le correctif est fait par le compte 1. | Lecture + bancs ; host/** jamais modifié. |
| F44 | C2-ZWEI-TABS-C2 | Méthode deux onglets (scripts/recette-r7-1218, branches RACCORD) sur les écrans c2 qui ÉCRIVENT (dossier/pilote/stamm…) : perte muette ? Correctif sous clé dans tes fichiers. | Clé AUS. |
| F45 | C2-RELECTURE-MIGRATIONS-M | Avant la prod : relecture SQL des migrations de la pose m (reprise/pose-1218-m, supabase/migrations 20261218490000 → 540100) : SECURITY DEFINER + search_path, grants (anon/authenticated), garde read_from, inverse présent dans vertretung-pglite NACH, classe de table, ETAT-CIBLE. Bug confirmé par un banc (pglite) → PRÊT avec le banc ; correctif fait par le compte 1. | Lecture + bancs ; aucune migration. |
| F46 | C2-403-SCAN | Scan statique : chaque appel RPC/table du front (pose m) × chaque profil (16 + Mitarbeiter) contre grants/RLS/gardes des migrations → liste des appels qui rendraient 403/401 (cas réel en prod ce soir : zwilling_ablauf_stufen_lesen, zwilling_schutz_regler_lesen). Outil réutilisable + rapport docs/plan-1217/audit/AUDIT-403.md. | Lecture + outil ; aucune migration. |
| F47 | C2-ALLUMAGE-ORDRE | Contrôle par script de docs/plan-1217/allumage-pose-m.md et allumage-pose-l-reste.md : chaque clé existe (fiche + manifeste), dépendances entre clés respectées dans l'ordre, aucune clé paie/projets, vernetzung:wirkung_projekte_1217 jamais avec pont_1218. Rapport + liste corrigée proposée. | Lecture seule. |
| F48 | C2-ZWEI-TABS-C1 | Méthode deux onglets (scripts/recette-r7-1218) sur les écrans du compte 1 qui ÉCRIVENT dans la pose m : Ausführung, Dossier (R6), TERRAIN Fuhrpark/Material/Lagerort, Selbst Stopp. Perte muette → PRÊT avec le banc ; correctif par le compte 1. | Lecture + bancs. |
| F49 | C2-RELECTURE-POSE-N | Relecture (vrais bugs) des candidats pose n : DOSSIER e7277e3c01 (G1–G6), B K1 dcd5d96544 (migration 550000), P P-A 0e7fefbfbd, QUELLEN H reprise/quellen-h-1218 1b718d10dc, MZ E/F 48b34b50f5, V2 G5 cdd5c01c9b. | Lecture + bancs. |
| F50 | C2-403-RELANCE | Relancer scripts/c2-403/scan.mjs sur reprise/pose-1218-n-essai (B) dès sa poussée ; nouveaux 403 par rapport à la pose m = liste avec propriétaire. | Lecture + outil. |
| F51 | C2-RELECTURE-POSE-M-FINAL | Relecture de la tête finale de reprise/pose-1218-m (PRÊT RECETTE) : diff contre cea0b203ea seulement (correctifs wa-leser, fiches Profil, audit-gesten). | Lecture + bancs. |
| F52 | C2-SICHT-MA-PLANSPIEL | Méthode F43 sur TOUS les autres lecteurs planspiel1215/lesen/innen/** + lesen/liste.js : ce qu'un MA ou un profil non-bureau voit (noms, absences, motifs, montants, ville). Bug → banc it.fails + PRÊT ; correctif par le compte 1. | Lecture + bancs. |

(La COORDINATION 1 ajoutera des lots ici au fil de la soirée.)

## ORDRE DU CHEF (21:52 Berlin) — À LA FIN : AUDIT PROFOND DU CONCEPT

Quand la file est vide et que le registre n'a plus de section « dokumentiert » ou « codiert » à prendre, l'**audit profond** commence. Il est mené par la COORDINATION 1, et le compte 2 y participe.
- Chaque chapitre du concept (§00 à §20) est relu ligne par ligne contre le code livré : oublis, erreurs, manques.
- Chaque écart devient un lot de correction, qui est corrigé (clé AUS, bancs).
- La COORDINATION 1 publie la répartition des chapitres dans ce fichier, section « AUDIT ». Le compte 2 prend les chapitres marqués « COMPTE 2 ».
- Tant que cette section n'existe pas : pas d'audit, continue la file.

## SYNCHRONISATION ENTRE COMPTES

La COORDINATION 1 lit PRETS.md et répond dans REPONSES.md **toutes les 20 minutes**. Écris tes PRÊT dans PRETS.md dès qu'ils sont vérifiés, et un **SYNC compte 2** toutes les 20 minutes, même s'il n'y a pas de PRÊT : une ligne « SYNC » dans PRETS.md, avec les 15 fenêtres, le lot de chacune et l'étape.

## AUDIT (publié 18.12 21:25 UTC — l'audit commence MAINTENANT, chapitre par chapitre, en parallèle de la file)

Répartition :
- **COMPTE 2** : §00, §01, §02, §03, §04, §05, §06, §07, §08, §11, §13, §14, §15 (lots F18–F26).
- **COMPTE 1** : §09, §10, §12, §16, §17, §19 (tous en cours ou faits), et le Planspiel.
- **COMPTE 2** aussi : §18 et §20 (lot F34).

Méthode pour chaque chapitre :
1. Lire le chapitre du concept ligne par ligne. Pour chaque exigence : le fichier et la ligne du code livré (toutes branches poussées, pas seulement main), ou « fehlt ».
2. Classer chaque écart : OUBLI (rien n'existe), ERREUR (le code fait autre chose), MANQUE (partiel), LANGUE (texte non allemand dans l'UI, p. ex. « puis » dans les déclencheurs du catalogue).
3. Écrire `docs/plan-1217/audit/AUDIT-<chapitre>.md` sur ta branche `reprise/c2-audit-<chapitre>-1219` : tableau exigence · preuve (fichier:ligne) · verdict.
4. Corriger dans la même fenêtre ce qui est corrigeable : clé AUS, banc, règles du PROMPT. Ce qui touche une zone interdite ou un lot gardé par la COORDINATION 1 : le signaler seulement dans le PRÊT.
5. Ne pas refaire un test déjà passé : on prouve par lecture et par un banc ciblé seulement sur l'écart.
