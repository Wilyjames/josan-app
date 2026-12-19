# Concept — les 11 points de Z1, preuve par preuve

Tenu par C, le 13.12 vers 21:25. Réponse à la question de la propriétaire : « le concept sera-t-il COMPLÈTEMENT programmé ? ».

- Base : le tableau `docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md`, où « l. N » renvoie à une ligne.
- PROD = candidate @2e7314f193 (pose 1, 31 clés, toutes « an »). FUSION (pose 2) = @91e1d21d51.
- Les shas cités ont été vérifiés dans la fusion, par ancêtre, par sujet ou par squash (cc7daa157e, a03a842ec8, 5ab1e10905, 216b8a446d).
- « Pose 1 » : la clé est déjà « an » en prod, mais une partie du code peut n'arriver qu'avec la fusion. « Pose 2 » : la clé s'allume avec la pose 2.

## Réponse courte

Non, pas complètement. Voici ce qui manque, sans formule générale :

- **2, 3 : retrait de l'ancien.** Les anciennes cartes sont seulement cachées ; deux réglages Netz restent montés (NetzSteuerung, NetzVerbindungen), en attente d'une décision de Z1. Côté code, seule la carte « Verteilung übernehmen » est en train d'être supprimée (R214).
- **4 : niveau 5.** Il n'existe pas : le serveur le refuse (« Stufe 5 gibt es noch nicht »). Le concept lui-même dit qu'il n'existe pas encore.
- **Limites écrites, ailleurs :**
  - maillon 6 (date du Monatsabschluss, seulement dans la paie) ;
  - rejeu des Fristen « Veraltet nach » et vorschuss_2t ;
  - listes sans heures exactes, qui ne sont pas triées ;
  - deux gestes de paie sans aperçu d'impact ;
  - 7 écrans sans « Was wäre » (Lohn ×4, Notation, Verlauf, Speicher) ;
  - chez Josan, le « Ja » reste toujours humain ;
  - l'exemple de santé de « Comprendre » est hors portée.

Tout le reste est FAIT ou sous clé, avec le code dans la prod ou dans la fusion.

## 1. Un seul moteur de distribution (ch. 10 et 17, étape 1)

**SOUS CLÉ, complet pour les quatre mécanismes.**

| Mécanisme | Ce qu'il lit | Preuve | Clés et pose |
|---|---|---|---|
| Table catalogue | `zwilling_katalog`, 1535 lignes | l. 180, 220 ; migrations 030000, 110500 | FAIT |
| Fonction serveur unique, avec Vertretung | `zwilling_katalog_stand()` livre `meine` = `zwilling_verteil_profile(moi)` | l. 181 ; migration 690000 ; HF4 4ecfb922a7 | `zwilling:eine_verteilung_1213` (pose 2), `zwilling:katalog_ueberall_1213` (pose 1) |
| Kompass et bande « Josan denkt mit » | `zwillingRegler/stand.js` lit `meine` du serveur | l. 181, 231 (banc Q4 ② : la vraie file, 15 profils) | `katalog_ueberall` (pose 1) |
| « Meine Schritte » | `MeinZwillingFokus.jsx` lit `zwilling_meine_ablaeufe` SEUL ; une étape d'hier n'entre que si le catalogue la donne | fiche `zwilling-alt-rueckbau-1213.md` | `zwilling:alt_rueckbau_1213` + `zwilling:katalog_verteilung_1213` (pose 1) |
| Moteur des Abläufe / Netz | `netz_traeger_verteilung` (696000) et escalade sous le catalogue (696200) | l. 160 ; N1 83cd22e82f | `eine_verteilung` (pose 2) |

- Fin du masquage des étapes d'argent : l. 184 (`katalog_verteilung`, pose 1) et l. 232 (FAIT). L'étape d'argent arrive à son titulaire ; les droits restent la garde.
- Réserve : l'inverse de 696000 était infidèle (t6 n5). FUSION le corrige ; ce n'est pas encore confirmé ici.

## 2. Étape 8 : retrait des anciennes cartes et des quatre mécanismes (ch. 17)

**PARTIEL.**

- Les quatre mécanismes suivent le catalogue (point 1).
- Anciennes cartes cachées sous `alt_rueckbau` (pose 1, an en prod depuis 06:48Z) :
  - « Verteilung übernehmen » ;
  - les 3 cartes Netz EskalationVerantwortung, ProfilVerteilung v3 et Stufe3Vorschlag (N1 206b83a428, l. 215).
- **Manque :**
  - « Steuerung des Netzes » (`NetzSteuerung.jsx`) et « Verbindungen (Stufe) » (`NetzVerbindungen.jsx`) restent montées, parce que le Regler n'a pas d'équivalent à leurs réglages. Décision de Z1 à prendre.
  - Côté code, rien n'est supprimé, sauf « Verteilung übernehmen » : R214 73e24ccd27, branche `z1/r214-rueckbau-1213`, simulation avec les 1007 clés attendue.
- R214 ne couvre donc PAS toute l'étape 8.
- Lignes passées de « sous clé » à « en partie » ce soir : l. 372 et l. 385.

## 3. Paramétrage sur UNE page (ch. 15)

**PARTIEL.**

- Une page : Übersicht du Regler, avec Träger (titulaire), Vertretung, Soll et Stufen. J2 94b36d528e (`zwilling:regler_eine_seite_1213`, pose 2) ; l. 213, 370.
- Matrice des objectifs : `ReglerMatrixZiele.jsx` (`zwilling:concept_reste_1213`, pose 1).
- Trois réglages au plus par profil : `MAX_ELEMENTE` (Ziel, Vertretung, Selbstständigkeit), l. 371 (`zwilling:regler_premium_1213` + `zwilling:q6_konzept_1213`, pose 1).
- Prod (Z1, 16:57) : titulaires posés pour 5 profils.
- **Manque : « les dizaines de cartes de réglage disparaissent ».** Seules 4 sont cachées (point 2). Au Cockpit Netz, restent : Steuerung, Verbindungen, Funktion einstellen, Kanal und Ruhezeiten, Entlastung, Ablauf und Kette, Pause, Lernen, Messung, Was wäre (l. 372).

## 4. Autonomie 1 à 5 par ligne (ch. 14)

**FAIT pour les niveaux 1 à 4. Le niveau 5 n'existe pas.**

- Échelle par ligne du catalogue, réglée par la propriétaire : `zwilling_autonomie_grenze/stufe/setzen` (`zwilling_regler.sql:55,229-497`) ; l. 212, 349.
- Montée de niveau seulement sur historique mesuré : refus 23514 (l. 172).
- Rien ne monte de lui-même.
- Niveau 5 (le Zwilling ajuste ses propres seuils) : refusé par le serveur (`0A000` « Stufe 5 gibt es noch nicht », `regler.sql:474`, l. 351). Le concept dit lui-même « niveau 5 n'existe pas encore ». C'est donc conforme au concept, mais **ce n'est pas programmé**.

## 5. Fristen à trois portées, rejeu sur 4 semaines, historique (ch. 4)

**SOUS CLÉ, avec 2 limites écrites.**

- Trois portées (entreprise, projet ou client, profil), la plus précise l'emporte : HF2 e09a2400f7 et HF4 67a8de73ab ; l. 66, 67, 210. Clés : `zwilling:fristen_wirken_1213` (pose 1), `zwilling:fristen_portee_1213` (pose 2).
- Rejeu sur 4 semaines avant de valider : migration 731200 `q2_frist_rejeu`, au serveur, conforme t6 ; t2 cb5d0b97f0 ; l. 68, 367. Clés : `zwilling:leitstand_voll_1213` (pose 1), `zwilling:q2_konzept_1213` (pose 2), `zwilling:q6_konzept_1213` (pose 1).
  - **Limites écrites :** « Veraltet nach » est rejoué sur aujourd'hui ; vorschuss_2t n'a pas de fait daté.
- Origine et historique de chaque Frist : l. 69 (FAIT).

## 6. Écarts en heures, addition, descente, liste unique (ch. 3)

**SOUS CLÉ, avec 1 limite.**

- Écart → heures bloquées : l. 34 ; Soll descendu par maillon : l. 43 (`zwilling:stundenkette_1213`, `fix:stundenkette_wahrheit_1213`, pose 1).
- Descente écart → maillon → projet → profil → action : l. 46 (`stundenkette`, `zwilling:kette_premium_1213`, `concept_reste`, pose 1).
- Le maillon le plus faible fixe la priorité : l. 47 ; effets croisés : l. 48.
- Liste unique triée par heures débloquées : l. 49, 76 (`concept_reste` pose 1, `zwilling:messung_alles_1213` pose 2).
- Chaîne mesurée sur 7 maillons, par projet et par semaine, les semaines s'additionnant : l. 192.
- **Limites :**
  - maillon 6 : la date du Monatsabschluss n'existe que dans la paie, qui est intouchable (l. 57) ;
  - ce qui ne se traduit pas en heures garde sa propre unité (l. 50) ;
  - une liste sans heures exactes n'est pas triée, aucune heure n'est estimée (l. 85).

## 7. Les 12 capacités, un seul simulateur, six gestes sur chaque écran (ch. 5, ch. 7 raccordement 4)

**SOUS CLÉ, avec des limites nommées.**

Les 12 capacités sont aux l. 71 à 82 :

| Capacité | Preuve | Clés et pose |
|---|---|---|
| Prévoir | l. 74 ; N3 | `zwilling:alle_sinne_1213` (pose 1), `n3:q2_reste_1213` (pose 2) |
| Détecter l'anormal | l. 75 ; F5b | `alle_sinne` (pose 1), `zwilling:modul_verhalten_1213` (pose 1, code dans la fusion) |
| Optimiser | l. 78 ; F5b | `zwilling:raccord_36_1213`, `modul_verhalten` (pose 1) |
| Simuler | l. 77, 143, 211 : un seul simulateur (`leitstand/simulator.js`, celui de HF3), un seul tutoriel (Q10 e17f376df3) | `q6_konzept` (pose 1), `josan:voll_handeln_1213` (pose 1) |
| Le simulateur, organe | l. 136 | — |
| Raccordement 4 | l. 148 | — |

- Six gestes, sur chaque écran à bande : l. 83 à 88 et 201.
  - « Was wäre » est présent sur 56 des 63 écrans (F5b 3d8eff70b4).
  - Aperçu d'impact : J2 52a8d31794 (`zwilling:impakt_mehr_1213`, pose 2).
- Prévoir, détecter et optimiser disent « Noch zu wenig Verlauf » quand l'historique manque : V394, l. 394 (`zwilling:verlauf_ehrlich_1213`, pose 2).
- **Limites :**
  - « Was wäre » sur 7 écrans non applicables (Lohn ×4, Notation, Verlauf, Speicher) ;
  - aperçu d'impact absent pour Präsenz feststellen et Einsatz freigeben (gestes de paie, l. 84) ;
  - chez Josan, le « Ja » reste toujours humain (décision de Z1, l. 79) ;
  - l'exemple de santé de « Comprendre » est hors portée (l. 72).

## 8. Chaque module (ch. 6)

**SOUS CLÉ.** Clé `zwilling:modul_verhalten_1213`, déjà « an » en prod. Le code F5b est dans la fusion : il agit avec la pose 2.

| Module | Ce qui est fait | Ligne | Sha |
|---|---|---|---|
| Projektierung | Sicherungsplan lu → besoin → pré-planification | l. 111 | a637ce9d18 |
| Kraftstoff | rapprochement Beleg / trajet, anomalies, lot Lexoffice proposé | l. 114 | 5cc00ebf83 |
| Fahrgemeinschaft | groupe recomposé à chaque changement, km économisables | l. 118 | 2e30c9a367 |
| Fahrgemeinschaft, terrain | « Kann nicht mitfahren » recompose | l. 103 | — |
| Material | Mindestbestand prévu (débit sur 56 jours × plan), retours dus à la Baustellenende | l. 119 | 305bbd1f09 |
| Notifications | une par sujet et par jour, triées, s'éteignent seules | l. 127 | N3 b4eecf2acd (squash 216b8a446d) |

Les autres modules sont aux l. 89 à 130, tous « sous clé ».

## 9. Cinquième boucle et alarme Arbeitsunfall (ch. 12)

**SOUS CLÉ.**

- Boucle mensuelle (prévisions contre réel, correction des seuils, nouveau Soll général proposé) : t7 12b5c2567c, carte Monatsschleife sous le Leitstand, l. 337. Clés : `leitstand_voll` (pose 1), `zwilling:q5_t7_1213` (pose 2).
- Canal d'alarme direct : Arbeitsunfall → GF immédiatement, sans contenu de santé ni nom. `AlarmZwilling.jsx` (F5b 9752217967), l. 338, clé `modul_verhalten`.
- Arbeitsunfall vers QM et Fuhrpark : t7 b9d9c1faff, l. 347, `q5_t7` (pose 2).
- Jamais `rechte:gesundheit_lesen_katalog_1122`.

## 10. Les huit événements (ch. 13)

**FAIT ou SOUS CLÉ, les 8.**

| Événement | Ligne | État |
|---|---|---|
| Krankmeldung | l. 340 | `zwilling:ein_zustand_1213` (pose 1) |
| Changement de planning | l. 341 | `ein_zustand` + `q5_t7` (pose 2) |
| Neuer Auftrag | l. 342 | FAIT |
| Baustellenende | l. 343 | FAIT |
| Aufnahme | l. 344 | FAIT |
| Nachweis, TÜV ou Führerschein qui expire | l. 345 | FAIT |
| LN refusé | l. 346 | `ein_zustand` (pose 1) |
| Arbeitsunfall | l. 347 | `q5_t7` (pose 2) |

Base : 53 modèles d'Ablauf et 10 chaînes (l. 159, N3).

## 11. Les sept raccordements (ch. 7)

**SOUS CLÉ, les 7.**

| Raccordement | Lignes | Preuve | Clés et pose |
|---|---|---|---|
| R1, une file serveur | l. 144 | t7 ec20346698 et suivants, migration 731000 | `ein_zustand`, `concept_reste` (pose 1) |
| R2, titulaire, Frist, heures | l. 145 | — | `alle_sinne` (pose 1), `messung_alles` (pose 2) |
| R3, Planungsassistent, Unterkunft, Fahrgemeinschaft | l. 146, 147 | — | `raccord_36` (pose 1), `zwilling:q3_konzept_1213` (pose 2) |
| R4, même copie | l. 148 | — | `alle_sinne`, `q6_konzept` (pose 1) |
| R5, une échelle | l. 149 | — | `alle_sinne` (pose 1) |
| R6, Bilanz en heures mesurées | l. 150 | N2 abb7fdf47e | `zwilling:bilanz_gemessen_1213` (pose 2) |
| R7, Josan et accueil unique | l. 151, 152 | — | `voll_handeln`, `josan:wissen_kette_1213`, `zwilling:raccord_7_1213` (pose 1) |

R1 : ce que la Funktion donne hors file reste visible, marqué « über deine Funktion ».
