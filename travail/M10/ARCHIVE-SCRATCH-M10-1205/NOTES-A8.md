# Notes A8 (t7) — mémoire de travail (au cas où le contexte est compacté)
Je suis M10-A8. Lot t7. Branche m10/a-t7-1204, worktree /home/user/wt/t7, base origin/m3/hotfix-pjband-1204 @ecb654f141 + merge origin/m10/zw-was-waere-komplett-1204 (T9 @88189d7445).
Plage migrations 20261204200900–200990. Exclusivité: src/modules/tagesbericht/wasWaere.js. Clé neuve AUS dans FICHIER NEUF; fiche docs/schalter/<clé>.md.
Commits: git -c user.name=M10-A8 -c user.email=m10@bus commit ; AUCUN Co-Authored-By/Claude-Session/nom de modèle. Jamais stash/--no-verify/add -A/pkill/force-push/PR/main.
Bancs: npx vitest run <f> --maxWorkers=1 sous TZ=UTC ET TZ=Europe/Berlin ; lourds (pglite, chromium, vite build) sous flock /tmp/m10-banc.lock. Build = 140 assets.
AUS = octet d'avant (banc paires md5 contre la base). Fichiers partagés: NetzCockpit.jsx (1 import + 1 montage), ETAT-CIBLE.md/.json, manifest-abweichungen.json, listes migrations des bancs.
Le jumeau n'écrit JAMAIS; réglage réel = Übernehmen versionné (liste blanche serveur). Paie: rien lu. Pas de lookbehind. Aucun nom de personne.
Rapport final: /home/user/rapports/A/t7.md + SubagentHandback. Push: git push -u origin m10/a-t7-1204 (4 essais).
## Lu
- BRIEF-AGENTS.md entier ; PROMPT-GRAND-CHANTIER-1204.md entier ; ETAT.md entier (727 l.)
- CONCEPT-JUMEAU-INTEGRAL.md l.1-2676 lus (parties 0-5, début fiches)
## Points T7 du concept
- §A Steuerung: « Fonction | titulaire, remplaçants, charge maximale par jour ». §8 (28.11): « Fonction | titulaire et remplaçants (déjà en place), charge maximale par jour ».
- §3: Fonction = id, Abteilung, titulaire et remplaçants (règle D1 tagesbericht_traeger_am). §5 routage: porteur du jour selon D1 (titulaire, remplaçant, « Kann nicht », absences, fériés RP).
- RAPPORT-QR §5.1: « Le jumeau compte une fonction absente comme une fonction sans porteur. En réel, la règle D1 passe au remplaçant. … Un banc pourra le montrer quand le jumeau saura lire D1. »
- SAISIE P4: réel = Stamm › Zuordnungen › Person/Funktion/Rolle Vertretung/gültig ab/bis (écran existant).
- Verteilung décision M10 P4: Vertretung EL = Sicherung ; sicherungsplan#2 = GF ; une Vertretung par fonction (17) ; Personal&Lohn → Verwaltung.
- T9 (ETAT ~11:20Z): « Paramètre kapazitaet sans UI, en attente de T7 ». max 45 ms (Mehr ×50 avec kapazitaet).
- Chaque changement: versionné, simulé par le jumeau avant, annulable en un clic.
- CONCEPT-JUMEAU-INTEGRAL.md lu EN ENTIER (l.1-5017 ; partie 7 = copie du journal ETAT, lu dans sa version vivante).
- Fiche was-waere-1203: Szenario « Jemand fällt aus » rend déjà « Vertretung ja (gezählt) / keine / nicht gelesen » ; zuordnungen du Stamm passées par AblaufVerwaltung.jsx sous AN ; jamais de nom.
- netz_zwilling_verlauf rend « je Funktion die Tage ohne Träger und ohne Vertretung » (ja/nein, sans personne).
- netz_leitstand: kein_traeger via tagesbericht_ablauf_traeger → tagesbericht_traeger_am (Vertretung, 20261125200000) → tagesbericht_abwesend_am.
- Moteur: escalade Träger → Vertretung → leitung_funktion → GF.
## État (worktree créé)
- /home/user/wt/t7 sur m10/a-t7-1204 = ecb654f141 + merge T9 (commit 0f97a0f99a), node_modules lié. Merge propre.
- T9 a déjà: wasWaereKomplett.js (besetzungPruefer lit zuordnungen haupt/vertretung par date, COMPTE ; ausfall gedeckt si ≥1 Vertretung chevauche ; kapazitaet {fid:n} param pur sans UI ; platzGeber). simuliereSignal options dauer/verfuegbar/unter/folgeBlockiert/kapazitaet (ablaufNetz.js).
- Brief modifié à 13:39 : seulement ajout équipe B (§5), ligne A8 inchangée.
## PLAN (décidé)
- Clé `zwilling:funktion_regler_1204` (serveur+client), fichier neuf src/modules/tagesbericht/funktionRegler.js (pur + clé), carte neuve components/FunktionReglerKarte.jsx (« 👥 Funktion einstellen »), montée par 1 import + 1 ligne dans NetzCockpit.jsx après la ligne WasWaereKarte (l.383), motif `cond ? <X/> : null`.
- D1 = traegerAm.js (jumelle exacte de tagesbericht_traeger_am) ; absence simulée = fenster simulées des haupt de la fonction ; Vertretung simulée = zuordnung simulée (profil du haupt de la fonction Y) ; jamais de nom.
- kapazitaet UI : dans ma carte → appelle mehrKomplett/… de T9 avec kapazitaet (wasWaereKomplett.js NON modifié ; WasWaereKarte non modifiable au-delà de 1+1 → écart à dire dans le rapport).
- Serveur: migration 20261204200900_netz_funktion_last.sql (+ inverse) modèle = lot S 20261204100000 : tables netz_funktion_last + _versionen, RPC _lesen/_anwenden/_zurueck, Leitung, 55000 AUS, simulation exigée, PT409, 0 DELETE. AUCUNE fonction moteur redéfinie → Höchstlast = valeur lue par le jumeau + indicateur ; question propriétaire: le moteur doit-il freiner ?
- Bancs: aus md5 (base), pur, carte jsdom, pglite, chromium ; build 140 sous flock.
- Commit 2 : empreinte AUS (fixtures/zwilling-funktion-regler-1204-aus.json, _funktion-regler-aus.js, …-aus.test.jsx) ; sur la base : 4 verts, cas AN ROUGE (preuve rouge avant). La carte doit porter data-cockpit="funktion-regler" et finir par le commentaire <!--/fregler--> ; marques interdites fermée : data-fregler-ergebnis|form|liest.
- Fichiers à écrire : zwillingFunktionRegler.js (clé+dépôt), funktionRegler.js (pur), components/FunktionReglerKarte.jsx, migration 20261204200900_netz_funktion_last.sql + rollback, fiche docs/schalter/zwilling-funktion-regler-1204.md, ETAT-CIBLE.md/.json, manifest-abweichungen.json (supabase/baseline), NACH de vertretung-pglite.test.js, bancs (pur, carte, pglite, browser).
- ANFORDERUNGEN-WORTLAUT.md : grep fait (Vertretung/Träger/Kapazität/Höchstlast/jumeau/Zwilling) → aucune section sur mon sujet (Zwilling là-bas = jumeau de Planung/SMART clauses 290, 382, 558). À dire au rapport.
- Écrit : zwillingFunktionRegler.js (clé + dépôt). Reste : funktionRegler.js, carte, montage, migration, etc.
## État après compaction n°1 (≈13:00)
- ÉCRITS (non commités) : zwillingFunktionRegler.js, funktionRegler.js (pur : d1Welt, d1Pruefer, traegerTage, funktionSimulation, lageHeute, versionZeile, lastKarte/lastStand/lastEingabe/besetzungWahl), components/FunktionReglerKarte.jsx, NetzCockpit.jsx (+1 import +1 montage), migration 20261204200900_netz_funktion_last.sql + rollback inverse.
- Test AUS adapté (fin de carte = compte des div, plus de commentaire sentinelle) : 5/5 verts UTC.
- RESTE : bancs pur (zwilling-funktion-regler-1204.test.js), carte jsdom (…-karte.test.jsx), pglite (netz-funktion-last-1204-pglite.test.js), browser ; fiche docs/schalter/zwilling-funktion-regler-1204.md ; ETAT-CIBLE.md/.json ; manifest-abweichungen ; NACH vertretung-pglite ; voisins ; eslint ; build 140 ; commit ; push ; rapport /home/user/rapports/A/t7.md ; SubagentHandback.
- Décisions : D1 via traegerAm ; fenêtre « étape portée sur toute sa durée » (sémantique T9) ; Mehr via simuliereSignal + kapazitaet (param T9) ; dossiers en cours : file à moi ; Übernehmen = Höchstlast seule (0–50, 0 = keine Grenze) ; moteur ne freine pas (question propriétaire) ; absences réelles non lues (dit).
