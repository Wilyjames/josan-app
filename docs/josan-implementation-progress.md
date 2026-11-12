# Suivi d'implémentation — mission en 29 blocs (Wortlaut 48/50)

> Fichier de suivi OBLIGATOIRE. Mis à jour après CHAQUE bloc, avant de continuer.
> Reprise après interruption : toujours au premier bloc qui n'a pas le statut
> `TERMINÉ` ou `DÉJÀ OPÉRATIONNEL`.
> Texte de la mission : `docs/MISSION-BLOECKE.md` (mot à mot, non reformulé).
> Registre des exigences : `docs/ANFORDERUNGEN-WORTLAUT.md`.

Statuts : `NON VÉRIFIÉ` · `DÉJÀ OPÉRATIONNEL` · `PARTIELLEMENT OPÉRATIONNEL` · `EN COURS` · `TERMINÉ` · `BLOQUÉ`

| # | Bloc | Statut | Déjà existant | Éléments manquants | Fichiers modifiés | Migrations | Tests | Résultat | Fin | Remarques |
|---|------|--------|---------------|--------------------|-------------------|-----------|-------|----------|-----|-----------|
| 1 | Audit technique du projet | TERMINÉ | audit jamais formalisé | résumé d'architecture, risques, inventaire | docs/josan-implementation-progress.md, docs/ARCHITEKTUR-AUDIT.md, docs/MISSION-BLOECKE.md | aucune | `npx vitest run` | 1744/1744 ✓ | 04.08.2026 | aucune fonction métier modifiée (consigne du bloc) |
| 2 | Verlauf, dates et traçabilité | TERMINÉ | système central lib/verlauf.js (ts/akteur/vorher/nachher/grund/dateien), audits par domaine | champ rôle ; acteur de session ; traces Bestätigung/Anträge/Freigabe ; date complète Europe/Berlin au scan matériel ; archives anti-perte | lib/verlauf.js, lib/dates.js, lib/backup.js, legacy/App.jsx, modules/bestaetigung/repository.js, modules/antraege/repository.js, modules/verwaltung/repository.js, modules/demo/global.js, modules/material/components/MaterialVerfolgung.jsx+MaterialMaBereich.jsx (+3 fichiers de test) | aucune (KV ; event_log tables déjà en migration P1, dormant) | `npx vitest run` | 1751/1751 ✓ (+7 neufs) | 04.08.2026 | vrai KV : rolle prouvé en ligne puis sondes nettoyées (4 entrées LN intactes) |
| 3 | Statuts des Schichten | TERMINÉ | les 8 statuts + statusWirkung (autorité), porte de confirmation, Durchführung, cascade Gelöscht, exclusions Lohn/AZK/Wochen/Statistik/Kraftstoff/Nachweis | trace du changement de statut (ancien/nouveau/responsable/date/heure/motif) ; listes LN trop strictes (excluaient l'Ausfall unbezahlt — n°55) | lib/planspur.js (neuf), legacy/App.jsx (setDay), modules/ln/logic.js (lnRelevant) + 2 fichiers de test | aucune | `npx vitest run` | 1755/1755 ✓ (+4) | 04.08.2026 | statuts INTACTS (n°53/54) ; LN : seul Storniert exclu (n°55) |
| 4 | Einsatzplanung sans limite | TERMINÉ | horizon libre (addWeek toute date, index illimité), pagination ‹› + liste des semaines, archive auto >8 sem., filtres statut/MA, création par date | boot chargait TOUT d'un coup ; temps réel rechargait TOUT par événement ; pas de saut à une date | lib/ladeplan.js (neuf), legacy/App.jsx (boot fenêtré + hydratation par vagues + rechargement ciblé plan:week + saut de date WeekPicker) + ladeplan.test.js | aucune | `npx vitest run` | 1767/1767 ✓ (+10) | 04.08.2026 | l'état vivant gagne sur l'hydratation ; wi ré-ancré par tag |
| 5 | Confirmation des Schichten | DÉJÀ OPÉRATIONNEL | porte complète : NICHT_BESTAETIGT (zaehlt/lohn/fuel false), verrou après fin de Schicht (selbstAntwortErlaubt), rétroactif = Einsatzleitung (UnbestaetigtBoard, erfasstVon/entschieden_von/ts/grund + trace Bloc 2), semaine = seulement les Schichten présentes (fingerprint/snap, clé b:t:p), sélecteur Tank = wirk.fuel | rien | aucun (vérification pure) | aucune | vitest ciblé bestaetigung+kraftstoff+lohn+MA | 235/235 ✓ | 04.08.2026 | rien reprogrammé — preuves noteées au journal |
| 6 | Team vom Vortag | DÉJÀ OPÉRATIONNEL | bouton-Vorschlag pur : remplit UNIQUEMENT les cellules vides (fonction + nom), jamais d'écrasement, tout reste éditable, aucun automatisme | seul un test dédié manquait → règle extraite en lib/vortag.js (comportement identique) + 6 tests | lib/vortag.js (neuf), legacy/App.jsx (appel), lib/__tests__/vortag.test.js | aucune | `npx vitest run` | 1773/1773 ✓ (+6) | 04.08.2026 | « une modification de l'utilisateur ne doit pas être écrasée » testé mot à mot |
| 7 | Présence réelle sur le chantier | TERMINÉ | Durchführung (fait/pas fait+motif), ist (horaires réels), anwesen (check-in MA), praesenzVergleich (jamais affiché), Klärung complète LN⇄EL | signalement d'ÉQUIPE par le Sakra ; panneau Plan⇄Réalité à l'écran ; cycle 6 statuts ; décision EL (valider/clôturer) tracée | modules/durchfuehrung/kontrolle.js (neuf), components/PraesenzKontrolle.jsx (neuf), DurchfuehrungBoard.jsx, ln/klaerung.js (id/pi), legacy/App.jsx (Sakra-Team + props), backup.js, demo/global.js, baustelleCascade.js + kontrolle.test.js | aucune | `npx vitest run` | 1782/1782 ✓ (+9) | 04.08.2026 | statuts dérivés des faits ; décision EL seule saisie |
| 8 | Leistungsnachweise et SAKRA-Kanal | TERMINÉ | LN cycle complet, storniert exclu (n°55), Ausfall documenté jamais prestation ; Kanal : personne précise, pièces, rapport-Schicht, fil archivé | plusieurs destinataires ; rattachement Baustelle sans Schicht ; multi-PDF par LN (n°57) ; vue Praesenz chez le LN-Manager (données validées) | ln/kanal.js, kanalRepository.js, SakraKanal.jsx, repository.js, hooks.js, logic.js, SakraLnBereich.jsx, LnManagementView.jsx + tests | aucune | `npx vitest run` | 1787/1787 OK (+5) | 04.08.2026 | n°57 intégré ; rétrocompat v1 stricte (fileId=1er) |
| 9 | Verwaltung et validité des documents | TERMINÉ | types/documents (typ, émission, expiration, fichier, statut), maPlanbar+régime, alertes warnungTage, Lohn-Sperre, médical DSGVO | pruefung wer/am/status (Bestandsschutz 04.08) ; verrou de planification réel (setP/1-Klick/Vortag) ; UI Prüfen + motifs exacts ; 4 types nommés ; cloche avant expiration ; Lohn-Sperre alignée | verwaltung/logic+repository+hooks+index+VerwaltungBereich, legacy/App.jsx, lib/vortag.js, lohn/LohnBereich.jsx + tests | aucune | `npx vitest run` | 1793/1793 ✓ | 04.08.2026 | blocage appliqué dans la LOGIQUE partagée (KV sans serveur) ; trigger serveur prêt dans les migrations dormantes |
| 10 | Krank, Urlaub et indisponibilité | TERMINÉ | absences genehmigt → isAbsent/assistant/réconciliation pendeln ; formulaire généré ; statuts 4/5 ; reset 30.03 dérivé (urlaubRest) | verrou d'affectation (raison+von+bis) aux 3 chemins ; Vorlage TÉLÉVERSÉE par la Verwaltung + cycle MA 1-5 ; statut storniert (+remboursement des jours) ; verfall 30.03 DOCUMENTÉ 1×/an (marque anti-double) ; n°63 : Krank/Urlaub/UP remontent dans le Lohn-Monat | legacy/App.jsx, verwaltung/repository+hooks+VerwaltungBereich, lohn/LohnBereich.jsx + tests | aucune | `npx vitest run` | 1798/1798 ✓ (+2) | 04.08.2026 | même source que le Nachweis (kategorienAusDaten) |
| 11 | Base du module Lohn | TERMINÉ | Grundlohn individuel + composition Grundlohn+Zusatz (global) + taux explicites + 13 codes (n°35) | recherche globale par MA dans TOUT le module (Bereich : Monat/Verlauf/Nachweis-AZK/Büro/Abzüge ; matrice Stundenlöhne ; Lohn-Monat legacy ; Lohnabrechnungen) ; Funktionszusatz INDIVIDUEL par MA (barème de Lili : rateFor + normSd re-clé par code + éditeur ±) | lib/lohn.js, LohnBereich.jsx, BueroTab.jsx, LohnabzuegeTab.jsx, NachweisTab.jsx, legacy/App.jsx + tests | aucune | `npx vitest run` | 1802/1802 ✓ (+4) | 04.08.2026 | +0 explicite bloque le global ; jamais imposé à tous |
| 12 | Vertragsart, Lohnsteuerklasse et AZK | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 13 | Règles de calcul du Lohn | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 14 | Vorlage-Nachweis | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 15 | Personnel de bureau et de chantier | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 15b | Templates / PDF du Nachweis (exemple Abdullahi) | TERMINÉ | voir journal | | | | | | 04.08.2026 | ajouté le 04.08 (n°66) ; après le module Lohn |
| 16 | Tank-Anfrage et plusieurs PDF | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 17 | Règles de la Tank-Anfrage | TERMINÉ | voir journal | | | | | | 04.08.2026 | + n°75 |
| 18 | Aperçu du matériel en temps réel | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 19 | Scan QR et Einsatztabelle | TERMINÉ | voir journal | | | | | | 04.08.2026 | + n°76 |
| 20 | Transfert du matériel entre Baustellen | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 21 | Acceptation et refus du matériel | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 22 | Annulation et échec d'une Materialausgabe | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 23 | Matériel et Schichten annulées | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 24 | Module Unterkunft | TERMINÉ | voir journal | | | | | | 04.08.2026 | + n°77 (bug) |
| 25 | Fahrgemeinschaft et Fuhrpark | TERMINÉ | voir journal | | | | | | 04.08.2026 | |
| 26 | Aufgabenverwaltung | TERMINÉ | commentaires (nachrichten), pièces jointes (dateien/file:), organisation, calendrier | 7 statuts + historique + geprüft ; responsable (personne) ; collaborateurs ; sous-tâches ; 6 filtres ; UI commentaires/anhang côté Teamleiter | koordination/logic.js, repository.js, TeamleiterBereich.jsx + 2 fichiers de test | aucune | `npm test` | 1865/1865 ✓ (+14) | 05.08.2026 | rien retiré des menus (n°60) ; verworfen conservé (historique) |
| 27 | Optimisation des menus | SAUTÉ | | | | | | | 05.08.2026 | sauté sur ordre de le propriétaire (« non saute le block 27 », 05.08.2026) — ne PAS y revenir sans son signal |
| 27b | Optimisation de chaque module (front+back) = AUDIT GLOBAL (n°79-91) | TERMINÉ | code-split livré 05.08 : chunk principal 4 084→1 984 kB (gzip 1 300→560), 24 écrans lazy, xlsx à la demande | campagne 50 scénarios/module : 01 koordination TERMINÉ (50/50) ; suite = docs/BLOC27B-AUDIT.md | App.jsx, lib/excel.js, szenario.27b-01 + docs | aucune | `npm test` | 1915/1915 ✓ | | méthode et tableau : docs/BLOC27B-AUDIT.md ; n°82 : toute erreur vue est corrigée avant de continuer |
| 27c | Globale Demo : le site entier, sans trace | TERMINÉ | préfixe demo: + drapeau temps réel | 2 TROUS COMBLÉS : `foto:` non isolé (photo de profil de test écrasait la vraie) ; chats/fichiers/avatars non copiés (démo amputée) | lib/storage.js, modules/demo/global.js, szenario.27c-globale-demo | aucune | `npm test` | 22/22 ✓ | 06.08.2026 | multi-utilisateurs en ligne : espace demo: partagé, bascule temps réel |
| 28 | Tests globaux et recette finale | TERMINÉ | recette mécanique sur les vrais fichiers | szenario.28-rezeptur : blocs tous clos, permissions (socle/cloisons/master), 39 migrations horodatées+RLS, rétrocompat (LN v1, statut hérité, NaN), bornes perf (Verlauf/Notif/Plan/broadcast/code-split), sécurité (0 secret client, log médical, isolation démo), Lohn (brut≥0, sommes closes, AZK, n°55/64) | szenario.28-rezeptur.test.js | aucune | `npm test` | 32/32 ✓ | 06.08.2026 | suite complète 2792 tests | | | | | | | | |
| 29 | PDF du Mitarbeiterverlauf (template) | TERMINÉ | nachweisReihe (un Nachweis/mois, chaîne AZK) + nachweisVerlaufPdfErzeugen (une page Vorlage/mois) ; bouton « PDF (Vorlage) » dans le Verlauf, l'ancien rendu premium reste en « Übersicht » | correspond à la planification : mois vides sans page, solde traverse, main prioritaire | lohn/nachweis.js, nachweisPdf.js, LohnBereich.jsx | aucune | `npm test` | 7/7 ✓ | 06.08.2026 | Wortlaut 50 |

## Journal des blocs

### BLOC 1 — Audit technique du projet · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** (`docs/MISSION-BLOECKE.md`) : inspecter la stack
technique ; la structure du frontend ; la structure du backend ; la base de données ;
les migrations ; l'authentification ; les rôles ; les permissions ; les modules
existants ; les services temps réel ; les tests existants ; les tâches automatiques ;
le stockage des fichiers ; la génération des PDF ; l'OCR existant ; les problèmes de
duplication. Ne modifie pas encore les fonctions métier. Crée uniquement : le fichier
de suivi ; un résumé de l'architecture ; la liste des risques ; la liste des
fonctionnalités déjà présentes.

**Fait** : les 16 points d'inspection sont couverts dans `docs/ARCHITEKTUR-AUDIT.md`
(résumé d'architecture + risques + inventaire des fonctionnalités présentes) ; ce
fichier de suivi est créé. Aucune fonction métier n'a été modifiée.

### BLOC 2 — Verlauf, dates et traçabilité · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** (`docs/MISSION-BLOECKE.md`) : Vérifie d'abord si
un système central de Verlauf existe déjà. Chaque action importante dans tous les
modules doit enregistrer : date complète ; heure complète ; utilisateur ; rôle ;
action ; entité concernée ; ancien statut ; nouveau statut ; motif ; documents
éventuels. Cela concerne notamment : création ; modification ; confirmation ;
validation ; refus ; suppression ; annulation ; transfert ; Umbuchung ; retour ;
changement de statut ; correction manuelle. Dans le scan du matériel, le Verlauf
ne doit jamais afficher uniquement le nom de la Baustelle. Chaque entrée doit
avoir une date complète. Conserve les historiques, même lorsque l'élément n'est
plus actif. Termine et teste ce bloc avant de passer au bloc 3. (+ principes :
« Utilise le fuseau horaire : Europe/Berlin. Chaque Verlauf doit contenir une
date et une heure complètes. » ; Wortlaut 52 : tous les modules, tous les rôles.)

**Fait** : système central vérifié (lib/verlauf.js, déjà en place — conservé) ;
champ `rolle` ajouté à chaque entrée + acteur de session (`setVerlaufAkteur`,
réglé par App.jsx au login/changement de profil — TOUS les rôles, Wortlaut 52) ;
traces ajoutées où elles manquaient — Bestätigung (réponse Schicht avec
vorher→nachher+motif, semaine entière, reprise, validation/rejet WhatsApp,
bascule automatique absence), Anträge legacy (dépôt + décision, avec pièces),
Anträge sonstige (dépôt/décision/suppression), Freigabe Einsatzleitung ;
affichage scan matériel : date COMPLÈTE (année) + heure, fuseau Europe/Berlin
(`berlinDatum`/`berlinZeit` dans lib/dates.js) ; historiques conservés : le
débordement de la fenêtre vive (500) part en archives (`state:eventlog_archiv`,
lisible par `verlaufArchiv`), intégré backup/démo globale/Werksreset. Preuves :
1751/1751 tests ; rolle constaté dans le vrai KV puis sondes retirées une à une
(les 4 entrées LN du 27.07 intactes) ; console navigateur propre.

### BLOC 3 — Statuts des Schichten · TERMINÉ le 04.08.2026

**Ordres directs reçus pendant le bloc** : n°53 « ne touche pas au statut des
schichten c est deja bon comme c est.. » ; n°54 « commence le block 3 ici sans
modifier les statut de schicht deja existant. » ; n°55 « non a ausfallschicht
bezahl ou unbezalht le ln ne doit pasetre exclu..l exclusion est juste pour les
schicht storniert..dans les ausfallschicht l entreprise recoit les sous..si le
ausfallschicht est unbezahlt..l entreprise recoit les sous..c est le mitarbeiter
qui ne recevra rien » (texte complet du bloc : docs/MISSION-BLOECKE.md, BLOC 3).

**Fait** : les statuts eux-mêmes n'ont PAS été touchés (statusWirkung, porte,
Durchführung, cascade — intacts). Vérification module par module des
exclusions storniert/gelöscht : Lohn (lohnVoll w.lohn), AZK/Nachweis
(nachweis.js « storniert / gelöscht / non confirmé : dehors »), Wochenübersicht/
Wochenbilanz/totaux (computeWeek filtre wirk.zaehlt), statistiques/rapports
(geld.js/abschluss), Tank-Anfragen (wirk.fuel, prognose kraftstoff), matériel
(stock = mouvements réels ; stornoMaterial rapatrie le matériel des Schichten
mortes), Unterkünfte (aucune occupation automatique par Schicht), historique
visible (plan + Lösch-Protokoll Datencenter), Baustelle annulée = cascade
testée. Ausfall bezahlt : payé sans Zuschläge, marqué « Ausfall » (jamais
prestation exécutée), pas de matériel ni Tank. Ausfall unbezahlt : jamais payé.
COMPLÉTÉ (autour des statuts) : trace du changement de statut —
lib/planspur.js `schichtStatusSpur` appelé par setDay (PlanEdit) : ancien→
nouveau, responsable+rôle de session, date du jour, motif demandé au passage en
storno ; et n°55 : `lnRelevant` dans ln/logic.js — les listes LN du Sakra/MA
gardent les Ausfallschichten (bezahlt ET unbezahlt), seul Storniert sort
(management.js le faisait déjà). Preuves : 1755/1755 tests (+4), build, deploy.

### COMPLÉMENT BLOC 3 · 04.08.2026 — question de le propriétaire : « SI ON LOSCHEN
MANUELLEMENT UN BAUSTELLE QUES CE QUI SE PASSE? tout doit etre exclu... »

Réponse vérifiée dans le code : la cascade (lib/baustelleCascade.js) retire le
chantier de material (bewegungen/rueckgaben/audit/vorschläge), LN/factures/
photos/statuts-fichiers (réindexés), hinweise, tankbelegzuordnung,
confirmations conf/conf2 (réindexées), Durchführung (remappée), chats
(réindexés), ist/anwesen/psaq, WhatsApp/relances, fuelreq/sonstige anträge/
koordination, eventlog filtré, finances, Kosten Verwaltung+Statistik,
Fuhrpark, adresses Stammdaten, notation, notifications, fichiers — puis
écrit le Lösch-Protokoll (Datencenter) + la trace « baustelle_geloescht ».
DEUX TROUS TROUVÉS ET CORRIGÉS (magasins nés après la cascade) :
1. state:lnklaerung — les Klärungen glissaient sur le chantier héritant de
   l'index libéré → purge du bloc supprimé + RÉINDEXATION (comme conf2).
2. state:fahrgemeinschaft — les trajets du chantier supprimé restaient →
   filtrés. L'Unterkunft reste VOLONTAIREMENT (contrat réel ; le radar
   verschwendung signale « Baustelle nicht mehr im Plan » pour décision
   humaine). Tests : +2 (cascade.test), 1757/1757. Déployé (b1733cf0).

### BLOC 4 — Einsatzplanung sans limite · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** (`docs/MISSION-BLOECKE.md`) : Supprime la
limite actuelle liée à un Quartal. L'application doit pouvoir planifier sur une
période très longue, notamment : plusieurs années ; plusieurs dizaines
d'années ; jusqu'à 100 ans ou davantage. Ne charge pas toutes les années en
une seule fois. Utilise une navigation performante : pagination ; sélection de
période ; chargement progressif ; filtres. Les anciennes planifications
doivent rester archivées et consultables. Elles doivent conserver :
Mitarbeiter ; Baustelle ; Schicht ; fonctions ; dates ; horaires ;
confirmations ; présence réelle ; matériel ; carburant ; Unterkunft ;
Leistungsnachweise ; remarques ; historique. Termine et teste ce bloc avant le
bloc 5.

**Fait** : limite Quartal — déjà absente (addWeek accepte toute date, index
sans borne, tri par lundi ; vérifié, rien reprogrammé). « Ne charge pas tout
d'un coup » — lib/ladeplan.js : wochenFenster (fenêtre −240j/+420j chargée
d'abord, peinture rapide), inBloecken (hydratation en vagues de 20 en
arrière-plan), ordneNachIndex (ordre de l'index ; l'état vivant gagne sur
l'hydratation) ; boot App.jsx réécrit ; la semaine affichée se ré-ancre par
TAG (l'écran ne saute pas quand l'historique arrive). Temps réel : un
événement plan:week:<tag> ne recharge plus QUE cette semaine (remplacée en
place ; suppression et insertion gérées) ; l'index et le filet 15 s gardent la
relecture complète. Navigation : pagination ‹› + liste complète (existant),
archive auto >8 semaines (existant), filtres statut/MA (existant), sélection
de période — saut direct « Zu Datum springen » ajouté au WeekPicker.
Archives : rien ne purge jamais une semaine ; les 14 éléments vivent dans des
magasins clés par tag/semaine qui survivent tous (blocks = Mitarbeiter/
Baustelle/Schicht/fonctions/dates/horaires/matériel ; conf/conf2 =
confirmations ; ist/anwesen = présence réelle ; fuelwk = carburant ; colonne
Unterkunft du plan + state:unterkunft = Unterkunft ; state:ln =
Leistungsnachweise ; hinweise = remarques ; eventlog + archives = historique).
Preuves : 1767/1767 tests (+10 ladeplan), fenêtre/vagues recalculées dans le
navigateur, console propre, build, deploy e1619f96.

**Incident de procédure (04.08, assumé)** : la 1ʳᵉ tentative de mise à jour de
CE fichier a planté (échappement surrogate) après troncature — et le commit
0f5bc14 est parti avec le fichier VIDE parce que la chaîne ne vérifiait pas le
code de sortie (même leçon que les pipes du 04.08). Restauré depuis 9c01c61 et
réappliqué ici ; règle durcie : jamais de commit enchaîné après un script
sans vérifier son succès.

### BLOC 5 — Confirmation des Schichten · DÉJÀ OPÉRATIONNEL (constaté le 04.08.2026)

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 5 —
récitées intégralement à l'ouverture ET à la clôture dans la conversation
(règles 49/51/56) : confirmation obligatoire (5 exclusions du non-confirmé),
confirmation après la Schicht (seul l'Einsatzleiter, avec Einsatzleiter/date/
heure/motif), confirmation de toute la semaine (seules les Schichten déjà
présentes ; une nouvelle reste nicht bestätigt ; liée à chaque affectation
précise, pas au numéro de semaine).

**Constat, preuve par preuve — rien n'a été reprogrammé** :
1. Exclusions du non-confirmé : NICHT_BESTAETIGT (woche.js:39) — zaehlt:false
   (pas « travaillé », hors statistiques via computeWeek:129), lohn:false
   (lohnVoll rend 0), hors LN (lnRelevant : zaehlt false + statut vide),
   fuel:false → le sélecteur de Tank-Anfrage (kraftstoff/hooks.js:169) ne
   propose JAMAIS une Schicht non confirmée ; la Besondere Fahrt (sans
   Schicht) exige un motif obligatoire — voie légitime distincte.
2. Après la fin : selbstAntwortErlaubt (bestaetigung/logic.js, testé dans
   tor.test.js) — « Die Schicht ist vorbei — nachträglich bestätigt nur die
   Einsatzleitung » (hooks.js:58, aussi filtré dans wocheBestaetigen:77).
   Rétroactif : UnbestaetigtBoard → erfassen (erfasstVon, grund, horodaté)
   → validieren (entschieden_von, entschieden_am) + trace centrale du Bloc 2
   (whatsapp_rueckmeldung_validiert : acteur, rôle, ts, détails).
3. Semaine : chaque confirmation vit sous la clé b<bi>:t<d>:p<pi> avec
   fingerprint+snapshot ; une entrée v1 « semaine entière » ne couvre JAMAIS
   une Schicht absente de cet instant (woche.js:50) ; wocheBestaetigen
   n'écrit que les faellige du moment — une Schicht ajoutée après reste
   offen/nicht bestätigt, les autres restent vertes (tor.test.js +
   bestaetigung/repository.test.js).
Preuve d'ensemble : vitest ciblé bestaetigung+kraftstoff+szenario.07+01 →
235/235 ; la suite complète 1767/1767 date du même jour (Bloc 4).

### BLOC 6 — Team vom Vortag · DÉJÀ OPÉRATIONNEL (testé le 04.08.2026)

**Exigences du bloc, mot à mot** : « La fonction Team vom Vortag doit
uniquement être un Vorschlag. Toutes les valeurs doivent rester modifiables :
Mitarbeiter ; fonctions ; horaires ; Baustelle ; abgerechnet als ; gemeldet
als ; autres colonnes. Les valeurs du jour précédent ne doivent jamais être
considérées comme définitives. Une modification faite par l'utilisateur ne
doit pas être écrasée par le Vorschlag. Termine et teste ce bloc avant le
bloc 7. »

**Constat** : bouton manuel par Kasten/jour — jamais d'automatisme ; reprend
fonctions + noms du dernier jour actif ; ne remplit QUE les cellules vides
(gardes if(!clean(...))) ; toutes les valeurs proposées atterrissent dans des
cellules normales, librement modifiables ; horaires/Baustelle du jour cible
jamais touchés. COMPLÉTÉ : la règle de fusion est extraite TELLE QUELLE dans
lib/vortag.js (letzterTagMitTeam + teamVomVortagAnwenden, comportement
identique) pour être testable — 6 tests dont un qui reprend la phrase de la
mission mot à mot (l'utilisateur a saisi → le Vorschlag ne touche rien, même
pas les autres colonnes). Preuves : 1773/1773 (+6), build, deploy ce98c70d.

### BLOC 7 — Présence réelle sur le chantier · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 7 —
récitées intégralement à l'ouverture ET à la clôture dans la conversation :
le planning n'est pas automatiquement la réalité ; documenter à la fin de
chaque Schicht (présent/absent/remplaçant/fonction réelle/horaires réels/
écarts/remarques/justificatifs) ; le SAKRA signale les présences et absences
réelles ; le LN-Manager contrôle/signale/questionne/rapporte/joint/suit ;
l'Einsatzleiter compare/corrige (présences, horaires, fonctions)/valide/
clôture ; les six statuts suggérés.

**Fait** : EXISTAIT — Durchführung fait/pas fait + motif obligatoire + notif
MA + note (constat EL), state:ist (horaires réels), state:anwesen (check-in
unterwegs/vorort/feierabend du MA), praesenzVergleich (consolidé mais JAMAIS
affiché), Klärung LN⇄EL (question/réponse/clôture, fichiers, tracée), canal
Sakra (rapport+pièces). COMPLÉTÉ :
1. Sakra → signalement d'ÉQUIPE (carte MA du jour, « Team melden » :
   anwesend/abwesend par collègue, clés anwesen exactes tag_bi_d_pi).
2. PraesenzKontrolle (DurchfuehrungBoard) : le comparatif Plan⇄Réalité à
   l'écran — bilan par Kasten-jour (geplant/Ersatz/abwesend/mit Ist),
   corrections EL (présences anwesend/abwesend, horaires réels Ist von/bis ;
   fonctions via le plan), Klärungen visibles.
3. Cycle des six statuts (modules/durchfuehrung/kontrolle.js) : dérivés des
   faits (noch nicht gemeldet / vom SAKRA gemeldet / Abweichung gemeldet / in
   Klärung) + décision EL stockée (vom Einsatzleiter bestätigt /
   abgeschlossen, réouverture possible) — chaque décision tracée au Verlauf
   central (ancien→nouveau, acteur+rôle session, date+heure, motif).
4. Intégrations : backup, démo globale/Werksreset, cascade Baustelle
   (réindexation des clés pipe — testé : la décision SUIT le Kasten).
Preuves : 1782/1782 (+9 : 6 statuts, traces vorher→nachher+rôle, réouverture,
cascade), eslint propre, build, deploy a26220f4, console navigateur propre.

### BLOC 8 — Leistungsnachweise et SAKRA-Kanal · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 8 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
les LN utilisent les données réellement validées, pas seulement le planning
initial ; storniert/gelöscht ne produisent pas de LN actif ; les
Ausfallschichten jamais présentées comme prestations exécutées ; le canal :
une personne précise ; plusieurs destinataires ; plusieurs fichiers ;
rattacher à une Schicht ; rattacher à une Baustelle ; conserver les
réponses ; enregistrer dates et heures. + n°57 en cours de bloc : « le sakra
doit pouvoir upload plusieus pdf pour un leistungsnachweise ».

**Fait** : données validées — le LN-Manager a un nouvel onglet « Praesenz »
(PraesenzKontrolle en lecture, Bloc 7) : présence réelle/Ersatz/Ist à côté
des uploads ; storniert hors circuit (lnRelevant n°55, cascade gelöscht) ;
Ausfall = LN dû mais marqué Ausfall (nachweis.js : jamais comme prestation).
Kanal : baueNachricht — `an` accepte une LISTE (anListe ; an = premier pour
les anciens lecteurs), `baustelleRef` rattache sans Schicht précise,
berichteFuerBaustelle retrouve par chantier (schichtRef OU baustelleRef) ;
nachrichtenFuerLeser : chaque destinataire voit, les autres non ; UI : chips
multi-destinataires + sélecteur Baustelle + destinataires/chantier visibles
sur chaque message ; horodatage en date COMPLÈTE Berlin.
n°57 : lnRepository.einreichen accepte dateien[] (multi-PDF, fileId = premier,
format v1 strict sinon), hook multi-upload, input multiple (capture retiré),
tous les fichiers listés côté Sakra ET côté LN-Management.
Preuves : 1787/1787 (+5), eslint propre, build, deploy ee891e7d, console
propre. (Incident de procédure : la 1ʳᵉ écriture de ce journal a encore
tronqué le fichier — restauré de c7c5694, règle durcie : commit TOUJOURS
conditionné au succès du script, plus jamais d'échappement emoji.)

### BLOC 9 — Verwaltung et validité des documents · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 9 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
gérer au minimum Prüfungen/qualifications/psychologische Untersuchung/
Bahnarzt/Aufenthaltstitel/Arbeitserlaubnis/autres ; chaque document : type,
émission, expiration, fichier, statut, personne ayant vérifié, date de
vérification ; manquant/expiré/invalide/non contrôlé/ambigu → pas
planifiable ; salaire non libéré tant que pas régularisé ; blocage au
backend pas seulement l'interface ; alertes avant expiration.

**Fait** : EXISTAIT — catalogue de types (kategorie, voraussetzung par
fonction, warnungTage), documents (typ/émission/expiration/fichier/statut
dérivé), maPlanbar par type avec régime réglable, listes läuft-ab, Lohn-
Sperre, médical DSGVO. COMPLÉTÉ :
1. Prüfung par document (status geprueft/unklar/ungueltig + wer + am +
   notiz) — Bestandsschutz : les documents d'avant le 04.08 valent geprüft
   (pas de blocage rétroactif de toute l'entreprise) ; un document NOUVEAU
   reste « noch nicht kontrolliert » et BLOQUE jusqu'au contrôle. Tracé
   au Verlauf central (ancien→nouveau, acteur+rôle, date+heure, motif).
2. Verrou de planification RÉEL : setP (gemeldet ET abgerechnet), 1-Klick
   einplanen et Team vom Vortag refusent un MA bloqué — motif affiché
   (fehlt/abgelaufen/nicht kontrolliert/unklar/ungültig). Appliqué dans la
   LOGIQUE partagée (le « backend » du monde KV) ; le trigger serveur
   équivalent dort dans les migrations Supabase (décision actée).
3. UI Verwaltung : chip de contrôle (qui/quand, Berlin) + boutons
   geprüft/unklar/ungültig (motif obligatoire) sur chaque document ;
   les 4 types nommés assurés au catalogue à l'ouverture (idempotent,
   rien de bloquant d'office — la Verwaltung décide par fonction).
4. Alertes avant expiration : panneau existant + cloche dédupliquée
   dispo:verwaltung dès l'entrée en fenêtre d'avertissement.
5. Lohn-Sperre : même règle que le verrou (nichtPlanbar) — motifs exacts.
Seeds démo + 3 scénarios adaptés (la Verwaltung contrôle en déposant).
Preuves : 1793/1793, eslint propre, build, deploys 812fdbef + a5a899e1,
console propre. En parallèle pendant ce bloc : n°60 (menus restaurés),
n°62 (Übersicht unbegrenzt, un seul champ date), n°61 enregistré (implé-
mentation juste après ce bloc).

### COMPLÉMENT n°61 (après BLOC 9) · 04.08.2026 — LN-Zeitraum

Wortlaut 61 livré : (1) une Baustellenbox SANS LN uploadé n'affiche plus
aucun Vorschlag — elle attend le Sakra (écrire au Sakra / déposer
soi-même) ; (2) le Sakra saisit le ZEITRAUM de son Nachweis à l'upload
(von→bis, prérempli avec le jour de la Schicht, stocké sur le rec —
format v1 strict sinon) ; (3) à l'acceptation de la Prüfung, le haken LN
couvre TOUS les jours zählenden du Kasten dans ce Zeitraum
(tageImZeitraum, pur et testé ; Storniert exclu ; mapStatus rend les
jours couverts « akzeptiert » — modèle v1 intact). Fichiers :
ln/management.js, repository.js, hooks.js, SakraLnBereich.jsx,
LnManagementView.jsx (+3 tests). 1796/1796, deploy a34faab0.

### BLOC 10 — Krank, Urlaub et indisponibilité · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 10 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
krank / nicht verfügbar / Urlaub genehmigt = pas planifiable pendant la
période ; l'Einsatzleiter voit raison + début + fin ; Vorlage téléversée par
la Verwaltung + cycle MA (télécharger/remplir/téléverser/envoyer/suivre) ;
statuts eingereicht/in Prüfung/genehmigt/abgelehnt/storniert ; Urlaub
genehmigt bloque automatiquement ; reliquat remis à zéro le 30 mars, tracé,
jamais deux fois. + n°63 pendant le bloc : les statuts remontent dans les
Lohns.

**Fait** : EXISTAIT — absences genehmigt → marquage plan/assistant +
réconciliation automatique (vert→pendeln + conflit documenté) ; formulaire
imprimable ; 4 statuts ; verf par jour ; reset dérivé 30.03 (urlaubRest).
COMPLÉTÉ : (1) verrou d'affectation absenzGrund aux MÊMES trois chemins que
Bloc 9 — refus avec « Krank/Urlaub genehmigt/nicht verfügbar · von – bis » ;
(2) Vorlage officielle : upload Verwaltung (urlaubVorlageSetzen, tracé, "
"qui/quand Berlin) + téléchargement dans le modal MA + pièce jointe existante
= cycle 1-5 complet ; (3) statut storniert (groupe + bouton sur genehmigt,
jours rendus par urlaubStornieren existant, trace antrag_storniert) ;
(4) verfall 30.03 : le calcul reste DÉRIVÉ (idempotent par construction —
rien ne s'exécute deux fois) et il est maintenant DOCUMENTÉ au Verlauf une
seule fois par année (uebertragVerfallBuchen, marque anti-double testée) ;
libellé 31.03→30.03 corrigé ; (5) n°63 : chips Krank/Urlaub/UP par MA dans
le Lohn-Monat — même source que le Nachweis. Preuves : 1798/1798 (+2),
eslint propre, build, deploy 6829aa31, console propre.

### BLOC 11 — Base du module Lohn · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 11 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
recherche globale par Mitarbeiter dans tout le module Lohn (Lohnmonat,
Stundenlohn, Lohn automatisch, AZK, Zuschläge, Bürolohn, Baustellenlohn,
Nachweise, corrections) ; Grundlohn individuel ; salaire = Grundlohn +
Funktionszusatz, configurable ; les 13 codes conservés ; l'exemple de Lili =
valeurs INDIVIDUELLES, jamais imposées à tous.

**Fait** : EXISTAIT — Grundlohn individuel (loehne[ma].std), composition
Grundlohn+Zusatz global par code (n°37), taux explicites prioritaires, les 13
codes exacts de la table (catalogue n°35, vérifié 1:1). COMPLÉTÉ :
1. RECHERCHE GLOBALE : un champ dans le Lohn-Bereich qui filtre TOUS ses
   onglets (Lohn-Monat automatisch avec Zuschläge par MA, Mitarbeiter-
   Verlauf, Nachweis avec AZK, Bürolohn, Abzüge/corrections) + un champ
   dans la matrice Stundenlöhne, dans le Lohn-Monat legacy et dans les
   Lohnabrechnungen — les neuf zones de la mission couvertes.
2. FUNKTIONSZUSATZ INDIVIDUEL (l'exemple de Lili) : loehne[ma].zusaetze
   {code→€} — rateFor : taux explicite > Grundlohn + Zusatz INDIVIDUEL >
   Grundlohn + Zusatz global ; normSd re-cle le barème par CODE (graphies
   mixtes et anciennes écritures acceptées, clé sans code effacée n°35) ;
   un +0 explicite BLOQUE le global (SI +0 de Lili) ; « ne les impose pas
   à tous » : sans barème propre → global (testé avec Tom). Éditeur ±
   par MA dans la matrice (placeholder = valeur globale), chip ±n.
Preuves : 1802/1802 (+4 : Lili SA/ATWS/SI+0, re-clé par code, Tom global,
explicite prioritaire), eslint propre, build, deploy 2869ee21, l'écran de
connexion rend (les 2 erreurs Vite étaient le tampon HMR des éditions).

### COMPLÉMENT n°64/65/66 (pendant le BLOC 12 à venir) · 04.08.2026

n°64 (TRÈS IMPORTANT) livré : le Krank n'est PAYÉ qu'en VOLLZEIT — pour
toutes les autres Vertragsarten il reste documenté (heures visibles) mais ne
compte ni au Grundlohn ni à l'AZK-Ist ; l'Urlaub reste payé pour tous ;
droits dérivés du contrat : Vollzeit 24 jours / Teilzeit 12 (prérempli dans
l'onglet Urlaub de la Verwaltung, main prioritaire). Statuts des Schichten
dans le Lohn : déjà en place (statusWirkung), reconfirmé.
n°65 : le nouveau template remplace COMPLÈTEMENT l'ancien → Bloc 29.
n°66 : exemple rempli d'Abdullahi archivé (docs/vorlagen/) + BLOC 15b
« Templates/PDF du Nachweis » inséré (exécuté quand le module Lohn est
presque fini). Tests 1805/1805, deploy 4f66ac33.

### BLOC 12 — Vertragsart, Lohnsteuerklasse et AZK · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 12 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
Lohnsteuerklasse 1–6 par MA ; les six configurations initiales (Geringfügig
SAKRA 36 / Geringfügig 40 / Teilzeit 80 / Teilzeit 100 / Werkstudent 80 /
Vollzeit 168, volumes configurables, Teilzeit avec/sans Zuschläge) ; heures
au-delà du contrat → AZK, chaque mouvement enregistré (date, Aufbau/Abbau,
heures, motif, Schicht éventuelle, auteur, solde avant, solde après) ;
afficher Sollstunden, Iststunden, dépassement, AZK Vormonat/Aufbau/Abbau/Neu.

**Fait** : EXISTAIT — Steuerklasse 1–6 (matrice Stundenlöhne), les six
Vertragsarten exactes + variantes ohne Zuschläge, excédent → AZK (chaîne
azkMonat/azkKette + régime ÜZ n°46), Nachweis avec Vormonat/Aufbau/Abbau/NEU.
COMPLÉTÉ :
1. VOLUMES CONFIGURABLES : vertragMitVolumen(ma, sd) — sd.vertragStunden
   {id→h} surcharge le catalogue (défauts intacts) ; panneau VERTRAGSVOLUMEN
   dans Stundenlöhne (placeholder = défaut, champ vide = catalogue) ; le
   sélecteur Vertrag par MA affiche « → n h » quand réglé ; le Soll du
   Nachweis (et l'ÜZ ausbezahlt) suit le réglage.
2. JOURNAL AZK PAR MOUVEMENT : azkJournalFuer — un mouvement par mois
   (Aufbau si Ist>Soll, Abbau si Ist<Soll, auteur « System (berechnet) »,
   motif « Ist X h über/unter Soll Y h ») + les corrections MANUELLES du
   Vormonat intercalées (auteur, date, motif, delta ±) ; chaque mouvement
   porte davor→danach ; mois non tenu : le solde traverse sans mouvement.
   Panneau « AZK-Journal — jede Bewegung » sous le Nachweis (Datum,
   Bewegung, Std., Grund, Schicht, Autor, Saldo davor/danach).
3. CORRECTION MANUELLE TRACÉE : la saisie AZK-Vormonat mémorise auteur
   (verlaufAkteur), date et motif, et écrit au Verlauf (azk_korrektur,
   vorher « automatisch »/valeur → nachher).
4. AFFICHAGE : Sollstunden (Vertrag), Iststunden et Überschreitung ajoutés
   au panneau AZK du Nachweis (avant Vormonat/Aufbau/Abbau/NEU).
Preuves : 1811/1811 (+6 : vertragMitVolumen défaut/réglé/invalide ; journal
Aufbau→Abbau davor/danach ; correction manuelle intercalée ; Soll réglé 7 h),
eslint propre, build, deploy, l'écran de connexion rend.

### BLOC 13 — Règles de calcul du Lohn · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 13 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
catégories UP (Unproduktiv, notamment Schulung)/Krank/Urlaub/Feiertag
toujours au Grundlohn, jamais de Funktionszusatz ; Zuschläge ÜZ/NZ/SZ/FZ,
valeurs initiales 25/25/50/100 %, configurables ; statuts dans le Lohn
(storniert exclue, gelöscht exclue, Ausfall bezahlt payée, unbezahlt non
payée, réellement exécutée après confirmation de présence) ; liste des cas à
clarifier du Lohnmanagers, communication avec l'Einsatzleiter depuis le cas,
statuts Klärung erforderlich / Frage gesendet / Antwort erhalten / geklärt /
für Lohn freigegeben.

**Fait** : EXISTAIT — catégories au Grundlohn nu (ZEIT_KATEGORIEN zusatz:false,
contrôle n°4 du template, UP = Schulungen via kategorienAusDaten, n°64
Krank-Vollzeit intact) ; moteur ÜZ/NZ/SZ/FZ 25/25/50/100 (sd.nachweisSaetze,
rien en dur) ; statuts dans le Lohn (statusWirkung n°53/54/55 INTOUCHÉ :
Storniert exclue, gelöscht = disparition du plan donc exclue structurellement,
Ausfall bezahlt lohn:true, unbezahlt lohn:false, porte de confirmation +
Präsenz-Kontrolle Bloc 7). COMPLÉTÉ :
1. UI DES POURCENTAGES : panneau « Zuschläge ÜZ·NZ·SZ·FZ (%) » dans
   Lohn→Konditionen (placeholder = valeur initiale, champ vide = défaut).
2. LOHN-KLÄRUNG (le cœur) : modules/lohn/klaerung.js — les CINQ statuts
   mot à mot ; anlegen→fragen→antworten→geklaert→freigeben, chaque pas
   tracé au Verlauf (domaene lohn, vorher→nachher) ; question à
   l'Einsatzleitung DEPUIS le cas (notification dispo:einsatzleiter),
   réponse notifiée au Lohn (dispo:lohn) ; garde-fous (grund/frage/
   antwort/entscheidung obligatoires, pas de réponse sans question, pas
   de libération sans geklärt, un cas libéré ne se rouvre pas).
3. ONGLET « Klärung » dans le Lohn-Bereich : liste des cas (recherche
   globale Bloc 11 active), compteurs par statut, création manuelle +
   CANDIDATS AUTOMATIQUES du mois (Ausfall « Entscheidung offen », Schicht
   non confirmée — dédoublonnés), fil complet (grund/frage/antwort/
   entscheidung) et actions selon le statut.
4. CÔTÉ EINSATZLEITER : panneau « Klärungen des Lohnbüros » dans la
   Durchführung — répondre directement, la réponse revient sur le cas.
Preuves : 1815/1815 (+4 : les cinq statuts tels quels ; circuit complet
tracé ; garde-fous et ordre du circuit ; candidats du plan), eslint propre,
build, deploy, l'écran de connexion rend.

### BLOC 14 — Vorlage-Nachweis · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 14 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
Vorlage_Nachweis.pdf (exemple rempli) + Vorlage_Nachweis_leer.pdf (modèle
vide) ; Nachweis mensuel individuel par Mitarbeiter ; les 32 contenus
(Mitarbeiter→Lohnkosten VMA) ; respecter autant que possible la structure
du modèle.

**Fait** : EXISTAIT — le générateur nachweisMonat (Wortlaut 38, bâti sur le
décodage cellule par cellule docs/VORLAGE-NACHWEIS.md) porte les 32
contenus ; l'écran suit les sections du modèle. COMPLÉTÉ (affichage) :
1. En-tête : champ « Jahr » explicite (Monat ET Jahr, comme imprimé) +
   compteur « Ges. Lohn Stunden » (Gesamtlohn) à côté de Grundlohn/
   Zus. Lohnk.
2. LE DAMIER DES COMPTEURS rendu à l'écran (structure du modèle : sous
   l'en-tête, chaque Funktionscode 100…425 et chaque Kategorie UP/Krank/
   Urlaub/Feiertag avec ses heures du mois).
3. TEST DE COMPLÉTUDE « Bloc 14 » : les 32 contenus verrouillés un par un
   sur un mois d'essai (en-tête, ligne journalière complète, Grundlohn/
   Funktionszusatz/catégories au taux nu, 25/25/50/100, chaîne AZK,
   Lohnkosten Std+Zulagen/VMA/Gesamt) — n°64 revérifié au passage (Krank
   Teilzeit documenté, jamais compté).
Le remplacement COMPLET par le nouveau template d'Abdullahi (n°65/66)
reste au BLOC 15b/29, comme ordonné.
Preuves : 1821/1821 (+6), eslint propre, build, deploy, console vierge.

### BLOC 15 — Personnel de bureau et personnel de chantier · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 15 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
deux calculs distincts ; Baustellenlohn (Einsatztabelle, Schicht confirmée,
présence réelle validée, fonction réelle, Grundlohn, Funktionszusatz,
Zuschläge, statut) ; Bürolohn (salaire mensuel fixe, Vertragsart, heures
prévues Tag/Woche/Monat, conditions configurables ; seules les infos
saisies ET VALIDÉES par le Lohnmanager font foi ; saisir/corriger/valider/
salaire fixe/clôturer le mois) ; les deux domaines séparés avec affichage
Büro-Stunden/Büro-Lohn/Baustellen-Stunden/Baustellen-Lohn/total consolidé ;
suivi accessible Lohnmanager/Einsatzleiter/Geschäftsführer/Admin.

**Fait** : EXISTAIT — Baustellenlohn complet (Blocs 1/7/11/13) ; Büro :
saisie/correction von-bis ou heures directes + ventilation trois colonnes
(Bloc 2.3). COMPLÉTÉ :
1. VALIDATION « FAIT FOI » : pruefen/monatPruefen (tracés) ; bueroLohnMonat
   ne compte QUE les heures validées — l'erfasst reste visible à part
   (chip rouge +n h non validées dans la ventilation).
2. FIXGEHALT & KONDITIONEN : konditionSetzen par MA (modus Stundenlohn/
   Fixgehalt, fixgehalt €/Monat, Soll Tag/Woche/Monat, notiz Zahlungs-
   konditionen) — le fixe écrase le calcul horaire, jamais les deux ;
   panneau Büro-Konditionen dans l'onglet Büro ; colonne Büro-Soll.
3. CLÔTURE DU MOIS : monatSchliessen — un mois clos n'accepte plus
   saisie/correction/validation (les autres mois restent ouverts) ;
   badge « Monat geschlossen », bouton 🔒 avec confirmation.
4. ACCÈS EINSATZLEITER : lohnauto ajouté à son DISPO_ALLOW — le
   LohnBereich ne lui montre QUE le suivi Büro/Baustelle (segments
   réduits), en LECTURE (pas de saisie/validation/clôture) ; GF/Admin/
   Lohn gardent tout. Aucun menu existant modifié (ajout pur, n°60).
Pendant ce bloc : ordre n°67 (enchaîner tous les blocs sans s'arrêter)
et n°68 (nouveau BLOC 27c GLOBALE DEMO) enregistrés — mission amendée.
Preuves : 1824/1824 (+3 : foi validée seulement ; fixe écrase l'horaire +
Soll ; mois clos verrouillé partout, l'autre mois ouvert), eslint propre,
build, deploy, console vierge.

### BLOC 15b — Templates / PDF du Nachweis · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 15b —
récitées intégralement à l'ouverture et à la clôture dans la conversation
(Wortlaut 66 cité dans le bloc ; références Vorlage_Nachweis_leer.pdf,
2026-Nachweis-Beispiel-Abdullahi.xls, VORLAGE-NACHWEIS.md ; le nouveau
template remplace complètement l'ancien, n°65).

**Fait** : le moment prévu (« quand le module lohnt est presque
completement fini ») est atteint — Blocs 11–15 terminés. COMPLÉTÉ :
1. nachweisVorlage.js (PUR) : la sortie de nachweisMonat → les CELLULES
   du template, section par section, dans l'ordre du gabarit : en-tête
   (firma/titel/Mitarbeiter/Monat/Jahr/Stand-Arbeitsvertrag + les trois
   compteurs Grundlohn/Zus. Lohnk./Ges. Lohn en Stunden), damier
   (13 codes puis Krank jaune/Urlaub bleu/Feiertag rouge/UP orange puis
   bloc AZK vert Aufbau−/Abbau+/Vormonat/NEU), tableau journalier
   (13 colonnes + ligne Gesamt sommée), panneau Lohnkosten (Funktion/
   Total/Menge/Summe : Grundlohn gris → les 13 codes Zusatz seul →
   Unproduktiv/Krank/Urlaub/Feiertag au Grundlohn nu → AZK Auf/Ab
   compteurs sans paie → ÜZ/NZ/SZ/FZ en % → Std.+Zulagen/VMA/Gesamt),
   AZK complet avec Soll/Ist/Überschreitung (Bloc 12).
2. nachweisPdf.js : le rendu jsPDF+autotable sur CE gabarit (couleurs du
   template, import dynamique comme lib/export/pdf) — bouton
   « ⬇ PDF (Vorlage) » dans l'onglet Nachweis.
3. Le BLOC 29 (téléchargement Mitarbeiterverlauf) s'appuiera sur ces
   deux modules — le remplacement de l'ancien gabarit y sera consommé.
Preuves : 1829/1829 (+5 : en-tête, damier ordonné+couleurs, tableau
13 colonnes+Gesamt, ordre des 27 lignes Lohnkosten + AZK-compteur sans
paie + n°64 Krank documenté payé 0, contrôles du générateur), eslint
propre, build, deploy, console vierge.

### BLOC 16 — Tank-Anfrage et plusieurs PDF · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 16 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
plusieurs fichiers PDF par Tank-Anfrage (ajouter/voir/supprimer avant
envoi/consulter après) ; OCR multi-PDF/multi-pages/multi-tickets/Multitank/
plusieurs montants ; extraire montant/date/station/type carburant/quantité/
n° ticket/véhicule/devise ; l'incertain demande une validation manuelle.

**Fait** : EXISTAIT — upload multiple avec liste + ✕ avant envoi (photos),
OCR tesseract lazy du montant (somme multi-tickets), beleg.dateien
(liste complète archivée). COMPLÉTÉ :
1. PDF ACCEPTÉS : accept image/*+application/pdf (capture retirée —
   incompatible avec multiple), pdfjs-dist (lazy) rend chaque page en
   image ; garde-fou 8 pages ; une page = un ticket potentiel (page sans
   montant ignorée : verso, CGV).
2. OCR TOUS LES CHAMPS : ocrFelderAusText (pur) — betrag + betraege
   (Multitank : plusieurs montants), datum (ISO), station (enseignes),
   kraftstoff, menge (L), ticketNr, fahrzeug (Kennzeichen), waehrung
   (EUR/CHF/PLN) ; unsicher = champs non lus → « bitte manuell prüfen »
   affiché au MA ; erkenneDateien orchestre fichiers+pages ; les tickets
   lus sont ARCHIVÉS sur le Beleg (ocrTickets) pour la Prüfung.
3. CONSULTER APRÈS ENVOI : boutons 📎 par pièce côté MA (getFile →
   téléchargement) ; le Leitstand montre TOUTES les dateien (plus
   seulement la première) + les tickets lus avec incertitudes.
Pendant ce bloc : reproche Mitarbeiterverlauf-PDF puis RÉTRACTATION de
le propriétaire (« tt etait bon ne change plus rien ») — AUCUN changement aux
boutons PDF Verlauf/Lohn-Monat (n°69) ; question Einstellungen répondue ;
ordre n°70 (Dokumenttypen Register je Funktion à optimiser) enregistré,
traité juste après ce bloc.
Preuves : 1833/1833 (+4 : ticket complet tous champs, Multitank montants
multiples, incertain nommé champ par champ, texte vide 8 incertains),
eslint propre, build, deploy.

### ORDRES n°70–74 (pendant/après le Bloc 16) · TERMINÉS le 04.08.2026

n°70 DOKUMENTTYPEN : registre-MATRICE frei programmierbar (Typ × Funktion,
un clic coche/décoche l'exigence, TOUT le catalogue des 13 codes proposé),
ajouter/éditer/LÖSCHEN (garde-fou : un typ encore porté par des documents
refuse — soft-deleted exclus, tracé au Verlauf) + ÜBERSICHT tous les
Mitarbeiter × Dokumenttypen (✓/⚠/✗/— avec dates, chip gesperrt ; clic sur
la ligne ouvre le kasten) + UNTERLAGENKASTEN par Mitarbeiter (section
renommée, tout rangé avec Ablaufdatum).
n°71 BÜRO→NACHWEIS : catégorie « Büro » (Grundlohn nu, jamais de Zusatz) ;
chaque jour Büro VALIDÉ devient une ligne du Nachweis (von/bis/Std.),
compté au damier, au Grundlohn et à l'AZK-Ist ; NachweisTab charge les
écritures Büro ; Vorlage/PDF portent la colonne Büro.
n°72 SCHULUNG : période VON–BIS (plus de Bescheinigung/Ablaufdatum au
formulaire) ; VERROU planning dans absenzGrund (« in Schulung (Thema) ·
von – bis », même point de passage que Krank/Urlaub) ; statut BEZAHLT/
offen avec bouton de confirmation ; datum aligné sur von et bisDatum
alimenté → la statistique (kostenAusSchulungen, Gewinn je Baustelle) et
l'assistant lisent sans changement ; les jours comptent en UP au Nachweis.
n°73 URLAUB : DOSSIER PRO MITARBEITER en tête de l'Urlaub-Verwaltung —
sélecteur MA, konto (Anspruch/Genommen/Übertrag/Rest), chaque Antrag avec
période, statut coloré, FORMULAIRE joint (📎 ouvrable), date d'envoi,
décision documentée (entschieden am + renvoi Verlauf antrag_genehmigt/
abgelehnt) — avant le tableau général.
n°74 MEDIZINISCH : chaque document médical est LÖSCHBAR (confirmation,
soft-delete tracé, accès toujours loggé DSGVO).
Questions répondues en route : où régler Vertragsart/StKl/% (Stundenlöhne
+ Konditionen) ; où vit le Stundennachweis Büro ; Krank/Urlaub/Abwesenheit/
StKl dans le Nachweis. Rétractation n°69 respectée (PDF Verlauf intact).
Preuves : 1838/1838 (+5 : Büro validé→Nachweis complet ; typ löschen
gardé ; Schulung von/bis/bezahlt + refus bis<von ; catalogue Büro),
eslint propre, build, deploy, console vierge.

### BLOC 17 — Règles de la Tank-Anfrage · TERMINÉ le 04.08.2026 (+ n°75)

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 17 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
Schicht confirmée obligatoire (bloque + notification + lien) ; adresses
exactes/réelles/existantes en Allemagne avec autocomplétion + validation,
l'incorrect bloque ; Belegverlust Tank-Manager-only 1/MA/mois, archivé,
ni remboursement ni argent manquant ; argent remis pour Schicht
storniert/gelöscht/Ausfall bezahlt/Ausfall unbezahlt/non exécutée →
remboursement, sinon argent manquant, distinct du salaire.

**Fait** : EXISTAIT — Belegverlust complet (rolle-gate, 1/mois via
belegverlustErlaubt, archivé, belegFehlt=false → ni Differenz ni Mahnung,
stornoKandidaten l'ignore) ; cycle Rückzahlung (Wortlaut 23.07). COMPLÉTÉ :
1. PORTE DE CONFIRMATION : useMeineSchichten porte l'état Bestätigung
   (wochenStatus conf/conf2) ; le wizard bloque la sélection ET l'envoi
   d'une Schicht non confirmée (toast + chip ⛔ nicht bestätigt + bouton
   « Zur Bestätigung — Meine Schichten »).
2. ADRESSES RÉELLES : autocomplétion datalist (photon, deutsch, debounce)
   sur Start/Ziel/Umwege ; validation adressePruefen (Nominatim
   countrycodes=de, n°47) au blur (chips geprüft/nicht gefunden) et à
   l'ENVOI — l'introuvable BLOQUE avec renvoi à l'étape fautive
   (hors-ligne : pas de faux blocage, l'humain revérifie).
3. LES CINQ CAS : rueckzahlungsFaelle couvre désormais gelöscht (Kasten
   disparu de la semaine chargée — semaine hors fenêtre = pas de faux
   positif) et nicht durchgeführt (constat Durchführung via callback) en
   plus de storniert/Ausfall (bezahlt ET unbezahlt)/nicht erschienen.
4. ARGENT MANQUANT : bouton « Nicht zurückgezahlt → fehlendes Geld »
   (Tank-Manager/Admin) — vorschussFehlend débite le KONTO carburant du
   MA (canal bewegungen, DISTINCT du salaire), la Rückzahlung se clôt
   avec ce motif.
Pendant ce bloc : n°75 (les Dokumenttypen ne sont PAS je Funktion — un
Pflicht-Dokument manquant/abgelaufen bloque TOUTES les fonctions ;
istVoraussetzung=pflicht avec rétrocompat, registre simplifié
Typ/Kategorie/Pflicht, « Prüfungsschein » au catalogue standard) —
4 tests mis à la nouvelle vérité.
Preuves : 1842/1842 (+4 : les cinq cas dont Ausfall BEZAHLT et gelöscht,
garde-fous semaine hors fenêtre), eslint propre, build, deploy, console
vierge.

### BLOC 18 — Aperçu du matériel en temps réel · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 18 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
aperçu Echtzeit ; 14 statuts minimums (im Lager…storniert) ; l'aperçu
montre matériel/quantité/emplacement/Baustelle/destinataire/dernier
mouvement/date/statut.

**Fait** : EXISTAIT — suivi QR complet (KPIs, Rückgaben offen, Vorschläge,
Journal, Artikel), 17 statuts au catalogue, Echtzeit via invalidations +
realtime plan. COMPLÉTÉ :
1. STATUTS : les 9 manquants AJOUTÉS au catalogue MAT_STATUS (reserviert,
   zugewiesen, auf Baustelle angekommen, vollständig/teilweise angenommen,
   Rückgabe ausstehend, zurück im Lager, umgebucht, Ausgabe
   fehlgeschlagen) — les anciens libellés restent, aucun historique cassé.
2. ECHTZEIT-ÜBERSICHT : echtzeitUebersicht (pur) — une ligne LAGER par
   artikel (stock réel, « zurück im Lager » après retour, defekt), une
   ligne par présence draußen (chez un MA = ZUGEWIESEN, sur chantier =
   AUF BAUSTELLE ANGEKOMMEN), les Depot-Ausgaben non confirmées =
   UNTERWEGS, plus les positions du PLAN (mosaïque) avec leur statut ;
   table 8 colonnes (Material/Menge/Standort/Baustelle/Empfänger/letzte
   Bewegung/Datum/Status) en tête de Material-QR, filtre par statut,
   chips colorées.
Preuves : 1844/1844 (+2 : les 14 statuts présents ; la table 8 colonnes
QR+plan avec zugewiesen/angekommen/unterwegs/zurück im Lager), eslint
propre, build, deploy.

### BLOC 19 — Scan QR et Einsatztabelle · TERMINÉ le 04.08.2026 (+ n°76)

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 19 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
scan rapide/fiable/téléphones/anti-doubles-scans/Echtzeit ; lié à
l'Einsatztabelle ; les 8 événements (scanné/attribué/transféré/remis/
refusé/retourné/défectueux/umgebucht) actualisent stock ET Einsatztabelle ;
une modification pertinente de l'Einsatztabelle actualise le suivi.

**Fait** : EXISTAIT — scan multi-plateforme (caméra native via QR-URL
?mat=, BarcodeDetector Android/Chrome, code court manuel), les 8
événements couvrent stock+tabelle (bewegungBuchen ausgabe/rueckgabe,
uebergabeBestaetigen voll/teilweise/abgelehnt, zustand defekt,
transferBuchen A→B, ausgabeStornieren ; materialPlanStatus dérive le
statut de la cellule mosaïque depuis les QR-Bewegungen — suivi→tabelle ;
la mosaïque nourrit radar/Übersicht — tabelle→suivi), Echtzeit via
invalidations+realtime. COMPLÉTÉ :
1. ANTI-DOUBLE-SCAN (réservation) : la MÊME écriture (artikel, typ,
   Baustelle, Menge, Einheit, Empfänger) dans les 10 s est refusée
   nommément (« Doppelter Scan erkannt ») — en plus des gardes QR-Einheit
   existants (bereits ausgegeben/bereits im Lager).
2. ANTI-DOUBLE-SCAN (caméra) : le même code dans les 5 s est ignoré
   (« Doppelter Scan ignoriert »).
n°76 (ordre en route) : ADRESSE GENAU au carburant — Straße + Ort
OBLIGATOIRES au départ ET à l'arrivée (adresseGenau : « rue, ville » ou
« rue PLZ ville ») ; le Ziel se saisit/complète à l'étape ② (prérempli
Schicht/profil, autocomplétion + Prüfung géo) ; sans cela l'Anfrage ne
part pas ; l'envoi vérifie start+ziel+umwege.
Preuves : 1845/1845 (+1 net : double-scan refusé/écriture différente
passe/Rückgabe pas un double ; step ② genau Start+Ziel, deux formes
d'adresse, PLZ seule refusée ; perf-test audit.last-200 ⑤ flaky sous
charge — vert en isolation), eslint propre, build, deploy.

### BLOC 20 — Transfert du matériel entre Baustellen · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 20 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
transfert/umbuchen A→B ; documenter matériel/quantité/origine/destination/
qui remet/qui reçoit/date/heure/état/motif/documents ; destinataire
normalement PLANIFIÉ sur B, sinon le Material Manager choisit une autre
personne avec Grund obligatoire.

**Fait** : EXISTAIT — transferBuchen (paire rueckgabe+ausgabe liée par
transferId, sans transit par le Lager, motif Pflicht, garde-fous stock/
identisch/Baustelle valide, audit + Verlauf). COMPLÉTÉ :
1. DOCUMENTATION COMPLÈTE : empfaenger (Pflicht — « wer nimmt an »),
   zustand (einsatzbereit/defekt) sur les deux mouvements, fotoId/fotoName
   (document/photo, aussi au Verlauf), tout dans l'audit.
2. RÈGLE DU DESTINATAIRE : empfaengerGeplant + abweichungGrund — un
   destinataire NON planifié sur la Ziel-Baustelle sans Grund est REFUSÉ ;
   l'UI liste d'abord les planifiés de B (« ✓ eingeplant », dérivés du
   plan), puis les autres avec champ « Warum NICHT ein Eingeplanter? »
   (Pflicht) ; upload document optionnel ; date+heure = ts (déjà).
Preuves : 1846/1846 (+1 net : Empfänger Pflicht ; non-planifié sans Grund
refusé ; avec Grund passe et l'audit porte empfaengerGeplant/
abweichungGrund/zustand jusqu'au bout), eslint propre, build, deploy,
console vierge.

### BLOC 21 — Acceptation et refus du matériel · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 21 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
accepter tout / refuser tout / partie ; refus/partiel exigent quantité
acceptée + quantité refusée + motif + état + défauts + documents/photos
éventuels ; le MA peut déclarer défectueux ; tout documenté.

**Fait** : EXISTAIT — uebergabeBestaetigen (voll/teilweise/abgelehnt,
mouvement compensatoire, audit, notifications, Verlauf), zustand defekt
déclarable. COMPLÉTÉ :
1. MOTIF PFLICHT aussi pour la TEILANNAHME (n'était exigé que pour
   l'Ablehnung).
2. DÉFAUTS : champ Mängel — Pflicht dès que zustand defekt/beschädigt
   (« Mängel beschreiben »), archivé (empfangMaengel) jusqu'à l'audit et
   au Verlauf.
3. DOCUMENTS/PHOTOS : upload éventuel (empfangFotoId/Name), au Verlauf
   (dateien).
4. QUANTITÉS : l'audit documente mengeErhalten ET mengeAbgelehnt.
5. RETOUR DANS SON ÉTAT : le refusé/partiel défectueux repart DEFEKT
   (plus « einsatzbereit » en dur) — le Lager voit ce qui revient.
6. UI DESTINATAIRE : les TROIS issues sur la carte d'Übergabe du MA —
   « ✓ Alles annehmen », « ◐ Nur teilweise… » (menge acceptée + refusée
   calculée + motif Pflicht), « ✗ Ablehnen » (confirmation + motif) ;
   champ Mängel conditionnel, photo/PDF en pièce.
Preuves : 1848/1848 (+2 : Teilannahme sans motif refusée ; defekt sans
Mängel refusé, avec — quantités/défauts/photo dans l'audit et retour
DEFEKT), eslint propre, build, deploy.

### BLOC 22 — Annulation et échec d'une Materialausgabe · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 22 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
storno même après effectuée (retour Lager, stock actualisé, Ausgabe
visible, motif Pflicht, date+heure) ; échec/non effectuée → retour
AUTOMATIQUE documenté, Ausgabe visible ; statuts ausstehend/unterwegs/
nicht geliefert/abgelehnt/teilweise geliefert/fehlgeschlagen/storniert ;
les non réussies ne disparaissent pas.

**Fait** : EXISTAIT — ausgabeStornieren complet (motif Pflicht, mouvement
compensatoire, écriture marquée storniert+storniertTs, idempotent, même
« déjà effectuée »). COMPLÉTÉ :
1. FEHLSCHLAG : fehlschlagVerbuchen — une Übergabe jamais répondue est
   marquée fehlgeschlagen (qui/quand/pourquoi), le matériel REVIENT au
   Lager par mouvement documenté (quelle:fehlschlag), l'écriture RESTE ;
   idempotent ; refuse si déjà répondue (→ Storno).
2. RETOUR AUTOMATIQUE : fehlgeschlageneKandidaten (pur, 14 jours) +
   effet dans Material-QR — booking automatique « System (automatisch) »
   avec motif, une fois par écriture.
3. STATUTS : ausstehend + teilweise geliefert ajoutés au catalogue (les
   5 autres existaient).
4. BUGFIX au passage : une Übergabe abgelehnt/storniert/fehlgeschlagen
   ne se représente plus au MA ni comme « unterwegs » à l'Übersicht.
Preuves : 1850/1850 (+2 : échec → retour total documenté, stock corrigé,
visible, idempotent, motif Pflicht ; candidats 14 jours — répondu/récent/
direkt/déjà traité exclus), eslint propre, build, deploy.

### BLOC 23 — Matériel et Schichten annulées · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 23 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
Schicht storniert/gelöscht → rien consommé, aucun besoin actif, stock
corrigé, historique visible ; Ausfall bezahlt/unbezahlt → pas « utilisé
sur prestation réellement exécutée », mouvements documentés, retour/
Umbuchung possibles.

**Fait** : EXISTAIT — rien consommé (le plan mosaïque n'impacte jamais le
stock ; le stock réel ne bouge que par QR-Bewegungen) ; historique
visible (stornoMaterial + chip rouge au Verlauf, cascade gelöscht
conserve les mouvements) ; retour/Umbuchung possibles quel que soit le
statut du jour (Blocs 20–22) ; stock corrigé via Rückgabe-fällig
(baustelleEnde) et le circuit fehlschlag. COMPLÉTÉ (le trou réel) :
1. AUCUN BESOIN ACTIF : le radar « Ausgeben geplant » et le
   pré-remplissage geplanteAusgabe IGNORENT désormais les jours dont le
   statut ne s'exécute pas réellement — storniert, Ausfall bezahlt ET
   unbezahlt (statusWirkung : !zaehlt ou label Ausfall) ; plus jamais de
   proposition de sortie de matériel pour une Schicht annulée.
Preuves : 1852/1852 (+2 : normal→Vorschlag, storniert/Ausfall bezahlt/
unbezahlt→rien ; geplanteAusgabe null sur jour annulé, l'historique
stornoMaterial reste listé), eslint propre, build, deploy.

### BLOC 24 — Module Unterkunft · TERMINÉ le 04.08.2026 (+ n°77 bug)

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 24 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
module Unterkunft relié à l'Einsatzplanung ; 17 champs (nom→remarques) ;
colonne 🏠 au plan (Unterkunft, période, Baustelle, date de fin,
problèmes) ; détections vides/sous-utilisées/sans Baustelle active/
inutiles/bientôt expirées.

**Fait** : EXISTAIT — module complet (cahier Bloc 3 : belegungen von–bis,
auslastung, kostenJeKopf, zahlungen+zahlungsStand, distance auto n°47,
colonne 🏠 setzen par jour/MA, détections leer/unterbelegt/unnoetig/
vertrag_endet+abgelaufen, doppelBelegungen). COMPLÉTÉ :
1. CHAMPS : kontakt (coordonnées), eigentuemer, notiz (remarques),
   dateien (documents) au repository + formulaire + carte (avec
   « n Plätze frei » affiché).
2. COLONNE 🏠 : le tooltip dit désormais les CINQ infos — Unterkunft,
   Zeitraum (von–bis de la belegung), Baustelle, Vertragsende, ⚠
   problème (Vertrag abgelaufen / endet in n Tagen).
3. DÉTECTION « NUTZLOS » : vide ET sans chantier actif (ou sans
   chantier) — distincte de leer/unnoetig.
n°77 BUG (ordre en route) : LA SUPPRESSION MANUELLE D'UNE BAUSTELLE
était lente/muette — la cascade faisait ~30 lectures + ~30 écritures KV
EN SÉRIE. Correction : toutes les lectures en UN Promise.all (cache
lese), écritures collectées puis vidées d'un coup, fils de chat lus/
écrits par phases parallèles, fichiers en parallèle, writeWeek du
nettoyage admin parallélisé, toast « wird gelöscht … » immédiat.
Transformations inchangées — les tests de cascade passent tels quels.
Preuves : 1854/1854 (+2 : champs persistés ; nutzlos vs leer/unnoetig
sur 3 cas), eslint propre, build, deploy.

### BLOC 25 — Fahrgemeinschaft et Fuhrpark · TERMINÉ le 04.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 25 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
menu séparé Fahrgemeinschaft dans l'Einsatzplanung ; géré conjointement
Einsatzplanung + Fuhrpark ; 10 champs (conducteur→justification) ;
éviter véhicules inutiles / trajets en double / abus ; synchro
Fuhrpark↔Einsatzplanung.

**Fait** : EXISTAIT — menu « Fahrgemeinschaft » (UNTERKUNFT & FAHRTEN),
allow einsatzleiter+fuhrpark (+GF/Admin/teamleiter/verwaltung) sur le
MÊME magasin state:fahrgemeinschaft avec invalidations partagées
(= gestion conjointe et synchro) ; conducteur/passagers (Mitfahrer
zusteigen)/véhicule/plätze/abfahrtOrt+Zeit/Baustelle/freiePlaetze ;
détections zusammenlegungsVorschlaege (véhicules inutiles),
leerfahrten (autos vides), doppelFahrer (trajets en double),
ueberbelegt. COMPLÉTÉ :
1. DESTINATION : champ zielOrt propre (défaut = Baustelle), formulaire
   + carte.
2. JUSTIFICATION MULTI-VÉHICULES : un 2e véhicule vers la même
   Baustelle le même jour exige mehrfahrzeugGrund (refus nommé sinon) ;
   champ conditionnel au formulaire, chip 🚗+ sur la carte, motif au
   Verlauf.
Preuves : 1856/1856 (+2 : zielOrt défaut/propre ; 2e véhicule sans
Grund refusé, avec Grund documenté, autre jour libre), eslint propre,
build, deploy.

### BLOC 26 — Aufgabenverwaltung · TERMINÉ le 05.08.2026

**Exigences du bloc, mot à mot** : voir docs/MISSION-BLOECKE.md BLOC 26 —
récitées intégralement à l'ouverture et à la clôture dans la conversation :
13 champs par Aufgabe (titre→validation finale) ; 7 statuts (offen,
zugewiesen, in Bearbeitung, blockiert, erledigt, geprüft, storniert) ;
6 filtres (Mitarbeiter, service, statut, priorité, date, échéance).

**Fait** : EXISTAIT — titre/description/service (besitzerRolle)/priorité/
échéance/statut ; commentaires = fil nachrichten (todoNachricht, déjà dans
le coin todo) ; pièces jointes = dateien via mécanisme file: (Cahier §13).
COMPLÉTÉ :
1. STATUTS : catalogue porté à 7 (+ verworfen conservé pour l'historique) ;
   zugewiesen/blockiert comptent comme ouvertes (tri, überfällig) ;
   todoStatus refuse un statut inconnu.
2. HISTORIQUE : statusVerlauf par tâche (von → nach, wer, ts) à chaque
   changement ; dernier pas affiché sur la carte.
3. VALIDATION FINALE : erledigt → geprüft avec geprueftVon/geprueftAm,
   chip 🔎 sur la carte.
4. RESPONSABLE : besitzerName (personne, en plus du service), formulaire +
   affichage 👤.
5. COLLABORATEURS : mitwirkende [{name}] (saisie virgule), affichage 👥.
6. SOUS-TÂCHES : unteraufgaben normalisées (id/titel/erledigt), checklist
   cochable sur place + ajout inline.
7. FILTRES : todosFiltern étendu (priorité, Mitarbeiter — responsable OU
   collaborateur OU id —, Frist von/bis, date de création) ; barre de
   filtres « Alle Aufgaben ».
8. UI Teamleiter : fil de commentaires 💬 + pièce jointe 📎 (ajout sur
   tâche existante, ouverture DateiLink) ; repo préserve mitwirkende/
   unteraufgaben/dateien/besitzerName quand l'appelant ne les renvoie pas.
Preuves : 1865/1865 (+14 : enums 7 statuts, chips, filtres combinables,
überfällig zugewiesen/blockiert, statusVerlauf, geprüft, sous-tâches
normalisées, préservation à l'édition, fil de commentaires), eslint
propre, i18n complet, build, deploy.
