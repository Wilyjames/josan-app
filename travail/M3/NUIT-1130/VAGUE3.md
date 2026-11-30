# Vague 3 — corriger tout ce qui reste ouvert (30.11, jour) · M3

Source : travail/M3/NUIT-1130/ETAT-CIRCUITS.md (contrôle sur prod train53 @264be35ca3).
Règles : celles de BRIEF-LOTS.md (même dossier), avec en plus :
- branche m3/v3-<lot> depuis origin/m3/train53 ; worktree sparse sans docs (+ /docs/schalter/) ; node_modules en lien ;
- toute nouveauté sous interrupteur AUS (fiche docs/schalter/<cle>.md), SAUF correctif pur d'un défaut ;
- banc rouge sur 264be35ca3 → vert sur la pointe ; vitest --maxWorkers=2 --testTimeout=120000 (machine partagée) ;
- migration : corps de départ = corps PROD (md5 prosrc lu en prod, lecture seule), rollback, NACH vertretung-pglite (+ NACH_32 w4 si greffe) ;
- build ≤ 140 assets (prod à 140 pile : aucun chunk nouveau ; import statique) ; App.jsx 22520 lignes, pas de ligne ajoutée (couche _patchStand nommée sinon) ;
- aucune DONNÉE de paie, aucun nom ; aucun calcul de paie ne change ; pas de DELETE ;
- commits `git -c user.name=M3 -c user.email=m3@bus commit`, sans Co-Authored-By / Claude-Session ; fichiers un par un ; push ;
- KW49 : ne rien envoyer ; Plansperre : ne rien changer ;
- garde-fou refusé : ne pas contourner, le signaler.
Rapport : sha, migrations (md5 fichier + prosrc avant/après), interrupteurs, bancs, réserves.

## F1 — robustesse des cloches serveur
1. C21 sortie du tick AU (au_fehlt_server_ticken, 170000) : ne retirer que ce que le serveur a pu juger (exclure les Anträge sautés / dates hors forme). AVANT l'allumage du cron.
2. Meneurs serveur sans garde 1064 (ks_beleg_mahnungen_fuehren, uk_bedarf_fuehren) : reprendre le saut de 133000 (ne pas ressusciter une ligne retirée identique).
3. C43 : escalade non réarmée pour un nouveau porteur → porteur dans l'id de l'escalade.
4. C25 : 2e demande de Verfügbarkeit le même jour jamais reçue → instant de la demande dans l'id.
5. L5 : cible `ma:` venue d'antragGlockeAuch non retirée au retrait d'une demande → l'ajouter au retrait.
## F2 — flotte et matériel
1. C37 : exemption Widerruf trop large (161400) → n'exempter que l'ancien détenteur.
2. C37 : avertissement Fahrer sans repli sur l'ancienne fiche → passer fuehrerscheine dans planungsKontext.
3. C36 : véhicule au TÜV échu attribué sans signal → avertissement plan + Zuordnung (interrupteur AUS).
4. C14 : « Rückgabe fällig » calculé au navigateur → famille serveur (waechter, passation comme 161100), interrupteur AUS.
## F3 — coordination et projets
1. C48 : poser bezug.nachricht quand l'Anforderung part d'un Aushang du Brett (C48 n'est plus inerte).
2. C19 : cloche Prüfer à la personne et non au profil entier.
3. C03 : écran des Planungsfälle (liste + clôture), interrupteur AUS.
4. C22 : voie team_tausch_* morte → statut « archiviert » + retrait des EXECUTE, sans DELETE.
## F4 — heures, onboarding, Unterkunft
1. Istzeit : une seule règle partagée cloche/marque (pause seule, effacement, saisie Lohn sans Meldung) ; libellé « geprüft » selon le rôle qui a tamponné.
2. C50 : checklist d'onboarding (fiche → compte → profil → droits → qualifs → conditions) visible Verwaltung, et à l'Austritt un rappel au Lohn « Urlaubsabgeltung prüfen » (CLOCHE seulement, aucun calcul), interrupteurs AUS.
3. C17 : paiement UK « In Klärung » → circuit minimal (statut + cloche au décideur + clôture), interrupteur AUS.
