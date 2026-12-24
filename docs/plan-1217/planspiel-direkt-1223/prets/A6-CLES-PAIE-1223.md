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
