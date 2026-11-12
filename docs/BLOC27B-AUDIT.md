# BLOC 27b — TEST GLOBAL & AUDIT EN DÉTAIL DE TOUTE L'APPLICATION

> Autorité : Wortlaut 58/79/80/81 (docs/ANFORDERUNGEN-WORTLAUT.md).
> « pour optimiser chaque menu … tu dois optimiser et te rassurer que tout
> les modules fonctionnent normalement..s il ya pas de trous..ou si tout
> les donnees remontent dans le module..pour finir un module..u vas
> incventer 50 scenario par module qui vont simuler tout le concept et voir
> si tout repond normalement..si letest echoue tu corrige jusqua ce que ca
> marche.. » · « …tenir dans les conditions d utilisation reel..que
> l interconnection entre chaque profile et mitarbeiter fonctonne…en front
> end comme back end..qu il yai pas de trous.. » · « bref je veux que tu
> fasse un test global un audit en detail de toute l application »

## Méthode (par module, dans l'ordre du tableau)

1. Relire les Anforderungen du module (Wortlaut + MISSION-BLOECKE + docs).
2. Audit ciblé du code (frontend + backend/repository) : trous, données
   qui ne remontent pas, régressions.
3. Écrire `src/__tests__/szenario.27b-<nn>-<module>.test.js` : **50
   scénarios** qui simulent tout le concept — conditions réelles (volumes
   type 200 Mitarbeiter là où pertinent), interconnexion entre profils
   (une décision d'un profil se répercute chez les autres), cycle complet.
4. Échec → corriger le CODE (jamais affaiblir le test) jusqu'au vert.
   Règle n°82 : TOUTE erreur vue est corrigée AVANT de continuer —
   jamais de liste d'erreurs remise à plus tard.
5. Gates : complete-i18n → eslint → vitest (suite entière) → build →
   deploy → push. Mettre à jour ce tableau + la ligne 27b du suivi.

Optimisations transverses déjà livrées (05.08.2026) :
- Code-split : chunk principal 4 084 kB → 1 984 kB (gzip 1 300 → 560 kB) ;
  24 écrans de module en React.lazy ; xlsx chargé à la demande (excel.js).

## Tableau de campagne — PAR PROFIL (Wortlaut 83 : tous les profils,
## toutes les fonctions de chaque profil, 50 scénarios clés par profil)

Statuts : `À FAIRE` · `EN COURS` · `TERMINÉ (n tests)`

| # | Profil | Fonctions couvertes (concept/Anforderungen) | Fichier scénarios | Statut | Trous trouvés / corrigés |
|---|--------|---------------------------------------------|-------------------|--------|--------------------------|
| P01 | Teamleiter (+ GF Aufgaben/Ziele/Überwachung — koordination) | Aufgaben 13 champs/7 statuts, cycle Organisation, Ziele, Berichte, Zahlen-Cockpit, escalades | szenario.27b-01-koordination.test.js | TERMINÉ (50, 05.08) | aucun trou code : cycle complet, notifs routées strictement, 13 champs préservés, 200 tâches + simultanéité OK |
| P02 | Einsatzleitung / Einsatzplaner | planification (semaine/Schichten/statuts + trace), porte de Bestätigung + rouge/heures, Team vom Vortag, WhatsApp-Rücklauf validé, présence/Durchführung, cascade Baustelle, matériel du Baustellenkasten, assistant (docs/ArbZG/absences/charge), Stellungnahme, notifications ciblées, horizon illimité | szenario.27b-P02-einsatzleitung.test.js | TERMINÉ (50, 05.08) | aucun trou code — 6 erreurs de scénario corrigées en route (porte TOR = état de module à réinitialiser entre tests ; motif dans conf2 ; pruefung objet) |
| P03 | Mitarbeiter (toutes ses fonctions, y c. Sakra) | bestätigen/ablehnen/pendeln (einzel + semaine), Netto-Stunden sans argent, présence/check-in + disponibilité, Krank/Urlaub/Tausch/Vorschuss + sonstige Anträge, Tank-Anfrage (adresses genau, véhicule, Umwege), Tankbeleg, chat par Schicht + privé/groupe, LN du Sakra (upload/correction/Kanal), Mein Material, Anschläge, mes documents | szenario.27b-P03-mitarbeiter.test.js | TERMINÉ (50, 05.08) | aucun trou code — 4 erreurs de scénario corrigées (betragFreigegeben sur l'Anfrage, tx.betrag ; bearbeitungNotiz) |
| P04 | Kraftstoff | Anfragen accepter/refuser, tableau dynamique (Schicht + Besonderheiten), Belege, Rückzahlungen, chat transaction, adresses, scan-protection, berichte Tag/Woche/Monat | szenario.27b-P04-kraftstoff.test.js | TERMINÉ (50, 06.08) | aucun trou code — champs betragFreigegeben/beleg via leitstand corrigés dans les scénarios |
| P05 | Fuhrpark | Fahrzeugliste, Zuordnung Auto↔MA, TÜV/Wartung, Ereignisse, Fahrten je Fahrzeug, Kfz-Kosten, Führerscheine, lecture Plan | szenario.27b-P05-fuhrpark.test.js | TERMINÉ (50, 06.08) | aucun trou code — verbrauch normalisé nombre ; id de période via historieVon |
| P06 | Verwaltung | Dokumente/Pflicht → planbar-Verrou, types löschbar/ajoutables, Schulungen + Ablauf, Urlaub (suivi + verfall 30.03), Kosten (PSA/Verpflegung/Leasing…), medizinisch DSGVO, Unterkunft | szenario.27b-P06-verwaltung.test.js | TERMINÉ (50, 06.08) | aucun trou code — 3 gardes CONFIRMÉES (type non supprimable avec documents ; unklar exige motif ; n°75 Pflicht bloque tout) |
| P07 | LN-Management (lnb) | LN prüfen/rejeter/re-zuordnen, chaque Baustelle a LN+RE, Rechnung-Abgleich auto + approbation, Sakra-Kanal (groupe + Chefin/TL), multi-PDF, Tankbelege reçus, Ansprechpartner ohne-LN | szenario.27b-P07-lnmanagement.test.js | TERMINÉ (50, 06.08) | aucun trou code — cycle complet réclamé→livré→refusé→relivré→accepté→facturé vert |
| P08 | Lohn | calcul auto (Grundlohn+Zusatz individuel, Zuschläge, règles Ausfall/Krank Vollzeit/Urlaub dérivé), AZK-Journal, Nachweis (+ Büro jour par jour), Vertragsart/Steuerklasse, DATEV/exports, recherche globale MA, Lohn-Sperre docs | szenario.27b-P08-lohn.test.js | TERMINÉ (50, 06.08) | aucun trou code — csvDatev(res, sd) signature corrigée dans le scénario |
| P09 | Material | Bestand/Inventar/Radar, planification par l'EL → statuts par le Material, scan QR + Einsatztabelle, Transfer/Annahme/Fehlschlag/Storno, 14 statuts temps réel, Verlauf Tag/Woche/Monat | szenario.27b-P09-material.test.js | TERMINÉ (50, 06.08) | aucun trou code — 4 gardes CONFIRMÉES (photo Rückgabe Pflicht ; anti-double-scan ; retour limité à la part du MA ; inventaire seedé) |
| P10 | Statistiker | Kosten remontent TOUS (Lohn/Kraftstoff/Kfz/Verwaltung) + Vorschlag Zuordnung annehmen/ablehnen/manuell, Kostenmodell, Rentabilität par Baustelle, Defizit-Analyse + mesures | szenario.27b-P10-statistiker.test.js | TERMINÉ (50, 06.08) | aucun trou code |
| P11 | Geschäftsführung / Chefin | tous les chiffres de toutes les Abteilungen, Kacheln + alarmes, Berichte reçus, Gewinn, überwachung générale, digest | szenario.27b-P11-gf.test.js | TERMINÉ (50, 06.08) | aucun trou code — P01-H3 durci au passage (schwere) |
| P12 | Administrator / Master | droits d'écriture par profil (règle standard + modifiable), Verlauf global qui-a-fait-quoi, Diagnose/System-Health, interrupteurs (globale Demo), Datencenter/Speicher | szenario.27b-P12-admin.test.js | TERMINÉ (50, 06.08) | 1 VRAI TROU CORRIGÉ : l'audit des resets écrasait l'historique (backup.js — append au lieu de replace) |
| P13 | Transversal — NOTIFICATIONS, SYNCHRONISATION, CHATS (n°85) | notifications routage strict + actions dynamiques + priorités ; synchronisation (écritures simultanées sans écrasement, cohérence temps réel entre profils) ; chats (par Schicht, privé/groupe, transaction carburant, Sakra-Kanal, pièces jointes) ; coin todo, Datencenter, Postfach, fichiers, recherche | szenario.27b-P13-transversal.test.js | TERMINÉ (50, 06.08) | aucun trou code — routage strict, actions dynamiques, 4 chats étanches, Datencenter vitrine unique |
| P14 | VIE QUOTIDIENNE (n°84 — après tous les profils) | 100 scénarios DIFFÉRENTS : journées réelles de l'entreprise, interaction de TOUS les modules, plusieurs profils + Mitarbeiter en même temps, circuits de bout en bout | szenario.27b-P14-alltag.test.js (100) | TERMINÉ (100, 06.08) | 1 VRAI TROU CORRIGÉ : lost update LN (managementRepository sérialisé sous state:ln) + même correction préventive rueckRepository→CONF2_KEY |
| P15 | RETRANCHEMENTS (n°91 — après P14) | 100 scénarios de plus, par module, toute situation possible : cas limites, données sales, volumes, enchaînements improbables — corriger toutes les erreurs | szenario.27b-P15-grenzen.test.js (100) | TERMINÉ (100, 06.08) | 4 verdicts alignés sur les règles documentées (siècle 19yy ; validieren no-op ; zeitraum sale écarté ; snooze toujours offert) |

Fin de campagne (n°88/90) : après P15, chasse finale aux trous front+back
(notifications, synchronicité, fonctions invisibles à l'écran n°89) —
s'arrêter seulement quand TOUT est terminé (« et ensuie tu pourra t
aretter quand u as tout terminer.. », 05.08.2026).

## Journal

- 05.08.2026 : campagne ouverte (Wortlaut 79/80/81). Code-split livré,
  1865 tests verts avant campagne.
- 05.08 soir : P01 Koordination 50/50 (1915 tests) ; P02 Einsatzleitung
  50/50 (1965) ; P03 Mitarbeiter 50/50 (2015).
- Nuit 05→06.08 (n°86/88/90 : sans s'arrêter) : P04 Kraftstoff 50/50 ;
  P05 Fuhrpark 50/50 ; P06 Verwaltung 50/50 — suite entière 2165 tests
  verts / 128 fichiers. Prochain : P07 LN-Management.

- Nuit 06.08 : P07-P13 50/50 chacun ; P14 100/100 ; P15 100/100. CAMPAGNE COMPLETE : 850 scénarios, 2715 tests / 137 fichiers. 3 vrais trous corrigés dans le code (audit des resets ; 2× lost update de synchronisation). Chasse finale n°89 : les fonctions récentes sont toutes branchées à l'écran (NotificationCenter, NachweisTab, VerwaltungBereich, DiagnoseView, Leitstand, TransaktionsChat).
## Audit n°95 (06.08, 2e passe profonde — après clôture des 29 blocs)

Six sondes mécaniques sur tout le code (demo + normal), en complément des
campagnes 27b/27c/28 :

| # | Sonde | Résultat |
|---|-------|----------|
| 1 | Chaque vue au menu est rendue, chaque vue rendue est au menu (n°89) | ✅ aucun trou (feed/privat = sous-vues locales, stunden/chat/profil = onglets MA) |
| 2 | Chaque notification `dispo:<rôle>` vise un profil existant | ✅ 9 rôles cibles, tous valides |
| 3 | Pas de `catch` muet sur une action utilisateur | ✅ les catch muets sont des chargements de fond / journal |
| 4 | Chaque magasin écrit est relu en temps réel ailleurs | ✅ le cycle App invalide TOUTES les requêtes à chaque changement + filet 15 s |
| 5 | Pas de bouton mort (onClick vide, href="#", disabled en dur) | ✅ le seul `disabled` en dur = mode Nur-Lesen voulu du Fuhrpark |
| 6 | Replis sGet cohérents par clé (tableau vs objet) | ✅ aucune divergence |

Corrections design n°93 de la même passe : `.btn` stylé PARTOUT (était brut
hors `.stk` — visible dans la Verwaltung), zébrage+hover des tableaux,
anneau de focus clavier, anti-zoom iOS (16px), cibles tactiles 44px,
3 tableaux nus mis sous conteneur scrollable (Unterkunft-Belegungen,
Nachweis Lohnkosten/AZK). Vérifié au navigateur : l'app charge sans la
moindre erreur console (login) — l'intérieur reste à tester à la main.

## Revue finale des blocs (06.08 soir) — « ce que tu n''as pas implémenté »

Méthode : registre n°11-105 extrait, puis vérification par ancre de code des
exigences « visibles » (la classe de trous du jour : mécanisme sans écran).

| Vague | Résultat |
|---|---|
| Questions de le propriétaire (06.08) | 5 vrais manques trouvés → TOUS comblés : Übersicht Abwesenheiten (n°103), saisie ☎ bureau (n°103), panneau Absenz×Lohn (n°104), Steuerklasse → DATEV/CSV + libellés légaux (n°102), démarrage sans Excel (n°105) |
| Sondage d''ancres n°12-76 (13 exigences UI) | 13/13 présentes — n°16 (réclamation LN côté MA), n°22 (aperçu DateiVorschau), n°57 (LN multi-PDF `dateien[]`) confirmées après recherche élargie |
| Formulaires-soupe / lignes-serpents | 0 restant (modules + App.jsx) après la 3e vague design |
| Suite de tests | 2838 verts / 146 fichiers — chaînes inter-modules (szenario.30), recette 28, Nachweis charge maximale |

Blocs 1-29 : tous clos. Registre n°1-105 : chaque directive tracée, mot à mot.
