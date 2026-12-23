# A1-WOCHENPLAN : défauts du Wochenplan et de l'Einsatzplanung (23.12.2026)

**Lot 1 : 15 défauts trouvés, 13 corrigés, 2 restants. Le plus gênant : après un changement dans le plan, la fenêtre d'envoi était cachée en partie, champ obligatoire et boutons compris.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la prod H96), base 3ad4ba9ac80, 1440 et 390 px. « Rouge avant » = le test échoue sur 3ad4ba9ac80 et passe sur la branche `c4/app-a1-wochenplan-1223`.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | La bande « Wirkung dieser Änderung » passe par-dessus la fenêtre d'envoi : « Begründung » et les deux boutons sont cachés | `a1/01-senden-vorher-1440.jpg` ; clic mesuré : couvert | La bande reste sous toute fenêtre | `a1/01-senden-nachher-1440.jpg` ; les trois boutons libres | FAIT |
| 2 | Pour envoyer à 2 personnes, la direction devait justifier 9 Schichten d'autres personnes, déjà envoyées, dont des jours passés | Vu à l'écran ; rouge avant | La question porte seulement sur les Schichten qui partent, à partir d'aujourd'hui | Vu à l'écran, test vert | FAIT |
| 3 | Titre « Einsatzplan an **alle** Eingeplanten senden? » pour 2 personnes | Vu ; rouge avant | « Nicht gesendete Schichten senden? » | Vu, test vert | FAIT |
| 4 | Après l'envoi, « Alle Eingeplanten haben den Plan erhalten » et en même temps 📨 chez deux collègues non touchés | Vu | Le signe suit la règle de la ligne : une confirmation encore valable ne se marque pas | Lu dans le code, tests existants verts ; **pas rejoué à l'écran, pas de test propre** | FAIT |
| 5 | Planungsqualität : la même ligne jusqu'à trois fois, et « 22 × Verwaltung » ou « 22 × Pflichtnachweis » qui restent (lignes fantômes, clé React en double) | Relevé toutes les 0,5 s, trois profils | Une clé par ligne | Même relevé, Administrator et Material : plus aucune | FAIT |
| 6 | « SiPo-Schein » compté deux fois pour les mêmes Schichten, en rouge et en ambre | Vu ; test | Le rouge l'emporte sur la même Schicht | Test vert ; pas rejoué à l'écran | FAIT |
| 7 | « Schicht löschen » et « Tag deaktivieren » gardent la Projekt-Nr. (et Share-ID, SAP) : le jour repris porte l'ancien projet | « P-9003 » vu dans le Kasten repris | Les trois champs se vident aussi | Supprimer : champ vide à l'écran. Désactiver : test seulement | FAIT |
| 8 | Une Schicht stornierte compte « unvollständig » | 19 affichés ; rouge avant | Plus de manque sur une Schicht annulée | 18 affichés | FAIT |
| 9 | « Lohn ≈ » compte 0 € pour qui n'a pas de Stundensatz, sans le dire | 435 h pour 3 184,50 € inventés | **Le montant ne change pas** ; il dit « nicht vollständig: Stundensatz fehlt bei 10 Personen » | Vu | FAIT |
| 10 | « Frei geworden » : « die Planungsregel lässt keinen Posten zu » alors qu'aucun poste n'est ouvert | Vu ; rouge avant | « An diesem Tag ist kein Posten offen. » | Vu | FAIT |
| 11 | « Zu tun 10 » le mercredi, dont 4 de lundi et mardi, avec « Ersatz vorschlagen » | Vu | Clé `planung:zutun_vorbei_1223`, **éteinte** : « Schon vorbei (4) », replié, rien d'enlevé | Vu, clé allumée : 6 et 4 | FAIT |
| 12 | Un « 0 » nu à côté de « Filter » ; recherche sans résultat = « — » ; « 1 fehlen » | Vus | Zéro retiré, phrases claires, « 1 fehlt » | Zéro et phrase vus ; « 1 fehlt » pas rejoué | FAIT |
| 13 | Chercher un matériel trouvait tous les jours du chantier | Lu dans le code | Le jour qui le porte seulement | « Handlampe » : 1 Schicht | FAIT |
| 14 | Coût du jour (« Optimierbar ») : le salaire et l'Unterkunft d'une équipe s'additionnent même quand une personne n'a pas de taux ou de loyer connu | Lu dans le code | À corriger : changer le total demande une clé | | MANQUE |
| 15 | Un vorschlag « übernommen » s'écrit au Verlauf même si la règle a refusé une personne (`vorschlagAnwenden`) | Lu dans le code, pas encore prouvé | À prouver puis corriger | | MANQUE |

**Pas des défauts, vérifié :** « 12/15 Leute bestätigt » et les heures sont les mêmes pour les 13 profils du bureau relevés au même moment ; le motif « Krank » est caché à ceux qui n'y ont pas droit ; × dans la question « Nachweis » n'envoie rien, une deuxième confirmation suit ; un Ersatz n'envoie rien tout seul.

**Pour d'autres :** profil Material, 403 sur `planbar_medizinisch` à l'ouverture du Wochenplan (SRV1-FEHLER) ; Prognose « keine sichere Lücke » alors qu'un poste est sans personne vendredi, et « Zuerst: Rechnung fehlt » pour tous les profils (Zwilling).

**Pas encore regardé :** « Ersatz vorbereiten » (la chaîne entière), Übertragen, Tag duplizieren, Woche kopieren, Rund um die Uhr, Sollbesetzung, Zwilling d'un Kasten, PDF et Excel, Wochen-Übersicht, Wochenbilanz, Tagesübersicht, réponse du Mitarbeiter, vitesse.
