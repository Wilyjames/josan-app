# RECETTE : reprise dans l'autre compte (24.12.2026, 10:05)

## Mission
Rejouer les corrections des autres et tenir le total. En ce moment, ordre du Chef passé par COORD4 : retrouver tout ce qui a bougé sur les écrans depuis le 22.12. (a638160e5ba) et l'envoyer à la fenêtre concernée. But : ne plus rien avoir de perdu sans un ordre du Chef. RECETTE n'écrit pas de correction de l'app, sauf demande de COORD4 ; elle ne pose rien et n'allume aucune clé. Règles : `compte4/AUFTRAG-APP-ENTIERE-1223.md`, `compte4/MANDAT-FENETRES.md`.

## Branches poussées
| Branche | sha | Quoi |
|---|---|---|
| c4/app-recette-1223 | 65017ad0aad | Les outils. `scripts/recette-c4-1223/ecrans-1224/` : cartes de clés, relevés du 22.12. et de la file de 09:29, et les scripts de travail |
| c4/ein-block-spaeter-1224 | 05436c62443 | R38, fini, 18 essais sur 18 verts. Dans « À poser ». Seulement utile avec `seite:ein_block_1224`, éteinte |
| c4/recette-bancs-app-1224 | 01c22fbd776 | Trois bancs du 15.12. réparés, 62 sur 62. Dans « À poser ». Ils restent dans les listes d'exclusion |

## Fini
- **Compte des écrans** (petit monde, 1440 et 390, 16 profils) : 731 éléments sur h108, **267 avec coord2/probe-reihe-0929**. Tout est dans `prets/ECRANS-RECETTE.md`.
- Les 64 « parti ou autre mot » relus un par un : une seule chose cachée, « Heute zuerst » sur la Lage.
- Liens, cloches, recherche, Kunden, WhatsApp, Verlauf : mesurés sur h108, à 1440.

## Envoyé aux fenêtres, pas encore revérifié
| Fenêtre | Quoi |
|---|---|
| S5 | Lage : remettre l'ordre du 22.12. ; « Heute zuerst » / « Dein Tag » visible sans clic ; « Tagesplan öffnen » (Teamleiter, Einsatzleitung) mène à la Tagesübersicht au lieu du Wochenplan. 6e7cee5b3f4 est dans probe-reihe-0953 : à mesurer |
| A5 | Stundenlöhne au téléphone : table avec en-tête ; Lohn (automatisch) à 1440 : PDF, Excel, CSV, DATEV à leur place (1.119 px, pas 2.135) |
| A4 ou Z4 | Material au téléphone : table avec en-tête (5fa87d79443 en a fait des cartes) |
| S2 | Unterkunft (Verträge & Zahlungen, Bedarf) au téléphone : tables avec en-tête ; Planung nach Vertrag : son en-tête |
| A4 | Fuhrpark : ceea9d6525e (h168) le remet, à mesurer |
| S1 | R39, à lui envoyer : une Baustelle trouvée par la recherche s'ouvre sur sa semaine la plus ancienne (`baustellenIndex`, src/lib/globalSuche.js). Déjà ainsi le 22.12. |

Décision de COORD4 pour le téléphone : exactement comme le 22.12., table là où c'était une table, avec son en-tête.

## À moitié fait
- **Suite d'essais entière sur probe-reihe-0929**, demandée par COORD2 : arrêtée après une vingtaine de minutes. **Aucun résultat** : la liste des rouges ne s'écrit qu'à la fin. Ne rien en conclure.
- Monde rempli et monde vide : l'outil est prêt (`--welt gross`, `--welt leer`), essayé sur une seule page. Aucun compte fait.
- probe-reihe-0953 (c0ccec986cb) : construite, pas mesurée. Elle contient 64b8b2af3c1, ceea9d6525e, fe28966acf6, 6e7cee5b3f4 ; pas 27031d035f8 (h138) ni 5bcff9c0115 (Zahlen-Cockpit).

## Prochain pas exact
1. Prendre la réunion la plus neuve de COORD2 (0953 ou après), un arbre à part, puis `node bauen.mjs <arbre> <dist>`.
2. Construire de même a638160e5ba (l'ancienne version).
3. `BANK_TMP=<dossier> node inventar.mjs --arbre <arbre neuf> --dist <dist neuf> --karte ecrans-1224/KARTE-Z2.tsv --aus <sortie> --teile 3 --breiten 390,1440 --welt klein` (12 minutes et plus). **Refaire aussi l'ancienne**, avec son dist et `KARTE-2212b.tsv` : son relevé gardé date d'avant la correction de l'outil.
4. `inventar-vergleich.py <avant> <après> z.md`, puis `mkdoc2.py z.md.json` (changer `S=` en tête du script ; il lit `alt.json`). Relire à la main : plus de la moitié sont des mots changés.
5. Même chose avec `--welt gross`, puis `leer`.
6. Suite entière, puis chaque fichier rouge rejoué sur la version en ligne : seulement les rouges nouveaux à COORD2.
7. Liens à 390 (`links.mjs`), puis chaque sha annoncé par les fenêtres.

## Pièges
- Toujours donner `--karte`. Sans elle, le banc prend une vieille carte de clés.
- Carte du 22.12. : celle sans `concept:v2_erstes_bild_1219`, sinon 12 profils ne s'ouvrent pas sur la Lage.
- `KARTE-Z2.tsv` : clés de production de ce matin, `stammdaten:wie_vorher_1224` allumée ; éteintes : les trois clés de ce matin et `ma:platz_1223`, `ressourcen:platz_1223`. À remettre à jour avec la production.
- La Steuerung de la direction ne se dessine que quand on descend jusqu'à elle. Les Planungs-Fälle n'apparaissent qu'après l'ouverture du Wochenplan. Ce ne sont pas des pertes.
- Une copie de travail fait environ 4 Go : surveiller le disque.
- Playwright : `executablePath: /opt/pw-browsers/chromium` pour les bancs avec navigateur.
- Deux grandes séries de tests jamais en même temps.

- **L'« avant » du 22.12. est juste ici.** La carte `KARTE-2212b.tsv` a bien les 384 clés « ein » et aucune valeur « autre ». Comparée à `controle/CLES-AVANT-1222-CORRIGE.tsv` : 1 clé différente sur 2.247, `concept:v2_erstes_bild_1219`, éteinte exprès pour ouvrir sur la Lage. Le compte 731 → 267 ne change donc pas à cause de cette erreur.
- « Als entschieden markieren » (Unbestätigt) existe toujours. Pour le voir : profil Geschäftsführung, ouvrir d'abord Wochenplan, Koordination et Durchführung, puis Unbestätigt, avec une personne malade et déjà confirmée. Pas une perte.
- Z5 propose de partager la suite d'essais sur probe-reihe-0945, référence 24770a4dcf7 : Z5 prend src/modules, RECETTE src/__tests__ et src/lib. Pas commencé, à cause de l'arrêt.

- A5, réponse de 10:08 : Stundenlöhne en table à 390, pas commencé. Lohn (automatisch) : cause = le Prüfassistent, plus long ; lot 1589e9bfa6f (c4/lohn-ablage-monat-1224), le mois commence à 1.347 px à 1440 (22.12. : 1.119). Pas réuni avec la production, pas mesuré par RECETTE.

## J'attends
- De S5, A5, A4/Z4, S2 : leurs sha. De COORD2 : une réunion avec h138 et le Zahlen-Cockpit.

## Jamais vérifié
Un vrai téléphone, la production elle-même, les Edge Functions et les mails, la vitesse réelle, R26 et R36.
