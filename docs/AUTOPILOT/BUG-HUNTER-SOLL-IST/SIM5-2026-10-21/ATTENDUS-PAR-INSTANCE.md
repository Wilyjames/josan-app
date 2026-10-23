# SIM5 -- ATTENDUS-PAR-INSTANCE

Prepare le 21.10.2026 par la ligne de preparation (Sonnet 5), hors mesure et hors correction. Lecture seule des sources suivantes, aucune ecriture ni mesure : `paket/02-SOLL-144-ETAPES.json`, `paket/03-FIXTURE-5-MA.json`, `SOLL-RECALCUL.json`.

## Le compte

| | |
|---|---|
| Assertions du contrat (total) | **783** |
| ... portant un attendu chiffrable (nombre/date/montant/statut/quantite, ecrit d'avance depuis la fixture) | **57** |
| ... qualitatives (pas de nombre a comparer, ex: "le refus est explicite") | **721** |
| ... dont l'attendu chiffrable n'est PAS fixe par la fixture (information utile, pas un echec) | **5** |

## Methode, en une phrase

Chaque assertion du contrat a ete lue en entier (les 783). Pour les 56 oracles numeriques deja recalcules et verifies 56/56 dans `SOLL-RECALCUL.json`, le contrat donne lui-meme, pour chaque oracle, la liste exacte des etapes qui le verifient (`numeric_oracles[].source_steps`) : ce rattachement n'est donc jamais invente ici, il est recopie du contrat. Les faits restants (logement, consommation vehicule, tarifs commerciaux, conges, dates de mission) sont tires directement des champs de la fixture quand aucun des 56 oracles ne les couvre deja, avec le chemin exact du champ source. Les figures de ⟨STRUCTURE⟩ ou ⟨COMMUN⟩ ne portent pas de checkpoint financier -- notees N/A.

**Regle des checkpoints (ne jamais additionner) :** DAY0 (jour reel, Check-in/Sakra) ne rentre pas dans BASE ; les variantes isolees (VARIANTS : recu 30/27, avance 40 retenue 15, AZK, stock, taux date, conges, annulations) ne s'ajoutent jamais au ledger BASE ; C-EXTENSION = BASE + le complement C decide. Chaque ligne du tableau nomme son propre checkpoint.

---

## I. Assertions a attendu chiffrable

### S001.P01 — étape S001, chapitre 1

- **Checkpoint** : N/A (structure, hors checkpoints financiers)
- **Instance(s)** : S001 (COMMUN)
- **Attendu** : **nombre de profils bureau** = 15 profils<br>**nombre d'identites MA distinctes** = 5 identites
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : office_profiles (longueur), employee_count
- **Note** : Compte structurel, pas un montant/une duree ; fixe neanmoins un nombre exact attendu a l'ecran (15 profils, 5 identites).

### S006.P01 — étape S006, chapitre 2

- **Checkpoint** : N/A (structure)
- **Instance(s)** : S006-M01..M05 (valeur identique)
- **Attendu** : **nombre de fiches MA stables** = 5 fiches
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : employee_count
- **Note** : Cinq fiches, pas une de plus (M05 porte en plus le parcours Buero).

### S008.P01 — étape S008, chapitre 2

- **Checkpoint** : BASE
- **Instance(s)** : S008-M01 ; S008-M02 ; S008-M03 ; S008-M04 ; S008-M05
- **Attendu** : **taux horaire gele M01 (Alice Muster) pour la fonction FIN 150 SA** = 2200 centimes EUR / heure — Grundlohn 2000 + Funktionszusatz 200 = 2200 cts (22 EUR/h)<br>**taux horaire gele M02 (Benoit Muster) pour la fonction FIN 100 SI** = 1900 centimes EUR / heure — Grundlohn 1800 + Funktionszusatz 100 = 1900 cts (19 EUR/h)<br>**taux horaire gele M03 (Cem Muster) pour la fonction FIN 150 SA** = 2100 centimes EUR / heure — Grundlohn 1900 + Funktionszusatz 200 = 2100 cts (21 EUR/h)<br>**taux horaire gele M04 (Daria Muster) pour la fonction FIN 100 SI** = 1800 centimes EUR / heure — Grundlohn 1700 + Funktionszusatz 100 = 1800 cts (18 EUR/h)<br>**taux horaire gele M05 (Elena Beispiel) pour la fonction FIN 150 SA** = 2300 centimes EUR / heure — Grundlohn 2000 + Funktionszusatz 300 = 2300 cts (23 EUR/h)<br>**pause** = 30 minutes — pour 8 h nettes (480 min)
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : employees[].grundlohn_cents + function_bonus_cents ; payment_parameters.net_hour_definition
- **Oracle du contrat lié** : SHIFT-GROSS-M01..M05 (brut derive = taux * 480/60)
- **Note** : Un taux different par salarie ; verifier sur L'INSTANCE DE CE SALARIE SEULEMENT, pas sur les 5 a la fois.

### S008.P02 — étape S008, chapitre 2

- **Checkpoint** : BASE
- **Instance(s)** : S008-M03 (UP) ; S008-M05 (Buero) ; S008-M01/M02/M04 : assertion sans contenu chiffrable propre (pas d'UP ni de Buero pour eux)
- **Attendu** : **UP de M03** = 240 minutes — 4 h au Grundlohn 1900 cts/h, sans Funktionszusatz => brut 7600 cts<br>**Buero de M05** = 240 minutes — 4 h a 2000 cts/h => brut 8000 cts
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : training{} (M03), office{} (M05)
- **Oracle du contrat lié** : UP-M03, BUERO-M05
- **Note** : Requise sur les 5 instances mais ne porte un attendu chiffre propre que pour M03 et M05.

### S008.P03 — étape S008, chapitre 2

- **Checkpoint** : VARIANTS
- **Instance(s)** : S008-M01 (variante datee)
- **Attendu** : **brut 8h avant effet (M01)** = 17600 centimes EUR — Grundlohn 20 + Zusatz 2 = 22 EUR/h x 8h<br>**brut 8h apres effet (M01)** = 19200 centimes EUR — Grundlohn 22 + Zusatz 2 = 24 EUR/h x 8h, effectif au 2026-11-04<br>**delta** = 1600 centimes EUR
- **Source (d'où tiré)** : isolated_variants.V-RATE
- **Oracle du contrat lié** : RATE-AFTER
- **Note** : Les anciennes periodes doivent rester lisibles avec l'ancien taux.

### S017.P01 — étape S017, chapitre 4

- **Checkpoint** : BASE
- **Instance(s)** : S017-M03
- **Attendu** : **date/heures formation M03** = 2026-11-05 08:00-12:00 date+heure<br>**minutes nettes** = 240 minutes<br>**brut UP M03** = 7600 centimes EUR<br>**cout de formation rattache a B** = 10000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : training{}
- **Oracle du contrat lié** : UP-M03

### S017.P02 — étape S017, chapitre 4

- **Checkpoint** : BASE
- **Instance(s)** : S017-M03
- **Attendu** : **date/heures formation M03** = 2026-11-05 08:00-12:00 date+heure<br>**minutes nettes** = 240 minutes<br>**brut UP M03** = 7600 centimes EUR<br>**cout de formation rattache a B** = 10000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : training{}
- **Oracle du contrat lié** : UP-M03
- **Note** : Memes valeurs, relues apres creation et correction (persistance).

### S018.P01 — étape S018, chapitre 4

- **Checkpoint** : BASE
- **Instance(s)** : S018-M03 (lecture)
- **Attendu** : **date/heures formation M03** = 2026-11-05 08:00-12:00 date+heure<br>**minutes nettes** = 240 minutes<br>**brut UP M03** = 7600 centimes EUR<br>**cout de formation rattache a B** = 10000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : training{}
- **Oracle du contrat lié** : UP-M03
- **Note** : Lecture seule par M03 de sa propre formation ; memes valeurs.

### S020.P01 — étape S020, chapitre 4

- **Checkpoint** : VARIANTS
- **Instance(s)** : S020 (COMMUN)
- **Attendu** : **stock PSA-EX-01 avant reception** = 10 pieces<br>**quantite receptionnee** = 5 pieces<br>**cout unitaire** = 400 centimes EUR<br>**stock apres reception** = 15 pieces<br>**depense d'origine** = 2000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : psa{}
- **Oracle du contrat lié** : PSA-STOCK-DELIVERED, PSA-COST

### S020.P02 — étape S020, chapitre 4

- **Checkpoint** : VARIANTS
- **Instance(s)** : S020 (COMMUN)
- **Attendu** : **stock apres retour/contrepassation** = 10 pieces<br>**stock apres nouvelle reception** = 15 pieces<br>**cout actif compte une seule fois** = 2000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : psa{}
- **Oracle du contrat lié** : PSA-STOCK-DELIVERED, PSA-COST
- **Note** : Garde anti doublon : un seul cout actif malgre retour puis nouvelle reception.

### S023.P01 — étape S023, chapitre 5

- **Checkpoint** : BASE
- **Instance(s)** : S023 (COMMUN)
- **Attendu** : **budget/Soll du chantier A** = 72000 centimes EUR<br>**budget/Soll du chantier B** = 64000 centimes EUR<br>**budget/Soll du chantier C** = 48000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : sites[].revenue_cents
- **Oracle du contrat lié** : REVENUE-A, REVENUE-B, REVENUE-C (reutilise)
- **Note** : CAVEAT : le champ Josan exact portant ce "budget/Soll" (Auftragswert ?) est a confirmer au rapprochement lot0 ; la fixture ne nomme que revenue_cents, deja l'oracle REVENUE-*. Si Josan distingue budget commercial et chiffre d'affaires reconnu, ceci peut diverger : a verifier avant de compter un ecart.

### S024.P01 — étape S024, chapitre 5

- **Checkpoint** : BASE
- **Instance(s)** : S024 (COMMUN)
- **Attendu** : **tarif client M01 sur A** = 5000 centimes EUR / heure<br>**tarif client M02 sur A** = 4000 centimes EUR / heure<br>**tarif client M03 sur B** = 4500 centimes EUR / heure<br>**tarif client M04 sur B** = 3500 centimes EUR / heure<br>**tarif client M05 sur C** = 6000 centimes EUR / heure
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : sites[].sales_rates_cents
- **Note** : Tarif commercial, distinct du Grundlohn (S024.N02 le rappelle).

### S026.P01 — étape S026, chapitre 5

- **Checkpoint** : C-EXTENSION
- **Instance(s)** : S026 (COMMUN)
- **Attendu** : **duree du complement C** = 120 minutes<br>**tarif de vente du complement** = 6000 centimes EUR / heure
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : extension_C{}
- **Oracle du contrat lié** : C-EXTRA-REVENUE (recette = 2h x 60 EUR/h)

### S026.N01 — étape S026, chapitre 5

- **Checkpoint** : C-EXTENSION
- **Instance(s)** : S026 (COMMUN)
- **Attendu** : **recette complementaire avant reconnaissance commerciale** = 0 centimes EUR<br>**recette complementaire apres reconnaissance** = 12000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : extension_C.extra_revenue_cents, revenue_guard
- **Oracle du contrat lié** : C-EXTRA-REVENUE
- **Note** : Garde anti-anticipation : zero avant le point de reconnaissance defini, 12000 cts (120 EUR) seulement apres.

### S036.P01 — étape S036, chapitre 7

- **Checkpoint** : BASE
- **Instance(s)** : S036 (COMMUN)
- **Attendu** : **mission FIN-A-M01** = 2026-11-02 08:00-16:30 date+heure<br>**mission FIN-A-M02** = 2026-11-02 08:00-16:30 date+heure<br>**mission FIN-B-M03** = 2026-11-03 08:00-16:30 date+heure<br>**mission FIN-B-M04** = 2026-11-03 08:00-16:30 date+heure<br>**mission FIN-C-M05** = 2026-11-04 08:00-16:30 date+heure
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : financial_shifts[]
- **Note** : Pas d'oracle numerique dedie ; dates/heures fixees directement par la fixture.

### S037.P01 — étape S037, chapitre 8

- **Checkpoint** : N/A (compteur conges, hors ledger financier)
- **Instance(s)** : S037-M01..M05 (valeur identique)
- **Attendu** : **droit initial de conges** = 10 jours
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : employees[].initial_leave_days (10 pour les 5)

### S041.P02 — étape S041, chapitre 8

- **Checkpoint** : VARIANTS
- **Instance(s)** : S041-M01..M05 (variante V-ABSENCE, jouable par n'importe lequel des 5)
- **Attendu** : **jours avant demande** = 10 jours<br>**jours apres accord (un jour ouvre pris)** = 9 jours<br>**jours apres revocation (storno)** = 10 jours
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : isolated_variants.V-ABSENCE
- **Note** : N'est PAS l'un des 56 oracles de SOLL-RECALCUL.json ; valeur tiree directement de la fixture. Suppose la regle de compteur gelee (la fixture le dit elle-meme : "si la regle de compteur gelee le prevoit").

### S041.P04 — étape S041, chapitre 8

- **Checkpoint** : VARIANTS
- **Instance(s)** : S041-M01 ou S041-M03 (rattachement propose, a confirmer)
- **Attendu** : **absent** = M03 identite<br>**remplacant affecte** = M01 identite<br>**date** = 2026-11-10 date<br>**nouveau conducteur V-B** = M01 (etait M03) identite<br>**logement avant/apres** = M03,M04 -> M01,M04 occupants
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : incident_objects[0] (INC-B-LEAVE)
- **Note** : RATTACHEMENT INCERTAIN : le contrat ne pointe explicitement aucun step vers INC-B-LEAVE/V-B-LEAVE. Propose ici parce que S041 traite le storno/la reconstruction des moyens apres conge sur B ; a confirmer avant de l'exiger telle quelle a l'ecran.

### S047.P05 — étape S047, chapitre 9

- **Checkpoint** : VARIANTS
- **Instance(s)** : S047-M02 ou S047-M04 (rattachement propose, a confirmer)
- **Attendu** : **absent** = M04 identite<br>**remplacant propose** = M02 identite<br>**date** = 2026-11-11 date<br>**logement avant/apres** = M03,M04 -> M03,M02 occupants
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : incident_objects[1] (INC-B-SICK)
- **Note** : RATTACHEMENT INCERTAIN, meme reserve que S041.P04 (le contrat ne nomme pas le step pour V-B-SICK).

### S049.P01 — étape S049, chapitre 10

- **Checkpoint** : VARIANTS
- **Instance(s)** : S049-M01..M05 (variante V-ADVANCE, jouable par n'importe lequel des 5)
- **Attendu** : **montant Vorschuss approuve** = 4000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : isolated_variants (V-ADVANCE).input

### S049.P04 — étape S049, chapitre 10

- **Checkpoint** : VARIANTS
- **Instance(s)** : S049-M01..M05 (meme variante)
- **Attendu** : **premiere retenue** = 1500 centimes EUR<br>**reste apres retenue** = 2500 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : isolated_variants (V-ADVANCE)
- **Oracle du contrat lié** : ADVANCE-REMAINDER

### S052.P04 — étape S052, chapitre 11

- **Checkpoint** : N/A (parametre vehicule, statique)
- **Instance(s)** : S052 (COMMUN)
- **Attendu** : **consommation Auto (V-A, V-C)** = 8 L/100km<br>**consommation Bus (V-B)** = 12 L/100km
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : vehicles[].consumption_l_100km

### S053.P01 — étape S053, chapitre 11

- **Checkpoint** : BASE
- **Instance(s)** : S053-M01 (V-A) ; S053-M02 (V-A passager) ; S053-M03 (V-B) ; S053-M04 (V-B passager) ; S053-M05 (V-C)
- **Attendu** : **V-A conducteur M01, periode** = 2026-11-02 -> 2026-11-02 date<br>**V-B conducteur M03, periode** = 2026-11-03 -> 2026-11-03 date<br>**V-C conducteur M05, periode** = 2026-11-04 -> 2026-11-05 date
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : vehicles[].assignment_from/until

### S058.P01 — étape S058, chapitre 12

- **Checkpoint** : BASE
- **Instance(s)** : S058 (COMMUN)
- **Attendu** : **logement H-A (M01,M02)** = capacite 2 ; 2026-11-02 -> 2026-11-03 (1 nuit) ; 3000 cts/pers/nuit ; cout total 6000 cts mixte (pieces/jours/centimes EUR)<br>**logement H-B (M03,M04)** = capacite 2 ; 2026-11-03 -> 2026-11-05 (2 nuits) ; 2000 cts/pers/nuit ; cout total 8000 cts mixte (pieces/jours/centimes EUR)<br>**logement H-C (M05)** = capacite 1 ; 2026-11-04 -> 2026-11-05 (1 nuit) ; 4000 cts/pers/nuit ; cout total 4000 cts mixte (pieces/jours/centimes EUR)
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : housing[]
- **Note** : Aucun oracle numerique dedie au logement dans les 56 ; chiffres tires directement de la fixture.

### S068.P01 — étape S068, chapitre 14

- **Checkpoint** : VARIANTS
- **Instance(s)** : S068 (COMMUN)
- **Attendu** : **stock initial MAT-DUR-01** = 10 pieces
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : material.opening_stock
- **Note** : Le "cout propose" de l'assertion n'est PAS fixe par la fixture pour cet article durable reutilisable (seul PSA-EX-01 porte un cout unitaire explicite) : a traiter comme non chiffrable pour la portion cout.

### S069.P04 — étape S069, chapitre 14

- **Checkpoint** : VARIANTS
- **Instance(s)** : S069-M01 ; S069-M02 ; S069-M03 ; S069-M04 ; S069-M05
- **Attendu** : **quantite sortie a M01** = 3 pieces<br>**quantite sortie a M02** = 1 pieces<br>**quantite sortie a M03** = 1 pieces<br>**quantite sortie a M04** = 1 pieces<br>**quantite sortie a M05** = 1 pieces
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : material.issues
- **Oracle du contrat lié** : MATERIAL-STOCK-ISSUED
- **Note** : Agrege : stock restant apres les cinq sorties = 3 pieces (dehors 7).

### S070.P04 — étape S070, chapitre 14

- **Checkpoint** : VARIANTS
- **Instance(s)** : S069-M01 ; S069-M02 ; S069-M03 ; S069-M04 ; S069-M05
- **Attendu** : **quantite sortie a M01** = 3 pieces<br>**quantite sortie a M02** = 1 pieces<br>**quantite sortie a M03** = 1 pieces<br>**quantite sortie a M04** = 1 pieces<br>**quantite sortie a M05** = 1 pieces
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : material.issues
- **Oracle du contrat lié** : MATERIAL-STOCK-ISSUED
- **Note** : Meme quantite reprise explicitement par Materialwirtschaft depuis la vue du salarie.

### S071.P04 — étape S071, chapitre 14

- **Checkpoint** : VARIANTS
- **Instance(s)** : S071-M01 (retour partiel) ; S071-M01..M05 (retour complet final)
- **Attendu** : **retour partiel M01 (2 sur 3)** = stock 5, dehors 5, M01 garde 1 dehors pieces — {"stock":5,"outside":5,"M01_outside":1}<br>**retour complet de tous** = stock 10, dehors 0 pieces
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : material.after_M01_partial_return_2, material.after_all_returns
- **Oracle du contrat lié** : MATERIAL-STOCK-PARTIAL, MATERIAL-STOCK-RETURNED

### S073.P02 — étape S073, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S073-M01
- **Attendu** : **km proposes (FUEL-A)** = 200 km<br>**consommation** = 8 L/100km<br>**prix** = 1.75 EUR/L<br>**proposition calculee** = 2800 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline (FUEL-A)
- **Note** : Ledger REEL de la mission (distinct de la variante isolee V-FUEL, hors ledger, voir S076.P02).

### S073.P02 — étape S073, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S073-M03
- **Attendu** : **km proposes (FUEL-B)** = 100 km<br>**consommation** = 12 L/100km<br>**prix** = 1.75 EUR/L<br>**proposition calculee** = 2100 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline (FUEL-B)
- **Note** : Ledger REEL de la mission (distinct de la variante isolee V-FUEL, hors ledger, voir S076.P02).

### S073.P02 — étape S073, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S073-M05
- **Attendu** : **km proposes (FUEL-C)** = 250 km<br>**consommation** = 8 L/100km<br>**prix** = 1.75 EUR/L<br>**proposition calculee** = 3500 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline (FUEL-C)
- **Note** : Ledger REEL de la mission (distinct de la variante isolee V-FUEL, hors ledger, voir S076.P02).

### S074.P02 — étape S074, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S074-M01 ; S074-M03 ; S074-M05
- **Attendu** : **proposition vs situation (FUEL-A, M01)** = 2800 centimes EUR<br>**proposition vs situation (FUEL-B, M03)** = 2100 centimes EUR<br>**proposition vs situation (FUEL-C, M05)** = 3500 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline[]
- **Oracle du contrat lié** : FUEL-PROPOSAL (voir reserve de distinction en S076.P02)
- **Note** : Trois montants reels distincts par mission (A=2800, B=2100, C=3500 cts), pas une valeur unique pour les 3.

### S075.P01 — étape S075, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S075-M01 ; S075-M03 ; S075-M05
- **Attendu** : **versement consigne (FUEL-A)** = 3000 centimes EUR<br>**versement consigne (FUEL-B)** = 2500 centimes EUR<br>**versement consigne (FUEL-C)** = 3500 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline[].payment_recorded_cents

### S076.P02 — étape S076, chapitre 15

- **Checkpoint** : VARIANTS
- **Instance(s)** : joueur non specifie par le contrat (variante isolee V-FUEL)
- **Attendu** : **parametres (km/conso/prix)** = 200 km, 8 L/100km, 1.75 EUR/L mixte<br>**proposition recalculee** = 2800 centimes EUR<br>**recu - paiement** = -300 centimes EUR<br>**solde du** = 300 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : isolated_variants (V-FUEL)
- **Oracle du contrat lié** : FUEL-PROPOSAL, FUEL-BALANCE
- **Note** : ATTENTION : coincide numeriquement avec la proposition reelle de M01/A (memes km/conso/prix) mais c'est un EXERCICE ARITHMETIQUE SEPARE (recu 2700 au lieu de 3000 recorde) explicitement "hors ledger BASE" selon la fixture. Ne pas confondre avec S073/S074/S075/S077 qui portent le vrai solde (delta 0 pour les 3 missions reelles).

### S076.P05 — étape S076, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S076-M01 ; S076-M03 ; S076-M05
- **Attendu** : **solde (FUEL-A)** = 0 centimes EUR<br>**solde (FUEL-B)** = 0 centimes EUR<br>**solde (FUEL-C)** = 0 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline[].balance_delta_cents
- **Oracle du contrat lié** : FUEL-BALANCE (reserve : l'oracle FUEL-BALANCE=-300 est la variante V-FUEL, pas ce solde reel qui vaut 0)
- **Note** : Les trois missions reelles sont integralement soldees (delta 0), contrairement a la variante isolee.

### S077.P01 — étape S077, chapitre 15

- **Checkpoint** : BASE
- **Instance(s)** : S077-M01 (site A) ; S077-M03 (site B) ; S077-M05 (site C)
- **Attendu** : **cout rattache au chantier (FUEL-A -> A)** = 3000 centimes EUR<br>**cout rattache au chantier (FUEL-B -> B)** = 2500 centimes EUR<br>**cout rattache au chantier (FUEL-C -> C)** = 3500 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : fuel_baseline[]

### S079.P01 — étape S079, chapitre 16

- **Checkpoint** : DAY0
- **Instance(s)** : S079-M01 ; S079-M03 ; S079-M05
- **Attendu** : **mission Sakra M01 (A)** = 2026-10-21 08:00-16:30 date+heure<br>**mission Sakra M03 (B)** = 2026-10-21 08:00-16:30 date+heure<br>**mission Sakra M05 (C)** = 2026-10-21 08:00-16:30 date+heure
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : day_shifts[] (sakra=true)
- **Note** : T0 = jour reel d'execution ; si le chapitre 16 est joue un autre jour que 2026-10-21, resoudre T0 au jour d'execution (regle du RUN.md), pas cette date figee.

### S080.P05 — étape S080, chapitre 16

- **Checkpoint** : BASE
- **Instance(s)** : S080-M01..M05
- **Attendu** : **minutes nettes Schicht FIN (08:00-16:30, pause 30)** = 480 minutes
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : financial_shifts[].net_minutes, payment_parameters.net_hour_definition
- **Oracle du contrat lié** : SHIFT-GROSS-M0x (via minutes), PAID-MINUTES

### S080.P05 — étape S080, chapitre 16

- **Checkpoint** : VARIANTS
- **Instance(s)** : joueur non specifie (variante V-NIGHT, 22:00-06:00) -- meme assertion que ci-dessus, variante nuit
- **Attendu** : **minutes nettes nuit (22:00-06:00, pause 30)** = 450 minutes
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : isolated_variants (V-NIGHT)
- **Oracle du contrat lié** : NIGHT-NET
- **Note** : Jour normal hors DST ; distinguer temps civil et duree ecoulee en cas de changement d'heure (la fixture le signale explicitement).

### S082.P02 — étape S082, chapitre 16

- **Checkpoint** : BASE
- **Instance(s)** : S080-M01..M05
- **Attendu** : **minutes nettes Schicht FIN (08:00-16:30, pause 30)** = 480 minutes
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : financial_shifts[].net_minutes, payment_parameters.net_hour_definition
- **Oracle du contrat lié** : SHIFT-GROSS-M0x (via minutes), PAID-MINUTES
- **Note** : Abrechnen fixe la meme valeur retenue (480 min).

### S094.P01 — étape S094, chapitre 19

- **Checkpoint** : BASE
- **Instance(s)** : S094 (COMMUN)
- **Attendu** : **facture A** = 72000 centimes EUR<br>**facture B** = 64000 centimes EUR<br>**facture C** = 48000 centimes EUR<br>**complement C** = 12000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : required_documents ("factures A=720 EUR, B=640 EUR, C=480 EUR et complement C=120 EUR")
- **Oracle du contrat lié** : REVENUE-A, REVENUE-B, REVENUE-C, C-EXTRA-REVENUE

### S095.P01 — étape S095, chapitre 19

- **Checkpoint** : BASE
- **Instance(s)** : S095 (COMMUN)
- **Attendu** : **rapprochement A confirme** = 72000 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : REVENUE-A
- **Oracle du contrat lié** : REVENUE-A

### S096.P01 — étape S096, chapitre 19

- **Checkpoint** : C-EXTENSION
- **Instance(s)** : S096 (COMMUN)
- **Attendu** : **supplement Nachtrag C** = 12000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : extension_C.extra_revenue_cents
- **Oracle du contrat lié** : C-EXTRA-REVENUE

### S097.P02 — étape S097, chapitre 19

- **Checkpoint** : C-EXTENSION
- **Instance(s)** : S097 (COMMUN)
- **Attendu** : **C-EXTRA-REVENUE** = 12000 centimes EUR<br>**C-EXTRA-COST** = 7600 centimes EUR<br>**C-FINAL-COST** = 41000 centimes EUR<br>**C-FINAL-REVENUE** = 60000 centimes EUR<br>**C-FINAL-RESULT** = 19000 centimes EUR<br>**COMPANY-FINAL-COST** = 165600 centimes EUR<br>**COMPANY-FINAL-REVENUE** = 196000 centimes EUR<br>**COMPANY-FINAL-RESULT** = 30400 centimes EUR<br>**C-PROFIT-DELTA** = 4400 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json / contract.numeric_oracles (checkpoint C-EXTENSION)
- **Oracle du contrat lié** : C-EXTRA-REVENUE, C-EXTRA-COST, C-FINAL-*, COMPANY-FINAL-*, C-PROFIT-DELTA

### S121.P01 — étape S121, chapitre 25

- **Checkpoint** : BASE
- **Instance(s)** : S121 (COMMUN)
- **Attendu** : **A / material** = 4000 centimes EUR<br>**A / fuel** = 3000 centimes EUR<br>**A / accommodation** = 6000 centimes EUR<br>**A / vehicle** = 2000 centimes EUR<br>**A / manual** = 1000 centimes EUR<br>**B / material** = 2000 centimes EUR<br>**B / fuel** = 2500 centimes EUR<br>**B / accommodation** = 8000 centimes EUR<br>**B / vehicle** = 3000 centimes EUR<br>**B / training_tuition** = 10000 centimes EUR<br>**B / psa_delivery** = 2000 centimes EUR<br>**B / manual** = 1500 centimes EUR<br>**C / material** = 3000 centimes EUR<br>**C / fuel** = 3500 centimes EUR<br>**C / accommodation** = 4000 centimes EUR<br>**C / vehicle** = 2500 centimes EUR<br>**C / manual** = 2000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : sites[].other_costs_cents
- **Note** : Lignes de cout DESIGN detaillees par chantier (material/fuel/accommodation/vehicle/manual + formation/PSA sur B).

### S122.P01 — étape S122, chapitre 25

- **Checkpoint** : BASE
- **Instance(s)** : S122 (COMMUN)
- **Attendu** : **OTHER-COSTS (agrege)** = 60000 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : OTHER-COSTS
- **Oracle du contrat lié** : OTHER-COSTS

### S123.P02 — étape S123, chapitre 25

- **Checkpoint** : BASE
- **Instance(s)** : S123 (COMMUN)
- **Attendu** : **depense totale conservee malgre redistribution (Pauschal)** = 60000 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : OTHER-COSTS
- **Oracle du contrat lié** : OTHER-COSTS, COST-A/B/C

### S124.P01 — étape S124, chapitre 25

- **Checkpoint** : mixte BASE/C-EXTENSION
- **Instance(s)** : S124 (COMMUN)
- **Attendu** : **OTHER-COSTS** = 60000 centimes EUR (checkpoint BASE)<br>**WAGES-A** = 32800 centimes EUR (checkpoint BASE)<br>**WAGES-B** = 38800 centimes EUR (checkpoint BASE)<br>**WAGES-C** = 18400 centimes EUR (checkpoint BASE)<br>**PSA-COST** = 2000 centimes EUR (checkpoint VARIANTS)<br>**C-EXTRA-COST** = 7600 centimes EUR (checkpoint C-EXTENSION)
- **Source (d'où tiré)** : SOLL-RECALCUL.json / contract.numeric_oracles
- **Oracle du contrat lié** : OTHER-COSTS, WAGES-A/B/C, PSA-COST, C-EXTRA-COST

### S125.P01 — étape S125, chapitre 25

- **Checkpoint** : BASE
- **Instance(s)** : S125 (COMMUN) - par chantier A/B/C
- **Attendu** : **WAGES-A** = 32800 centimes EUR<br>**COST-A** = 48800 centimes EUR<br>**REVENUE-A** = 72000 centimes EUR<br>**RESULT-A** = 23200 centimes EUR<br>**WAGES-B** = 38800 centimes EUR<br>**COST-B** = 67800 centimes EUR<br>**REVENUE-B** = 64000 centimes EUR<br>**RESULT-B** = -3800 centimes EUR<br>**WAGES-C** = 18400 centimes EUR<br>**COST-C** = 33400 centimes EUR<br>**REVENUE-C** = 48000 centimes EUR<br>**RESULT-C** = 14600 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json / contract.numeric_oracles
- **Oracle du contrat lié** : WAGES-A/B/C, COST-A/B/C, REVENUE-A/B/C, RESULT-A/B/C

### S125.P03 — étape S125, chapitre 25

- **Checkpoint** : mixte BASE/C-EXTENSION
- **Instance(s)** : S125 (COMMUN) - totaux projet/entreprise
- **Attendu** : **PROJECT-COST** = 150000 centimes EUR (checkpoint BASE)<br>**PROJECT-REVENUE** = 184000 centimes EUR (checkpoint BASE)<br>**PROJECT-RESULT** = 34000 centimes EUR (checkpoint BASE)<br>**COMPANY-COST** = 158000 centimes EUR (checkpoint BASE)<br>**COMPANY-RESULT** = 26000 centimes EUR (checkpoint BASE)<br>**C-FINAL-COST** = 41000 centimes EUR (checkpoint C-EXTENSION)<br>**C-FINAL-REVENUE** = 60000 centimes EUR (checkpoint C-EXTENSION)<br>**C-FINAL-RESULT** = 19000 centimes EUR (checkpoint C-EXTENSION)<br>**COMPANY-FINAL-COST** = 165600 centimes EUR (checkpoint C-EXTENSION)<br>**COMPANY-FINAL-REVENUE** = 196000 centimes EUR (checkpoint C-EXTENSION)<br>**COMPANY-FINAL-RESULT** = 30400 centimes EUR (checkpoint C-EXTENSION)<br>**C-PROFIT-DELTA** = 4400 centimes EUR (checkpoint C-EXTENSION)
- **Source (d'où tiré)** : SOLL-RECALCUL.json / contract.numeric_oracles
- **Oracle du contrat lié** : PROJECT-*, COMPANY-*, C-FINAL-*, COMPANY-FINAL-*, C-PROFIT-DELTA

### S126.P01 — étape S126, chapitre 26

- **Checkpoint** : mixte BASE/C-EXTENSION
- **Instance(s)** : S126-M01 ; S126-M02 ; S126-M03 ; S126-M04 ; S126-M05
- **Attendu** : **MONTH-GROSS-M01** = 17600 centimes EUR<br>**MONTH-GROSS-M02** = 15200 centimes EUR<br>**MONTH-GROSS-M03** = 24400 centimes EUR<br>**MONTH-GROSS-M04** = 14400 centimes EUR<br>**MONTH-GROSS-M05** = 26400 centimes EUR<br>**GROSS-ALL** = 98000 centimes EUR<br>**FINAL-MONTH-GROSS-M05** = 31000 centimes EUR (checkpoint C-EXTENSION)<br>**FINAL-GROSS-ALL** = 102600 centimes EUR (checkpoint C-EXTENSION)
- **Source (d'où tiré)** : SOLL-RECALCUL.json / contract.numeric_oracles
- **Oracle du contrat lié** : MONTH-GROSS-M01..M05, GROSS-ALL, FINAL-MONTH-GROSS-M05, FINAL-GROSS-ALL
- **Note** : Egalement verifie aux etapes S127, S130, S131 (meme attendu, pas reecrit en double ci-dessous).

### S127.P02 — étape S127, chapitre 26

- **Checkpoint** : mixte
- **Instance(s)** : S127-M01..M05
- **Attendu** : **PAID-MINUTES (total toutes personnes, BASE)** = 2880 minutes<br>**FINAL-PAID-MINUTES (apres extension C)** = 3000 minutes (checkpoint C-EXTENSION)<br>**AZK-CLOSING (variante V-AZK)** = 360 minutes (checkpoint VARIANTS)
- **Source (d'où tiré)** : SOLL-RECALCUL.json ; isolated_variants (V-AZK)
- **Oracle du contrat lié** : PAID-MINUTES, FINAL-PAID-MINUTES, AZK-CLOSING
- **Note** : PAID-MINUTES/FINAL-PAID-MINUTES sont des totaux COMPAGNIE (toutes personnes), pas un chiffre par salarie.

### S128.P01 — étape S128, chapitre 26

- **Checkpoint** : BASE
- **Instance(s)** : S128-M05 (Buero) ; S128-M01/M02/M03/M04 : non concerne par le chiffre Buero
- **Attendu** : **minutes Buero M05** = 240 minutes<br>**taux Buero M05** = 2000 centimes EUR / heure<br>**brut Buero M05** = 8000 centimes EUR
- **Source (d'où tiré)** : 03-FIXTURE-5-MA.json : office{}
- **Oracle du contrat lié** : BUERO-M05

### S129.P01 — étape S129, chapitre 26

- **Checkpoint** : VARIANTS
- **Instance(s)** : S129-M01..M05 (variante V-ADVANCE, jouable par n'importe lequel)
- **Attendu** : **reste au decompte** = 2500 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : ADVANCE-REMAINDER
- **Oracle du contrat lié** : ADVANCE-REMAINDER

### S129.P03 — étape S129, chapitre 26

- **Checkpoint** : VARIANTS
- **Instance(s)** : S129-M01..M05 (meme variante)
- **Attendu** : **solde apres storno** = 4000 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : ADVANCE-AFTER-STORNO
- **Oracle du contrat lié** : ADVANCE-AFTER-STORNO

### S130.P02 — étape S130, chapitre 26

- **Checkpoint** : mixte
- **Instance(s)** : S130-M01..M05
- **Attendu** : **montant exportable M01** = 17600 centimes EUR<br>**montant exportable M02** = 15200 centimes EUR<br>**montant exportable M03** = 24400 centimes EUR<br>**montant exportable M04** = 14400 centimes EUR<br>**montant exportable M05** = 26400 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : MONTH-GROSS-M01..M05
- **Oracle du contrat lié** : MONTH-GROSS-M01..M05, GROSS-ALL
- **Note** : Meme attendu que S126.P01 ; verifie ici au moment de l'export.

### S131.P01 — étape S131, chapitre 26

- **Checkpoint** : mixte
- **Instance(s)** : S131-M01..M05
- **Attendu** : **bulletin M01** = 17600 centimes EUR<br>**bulletin M02** = 15200 centimes EUR<br>**bulletin M03** = 24400 centimes EUR<br>**bulletin M04** = 14400 centimes EUR<br>**bulletin M05** = 26400 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json : MONTH-GROSS-M01..M05
- **Oracle du contrat lié** : MONTH-GROSS-M01..M05
- **Note** : Meme attendu que S126.P01 ; verifie ici dans le Profil du salarie.

### S136.P01 — étape S136, chapitre 27

- **Checkpoint** : BASE
- **Instance(s)** : S136 (COMMUN)
- **Attendu** : **WAGES-A** = 32800 centimes EUR<br>**RESULT-A** = 23200 centimes EUR<br>**WAGES-B** = 38800 centimes EUR<br>**RESULT-B** = -3800 centimes EUR<br>**WAGES-C** = 18400 centimes EUR<br>**RESULT-C** = 14600 centimes EUR<br>**PROJECT-COST** = 150000 centimes EUR<br>**PROJECT-REVENUE** = 184000 centimes EUR
- **Source (d'où tiré)** : SOLL-RECALCUL.json
- **Oracle du contrat lié** : WAGES-A/B/C, RESULT-A/B/C, PROJECT-COST, PROJECT-REVENUE

### S139.P02 — étape S139, chapitre 28

- **Checkpoint** : VARIANTS
- **Instance(s)** : S139 (COMMUN)
- **Attendu** : **stock materiel final (apres fin de chantier)** = 10 pièces
- **Source (d'où tiré)** : SOLL-RECALCUL.json : MATERIAL-STOCK-RETURNED
- **Oracle du contrat lié** : MATERIAL-STOCK-RETURNED
- **Note** : Reconfirmation en fin de chantier qu'aucun solde materiel ne reste ouvert.

### S144.P02 — étape S144, chapitre 29

- **Checkpoint** : mixte
- **Instance(s)** : S144 (COMMUN)
- **Attendu** : **RESULT-A** = 23200 centimes EUR (checkpoint BASE)<br>**RESULT-B** = -3800 centimes EUR (checkpoint BASE)<br>**RESULT-C** = 14600 centimes EUR (checkpoint BASE)<br>**PROJECT-RESULT** = 34000 centimes EUR (checkpoint BASE)<br>**COMPANY-RESULT** = 26000 centimes EUR (checkpoint BASE)<br>**C-FINAL-RESULT** = 19000 centimes EUR (checkpoint C-EXTENSION)<br>**COMPANY-FINAL-RESULT** = 30400 centimes EUR (checkpoint C-EXTENSION)<br>**C-PROFIT-DELTA** = 4400 centimes EUR (checkpoint C-EXTENSION)
- **Source (d'où tiré)** : SOLL-RECALCUL.json
- **Oracle du contrat lié** : RESULT-A/B/C, PROJECT-RESULT, COMPANY-RESULT, C-FINAL-RESULT, COMPANY-FINAL-RESULT, C-PROFIT-DELTA
- **Note** : Dernier passage : bilan final, tous profils.

---

## II. Attendus chiffrables mais NON fixés par la fixture

Ces assertions appellent bien un nombre/montant/date précis, mais la fixture ne le pose pas explicitement. Ce n'est pas un échec : c'est à nommer tel quel, avec ce qui manquerait pour le fixer.

### S025.P01 — étape S025, chapitre 5

- **Ce qui manque** : La faisabilite de C (periode/fonctions/besoins) est evaluee AVANT la decision commerciale ; la fixture ne donne pas de chiffre de besoin (ex: quantite de materiel/heures requises) pour cette evaluation prealable, seule la decision finale (extension_C) est chiffree.
- **Ce qu'il faudrait pour le fixer** : Il faudrait que la fixture pose un jeu de besoins explicite pour l'etude de faisabilite elle-meme (avant que extension_C existe), independant du resultat retenu.

### S055.P03 — étape S055, chapitre 11

- **Ce qui manque** : Echeances ADAC/assurance (dates, montants) pour les vehicules V-A/V-B/V-C ne sont pas donnees par la fixture.
- **Ce qu'il faudrait pour le fixer** : Ajouter aux vehicules une date d'echeance ADAC/assurance et un montant de reference.

### S056.P02 — étape S056, chapitre 11

- **Ce qui manque** : Le montant d'une estimation de dommage (Schaden) n'est semes nulle part dans la fixture.
- **Ce qu'il faudrait pour le fixer** : Ajouter un objet "incident vehicule" avec un montant d'estimation explicite si ce cas doit etre chiffre.

### S060.P01 — étape S060, chapitre 12

- **Ce qui manque** : L'echeancier de paiement du logement (montant par echeance, date d'echeance) n'est pas detaille ; seul le TOTAL (nuits x tarif/nuit/personne, deja utilise en S058) est fixe.
- **Ce qu'il faudrait pour le fixer** : Ajouter un plan d'echeances explicite si le parcours de paiement logement doit etre chiffre echeance par echeance.

### S078.P04 — étape S078, chapitre 16

- **Ce qui manque** : La variante V-STORNO (mission confirmee puis annulee, Ausfall paye ou non) ne porte, dans la fixture, qu'un texte narratif ("chaque statut conserve ses propres effets"), sans montant ni regle de calcul d'Ausfall chiffres.
- **Ce qu'il faudrait pour le fixer** : Il faudrait que la fixture fixe explicitement : l'Ausfall est-il paye ou non pour ce cas, et si oui sur quelle base horaire/quel taux.

---

## III. Limites de cette lecture

- Deux rattachements sont explicitement marqués **incertains** (`S041.P04`, `S047.P05` pour les incidents `INC-B-LEAVE`/`INC-B-SICK`) : le contrat ne pointe aucun step vers ces identifiants de la fixture, le rattachement proposé est une lecture plausible, pas une certitude.
- `S023.P01` (budget/Soll par chantier) réutilise `revenue_cents` faute d'un champ Josan nommé explicitement "budget" dans la fixture ou le contrat ; à confirmer au rapprochement lot0 avant de compter un écart dessus.
- Les montants réels de carburant par mission (`fuel_baseline`, source `S073`–`S077`) et la variante isolée `V-FUEL` (`FUEL-PROPOSAL`/`FUEL-BALANCE`) coïncident numériquement sur certains paramètres physiques (200 km, 8 L/100 km, 1,75 EUR/L) mais sont **deux objets distincts** de la fixture : ne pas les fusionner en mesurant.
- Cette lecture ne mesure ni ne juge rien : aucune ligne ci-dessus ne constitue un PASS, un échec ou un écart.
