# Un mot, un nombre · JUMEAU-1 · 24.12.2026

Demande : comparer tous les nombres de même nom entre les onglets de la ville, et avec la Lage du bureau, sur le même monde.
Monde : le banc (tout est inventé), Geschäftsführung, jeudi 24.12. au soir. Les nombres sont lus **à l'écran**, jamais dans le code.

L'épreuve reste :
- `seite/abnahme/test-64-gleiche-zahlen.mjs` : la ville contre elle-même (exemple de la série) ;
- `seite/abnahme/gleiche-zahlen-lage.mjs <app> <app bâtie> [clés]` : la ville contre la Lage et le Wochenplan, 40 secondes ; sort en erreur au premier écart.

## Les écarts trouvés

| Nombre | Endroit 1 | Endroit 2 | Le calcul juste | Corrigé où |
|---|---|---|---|---|
| offen ab jetzt | Woche 60 | Vom Ziel her, Geht es auf?, Bester Plan 67,5 | 67,5 : une place demandée et sans nom compte ses heures | app d953ed3fe08 |
| Stunden der Woche | Woche 435 | Geht es auf? 442,5 | 442,5 : même cause | app d953ed3fe08 |
| zu retten | Woche 0 | Bester Plan 22,5 | 22,5 : le plan entier, pas cas par cas | page, LOTS-VILLE d330f33537b |
| bleibt offen | Woche 60 | Bester Plan 45 | 45 = 67,5 moins 22,5 | page, LOTS-VILLE d330f33537b |
| offen, schon vorbei | Woche 120 | Geht es auf? 157,5 | 37,5 : une équipe qui a travaillé n'est plus « ouverte », et une Zusage qui manque n'est pas « ouvert » | app 69c5711050f, page 5e1e2331fd1 |
| besetzt | Geht es auf? 217,5 | le reste de la semaine donne 337,5 | 337,5 : les heures déjà travaillées sont tenues | page 5e1e2331fd1 |
| Offen (en haut à gauche, « Geht es auf? ») | 225 | partout ailleurs 67,5 | 67,5, et la case dit « Offen ab jetzt » | page 5e1e2331fd1 |
| gearbeitet, seit Montag | Woche 150 | Lage « Durchgeführt » 225 | 225 : personne par personne, avec la règle de la Lage (constat, Ist-Zeit, présence ou Leistungsnachweis) | app d953ed3fe08 et 34b4e8174c0 |
| heute untergebracht | aperçu 6 | maison Unterkunft 7 | 7 : la personne dont le séjour n'est pas confirmé a aussi un lit | page 0e24e11cd8e |
| Bedarf an Betten | aperçu « – » | maison 6 | 6 | page 0e24e11cd8e |
| Fahrzeuge | aperçu « 4 von 10 » | le Fuhrpark a 8 véhicules | 4 sur 8 : un Führerschein et une remarque étaient comptés comme véhicules | page 0e24e11cd8e |

## Après
18 nombres comparés, 18 égaux. Avec la Lage : gearbeitet 225 = 225, geplant 322,5 = 322,5, Bestätigt 53,3 manquent = 53,3.

## Autres mots, pas des écarts
- Stunden der Woche : ville 442,5, Wochenplan 435. La ville compte aussi la place sans nom.
- Lage « beauftragt » 450 : avec les équipes annulées.

## Encore ouvert
1. **In Gefahr** : en haut « In Gefahr ab jetzt 112,5 Std., 5 Schichten » à côté de « KW 52 », mais une des cinq est lundi 28.12. Jusqu'à dimanche : 90 Std., 4 Schichten. Le nombre est juste, la case ne dit pas jusqu'à quand. → LOTS-VILLE (texte).
2. **Beispielhausen Bf, vendredi** : la ville dit « offen » (une personne absente, TÜV passé). La Lage écrit en haut que cette équipe « gilt nicht als besetzt », et plus bas « zu bestätigen ». → JUMEAU-2 (Lage).

Images : `bilder-J1-NG/J1-59-{woche,betrieb,geht-es-auf}-{vorher,nachher}.png`.

# Suite : Einsatzleitung, avec la Lage et le Wochenplan (24.12., 20:50)

Même épreuve, même monde : `DROLE=einsatzleiter node abnahme/gleiche-zahlen-lage.mjs …`.

| Nombre | Endroit 1 | Endroit 2 | Le calcul juste | Corrigé où |
|---|---|---|---|---|
| Schichten bestätigt | Lage 52/58 | Wochenplan 375 Std. = 50 fois 7,5 | 50/58 : une personne absente n'a pas « bestätigt » | app c9f910360d9 |
| Personen heute | ville 11 | Lage 10 | 10 : la onzième est malade | page 2a921a818fb |
| Abwesend heute | ville 2 | demandes accordées 3 | 3 : la même personne, encore dans le plan | page 2a921a818fb |
| Noch nicht abgerechnet | ville 0 | Geschäftsführung 13 | ce profil ne reçoit pas ces cas : « nicht gelesen », jamais 0 | page 2a921a818fb |
| Leute bestätigt | Wochenplan 397,5 pendant 1,5 seconde | puis 375 | 375 : pas de nombre avant d'avoir lu les messages « Kann nicht » | donné à A1 (App.jsx) |

Après : 17 nombres comparés en Einsatzleitung, 17 égaux ; Geschäftsführung 21 sur 21. Les autres nombres ne sont pas montrés aux deux endroits pour ce profil (l'épreuve le dit).
