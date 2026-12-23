# Blocages « An 263 Stellen geht es nicht weiter, 1934 warten » — causes et nombres

Fourche STAU de COORD2, 23.12.2026, **version 1** (13:10). Lecture de production du Chef de 12:50, SELECT seulement. Nombres et causes seulement : aucun nom, aucun motif, aucun montant.
La version 2 ajoute les âges, les personnes qui peuvent agir et les réparations avec fichier et ligne.

## 1. Ce que la phrase compte

La phrase vient de la maison « Der Zwilling » (`echt.js:39`) : elle compte **chaque ligne de chaque pièce**. Elle dit « Stellen », mais ce sont des messages de la cloche, des constats et des propositions, pas des lieux de travail.

| Pièce | Rouge | En attente | Ce que c'est vraiment |
|---|---|---|---|
| Sinne | 206 | 1 340 | des messages de la cloche jamais « bestätigt » (1 546 messages, 442 textes différents) |
| Störungen | 27 | 361 | des constats du Zwilling (388) |
| Hände | 30 | 1 | des étapes d'Ablauf dont le délai est passé |
| Vorschläge | 0 | 202 | des propositions qui attendent un « Ja » ou un choix |
| Vorausschau, Gedächtnis | 0 | 33 | des échéances à venir |
| **Somme** | **263** | **1 937** | |

Les mêmes 1 546 messages sont recomptés dans 7 maisons ; les 104 textes en retard sont aussi les 104 « Vorzimmer » de la Geschäftsführung. Sur toute la ville : 962 lignes rouges pour 206 choses, 5 631 lignes en attente pour 1 297 choses.

## 2. Les 263 rouges, par cause

| Nombre | Cause | Classement |
|---|---|---|
| 206 | Messages de la cloche dont le délai du plan des signaux est passé (`modell1222/domaenen/signale.js`, fonction `modell`). Un message ne se ferme que si quelqu'un clique « bestätigen » ; lire, traiter la demande ou retirer l'objet ne le ferme pas | trou de branchement (rien ne ferme) |
| 30 | Étapes d'Ablauf « Frist abgelaufen » : 13 reprises de véhicule, 9 Krankmeldung, 5 panne ou dommage, 2 Monatsabschluss, 1 Projekt-Controlling | à trier (vieux ou vrai) |
| 24 | Nachweise expirés ou obligation non couverte avant un Einsatz (8 titres de séjour/travail, 9 Prüfungsscheine, 6 Pflichten, 1 personne non planifiable) | vrai blocage |
| 2 | Schicht ou poste sans personne | vrai blocage |
| 1 | Leistungsnachweis manquant | vrai blocage |

## 3. Les 1 937 en attente, par cause

| Nombre | Cause | Classement |
|---|---|---|
| 1 340 | Messages de la cloche sans délai (information : réponses au plan 754, documents supprimés 73, Nachweise 113, Tankfreigabe 117, …) | faux blocage |
| 234 | « Mehr / weniger Ist-Stunden als geplant » | constat, pas un blocage |
| 202 | Propositions du Zwilling sans réponse (94 demandes de document, 82 contingents d'heures, 21 classements, 5 rappels) | trou : personne ne les voit |
| 44 | Tankbeleg manquant | vrai, à Kraftstoff |
| 47 | Rechnung manquante (30 aujourd'hui, 17 à venir) | vrai, sans responsable affiché |
| 14 | Rücklauf de feuille à vérifier | vrai, à Leistungsnachweise |
| 11 | Personne qui porte une étape sans avoir le droit | trou de réglage |
| reste | Véhicules, Datencenter, LV, échéances | divers |

## 4. Première conclusion

Les blocages réels de la ligne sont de l'ordre de **27 rouges**, pas 263. Le reste est : des messages que rien ne ferme, des propositions que personne ne voit, des étapes d'Ablauf en retard à vérifier une par une.
Point à vérifier dans la version 2 : les messages adressés à Kraftstoff, Unterkunft et Fuhrpark (60 des 104 textes en retard). Aucun compte n'a ces profils comme profil principal, mais 3 à 5 comptes actifs les portent en plus.
