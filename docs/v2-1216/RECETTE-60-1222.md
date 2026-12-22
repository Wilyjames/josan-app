# Recette des 60 cas (concept V2, ch. 18) sur l'app du 22.12.2026

**App** : passe 53 (dont 4 au moteur seul) · échoue 6 · pas testable ici 1.
**Ville du Planspiel** : oui 28 · oui mais résultat faux 12 · non 20.

- Révision testée : `0599f68796e` (h92, `reprise/c2-hotfix-h92-1221`). La prod tournait en h90 (`5f2a75edf24`) au moment du relevé des clés.
- Clés : les nouveaux tests utilisent la carte de la prod du 22.12 (1 593 clés « an »). Les anciens bancs posent leurs propres clés.
- D5 levé le 22.12.2026 : ce n'était pas un défaut de l'app. La carte de la recette exclut les clés de paie ; or `lohn:minuten_seit_basis_berlin` et `lohn:entscheide_1111_uhrzeit`, AN en prod, donnent 7,5 Std. nettes les deux nuits sur tout appareil. Le test R05 pose maintenant ces deux clés.
- Fuseaux : UTC et Europe/Berlin. Données inventées ; aucune base lue ni écrite.
- L'app n'est pas corrigée ici et aucun test existant n'est modifié.

« Passe (moteur seul) » : le calcul est juste dans les tests, mais aucun écran ne le rend en prod. Avec « echte Daten » AN, les exercices chiffrés du ch. 9 (320, 465, 545, 480 €) sont fermés, et la recherche sur le vrai plan n'a pas de prix.

« Oui » pour la ville : la Chefin y obtient la réponse, soit en composant le cas (Neuer Auftrag, Jemand fällt aus, Fahrzeug fällt weg), soit en le lisant si la semaine chargée le contient. Où un test neuf « ville » est cité, c'est rejoué ; sinon le « oui » vient de la lecture du code et des bancs de l'écran monté.

## Les 60 cas

| Cas | Attendu | Tests existants rejoués ; tests neufs | App | Ville | Où dans la ville / ce qui manque | Défauts |
|---|---|---|---|---|---|---|
| R01 | 1 seul SI pour 2 chantiers : 1 poste manque | 36 verts dans 9 bancs (`registre-recette-1218`, `sechs-versuche`…) ; neuf : app + ville | passe | oui, résultat faux | Krise durchspielen | D3, D9 |
| R02 | même minimum, quel que soit l'ordre | 13 verts dans 6 bancs (`motor`, `ziel`…) ; neuf : app | passe | **non** | aucune saisie d'un besoin (fonction, nombre, site) |  |
| R03 | 4 postes le même jour : 1 seule affectation | 9 verts dans 2 bancs (`motor`, `echt-r-serie-1219`) ; neuf : app | passe | oui | Baustelle › Machbarkeit |  |
| R04 | même repos dimanche–lundi qu'en semaine | 22 verts dans 6 bancs (`modul`, `echt-r-serie-1219`…) ; neuf : app | **échoue** | oui, résultat faux | Neuer Auftrag A/B | D4 |
| R05 | 7 h la nuit d'été, 9 h la nuit d'hiver | 31 verts dans 6 bancs (`modul`, `vsk-b-echt`…) ; neuf : app + ville | passe | oui, résultat faux | Zeit (la nuit est signalée) ; Einsatzzusagen (heures fausses pour un poste ouvert) | D14 |
| R06 | 20 nuits, 1 prouvée, 19 à traiter | 20 verts dans 8 bancs (`r-c-ressourcen`, `sechs-versuche`…) ; neuf : app + ville | passe | oui | Neuer Auftrag A/B |  |
| R07 | 90 nuits à 50 € : 4 500 € ou limite dite | 19 verts dans 7 bancs (`aufenthalt-grenze-1219`, `audit-18-20`…) ; neuf : app + ville | **échoue** | **non** | 7 jours au plus, prix effacé | D1 |
| R08 | même véhicule ou article : simultané refusé | 8 verts dans 5 bancs (`echt-r33-i160d-1219`, `stoerung09`…) ; neuf : app + ville | passe | oui | Quartier (Bett, Material, Fahrzeug) ; « Ein Fahrzeug fällt weg » |  |
| R09 | conducteur parti : passagers retrouvés | 15 verts dans 5 bancs (`fahrer-echt-r09-1219`, `stoerung09`…) ; neuf : app + ville | passe | oui, résultat faux | « Jemand fällt aus » | D12 |
| R10 | lit + matériel sur 16 h : 16 h, pas 32 | 20 verts dans 7 bancs (`segmente`, `sechs-versuche`…) ; neuf : ville | passe | oui | Bahnhof › Tafel V2, « Bedrohte Stunden » |  |
| R11 | homonymes séparés | 6 verts dans 2 bancs (`dossier`, `lesen`) ; neuf : app | **échoue** | oui, résultat faux | Baustelle › Machbarkeit | D6 |
| R12 | P0 320 €, P1 465 €, P2 545 € | 21 verts dans 4 bancs (`ziel`, `echt-repli-kopie-1219`…) ; neuf : app | passe (moteur seul) | **non** | aucun prix, devis ou plafond à saisir ; l'exercice chiffré du ch. 9 est fermé quand « echte Daten » est AN |  |
| R13 | S1 retiré : 720 € et 865 € | 12 verts dans 4 bancs (`ziel`, `echt-repli-kopie-1219`…) ; neuf : app | passe (moteur seul) | **non** | aucun prix, devis ou plafond à saisir ; l'exercice chiffré du ch. 9 est fermé quand « echte Daten » est AN |  |
| R14 | renfort sans réponse : jamais « bereit » | 7 verts dans 3 bancs (`echt-r-serie-1219`, `ziel`…) ; neuf : ville | passe | oui | Krise durchspielen ; Einsatzzusagen |  |
| R15 | véhicule retiré après l'aperçu : actions invalidées | 12 verts dans 4 bancs (`repli-22-echt-1219`, `ziel`…) | passe | **non** | la ville ouvre les vrais écrans « Entscheidung » et « Ausführung », mais ne sait pas jouer cette panne sans toucher aux vraies données |  |
| R16 | deux responsables, une unité : 1 réservation | 7 verts dans 2 bancs (`repli-22-echt-1219`, `ausfuehren`) | passe | **non** | la ville ouvre les vrais écrans « Entscheidung » et « Ausführung », mais ne sait pas jouer cette panne sans toucher aux vraies données |  |
| R17 | véhicule obtenu, lit refusé : dossier partiel | 8 verts dans 4 bancs (`repli-22-echt-1219`, `ausfuehren`…) | passe | **non** | la ville ouvre les vrais écrans « Entscheidung » et « Ausführung », mais ne sait pas jouer cette panne sans toucher aux vraies données |  |
| R18 | coupure après le geste : aucun second effet | 5 verts dans 4 bancs (`ausfuehren`, `entscheidung`…) | passe | **non** | la ville ouvre les vrais écrans « Entscheidung » et « Ausführung », mais ne sait pas jouer cette panne sans toucher aux vraies données |  |
| R19 | lit 55 → 70 € : +15 €, 480 €, nouvel accord | 29 verts dans 7 bancs (`team-unterkunft-1219`, `ziel`…) ; neuf : app | passe (moteur seul) | **non** | aucun prix, devis ou plafond à saisir ; l'exercice chiffré du ch. 9 est fermé quand « echte Daten » est AN |  |
| R20 | reprise sur un autre poste : même décision | 1 verts dans 1 bancs (`ausfuehren`) | passe | oui | Dossier › Ausführung (vraie décision, pas une Probe) |  |
| R21 | Hebel sans changement : aucun gain attribué | 7 verts dans 4 bancs (`beweis`, `hotfix-hebel-beleg-1215`…) | passe | oui | Gedächtnis › Ergebniskontrolle |  |
| R22 | un incident : un dossier | 14 verts dans 4 bancs (`echt-r33-i160d-1219`, `fil`…) ; neuf : app | passe | oui | Dossier › Ein Dossier je Vorfall ; journal |  |
| R23 | source expirée : « à vérifier » | 6 verts dans 2 bancs (`echt-r23-veraltet-1219`, `rejeu-1218`) ; neuf : app + ville | passe | oui, résultat faux | Zeit › Quellen | D11 |
| R24 | LN corrigé après clôture : l'histoire reste | 6 verts dans 1 bancs (`beweis`) | passe | oui | Bahnhof › Tafel V2, « Verlust und Korrekturen » |  |
| R25 | facture puis avoir : pas de double encaissement | 21 verts dans 3 bancs (`echt-r25-rechnungen-1219`, `echt-r25-bezahlt-1219`…) | passe | **non** | aucune imputation ni avoir ; planspiel:krise_finanzende_1222 est AUS et ne fait que lire l'état |  |
| R26 | aucune tâche directe : état personnel précis | 8 verts dans 3 bancs (`rest-1215`, `echt-r33-i160d-1219`…) | passe | oui | Lage › Mein Regelkreis |  |
| R27 | exécution non lue : pas de perte annoncée | 1 verts dans 1 bancs (`rejeu-1218`) ; neuf : ville | passe | oui | Einsatzzusagen, Zeit |  |
| R28 | changer de semaine : aucun résultat tardif | 12 verts dans 5 bancs (`rest-1215-lesen`, `terrain-recette-1218-chromium`…) | passe | oui | Zeitregler, Lage (changement non rejoué ici dans la ville) |  |
| R29 | absence d'un titulaire du bureau | 10 verts dans 3 bancs (`buero`, `echt-r33-i160d-1219`…) | passe | oui | Probe › Szenarien, « Wer fehlt im Büro? » |  |
| R30 | délégation expirée : droits retirés | 12 verts dans 4 bancs (`r30-relais-1218`, `r30-r33-ohne-pglite-1219`…) | passe | **non** | le geste « Vertretung » n'a pas de date de fin |  |
| R31 | motif d'une absence jamais montré | 3 verts dans 2 bancs (`echt-r33-i160d-1219`, `recette`) | passe | oui | journal de la ville, intérieurs |  |
| R32 | aucun montant protégé reconstituable | 2 verts dans 2 bancs (`recette`, `echt-r33-i160d-1219`) ; neuf : ville | passe | oui | Krise durchspielen, avec un profil sans droit |  |
| R33 | V2 éteinte : parcours d'avant intact | 16 verts dans 7 bancs (`r30-r33-ohne-pglite-1219`, `zulaessigkeit`…) | passe | **non** | éteindre une clé touche la vraie app |  |
| R34 | 390 à 1 920 px, clair et sombre, clavier | 31 verts dans 4 bancs (`r34-echt-chromium`, `r34-ecrans-chromium`…) | passe | **non** | la ville n'a qu'un thème sombre |  |
| R35 | tous les navigateurs fermés : l'échéance vit | 11 verts dans 3 bancs (`repli-22-echt-1219`, `fil`…) | pas testable ici | **non** | la ville est elle-même un navigateur ouvert |  |
| R36 | recherche interrompue : résultat qualifié | 3 verts dans 2 bancs (`echt-r28-r36-i166e-1219`, `rejeu-1218`) | passe | **non** | aucun bouton « Abbrechen » dans Krise et Ziel suchen |  |
| R37 | X seul pour SI et SA : 1 poste manque | 38 verts dans 7 bancs (`registre-recette-1218`, `echt-r-serie-1219`…) ; neuf : app | passe | oui | Baustelle › Machbarkeit |  |
| R38 | Y en plus : tout est pourvu, dans tout ordre | 39 verts dans 8 bancs (`registre-recette-1218`, `echt-r-serie-1219`…) ; neuf : app + ville | passe | oui, résultat faux | Krise durchspielen | D9 |
| R39 | 3 SI, 1 candidat : 2 manquent, bloc ou non | 46 verts dans 9 bancs (`registre-recette-1218`, `k713-1215`…) ; neuf : app + ville | passe | oui, résultat faux | Baustelle › Machbarkeit | D8, D13 |
| R40 | X lundi, Y mardi : 0 h prête sur 16 | 22 verts dans 11 bancs (`echt-r-serie-1219`, `sechs-versuche`…) ; neuf : app + ville | **échoue** | oui, résultat faux | Neuer Auftrag A/B | D2 |
| R41 | lundi possible, mardi sans solution | 23 verts dans 11 bancs (`echt-r-serie-1219`, `sechs-versuche`…) ; neuf : app | **échoue** | oui, résultat faux | Neuer Auftrag A/B | D2 |
| R42 | 1 nuit sur 5 ; séjour d'avant : 0 | 36 verts dans 11 bancs (`verifier-1215`, `r-c-ressourcen`…) ; neuf : app + ville | passe | oui | Neuer Auftrag A/B |  |
| R43 | un lit, une personne ; annulation exclue | 31 verts dans 11 bancs (`verifier-1215`, `r-c-ressourcen`…) ; neuf : app + ville | passe | oui | Neuer Auftrag A/B |  |
| R44 | 8 h distinctes, 2 puis 1 cause | 22 verts dans 7 bancs (`echt-r44-exposition-1219`, `sechs-versuche`…) ; neuf : ville | passe | oui | Bahnhof › Tafel V2 ; Einsatzzusagen |  |
| R45 | fractionnable 2 h, indivisible 0 h | 14 verts dans 6 bancs (`sechs-versuche`, `echt-repli-kopie-1219`…) ; neuf : ville | passe | **non** | l'équipe est toujours indivisible et une cause couvre le poste entier |  |
| R46 | quatre paires : −1 dans les deux ordres | 15 verts dans 6 bancs (`echt-r46-r47-wochen-1219`, `sechs-versuche`…) ; neuf : ville | passe | oui | Gedächtnis |  |
| R47 | série courte ou constante : non interprétable | 20 verts dans 6 bancs (`wochen-q6`, `echt-r46-r47-wochen-1219`…) ; neuf : ville | passe | oui | Gedächtnis |  |
| R48 | 2 + 2 radios, stock 2 : 2 manquent | 38 verts dans 8 bancs (`zentrale`, `r-c-ressourcen`…) ; neuf : app + ville | passe | oui | Quartier › Material (sans le nombre manquant) |  |
| R49 | réemploi seulement si livrable à temps | 31 verts dans 6 bancs (`zentrale`, `r-c-ressourcen`…) ; neuf : app | **échoue** | oui, résultat faux | Quartier › Material | D7 |
| R50 | titre expiré ou non lu : jamais prêt | 4 verts dans 2 bancs (`echt-r-serie-1219`, `rejeu-1218`) ; neuf : app + ville | passe | oui, résultat faux | Baustelle › Machbarkeit | D8 |
| R51 | 280,5 / 211,5 h : 69 h, 75,4 % | 10 verts dans 4 bancs (`k713-1215`, `lage-voll-1218`…) ; neuf : ville | passe | oui | Einsatzzusagen ; Lage |  |
| R52 | Lage et Ziele sur les mêmes dates | 15 verts dans 4 bancs (`zahlen-1215`, `echt-r-serie-1219`…) | passe | oui | Lage › Lage et Mein Regelkreis |  |
| R53 | 43 journées sur 176 : 24 %, 133 ouvertes | 11 verts dans 4 bancs (`rest-1215`, `hotfix-zahlen-1215`…) | passe | **non** | les Tagesberichte et leur compte ne sont pas dans la ville |  |
| R54 | montants manquants ≠ zéro | 8 verts dans 3 bancs (`zahlen-1215`, `libellen-1218`…) | passe | **non** | Kraftstoff et Finanzen montrent chaque pièce, aucun sous-total |  |
| R55 | −4, −10, −18, jamais additionnés | 11 verts dans 6 bancs (`echt-r-serie-1219`, `lage-voll-1218`…) ; neuf : ville | passe | oui | Zeit |  |
| R56 | niveau 4 sans ordre : zéro exécution | 23 verts dans 7 bancs (`rest-1215`, `zahlen-1215`…) | passe | oui | Zentrale ; Steuerpult |  |
| R57 | échange accepté : « à inscrire » | 9 verts dans 2 bancs (`echt-r57-tausch-1219`, `wirkung`) ; neuf : ville | passe | oui | Kommunikation › Tausch und Erinnerungen | D15 |
| R58 | covoiturage : dernière analyse, recalcul | 15 verts dans 3 bancs (`r58-fg-echt`, `r58-fg-echt-chromium`…) ; neuf : ville | passe | **non** | la proposition est lue ; ni date d'analyse, ni déclencheur, ni recalcul |  |
| R59 | niveaux 1 à 5 : paie humaine | 28 verts dans 4 bancs (`r59-stufen-echt-1219`, `vsk-b-echt`…) | passe | oui | Steuerpult |  |
| R60 | 480 €, +10 €, repli 320 ou 410 € | 12 verts dans 5 bancs (`ziel`, `echt-r33-i160d-1219`…) ; neuf : app | passe (moteur seul) | **non** | aucun prix, devis ou plafond à saisir ; l'exercice chiffré du ch. 9 est fermé quand « echte Daten » est AN |  |

## Défauts, du plus grave au moins grave

### Graves : un montant, des heures ou une décision faux

| N° | Cas | Constat | Où |
|---|---|---|---|
| D1 | R07 | 90 nuits demandées, 62 comptées, sans le dire : 3 100 € au lieu de 4 500 €. Corrigé sous `fix:naechte_voll_1222` (livrée AUS) ; le verdict R07 reste celui de la carte de prod tant que la clé est éteinte. | src/modules/unterkunft/entscheidung.js:1159-1164 (`tageZwischen`, arrêt à 62), appelée par src/lib/zwilling/machbarkeit.js:812 |
| D2 | R40, R41 | Carte « Neue Baustelle » (app et ville) : les disponibilités déclarées ne sont pas lues. X libre lundi, Y mardi → « ganzes Team frei » les 7 jours, 16 Std. prêtes sur 16 au lieu de 0. Les absences acceptées, elles, sont lues. Corrigé sous `fix:neue_baustelle_verfuegbarkeit_1222` (livrée AUS). | src/modules/v2/ansicht/teamEcran1219/modell.js:78 (`basis` sans `stand.verf` ni `stand.qualis`) |
| D3 | R01 (ville) | « Krise durchspielen » compte une personne malade comme réserve et bâtit dessus un plan de 16 Std. | src/modules/v2/ansicht/inverse/reelWelt.js:74 (`realZustand` sans `antraege`) |
| D4 | R04 | Carte « Neue Baustelle » : aucun contrôle de repos. Après une nuit dimanche 22–6, lundi est « frei ». Corrigé sous `fix:neue_baustelle_ruhe_1222` (livrée AUS). | src/modules/v2/ansicht/teamEcran1219/modell.js:78 |
| D6 | R11 | Deux homonymes : le second, libre et qualifié, est dit « anderweitig eingeplant » → faux manque dans le Wochenplan et la Machbarkeit. La V2 les sépare. Corrigé sous `fix:homonyme_1222` (livrée AUS). | src/lib/zwilling/machbarkeit.js:441 (clé = nom) et `planIndex` |

### Moyens : réponse incomplète ou trop prudente

| N° | Cas | Constat | Où |
|---|---|---|---|
| D7 | R49 | Matériel : une radio rendue à 6 h sur A est donnée « bereit » à 6 h sur B. Retour, contrôle et trajet ne comptent pas entre deux Schichten du plan (pour un véhicule, si). | src/modules/v2/ressourcen/material.js:96-99 |
| D8 | R39, R50 (ville) | Machbarkeit de la ville : toujours « Nicht beurteilbar » pour un poste couvrable, alors que toutes les sources sont chargées. Le Wochenplan dit « gedeckt ». | src/modules/planspiel1215/host/machbarkeit1221.js:79 (`dokumente: { qualis }` seulement) |
| D9 | R38, R01 (ville) | « Krise durchspielen » ignore le registre des qualifications : une personne libre et qualifiée n'est pas en réserve. | src/modules/v2/ansicht/inverse/reelWelt.js:74 (sans `qualis`) |
| D10 | 8.3 (ville) | « Einzelpunkte » : dès que la semaine d'avant est chargée (cas normal), « kann die Prüfung nicht rechnen ». Le même défaut a été corrigé pour « Jemand fällt aus » seulement. | src/modules/planspiel1215/host/konzeptInverseModell1221.js:70 |
| D11 | R23 (ville) | Une source lue il y a six semaines reste « gelesen » : l'âge n'est ni transmis ni comparé. | src/modules/planspiel1215/host/zeitKonzept1221.js `lesungenAus` et src/modules/planspiel1215/lesen/zeit1221.js:120 (`bewerten(q, 0)`) |
| D12 | R09 (ville) | « Jemand fällt aus » pour un conducteur : rien sur le véhicule ni sur les passagers. | src/modules/v2/ansicht/szenarienEcht/modell.js `ausfall` |
| D13 | R39 (ville) | Machbarkeit : le nombre de postes manquants est perdu ; 3 SI pour 1 candidat s'affiche « 1 nicht gedeckt ». | src/modules/planspiel1215/host/machbarkeit1221.js:53 (`kwKurz`) et docs/planspiel-1215/plan/p8-baustellen.js:142,149 |

### Légers : texte ou affichage

| N° | Cas | Constat | Où |
|---|---|---|---|
| D14 | R05 (ville) | Même nuit : la pause est déduite pour un poste pourvu, pas pour un poste ouvert (7,5 contre 8 Std. ; nuit d'été : 6,5 contre 8). | src/modules/planspiel1215/host/engagement1221.js:44 et :54 |
| D15 | R57 (ville) | Un échange accepté mais pas encore au plan est dit « genehmigt », sans « à inscrire ». L'écran « Tausch und Erinnerungen » le dit. | src/modules/planspiel1215/lesen/innen/antraege.js:43-44 |
| D16 | 8.1 (ville) | « Ziel suchen » et « Krise » montrent des identifiants techniques (« KW51-2026\|0\|0 … bleiben geschützt ») et parlent d'un neuer Auftrag qui n'existe pas. | src/modules/v2/ziel/varianten.js:430-435 |
| D17 | Rundgang (ville) | « 60 Fälle » affiche le Prüflauf du 18.12 : R04, R07, R11, R40, R41 et R49 y sont verts, car il ne juge que les moteurs V2. | src/modules/planspiel1215/host/pupitre/rundgang/rundgang.gen.json |

## Cas pas faisables dans la ville (20)

- **R02** : aucune saisie d'un besoin (fonction, nombre, site).
- **R07** : 7 jours au plus, prix effacé.
- **R12, R13, R19, R60** : aucun prix, devis ou plafond à saisir ; l'exercice chiffré du ch. 9 est fermé quand « echte Daten » est AN.
- **R15, R16, R17, R18** : la ville ouvre les vrais écrans « Entscheidung » et « Ausführung », mais ne sait pas jouer cette panne sans toucher aux vraies données.
- **R25** : aucune imputation ni avoir ; planspiel:krise_finanzende_1222 est AUS et ne fait que lire l'état.
- **R30** : le geste « Vertretung » n'a pas de date de fin.
- **R33** : éteindre une clé touche la vraie app.
- **R34** : la ville n'a qu'un thème sombre.
- **R35** : la ville est elle-même un navigateur ouvert.
- **R36** : aucun bouton « Abbrechen » dans Krise et Ziel suchen.
- **R45** : l'équipe est toujours indivisible et une cause couvre le poste entier.
- **R53** : les Tagesberichte et leur compte ne sont pas dans la ville.
- **R54** : Kraftstoff et Finanzen montrent chaque pièce, aucun sous-total.
- **R58** : la proposition est lue ; ni date d'analyse, ni déclencheur, ni recalcul.

## Ce que cette recette ne prouve pas

- **R35** : l'échéance sans navigateur tourne côté serveur. Les bancs PGlite sont exclus de la suite (`scripts/pglite-ausschluss-1219.json`, la garde les refuse) et la vraie base n'est pas touchée. Les bancs en mémoire (11) sont verts, ils ne suffisent pas.
- **R16, R17, R18, R20, R33** : prouvés en mémoire ; leur partie serveur (bancs PGlite) n'a pas été rejouée, pour la même raison.
- **R25** : lu sur des factures inventées.
- **R28 dans la ville** : le changement de semaine pendant une lecture n'a pas été rejoué dans la ville.
- Les tests « ville » s'arrêtent aux fonctions que la ville appelle : aucun clic dans un navigateur n'est rejoué ici.

## Séries jouées

- Bancs existants : 99 fichiers sur 106 (6 bancs PGlite et 1 banc serveur sont exclus de la suite), 1 627 tests verts en UTC. À Berlin, 1 626 verts et 1 dépassement de temps (`nutzen-18-6`, machine partagée), vert 15/15 rejoué seul.
- `fahrer-echt-r09-1219.test.js` sort « failed » avec 8/8 tests verts : son bloc ⑥ est vide (« No test found in suite »).
- Tests neufs : `npx vitest run src/__tests__/recette-60-1222 --maxWorkers=1`. Un défaut = un test « constat » (la valeur d'aujourd'hui) et un `it.fails` (la valeur du concept). Une fois l'app corrigée, les deux deviennent rouges : remplacer par un `it` ordinaire et mettre `tabelle.js` à jour.
