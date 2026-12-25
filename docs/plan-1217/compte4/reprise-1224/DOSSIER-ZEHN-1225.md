# Les dix essais du dossier (Z4, 25.12.2026)

Banc : `scripts/dossier-1225/zehn.mjs`, branche `c4/dossier-zehn-1225` @ ad86aa2fa112c300a3aa4644d667fbc0d1e6322f. Il appuie sur les vrais boutons de l'app montée (monde inventé) et relit la base.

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
