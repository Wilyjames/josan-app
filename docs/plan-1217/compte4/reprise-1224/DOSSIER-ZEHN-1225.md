# Les dix essais du dossier (Z4, 25.12.2026)

Banc : `scripts/dossier-1225/zehn.mjs`, branche `c4/dossier-zehn-1225` @ 11a93eac0190d8540525b5469c0e776390c3388b. Il appuie sur les vrais boutons de l'app montée (monde inventé) et relit la base.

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
