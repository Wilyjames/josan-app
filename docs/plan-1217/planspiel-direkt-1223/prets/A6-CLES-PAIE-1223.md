# A6 · Les clés de paie et de congés de K7, avec et sans (24.12.2026)
App montée, construite sur 78e371c63d4, clés de la production, profil Lohn, novembre et décembre 2026. Fichiers DATEV, CSV et Gesamt comparés à l'octet, une clé à la fois, contre toutes les clés éteintes. Données inventées : une personne malade pendant ses quatre premières semaines, une qui part le 29.12. avec un congé accordé jusqu'au 06.01., une sortie le 30.12. dont la fiche est retirée. **Novembre : pareil partout.**

| Clé | DATEV | CSV et Gesamt | Mon avis |
|---|---|---|---|
| `lohn:datev_stunden_bezahlt_1223` | ligne Krank 40 h → 32 h, toujours 544,00 € | pareil | oui |
| `lohn:nach_austritt_unbezahlt_1223` | congé 32 h, 544,00 € → 16 h, 272,00 € (deux jours après le départ) | 2 779,50 → 2 507,50 € ; total 11 963,50 → 11 691,50 € | oui |
| `lohn:austritt_abwesenheit_1223` avec la précédente | en plus, la personne sortie : Feiertag 140,00 € et Urlaub 420,00 € | 2 380,00 → 2 940,00 € ; total des deux clés 12 251,50 € | oui, **jamais seule** |
| `lohn:buero_kondition_monat_1223` | pareil | pareil | oui ; n'agit qu'en corrigeant la condition d'un ancien mois, banc seul |
| `lohn:nachweis_buero_euro_1223` | pareil | pareil | oui ; le Nachweis du Büro dit le montant payé (160 → 960 €, banc seul) |
| `lohn:vorschuss_grenze_monat_1223` | pareil | pareil | oui ; n'agit qu'au moment de retirer un Vorschuss (450 → 100 €, reste repris plus tard, banc) |
| `fix:controlling_jahreslohn_1223` | pareil | pareil | oui pour la paie ; l'écran Controlling n'est pas relu ici |
| les trois `urlaub:`, ensemble | pareil | pareil | oui, avant le premier « Jahreswechsel buchen » ; soldes : banc seul |
| les dix ensemble | somme des trois premières lignes | 12 251,50 € | aucune ne gêne une autre |

Bancs de ces clés : 23 fichiers, 182 verts. Aucune n'est fausse à mes yeux. `lohn:vertrag_ab_datum_1223` (A5) et `vernetzung:wirkung_lohn_1217` (Z4) ne sont pas dans cet essai.

## Janvier 2027 partagé entre deux contrats, lu à l'écran
Vollzeit 168 h jusqu'au 14.01., Geringfügig 40 h ensuite, 17,00 €/h, 15 journées travaillées, lu le 22.01. (horloge du banc).

| `lohn:vertrag_anteilig_1223` | Soll | Au compte AZK | Montant du mois |
|---|---|---|---|
| éteinte | 40 h | 80,5 h, 1 368,50 € | 807,50 € |
| allumée | 100,95 h | 19,55 h, 332,35 € | 1 843,65 € |

Lohn-Monat et Nachweis disent le même montant. Images : `bilder-A6-LOHN/januar-2027-aus.jpg` et `-an.jpg`.

## Trouvé en route, corrigé sans clé : `c4/lohn-korrektur-1223` @ bc98eff5c3c
Nachweis à l'ordinateur : le tableau des jours s'arrêtait à mi-hauteur et défilait à l'intérieur sans le montrer ; un mois de 15 journées semblait finir le 19. Il montre maintenant tous les jours. Aucun texte ni montant ne change ; 593 essais de cet écran verts.

## `lohn:vertrag_ab_datum_1223` (allumée en production) : JUSTE pour la paie (24.12., 05:30Z)
300 mois inventés (septembre 2026 à décembre 2028), 1 800 lignes, clés de production, clé éteinte contre allumée. Six personnes par mois : contrat qui ne change pas, changé le mois d'avant, changé en plein mois (deux), changé deux fois dans le mois, changé le mois suivant. Absences, nuits, dimanches et heures au hasard. Chaque Feiertag rejugé à part, sans la fonction de l'app.

**Contrats qui ne changent pas dans le mois (900 lignes) : aucun écart, au centime.** Heures, Grundlohn, Zuschläge et VMA ne bougent jamais. Changé dans le mois (900 lignes) : 710 pareilles, 190 bougent, toutes pour l'une de ces raisons :

| Raison | Lignes | Écart du mois | Exemple inventé |
|---|---|---|---|
| Limite Minijob levée : la personne n'était pas encore Minijob le 1er | 137 | + 4,50 à + 832,00 € | 07.2028, Werkstudent jusqu'au 19 puis Minijob 40 h : 602,99 → 739,50 € |
| Feiertag payé en plus : Vollzeit ce jour-là | 21 | 0 à + 266,50 € (0 : les 8 h vont au compte AZK) | 05.2028, Vollzeit jusqu'au 7 puis Werkstudent, 1er mai : 985 → 1 145 € |
| Feiertag en moins : pas encore Vollzeit ce jour-là | 24 | − 112 à − 352 € | 05.2028, Teilzeit jusqu'au 21 puis Vollzeit, 1er mai : 2 902,50 → 2 758,50 € |
| Les deux premières ensemble | 8 | + 6,09 à + 601,70 € | 06.2028, Vollzeit jusqu'au 16 puis Minijob : 602,91 → 1 060,88 € |

L'argent de la limite Minijob n'est pas créé : il sort du compte AZK de la même somme, vérifié sur les 190 lignes.

**Le geste** (300 changements un jour au hasard, réponse laissée vide) : clé allumée, le mois en cours et le mois d'avant sont **exactement** ceux d'une personne dont le contrat ne change pas, 300 fois sur 300. Clé éteinte, 246 fois un autre montant. Le plus grand écart : Vollzeit → Minijob cliqué le 22.03.2028, 602,91 € au lieu de 3 953,25 €.

**Ce que la clé ne règle pas**
1. Un contrat changé exprès en plein mois juge tout le mois au Soll du nouveau contrat. C'est `lohn:vertrag_anteilig_1223`, éteinte, à allumer pour janvier 2027 (tableau plus haut).
2. **Faux, trouvé ici et corrigé : les congés.** Le droit annuel lisait déjà le contrat de l'an prochain. Teilzeit préparée le 28.12.2026 pour le 01.01.2027 : 2026 passait de 24 à 12 jours, et le report au changement d'année était faux. Seulement pour une personne sans nombre de jours saisi. Correction derrière une clé neuve, éteinte : `urlaub:vertrag_am_1224`, `c4/h98-urlaub-vertrag-1224` @ ed751c3cdce (base `c4/h98-naechste-1224` @ 802bae9121a), sans migration. À allumer **avant le premier « Jahreswechsel buchen »**. Essais : 5 834 verts ; 36 rouges déjà sur la base ; 1 rouge pendant la série (`entwurf-1219`), vert rejoué.

## `lohn:vorschuss_neue_faelligkeit_1223` (éteinte) : JUSTE, mon avis : oui
300 suites inventées : accordé, accordé deux fois, repris puis accordé, repris deux fois, retenue annulée puis reprise ; heures autour de minuit à Berlin et du 15.
- Sans reprise : pareil. Avec reprise : l'échéance suit le dernier accord, 129 fois une autre date. Exemple : 150 €, accordé de nouveau le 28.12.2026 : 15.12.2026 (déjà passé) → 15.01.2027.
- Le montant retenu reste le même, 300 fois sur 300 ; jamais deux fois ; jamais avant l'échéance.

Limite des deux essais : calcul et dépôt de l'app, pas l'écran ; aucune donnée réelle.

