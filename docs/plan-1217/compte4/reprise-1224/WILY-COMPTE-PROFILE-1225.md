# Combien d'ordres vont jusqu'au bout, profil par profil (S2, 25.12.2026, 01:40)

Joué dans l'app montée, monde inventé, état f7c2544e114 : 86 ordres × 15 profils = 1290 essais, chaque fois jusqu'après le « Ja ».
« Fini » : l'ordre est exécuté. « S'arrête » : le profil a le droit, mais l'ordre ne va pas au bout. « Pas son travail » : Wily dit qui le fait et propose de le lui donner.

| Profil | Fini | S'arrête | Pas son travail |
|---|---|---|---|
| Geschäftsführung | 63 | 21 | 2 |
| Administrator | 65 | 21 | 0 |
| Teamleiter | 31 | 10 | 45 |
| Einsatzleitung | 38 | 12 | 36 |
| Verwaltung | 28 | 8 | 50 |
| Lohnbuchhaltung | 24 | 10 | 52 |
| LN-Management | 28 | 4 | 54 |
| Projektmanager | 28 | 6 | 52 |
| Qualitätsmanagement | 23 | 11 | 52 |
| Statistiker | 27 | 6 | 53 |
| Kraftstoff | 24 | 6 | 56 |
| Fuhrpark | 26 | 9 | 51 |
| Materialwirtschaft | 24 | 3 | 59 |
| Unterkunft | 24 | 6 | 56 |
| Fahrgemeinschaft | 22 | 10 | 54 |
| **Ensemble** | 475 | 143 | 672 |

Sur 618 essais permis, 475 finis (77 %) et 143 arrêtés. Pourquoi :

- 43 · Rien à faire : c'est déjà bon, ou rien n'est ouvert
- 37 · Question ou simulation : la réponse est donnée, il n'y a rien à exécuter
- 16 · Défaut de Wily, réparé depuis (ca8fc8f3c45)
- 15 · La personne n'a pas de compte ou pas d'e-mail dans le monde inventé
- 14 · Fahrgemeinschaft au niveau « Vorschlagen » dans la Zwilling-Steuerung : Wily prépare, il n'exécute pas
- 12 · Dokumentation d'une autre Abteilung : la règle de l'app dit non
- 3 · QM ne donne pas d'Aufgabe : Wily propose de demander au service
- 2 · Fuhrpark : deux phrases sur des personnes ont reçu une réponse sur les voitures ; à réparer (S2)
- 1 · Lektion : il manque une donnée dans la phrase

À décider par le Chef : les ordres Fahrgemeinschaft sont au niveau « Vorschlagen » dans la Zwilling-Steuerung. Tant que c'est ainsi, Wily prépare les voitures et s'arrête avant de les poser.
