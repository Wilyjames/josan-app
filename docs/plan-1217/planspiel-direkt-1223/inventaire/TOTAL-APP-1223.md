# Total de l'audit de l'app entière (fenêtre RECETTE)

État le 23.12., 10:25. RECETTE n'écrit aucune correction : elle rejoue celles des autres dans l'app montée (données inventées, clés de production). Avant = h96d (3ad4ba9ac80, en production).

**En une phrase : les défauts rejoués existaient vraiment et sont partis, au bureau et au téléphone ; deux corrections sont à reprendre (le oui des mails, une clé de paie), et six défauts nouveaux sont ajoutés.**

## Par fenêtre
Les colonnes « trouvés, corrigés, restants » viennent des fiches de chaque fenêtre. « Vérifiés » : rejoués par RECETTE, avant et après.

| Fenêtre | Trouvés | Corrigés | Restants | Vérifiés par RECETTE | Verdict |
|---|---|---|---|---|---|
| SRV1-FEHLER | 13 | 12 | 1 | 4 (n° 4, 10, 11, 12) | BON |
| P1-PROJEKTE | 20 | 15 | 5 | 3 (n° 1, les dates du n° 2, n° 5) | BON sur ces points |
| P2-PROJEKTIERUNG | 73 | 65 | 8 | 0 | pas encore rejoué |
| P3-PROJEKT-AUTO | 13 | 10 | 3 | 0 | pas encore rejoué |
| P4-LN-AUTO | 15 | 12 | 3 | 5 (signer, libérer, bouton gris, prochaine étape, zones nommées) | BON |
| P5-MAIL-LN | 11 | 11 | 0 | 11, par ses bancs rejoués ici | À REPRENDRE : le oui (R1) |
| P6-MAIL-KONTO | 11 | 8 | 3 | 4 (n° 1 à 4) | BON |
| P7-LOHN | 26 | 22 | 4 | voir « Paie » | BON clés éteintes ; une clé à reprendre |
| SRV2-SCHNELL | 15 | 9 | 6 | 0 | pas encore rejoué |
| CSS, MA, SRV3, A1 à A6 | – | – | – | 0 | pas de fiche de total lue |

Nombres lus à 10:20 ; ils bougent à chaque lot.

## Vu dans l'app montée, avant et après
| Quoi | Avant | Après | Largeurs |
|---|---|---|---|
| Tagesbericht écrit, puis passage à demain en 0,3 s | heures et texte effacés en base | tout reste | 1440, 390 |
| « Von » sans « Bis » | erreur 400 | rien ne part, l'écran le dit | 1440 |
| Urlaub posé d'avance, puis retiré | refus 400 | retiré, l'ancien statut gardé | 1440 |
| Chat : fil neuf, puis fil avec Umfrage | Umfrage disparue, 3 refus | Umfrage là, 0 refus | 390 |
| LN Büro : signer, puis libérer | signer gris, libérer refusé | signé, libéré, 0 mail | 1440, 390 (au doigt) |
| Page d'un projet, 450 Schichten hors période | 91 077 de haut, 126 590 au téléphone | 7 413 et 14 803 ; 2 lignes de 225 Schichten, 1 687,5 h chacune, le compte est juste | 1440, 390 |
| « Passwort vergessen? », envoi refusé, limite, délai dépassé, accepté | « Internet prüfen », « einen Moment » | la vraie raison et l'autre chemin | 390 (les 4), 1440 (2) |

## Paie (P7 @ 3ac2557ec0e)
- **Clés neuves éteintes : 0 centime d'écart** entre h96d et P7 sur 300 mois tirés au hasard, 1 500 fiches de paie, fichier DATEV identique. Épreuve : `scripts/recette-c4-1223/lohn/zufall.test.js` (branche `c4/app-recette-1223`).

| Clé `lohn:…_1223` | Relecture | Même mois, avant → après |
|---|---|---|
| `austritt_abwesenheit` | **À REPRENDRE, ne pas allumer** : paie le Krank des quatre premières semaines (EFZG § 3 Abs. 3), 1 024 € au lieu de 384 € | Feiertag d'un sorti 2 688 → 2 816 €, juste |
| `datev_stunden_bezahlt` | BON | heures seulement, 0 € |
| `vertrag_ab_datum` | BON sur l'exemple ; 0 écart sans changement de contrat | 602,88 → 2 864 € |
| `vorschuss_grenze_monat` | calcul BON, écran pas vu | 450 → 100 €, reste 350 € |
| `buero_kondition_monat` | montants retrouvés par le banc de P7 seulement | 2 200 → 3 000 € |
| `nachweis_buero_euro` | montants retrouvés par le banc de P7 seulement | document 160 → 960 €, paie inchangée |

## Défauts trouvés par RECETTE
| # | Défaut | Preuve | En production ? | Pour |
|---|---|---|---|---|
| R1 | Le oui de l'envoi des LN reste valable quand les destinataires changent : 2 LN partent seuls vers une adresse que personne n'a confirmée | banc, vraie fonction, Microsoft simulé | non (lot P5) | P5 |
| R2 | `austritt_abwesenheit` paie un Krank en Wartezeit | calcul, voir plus haut | non (clé éteinte) | P7 |
| R3 | Fiche gardée avec une date de sortie : Urlaub ou Krank approuvé encore payé APRÈS la sortie (1 280 € au lieu de 512 €) | calcul ; pas vérifié si l'app raccourcit la demande à la saisie | **oui, dans le calcul** | P7, puis le Chef |
| R4 | Une Umfrage comme premier message d'un fil est refusée (« Berechtigung ») | app montée, 390 | **oui** | A5 |
| R5 | Page Projekte ouverte vite : « Punkte warten 0, ruhig » reste au moins 30 s alors qu'il y en a 5 : un faux vert | app montée, 1440 | **oui** | P1 |
| R6 | `planbar_medizinisch` refusé (403) à l'ouverture chez huit profils du bureau | tournée des écrans, deux passages | **oui, sur le banc** ; à lire dans les journaux | SRV1 |
| – | Le Postfach dit « danach geht der Leistungsnachweis per E-Mail hinaus » ; avec P5, rien ne part sans le oui du projet | app montée, 390 | non (lots P4 et P5) | P4 |

## Pas vérifié
- Le vrai Microsoft, le vrai Strato, Excel (la bibliothèque d'ici n'est pas celle de la production), un vrai iPhone, le staging.
- La durée réelle des fonctions du serveur : le banc n'est pas la production.
- « Rien d'autre n'a changé » : l'état « avant » est fait (186 vues, 16 profils, 1440 et 390, 0 erreur de page). La comparaison avec la tête réunie tourne encore.
