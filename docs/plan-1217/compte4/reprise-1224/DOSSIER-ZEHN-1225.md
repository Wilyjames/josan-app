# Les dix essais du dossier (Z4, 25.12.2026)

Banc : `scripts/dossier-1225/zehn.mjs`, branche `c4/dossier-zehn-1225` @ 82d029fa6094225838b23991eb1d073e04b62db0. Il appuie sur les vrais boutons de l'app montée (monde inventé) et relit la base.

## Onzième passage, 25.12., 19:47 et après (SMART-2 d3f10fca3c2 : train 54, SMART-4 12d84f4d162, lot de paie ; `vernetzung:wirkung_lohn_1217` allumée)

**Dix essais sur dix verts, quatre passages complets : 1440 et 390, sous Geschäftsführung et sous Einsatzleitung.**
**V2 et V10 verts aux deux largeurs** : « Person eingeteilt · geprüft. Fahrt und Bett fehlen noch. », un seul Rückgängig remet tout. Les autres V n'ont pas été rejoués sur ce sha. Plus aucun défaut ouvert de V1 à V10 au banc.

## Dixième passage, 25.12., 17:30 à 18:35 (53 à 0aa22f1d889 + c4/lohn-regler-beweis-1225, `vernetzung:wirkung_lohn_1217` allumée)

**Dix essais sur dix verts à 1440 et 390, sous Geschäftsführung.** Einsatzleitung pas rejouée à ce passage.

V1 à V10 rejoués avec SMART-2 710ddd9f7ec, SMART-4 cc3c3e54f0f et le 53 à 8c4fdad57cf :
- **V2** : le bouton dit « Bett und Fahrzeug als Aufgabe », plus de « darf nicht ändern », un seul Rückgängig remet tout. Réparé (SMART-4).
- **V2 et V10, reste rouge** (SMART-2) : après l'appui, l'écran dit encore « Hier fehlt noch jemand ». Dans le plan du lundi 28.12., Probeheim a reçu une quatrième ligne où la personne est sa propre remplaçante. Donné avec la ligne lue dans la base.
- **V6** : réparé (LOTS-VILLE bdb6c8a95f18). « Jetzt · Danach » est là à 390 aussi dans la pièce ; à 1440 la barre est sous les chiffres. Rejoué en mettant seulement le style de ce sha dans la page du 53, pas avec la page entière.
- **V9** : rouge une fois à 390 pendant que d'autres essais tournaient, vert rejoué seul.
- **V8** : réparé (S5 d22cc4d3441). Einsatzleitung « Eine Sache ist fertig vorbereitet. », Geschäftsführung « Drei Sachen », à 1440 et 390 ; « später » est compris. Le bouton « Maßnahme festlegen » n'a pas été pressé.
- V3 et V7 verts ; V1, V4 et V5 vus.

## Neuvième passage, 25.12., 15:30 à 16:25 (train 53 dbdcdf84790 + c4/abwesend-mit-ja-1225 a8d3687e8ee, `planung:nur_einsatzleitung_1225` allumée)

**Dix essais sur dix sont verts, à 1440 et à 390, sous Geschäftsführung ET sous Einsatzleitung** (quatre passages complets). Le 7 (« Der Plan hat sich geändert »), rouge sur le 52, est vert depuis 0b90d78857c.

Allumées aussi au banc : `zwilling:angekuendigt_1225`, `vernetzung:angaben_1225`, `vernetzung:ln_anfordern_1225`, `vernetzung:konflikt_weg_1225`.

### Qui dit Ja (`scripts/dossier-1225/faecher.mjs`, règle du Chef de 15:20)
| Travail | Dit Ja | La phrase pour les autres |
|---|---|---|
| Véhicule demandé | Fuhrpark, Einsatzleitung, Geschäftsführung | « Das entscheidet: Fuhrpark, Einsatzleitung, Geschäftsführung. » |
| Lit attribué | Unterkunft, Einsatzleitung, Geschäftsführung | nomme l'Unterkunft |
| Fahrgemeinschaft | Fahrgemeinschaft, Einsatzleitung, Geschäftsführung | nomme la Fahrgemeinschaft |
| Échange de Schicht, matériel à renouveler | Einsatzleitung, Geschäftsführung | nomme l'Einsatzleitung |

Avec `zwilling:ja_nur_zustaendige_1223` éteinte (droits laissés tels quels) : tout profil du bureau peut dire Ja, comme avant. Avec cette clé allumée : le tableau ci-dessus. Dans les deux cas, là où la phrase est écrite, il n'y a pas de bouton « Ja » mort. Vu à l'écran, à 1440 : Fuhrpark, Kraftstoff, Einsatzleitung.
Pas joué : une proposition de matériel ou d'échange vue par Material et Verwaltung, qui n'ont pas de Ja dessus si cette clé s'allume un jour.

### V1 à V10 (`vzehn.mjs` pour voir, `vdruck.mjs` pour appuyer ; images dans `bilder-v-1225/`)
| N° | Résultat | Ce qu'on voit | Image |
|---|---|---|---|
| V1 | joué, vu | « 4 Schichten besetzt · Fahrzeug dabei · Bett als Aufgabe · 3 Personen informiert », bouton plein, les autres sous « Mehr » | v1-v5-stadt-1440, -390 |
| V2 | joué, vu ; **deux défauts** | un appui, un seul « Rückgängig » remet tout. Mais voir A et B dessous | v2-1440, v2-390 |
| V3 | joué, vu | « 2 Personen jetzt erinnern » → « 2 Personen erinnert, 16:09 » ; une sans accès à l'app : dit à part | v3-1440 |
| V4 | joué, vu | « Noch 8, dann ist deine Woche fertig » | v4-1440 |
| V5 | joué, vu | « Nur bis morgen 07:00: danach hat die Schicht Lindental Abzweig schon begonnen. » | v1-v5-stadt-1440, -390 |
| V6 | 1440 joué, vu ; **390 manque** | « Jetzt · Danach » dans la ville ; au téléphone la ville s'ouvre dans la pièce « Wochenplan », sans ces deux boutons. À 1440 la barre recouvre les chiffres du dessous | v6-1440 |
| V7 | joué, vu | « Liegt bei der Einsatzleitung seit 16:11 » → la tâche est là-bas → « Zurück von der Einsatzleitung, 16:12 » | v7-1440, v7-zurueck-390 |
| V8 | joué, vu chez la Geschäftsführung ; **manque chez l'Einsatzleitung** | « Drei Sachen sind fertig vorbereitet. » ; « später » compris. L'Einsatzleitung, 19 Sachen, lit le résumé du jour, aucune chose prête (attendu 60 s) | v8-1440, v8-390 |
| V9 | joué, vu | « Du nimmst hier meist „Nachricht“. Vergessen » ; « Vergessen » l'efface. Les trois choix étaient posés dans la mémoire du compte, pas appuyés un par un | v9-1440 |
| V10 | joué, vu (essai 10) | gelöst avec l'heure, « geprüft » le lendemain, « wieder offen » si la personne tombe. Tant que la Zusage manque, l'écran dit « Zusage fehlt », pas « gelöst » | v10-tag-danach-1440 |

**À réparer, vu à 1440 et 390 :**
- **A (SMART-2)** : le bouton promet « 4 Schichten besetzt » ; après l'appui, trois le sont. La quatrième : « Falk Demowski ist an diesem Tag schon woanders eingeplant. » La Machbarkeit devait le savoir avant.
- **B (SMART-4)** : il promet « Fahrzeug dabei » ; l'Einsatzleitung lit ensuite deux fois « Fahrzeug zuordnen: Dein Profil darf „Fuhrpark“ nicht ändern ». Il faudrait une tâche au Fuhrpark, comme pour le lit, dite une fois.
- **C (LOTS-VILLE)** : V6 à 390, et la barre « Danach » sur les chiffres à 1440.
- **D (S5)** : V8 chez l'Einsatzleitung.

Bancs : branche `c4/abwesend-mit-ja-1225` @ b91cb52fc68 ; `zehn.mjs` prend `--wer <profil>`.

## Huitième passage, 25.12., 11:00 à 12:05 (train 49, 3d528ae4ef4)

**Neuf essais sur dix sont verts dans le train, à 1440 et à 390 : 1 à 9. Le dixième est vert avec le lot cfab7fdaae2 (c4/dossier-wieder-1225), à poser.**

| N° | Essai | Résultat | Ce qui a changé |
|---|---|---|---|
| 5 | Zwei Gründe, ein Dienst | 8/8 | l'app donnait déjà la bonne réponse. Le banc demandait un véhicule pour une Schicht où personne n'en a ; il a maintenant une personne avec un véhicule à l'atelier |
| 9 | Bett oder Fahrt bricht ab | 10/10 | vert aussi à l'heure réelle, un vendredi à 11 h (réparation 721feaa2d67) |
| 10 | Nachgelesen am Tag danach | 6/6 avec cfab7fdaae2 | « geprüft » le lendemain était déjà là, dans « Mein digitaler Zwilling » : le banc regardait dans Wily. « Wieder offen » manquait vraiment chez la Geschäftsführung : réparé |

12:10, les têtes de SMART-2 (47be9a4922e), SMART-3 (7eb391649f5) et le lot cfab7fdaae2 réunis sur le train 49 (a87dadf112c) : 5 et 10 rejoués, 8/8 et 6/6, à 1440 et 390. « Danach fehlen noch 2 Personen. » et « Wieder offen: war gestern um 12:05 gelöst. » se lisent bien.

Pas dans Wily : la page Smart ne montre ni « gestern gelöst » ni « wieder offen » pour cette Schicht. Le banc le note, sans le compter.

Carte de clés : `compte4/passation-coord2/listes/cles.tsv` (24.12.). Avec CLES-AVANT-1222-CORRIGE ou CLES-PROD-1330, c'est l'ancienne page qui s'ouvre, et « Mein Überblick » ne nomme pas la Baustelle.

Le banc demande un jour du lundi au vendredi (`welt-faelle.mjs`) : samedi et dimanche il ne démarre pas.

## Septième passage, 25.12., 09:05 à 09:35 (app 1c4b71ae659, page 1a394463c241 ; le lot bf7d538a6c9 est dedans)

**Huit essais sur dix sont verts**, à 1440 et à 390 : 1, 2, 3, 4, 6, 7, 8, 9.

| N° | Essai | Résultat | Reste |
|---|---|---|---|
| 5 | Zwei Gründe, ein Dienst | 7/8 | l'écran dit « 2 gesperrt: 24 abwesend » ; le second motif du banc, les véhicules à l'atelier, n'est pas nommé (SMART-2) |
| 10 | Nachgelesen am Tag danach | 3/5 | le lendemain, ni « geprüft » avec l'heure, ni « wieder offen » (SMART-3) |

Deux rouges au premier jeu, verts rejoués seuls deux fois : 7 à 1440 (le banc a perdu le cadre de la ville) et 9 à 390 (l'envoi n'était pas encore parti à la lecture ; rejoué, il part dans les 18 s).
Le 9 est joué avec l'horloge de 05:30 ; la réparation du vendredi après 07:00 (721feaa2d67) vient avec le train 47.

Verwaltung, de Smart à la ville, à 1500 ms : tout vert à 1440 et 390. Le cas de la semaine suivante s'ouvre en 3,5 à 3,9 s (66 s avant), son bouton est là, réponse en 5,8 à 5,9 s, retour en 3 à 3,8 s, puis « Zurück zu Smart ».

## Sixième passage, 25.12., 07:40 à 08:05

Tous les dix sur b15e2f3c57d ; puis 7 et 6 (1440) et 9 (1440 et 390) sur la tête zug46 72062500064. **Sept essais sur dix sont verts** (1, 2, 3, 6, 7, 8, 9).

| N° | Essai | Résultat | Reste |
|---|---|---|---|
| 1 | Hin und zurück | 13/13 | rien |
| 2 | Ein Schritt weggelassen | 6/6 | rien |
| 3 | Eine ältere Stadt | 7/7 | rien |
| 4 | Eine Quelle fehlt | 7/8 | nommer la source (SMART-2) |
| 5 | Zwei Gründe, ein Dienst | 7/8 | nommer les motifs (SMART-2) |
| 6 | Das Recht ist weg | 4/4 (1440) | rien ; 390 pas rejoué depuis la réparation |
| 7 | Der Plan hat sich geändert | 7/7 | rien |
| 8 | Zweimal gedrückt | 8/8 | rien |
| 9 | Bett oder Fahrt bricht ab | 10/10 | rien pour l'essai (joué avec l'horloge de 05:30). À part : un vendredi après 07:00, « Ein Ziel, drei Pläne » s'ouvre sur une semaine déjà passée, sans plan (SMART-4) |
| 10 | Nachgelesen am Tag danach | 3/5 | « geprüft » le lendemain et « wieder offen » (SMART-3) |

## Cinquième passage, 25.12., 06:45 à 07:25 (zug46 63856d53e0f, clés du dossier allumées au banc)

Le contrat : 17 sur 17. Trois essais entièrement verts : 2, 3 et 8. Mêmes chiffres à 1440 et 390, sauf l'essai 1.

| N° | Essai | Résultat | Ce qui manque encore | Qui répare |
|---|---|---|---|---|
| 1 | Hin und zurück | 12/13, 390 : 11/13 | la Schicht de la semaine suivante n'a pas le nom de sa Baustelle ; à 390 le retour attend la page ef8b6b13a6e, pas encore dans le train | LOTS-VILLE ; COORD (pose) |
| 2 | Ein Schritt weggelassen | 6/6 | rien | |
| 3 | Eine ältere Stadt | 7/7 | rien | |
| 4 | Eine Quelle fehlt | 7/8 | « 5 nicht geprüft » ne nomme pas la source ; « Neu lesen » marche | SMART-2 |
| 5 | Zwei Gründe, ein Dienst | 7/8 | « 2 gesperrt » sans aucun motif ; une phrase en double | SMART-2 |
| 6 | Das Recht ist weg | 3/4 | le dossier de l'ancien profil reste dans la mémoire de l'onglet | SMART-1 |
| 7 | Der Plan hat sich geändert | **4/7, redevenu rouge** | la place vient d'être prise : l'app ajoute une ligne et y met une deuxième personne. Reproduit 3 fois sur 3. Cause probable : d177218ceae | SMART-2, d'abord |
| 8 | Zweimal gedrückt | 8/8 | rien | |
| 9 | Bett oder Fahrt bricht ab | 8/10 | l'écran dit « Fahrten gemacht » alors que l'écriture attend sur l'appareil ; après la panne elle part toute seule (le banc le compte désormais comme bon) | SMART-4 |
| 10 | Nachgelesen am Tag danach | 3/5 | le lendemain, ni « geprüft » avec l'heure, ni « wieder offen » | SMART-3 |

**Lohn et Verwaltung, réseau de 1500 ms, dans la ville** (`stadtweg.mjs`, zug46 + e9061e5c41b, tout premier appui après l'ouverture) :

| Profil | Bouton | Réponse | Rückgängig |
|---|---|---|---|
| Lohn, 1440 et 390 | 5 fertige Löhne freigeben | 9,3 s et 9,2 s (sans mon lot 24,8 s) | 4,6 s et 4,9 s (sans mon lot : rien après 40 s) |
| Verwaltung, 1440 et 390 | 2 Personen den neuen Nachweis anfordern | 11,3 s et 11,2 s | 7,7 s |
| Verwaltung, 1440 et 390 | den Nachweis anfordern (une personne) | 9,7 s et 6,3 s | 3,3 s |

De Smart à la ville : Lohn, le grand bouton ouvre le dossier avec ses cas. Verwaltung : un cas de la semaine suivante s'ouvre après 66 s, mais la ville dit « steht dazu nichts Offenes » et n'a aucun bouton, alors que Smart propose « den Nachweis anfordern » (LOTS-VILLE).

## Troisième passage, 25.12., 04:29 (zug45 658b2bfa716 + c4/dossier-tuer-1225 @ 6f031b78936, clé `zwilling:dossier_1225` allumée au banc)

Le contrat : 17 sur 17. Deux essais entièrement verts, 7 et 8. Les mêmes chiffres à 1440 et à 390, sauf l'essai 1.

| N° | Essai | 1440 | 390 | Ce qui manque encore | Qui répare |
|---|---|---|---|---|---|
| 1 | Hin und zurück | 12/13 | 11/13 | une Schicht de la semaine suivante n'a pas le nom de sa Baustelle dans le panneau ; à 390, pas de bouton « Zurück zu Wily » | LOTS-VILLE ; JUMEAU-3 (390) |
| 2 | Ein Schritt weggelassen | 5/6 | 5/6 | le panneau ne dit pas quel pas est écarté (`schritteAus`) | LOTS-VILLE |
| 3 | Eine ältere Stadt | 4/7 | 4/7 | une ancienne page accuse le dossier sans l'ouvrir : le cas est perdu sans un mot | LOTS-VILLE |
| 4 | Eine Quelle fehlt | 5/8 | 5/8 | la page ne demande jamais `dossier-lesen` : toujours « Nicht geprüft », sans source, sans « Neu lesen » | LOTS-VILLE (la porte de SMART-2 est prête) |
| 5 | Zwei Gründe, ein Dienst | 4/7 | 4/7 | même cause que 4 | LOTS-VILLE |
| 6 | Das Recht ist weg | 3/4 | 3/4 | l'écran ne montre plus rien, mais le dossier de l'ancien profil reste dans la mémoire de l'onglet tant que personne ne le lit | SMART-1 |
| 7 | Der Plan hat sich geändert | 7/7 | 7/7 | rien | |
| 8 | Zweimal gedrückt | 8/8 | 8/8 | rien | |
| 9 | Bett oder Fahrt bricht ab | 4/8 | 4/8 | l'essai passe par la fenêtre « Person fehlt », où « Einsetzen und alles mitregeln » n'existe pas ; à rejouer par « Ein Ziel, drei Pläne » | Z4 (le chemin), puis SMART-4 |
| 10 | Nachgelesen am Tag danach | 3/5 | 3/5 | le lendemain, aucune trace « geprüft » avec l'heure, et rien ne dit « wieder offen » | SMART-3 |

Trouvé et réparé en route : « Im Zwilling ansehen » et « Probe starten » n'envoyaient que la maison à la ville, le panneau ne s'ouvrait jamais depuis l'app (6f031b78936).
Vu aussi : à 1440, « Verstehen » et « Entscheiden » se superposent aux titres de la bande ; « Zurück zu Jetzt und lösen » quitte le cas (LOTS-VILLE).
Corrigé dans le banc : le lieu unique demandé alors que le dossier en a plusieurs (1), le plan du jour pris pour le dossier (6), l'ancienne page gardée en main après la cloche (7).

**Premier passage : la base avant le dossier** (app 6e71d7b9b8f + page 8ba2884ee8d, zug43). Presque tout est rouge, c'est attendu : le concept n'est pas encore à l'écran. Un seul essai est vert, le 8.

| N° | Essai | 1440 | 390 | Ce qui manque | Fenêtre |
|---|---|---|---|---|---|
| 1 | Hin und zurück | 5/11 | 5/11 | le dossier n’arrive pas dans la ville (« Im Zwilling ansehen » ouvre le bâtiment Wochenplan) ; pas de bandeau « Probe » ; au retour la liste ouverte est refermée | SMART-1, LOTS-VILLE |
| 2 | Ein Schritt weggelassen | 3/6 | 3/6 | l’étape décochée se perd à l’aller et au retour | SMART-1, LOTS-VILLE, SMART-4 |
| 3 | Eine ältere Stadt | 2/7 | 2/7 | pas de « Gesamtansicht geöffnet », pas de « Fall wiederfinden » | LOTS-VILLE |
| 4 | Eine Quelle fehlt | 2/8 | 2/8 | pas de « Nicht geprüft », pas de source nommée, pas de « Neu lesen » | SMART-2 |
| 5 | Zwei Gründe, ein Dienst | 2/7 | 2/7 | pas de réponse « Gesperrt » ni de compte | SMART-2 |
| 6 | Das Recht ist weg | 1/4 | 1/4 | pas encore jouable sans dossier | SMART-1 |
| 7 | Der Plan hat sich geändert | 4/6 | 4/6 | rien n’est écrasé (bon), mais la ville dit « keinen eindeutigen Platz » au lieu de dire que le plan a changé, garde la ligne « Niemand eingeteilt » et son bouton, et ne recalcule pas | SMART-4 |
| 8 | Zweimal gedrückt | 8/8 | 8/8 | rien : trois appuis d’un coup, une seule personne, pas de message en double | SMART-4 |
| 9 | Bett oder Fahrt bricht ab | 5/8 | 5/8 | pas de « Einsetzen und alles mitregeln » ; la partie coupée n’est pas dite ; rien pour la rattraper | SMART-4, SMART-3 |
| 10 | Nachgelesen am Tag danach | 3/5 | 3/5 | le lendemain, aucune preuve « geprüft » avec l’heure ; si la personne est retirée, rien ne dit que le cas est rouvert | SMART-3 |

Des points verts dans un essai rouge ne prouvent pas le dossier : « la ville s'ouvre » était déjà vrai avant.

**Le contrat de SMART-1** (b690f2cafbd) : 16 points sur 17. Rouge : après « geprueft », le même problème revient, `dossierOeffnen` garde l'ancienne preuve et `dossierStand` rend encore « geprueft ».

## Rejouer
```
node scripts/dossier-1225/zehn.mjs --vertrag                      # le contrat seul, sans banc, une seconde
BANK_TMP=<dossier> node scripts/dossier-1225/zehn.mjs --dist <dist> --karte <clés.tsv> --aus <images> --alt <ancienne page de la ville> [--breite 390] [--nur 1,2]
```
Le banc reconnaît le dossier à sa forme dans sessionStorage, et l'écran aux mots de DOSSIER-SMART-1225.md. Si un mot change, le dire à Z4.

Mots attendus : « Probe · Keine Änderung am Plan », « nicht dabei » (ou « weggelassen »), « Gesamtansicht geöffnet », « Fall wiederfinden », « Nicht geprüft » + la source, « Neu lesen », « Gesperrt » + le nombre, « inzwischen » / « neu gerechnet », « Einsetzen und alles mitregeln », « noch einmal » / « nachholen », « besetzt 14:05 · geprüft », « wieder offen ».

Images : `dossier-zehn-1225/<essai>-<largeur>-<moment>.webp`.
