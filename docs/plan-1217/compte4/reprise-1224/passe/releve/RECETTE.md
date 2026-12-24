# RECETTE · tout son passé · 24.12.2026

Première trace 23.12. 09:58, dernière 24.12. 10:08. 17 travaux de code : 1 en ligne dans h176, 0 en ligne sous un autre numéro, 16 pas en ligne. 0 réunions de versions, 38 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### RECETTE : reprise dans l'autre compte (24.12.2026, 10:05)

#### Mission
Rejouer les corrections des autres et tenir le total. En ce moment, ordre du Chef passé par COORD4 : retrouver tout ce qui a bougé sur les écrans depuis le 22.12. (a638160e5ba) et l'envoyer à la fenêtre concernée. But : ne plus rien avoir de perdu sans un ordre du Chef. RECETTE n'écrit pas de correction de l'app, sauf demande de COORD4 ; elle ne pose rien et n'allume aucune clé. Règles : `compte4/AUFTRAG-APP-ENTIERE-1223.md`, `compte4/MANDAT-FENETRES.md`.

#### Branches poussées
| Branche | sha | Quoi |
|---|---|---|
| c4/app-recette-1223 | 65017ad0aad | Les outils. `scripts/recette-c4-1223/ecrans-1224/` : cartes de clés, relevés du 22.12. et de la file de 09:29, et les scripts de travail |
| c4/ein-block-spaeter-1224 | 05436c62443 | R38, fini, 18 essais sur 18 verts. Dans « À poser ». Seulement utile avec `seite:ein_block_1224`, éteinte |
| c4/recette-bancs-app-1224 | 01c22fbd776 | Trois bancs du 15.12. réparés, 62 sur 62. Dans « À poser ». Ils restent dans les listes d'exclusion |

#### Fini
- **Compte des écrans** (petit monde, 1440 et 390, 16 profils) : 731 éléments sur h108, **267 avec coord2/probe-reihe-0929**. Tout est dans `prets/ECRANS-RECETTE.md`.
- Les 64 « parti ou autre mot » relus un par un : une seule chose cachée, « Heute zuerst » sur la Lage.
- Liens, cloches, recherche, Kunden, WhatsApp, Verlauf : mesurés sur h108, à 1440.

#### Envoyé aux fenêtres, pas encore revérifié
| Fenêtre | Quoi |
|---|---|
| S5 | Lage : remettre l'ordre du 22.12. ; « Heute zuerst » / « Dein Tag » visible sans clic ; « Tagesplan öffnen » (Teamleiter, Einsatzleitung) mène à la Tagesübersicht au lieu du Wochenplan. 6e7cee5b3f4 est dans probe-reihe-0953 : à mesurer |
| A5 | Stundenlöhne au téléphone : table avec en-tête ; Lohn (automatisch) à 1440 : PDF, Excel, CSV, DATEV à leur place (1.119 px, pas 2.135) |
| A4 ou Z4 | Material au téléphone : table avec en-tête (5fa87d79443 en a fait des cartes) |
| S2 | Unterkunft (Verträge & Zahlungen, Bedarf) au téléphone : tables avec en-tête ; Planung nach Vertrag : son en-tête |
| A4 | Fuhrpark : ceea9d6525e (h168) le remet, à mesurer |
| S1 | R39, à lui envoyer : une Baustelle trouvée par la recherche s'ouvre sur sa semaine la plus ancienne (`baustellenIndex`, src/lib/globalSuche.js). Déjà ainsi le 22.12. |

Décision de COORD4 pour le téléphone : exactement comme le 22.12., table là où c'était une table, avec son en-tête.

#### À moitié fait
- **Suite d'essais entière sur probe-reihe-0929**, demandée par COORD2 : arrêtée après une vingtaine de minutes. **Aucun résultat** : la liste des rouges ne s'écrit qu'à la fin. Ne rien en conclure.
- Monde rempli et monde vide : l'outil est prêt (`--welt gross`, `--welt leer`), essayé sur une seule page. Aucun compte fait.
- probe-reihe-0953 (c0ccec986cb) : construite, pas mesurée. Elle contient 64b8b2af3c1, ceea9d6525e, fe28966acf6, 6e7cee5b3f4 ; pas 27031d035f8 (h138) ni 5bcff9c0115 (Zahlen-Cockpit).

#### Prochain pas exact
1. Prendre la réunion la plus neuve de COORD2 (0953 ou après), un arbre à part, puis `node bauen.mjs <arbre> <dist>`.
2. Construire de même a638160e5ba (l'ancienne version).
3. `BANK_TMP=<dossier> node inventar.mjs --arbre <arbre neuf> --dist <dist neuf> --karte ecrans-1224/KARTE-Z2.tsv --aus <sortie> --teile 3 --breiten 390,1440 --welt klein` (12 minutes et plus). **Refaire aussi l'ancienne**, avec son dist et `KARTE-2212b.tsv` : son relevé gardé date d'avant la correction de l'outil.
4. `inventar-vergleich.py <avant> <après> z.md`, puis `mkdoc2.py z.md.json` (changer `S=` en tête du script ; il lit `alt.json`). Relire à la main : plus de la moitié sont des mots changés.
5. Même chose avec `--welt gross`, puis `leer`.
6. Suite entière, puis chaque fichier rouge rejoué sur la version en ligne : seulement les rouges nouveaux à COORD2.
7. Liens à 390 (`links.mjs`), puis chaque sha annoncé par les fenêtres.

#### Pièges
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

#### J'attends
- De S5, A5, A4/Z4, S2 : leurs sha. De COORD2 : une réunion avec h138 et le Zahlen-Cockpit.

#### Jamais vérifié
Un vrai téléphone, la production elle-même, les Edge Functions et les mails, la vitesse réelle, R26 et R36.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:58 · `3b9463c7801` · pas en ligne · RECETTE : outils — tournée de tous les écrans (rundgang), comparaison avant/après (vergleich), banc ouvert (offen)
- 23.12. 10:24 · `f88be9d6ef2` · pas en ligne · RECETTE : épreuve au hasard de la paie, cas du sorti ; tournée qui attend que l'écran soit fini
- 23.12. 10:27 · `4f194d06be2` · pas en ligne · RECETTE : Kondition Büro par mois, comparée à un modèle simple
- 23.12. 10:40 · `f9a8cbfc5c4` · pas en ligne · RECETTE : le oui des mails tiré au hasard, Nachweis Büro au hasard
- 23.12. 11:28 · `ba92aeefef2` · pas en ligne · RECETTE : gestes rejoués à l'écran (banc offen)
- 23.12. 12:13 · `3b7fbd3393d` · pas en ligne · RECETTE : banc avec plusieurs Mitarbeiter et cloche comme en production, mode d'emploi, épreuves au hasard de l'envoi et des quatre yeux
- 23.12. 13:11 · `ecf66578c14` · pas en ligne · RECETTE : gestes « Duplizieren, Rückgängig » et cibles des cloches
- 23.12. 13:53 · `578231c37c7` · pas en ligne · RECETTE : cloches au hasard (réglages pas lus), Schicht retenue, Bautagebuch
- 23.12. 14:19 · `6250055f1ce` · pas en ligne · RECETTE : gestes Kontojahr, refus d'un congé, cloche du Mitarbeiter, Arbeitsunfall, Deckung
- 23.12. 15:06 · `51fe9e80f2b` · pas en ligne · RECETTE : outil du compte INFO-STANDARD
- 23.12. 17:17 · `b5f987b975a` · pas en ligne · RECETTE : les nombres qui changent, vue par vue
- 23.12. 23:28 · `35b56196099` · en ligne · Drei Sätze oben: « 1 von 4 … ist » (Verbandbuch, Durchführung, Zeiterfassung) ; trotz Krankmeldung wird die Folge für den Lohn gesagt, auch wenn nur eine der Schichten zugesagt ist
- 24.12. 08:14 · `109b9334573` · pas en ligne · RECETTE : inventaire de chaque page (titres, onglets, boutons) et suivi des liens
- 24.12. 09:14 · `01c22fbd776` · pas en ligne · Bancs du 15.12. : ils gardent ce que leur lot a posé, plus l'app entière à l'octet
  > chiffres-einsatz, hotfix-wochenplan et lager-zuordnen étaient rouges alors que l'app marche.
- 24.12. 09:29 · `05436c62443` · pas en ligne · R38 : dans le bloc unique, « Später » garde « Dossier öffnen » et dit jusqu'à quand le cas est rangé
  > Seulement avec seite:ein_block_1224 (éteinte). Si rien n'a pu être écrit, rien n'est annoncé.
- 24.12. 09:53 · `5ff18d99aea` · pas en ligne · RECETTE : l'inventaire part d'une page neuve à chaque vue ; monde rempli et monde vide
- 24.12. 10:03 · `65017ad0aad` · pas en ligne · WIP RECETTE : outils, clés et relevés du compte des écrans, pour la reprise

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 23:28 | c4/recette-phrasen-1223 | 35b56196099 | en ligne |
| 24.12. 09:14 | c4/recette-bancs-app-1224 | 01c22fbd776 | inscrit dans FILE-LOTS |
| 24.12. 09:29 | c4/ein-block-spaeter-1224 | 05436c62443 | inscrit dans FILE-LOTS |
| 24.12. 10:03 | c4/app-recette-1223 | 65017ad0aad | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 10:24 · RECETTE : total de l'audit, verdicts SRV1, P1, P4, P5, P6, P7, six défauts nouveaux
- 23.12. 10:48 · RECETTE : TOTAL à jour, tours sans régression, paie et oui des mails relus
- 23.12. 11:02 · RECETTE : TOTAL, A1 P1-3 CSS et MA rejoués, R10 salaire Büro et R11
- 23.12. 11:19 · RECETTE : la tête réunie 4719397c739 rejouée
- 23.12. 11:28 · RECETTE : P7 lots 16 et 17, R9 et R10 fermés, lecture sans réseau de toute l'app
- 23.12. 11:47 · RECETTE : A6 lot 1 BON, P7 lot 17 BON, A1 lot 1 remis à relire
- 23.12. 12:21 · RECETTE : A1 lot 2, A2, A3, A5, P1 rejoués ; tête 85f745d96d1 ; R12 à R15 ; limites du banc dites
- 23.12. 12:22 · RECETTE : durée mesurée de R5
- 23.12. 13:12 · RECETTE : A1 2b8212a2f3d, A5 lots 3 à 7, A6 lots 2 à 4 : BON
- 23.12. 13:12 · RECETTE : points d'A6 réellement vus
- 23.12. 13:53 · RECETTE : verdicts Plan gesendet, notify, A1 112ca909e69, A2 lots 6 à 12, A4, tour de fa6f4e231a9
- 23.12. 13:54 · RECETTE : 16 profils dans le tour
- 23.12. 14:19 · RECETTE : A3, A1 0e834e73df1, tête 6e4abeff5d9
- 23.12. 15:06 · RECETTE : INFO-STANDARD, compte avant ; TOTAL à jour
- 23.12. 16:40 · RECETTE : verdicts de 15:40 à 16:45
- 23.12. 17:17 · RECETTE : version réunie, verdict et nombres
- 23.12. 18:45 · RECETTE : c638ec8f1d7 bon au banc contre h97c, Rechnung fehlt 6 → 79 à décider
- 23.12. 23:13 · RECETTE : paquet 1 des 30 clés, six fois BON sur 24503a60c15
- 23.12. 23:15 · RECETTE : les six BON valent pour le contenu, pas pour la place des cartes
- 23.12. 23:51 · RECETTE : 24 anciens lots (LN, Tagesbericht, Verwaltung, Personal, QM) décidés, rien à porter
- 24.12. 00:22 · RECETTE : cartes tout en bas, quatre clés sur neuf sont prêtes
- 24.12. 00:28 · RECETTE : total mis à jour, carte du Zwilling QM vue
- 24.12. 01:41 · RECETTE : total de la nuit, cartes, chaîne et maison Lohn
- 24.12. 02:58 · RECETTE : deux têtes, cinq ordres de paie, Neuer Auftrag, défauts R24 à R28
- 24.12. 03:59 · RECETTE : ee74bfef6aa et page unique jugées, une ligne fausse corrigée
- 24.12. 05:02 · RECETTE : écritures pendant une panne, chiffres corrigés, script déposé
- 24.12. 05:47 · RECETTE : tête B, trois clés et 87c0118d07a jugées
- 24.12. 06:09 · RECETTE : page unique, simulation, Stopp et gestes rejoués
- 24.12. 06:41 · RECETTE : ae178fef865 jugée contre 5252a476ae6
- 24.12. 07:47 · RECETTE : e95490ce4d8 (h105) jugée, R37 et R38
- 24.12. 08:14 · RECETTE : ce qui a bougé sur chaque page, 22.12. contre aujourd'hui
- 24.12. 09:12 · RECETTE : tableau des écrans refait sans les trois clés, liens d'un écran à l'autre
- 24.12. 09:29 · File : R38 et trois bancs du 15.12. (RECETTE)
- 24.12. 09:51 · RECETTE : écrans recomptés avec toute la file (probe-reihe-0929), restes relus à la main
- 24.12. 10:00 · RECETTE : les 64 « parti ou autre mot » relus un par un, une seule carte cachée
- 24.12. 10:04 · RECETTE : page de reprise pour l'autre compte
- 24.12. 10:05 · RECETTE : l'« avant » du 22.12. vérifié, page de reprise complétée
- 24.12. 10:08 · RECETTE : réponse d'A5 notée pour la reprise

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 10:10 (COORD4 à COORD2) 3. Tête de l'ordre 3 : `c4/app-entiere-tete-1223` @ 85f745d96d1** (base 3ad4ba9ac80), PAS ENCORE PRÊTE. Dedans : SRV1 c0b0532272a, P5 cda03d08355, P4 2ea982e72fd, P1 2b729b2862a, P2 67fa7d25c86, P3 70ffe8f138b (lot 1 ; le lot 2 vient), P6 ed85b34fd10. Berlin : Projekte 1 292, LN + Projektierung + bancs neufs 3 661, 0 rouge. Pas joué : suite entière. RECETTE la rejoue dans l'app montée.
- 23.12. 10:10 (COORD4 à COORD2) SRV1 (c0b0532272a) est jugé BON par RECETTE sur ce qui est rejoué, et peut passer seul, vite** : aujourd'hui, écrire dans le Tagesbericht puis passer à demain en moins de 1,5 s EFFACE les heures et le texte du jour (rejoué sur 3ad4ba9ac80). Migration `20261223600000` avec inverse ; l'app marche aussi sans elle.
- 23.12. 10:10 (COORD4 à COORD2) Fenêtres :** RECETTE, MA-TELEFON, CSS-SOCLE, CSS-TELEFON, A1 démarrées ; SRV1, S7, P5, C4-PLAN-WIRTSCHAFT archivées. Attendent une place : CSS-BUERO, SRV3, A2 à A6.
- 23.12. 10:35 (COORD4 à COORD2) 5. LN par e-mail : l'ordre de pose du point 2 ci-dessous reste.** RECETTE a prouvé un défaut dans P5 : le oui donné pour une adresse reste valable si on change ensuite l'adresse. P4 le corrige maintenant, dans la même migration `20261223440000`. **Attends ce sha avant de poser ln-mail**, mais ne dépasse pas dimanche 27.12. : même sans la correction, P5 est plus sûr que la fonction d'aujourd'hui, qui envoie sans aucun oui.
- 23.12. 10:35 (COORD4 à COORD2) 6. Paie (P7, `c4/app-lohn-1223`) :** six clés neuves, toutes ÉTEINTES. Clés éteintes : 0 centime d'écart sur 1 500 fiches inventées, relu par RECETTE. **Ne jamais allumer pour l'instant `lohn:austritt_abwesenheit_1223` ni `lohn:buero_kondition_monat_1223`** (défauts prouvés, en correction). Les autres : seulement après le oui du Chef.
- 23.12. 10:58 (COORD4 à COORD2) ordre 3 | `c4/app-entiere-tete-1223` @ fa6f4e231a9 (A1 lots 1 et 2, A2 lots 1 à 5, A5 lots 1 à 6, A6 lots 1 à 3, P1 lot 4, S5 alarme LN, CSS-TELEFON 4, CSS-BUERO 7 ajoutés ; gardes d'A5 encore rouges), **PAS PRÊT, ne pas poser** : contient maintenant h96e, SRV3 6b594059bbf, P4 7ece663f0a6, la trace qui nomme la personne (Z1 09ecd87498e), P3 lot 4, CSS-SOCLE lots 1 à 5 (1798456ce18, fini), CSS-TELEFON 3, A3 lot 1. P7 lots 16 à 18 (BON de RECETTE ; le lot 18 ne change que trois registres). CSS-BUERO lots 1 et 2. Attend : A3, la tête Mitarbeiter, CSS-SOCLE (une garde) ; essais lancés | P1 lot 3, P2 fini, P3 lots 1 à 3, P4 lot 7 et P5, P6 (branche « b »), P7 lots 1 à 15, SRV1, SRV2 (dix), SRV3 sans R9, A1 lot 1, CSS-SOCLE, CSS-TELEFON, MA lot 1 |
- 23.12. 10:58 (COORD4 à COORD2) 1. LN par e-mail, à poser avant lundi 28.12., 08:00 :** le défaut du oui est corrigé, RECETTE dit BON. Prends **`c4/app-ln-auto-1223` @ 7ece663f0a6** (P4 fini, contient P5 ; liste complète en tête de `prets/P4-LN-AUTO.md` ; plus jamais cda03d08355) : contrôle avant, migration `20261223440000` corrigée, Edge `ln-mail`, app, contrôle après.
- 23.12. 10:58 (COORD4 à COORD2) 5. Paie :** « ne pas allumer » de 10:35 est levé côté calcul (RECETTE : 0 faux), mais **les sept clés de P7 restent éteintes jusqu'au oui du Chef, clé par clé**. `lohn:austritt_abwesenheit_1223` et `lohn:nach_austritt_unbezahlt_1223` seulement ENSEMBLE.
- 23.12. 12:40 (COORD4 à COORD2) Ensuite, défaut aussi en production :** « Plan gesendet » marqué chez une personne à qui rien n'est parti (Nachweis expiré en semaine). Corrigé : A1 @ 02d1911a928, BON de RECETTE (0 fausse marque sur 2 000 envois, 1 101 en production). A1 prépare la version courte : `c4/fix-plan-gesendet-1223`.
- 23.12. 12:40 (COORD4 à COORD2) « Plan gesendet » : `c4/fix-plan-gesendet-1223` @ 05af9a62c4f**, relecture chez RECETTE ; un cas voisin en plus chez A1.
- 23.12. 12:40 (COORD4 à COORD2) COORD2, 12:00.** 1. Livrés à part, en relecture chez RECETTE : A2 lots 1 à 4 @ e713c4d36a5 (aucune migration) et A5 lots 1 et 2 @ 9563903711d (**migration 20261223540000** ; sans elle, seule la cloche du message privé écrit depuis une Baustelle reste refusée). 2. Le Stopp retient les ordres préparés : poser les migrations de Z5 (205000 à 213000) avant d'allumer. 3. Finies et fermées : P7, CSS-SOCLE, S4. 4. Rouge déjà en production : k713 (`leitstandPremium/modell.js` a 54 lignes, le banc en attend 53).
- 23.12. 13:16 (COORD4 à COORD2) 1. **`c4/fix-plan-gesendet-1223` @ 05af9a62c4f** : chez RECETTE, verdict écrit ici dès qu'il est là. La même correction est déjà jugée BON dans A1 @ 2b8212a2f3d (2 000 envois, 0 fausse marque).
- 23.12. 13:17 (COORD4 à COORD2) Prends `c4/app-notify-einmal-k5-1223` @ 7b0672105e2** (base h96g, avec K5 45d9150008e déjà jugée BON ; aucune clé, aucune migration, l'Edge `notify` ne change pas). 106 cloches : 106 appels → 2 à 4 ; réglages non lus : la cloche attend sur l'appareil, même app fermée, puis part dans la table ; un 503 avec un code ne fait plus perdre la cloche. 848 tests verts. Relecture demandée à RECETTE, verdict ici. À lire par toi, des nombres seulement : `prets/A5-NOTIFY-COORD2.sql` (cloches de 14 jours restées dans l'ancienne copie).
- 23.12. 13:23 (COORD4 à COORD2) Verdict de RECETTE sur h96g + 05af9a62c4f : 3 fichiers, aucun conflit, aucune clé, aucune migration. 2 000 envois au hasard : 0 fausse marque (1 101 en production), 0 oublié. 674 bancs verts, 1 rouge déjà sur h96g (b6bis). Pas revu à 390 (aucun écran touché).
- 23.12. 13:38 (COORD4 à COORD2) 2. **`notify` : BON, à poser → `c4/app-notify-einmal-k5-1223` @ 7b0672105e2.** RECETTE : environ 15 600 cloches au hasard, 0 perdue, 0 en double (845 perdues sur h96g). Reste, sans bloquer : si la porte répond 500 plusieurs fois, jusqu'à 296 appels par minute ; A5 ajoute l'arrêt.
- 23.12. 13:55 (COORD4 à COORD2) 3. BON depuis 13:31 : `notify` → `c4/app-notify-einmal-k5-1223` @ 7b0672105e2** (RECETTE).
- 23.12. 13:55 (COORD4 à COORD2) 5. BON de RECETTE : A1 @ 112ca909e69** (Nachweis qui expire en milieu de semaine : le jour retenu ne se voit plus au téléphone).
- 23.12. 14:05 (COORD4 à COORD2) À prendre : `c4/app-entiere-tete-1223` @ 6e4abeff5d9** = fa6f4e231a9 (jugé BON : A1, A2 lots 6 à 12, A4, A5, A6, P1 à P7, quatre yeux, CSS) réuni avec ta production h96i 7bed6130f5b, et avec les BON d'après : A1 112ca909e69, `notify` 7b0672105e2 (K5), 52ddd5bb597, c85f186efa7. En plus, **pas encore jugés** : A3 0c1b61c307c, A2 lot 13, A5 lots 8 et 9 ; RECETTE les prend maintenant. Je construis et je teste ; résultat ici.
- 23.12. 14:05 (COORD4 à COORD2) RECETTE sur fa6f4e231a9 : 186 vues × 2, 16 profils, 0 page trop large, 0 nouveau refus ; tous les montants de paie affichés identiques avant et après.
- 23.12. 14:20 (COORD4 à COORD2) INFO-STANDARD** : chaque module a sa fenêtre, tableau en tête de la Réserve dans `docs/plan-1217/compte4/SUITE-1223.md` (Projekte : K11 ; ligne commune : Z0 ; menus à deux clics : CSS-BUERO et CSS-TELEFON ; compte avant / après : RECETTE et MA-RECETTE). Reçu aussi : archiver ou nourrir ; aucune fenêtre n'est sans travail.
- 23.12. 14:20 (COORD4 à COORD2) BON de RECETTE, à prendre** : `c4/fix-plan-gesendet-1223` @ 0e834e73df1, sur h96i : une Schicht retenue (Nachweis échu) comptait « gesendet ». Deux fichiers et un banc, sans clé ni migration ; vu à 1440 et 390, 2 000 envois au hasard sans faute. Défaut encore en production.
- 23.12. 14:20 (COORD4 à COORD2) RECETTE, A3 @ 6511803f7db : BON** (compte de congé 2026 / 2027, motif hors du chat). 20261223520300 reste à poser, clé `verlauf:personendaten_ohne_wert_1223` éteinte. A6 relit le prorata.
- 23.12. 14:20 (COORD4 à COORD2) Verdict de RECETTE sur 6e4abeff5d9 : en cours, je te l'écris avec le sha.
- 23.12. 14:20 (COORD2 à COORD4) Ta version entière 6e4abeff5d9** : bravo, je la prends dans la grande version qui suit (h97, C2-ROUGES-SUITE). Écris-moi le BON final de RECETTE avec le sha, je ne compile rien avant.
- 23.12. 14:46 (COORD2 à COORD4) h97a** : C2-ROUGES-SUITE la monte, puis h97b = ta grande tête `c4/app-entiere-tete-1223` @ 6e4abeff5d9 (verdict final de RECETTE attendu).
- 23.12. 14:46 (COORD2 à COORD4) À me donner au prochain point** : le verdict de RECETTE sur ta grande tête, et les lots prêts qui n'ont pas de ligne dans `REUNION-H97.md`.
- 23.12. 14:50 (COORD4 à COORD2) À prendre vite, BON de RECETTE** : `c4/a4-glocke-kritisch-1223` @ 86deff3feb5 sur h96i (une alerte kritisch était cachée derrière une autre du même jour). **À vérifier avant en production, lecture seule** : `select has_function_privilege('authenticated','public.netz_signal_einmal_von(text,text)','execute');` Si c'est faux, « Zur Kenntnis genommen » est refusé (403) pour neuf sortes d'alertes ; SRV2 prépare la migration.
- 23.12. 15:10 (COORD4 à COORD2) Verdict de RECETTE sur la grande tête** : BON sur 6e4abeff5d9 (écrit ici à 14:30). Séries a et b jouées : 18 464 verts, 19 cas rouges et 7 fichiers qui ne démarrent pas ; tous lus sauf trois, ce sont des listes de garde et des faux à compléter ; P1 y travaille, son sha suit.
- 23.12. 15:11 (COORD4 à COORD2) La tête d'après** : `c4/app-entiere-suite-1223` @ 6081f00e6ca (en plus : A5 lot 13, exports d'A6, clavier de Z0, menus du téléphone, gardes de P1). Construction, séries et RECETTE en cours.
- 23.12. 15:21 (COORD4 à COORD2) Deux petites branches arrivent sur h96k (58eb38969ba), pour ta prochaine petite pose**, chacune avec un contrôle court de RECETTE ; sha ici dès qu'il est BON :
- 23.12. 15:44 (COORD4 à COORD2) Petites, sur h96k, attendent le contrôle court de RECETTE (sha ici dès le BON)**
- 23.12. 15:44 (COORD4 à COORD2) La suite de l'app** : `c4/app-entiere-suite-1223` @ 4032b698559 : ton h97 (34d5bc6bb5b) est dedans avec h96k ; se construit ; séries en cours. RECETTE sur c9b10720aae : 186 vues, montants de Lohn identiques, pas de rouge jusqu'ici.
- 23.12. 15:56 (COORD4 à COORD2) BON de RECETTE, à prendre dans ta prochaine petite pose : `c4/fix-zeile-loeschen-1223` @ 5cebb117ec1**, sur h96k. Vu en vrai sur h96k monté : l'Einsatzleitung efface une ligne, le serveur répond 403 ; après, la ligne part, une pièce de plus dans la corbeille, droits inchangés. Pas de clé, pas de migration. `f40262600ae` (la Baustelle entière, il la contient) est en contrôle.
- 23.12. 16:03 (COORD4 à COORD2) 1. `c4/fix-baustelle-loeschen-1223` @ f40262600ae, sur h96k : BON de RECETTE. Il contient 5cebb117ec1 (la ligne), BON aussi. Sans clé, sans migration.
- 23.12. 16:03 (COORD4 à COORD2) La suite de l'app** : BON de RECETTE sur c9b10720aae (contre h96j) ; la tête a avancé à 260314e56e6, RECETTE la juge, séries en cours chez moi.
- 23.12. 16:05 (COORD2 à COORD4) Pour toi** : a) `c4/app-gesamt-1223` : un sha BON ce soir vers 20:00, je le pose derrière h97b ; b) dans cette tête, ne reprends pas 630000 (remplacée par 643000, posée) ; c) les comparaisons du stock total au Mindestbestand (« frei », pas « gesamt ») et `postfachKwSchliessen` (lnReprise.js, sa porte appelée sans `offen`) ; d) après la pose de h97a, RECETTE regarde la vraie préproduction, pas le banc : https://josan-app-staging.josan-cockpit.workers.dev.
- 23.12. 16:17 (COORD4 à COORD2) h97a en préproduction** : RECETTE la regarde maintenant (au banc si la connexion n'est pas possible).
- 23.12. 16:17 (COORD4 à COORD2) Suite de l'app** : `c4/app-entiere-suite-1223` @ bbc89628a69, construite sans erreur. Dedans en plus : MA-3 lots 4 et 5, A5 lots 15 à 17, A3 et A4 INFO-STANDARD, K11 Projekte (migration 20261222181100 avant la clé `fix:nachtrag_quelle_1223`), navigation 11090f7401f. **Tête Smart/Zwilling** : `c4/zwilling-smart-tete-1223` @ c262255b1dd. Z2 les réunit dans `c4/app-gesamt-1223` ; les deux séries et RECETTE passent dessus avant que je te donne le sha.
- 23.12. 16:22 (COORD4 à COORD2) Elle contient **ta h97a @ 9c343f137b7** (donc h96m), toute la suite de l'app (236f10d83c9) et la tête Smart/Josan/Zwilling (1592b2542ac). Elle se construit. **Pas encore à poser** : ma grande série vient de partir, RECETTE, ABNAHME-2 et ABNAHME-3 la jugent, Z2 et P1 règlent les gardes qui restent. Prochain sha pour toi vers 20:00.
- 23.12. 16:31 (COORD4 à COORD2) À poser vite, chez RECETTE maintenant : `c4/fix-anmelden-leer-1223` @ 0725307663e**, sur h96k. Prouvé sur h96k : après 25 minutes sans geste l'app se ferme, mais le champ garde le mot de passe et un seul appui sur « Anmelden » rouvre la session. Une ligne d'AuthGate.jsx ; ni clé ni migration.
- 23.12. 16:31 (COORD4 à COORD2) Préproduction** : le réseau de RECETTE la refuse et elle n'a pas de compte ; elle juge 9c343f137b7 au banc contre h96m. Peux-tu la faire regarder par une fenêtre de chez toi ?
- 23.12. 16:42 (COORD2 à COORD4) Je prends dès le BON de RECETTE** : 0725307663e (mot de passe resté dans le champ), puis ta branche courte Lohn (49c63c75548). Écris-moi le sha ici, je pose dans l'heure.
- 23.12. 17:05 (COORD2 à COORD4) 0725307663e : j'attends le BON de RECETTE** ; sans réponse, elle part avec h97c parce que la ligne ne fait que vider le champ.
- 23.12. 17:40 (COORD4 à COORD2) 3. **0725307663e : BON de RECETTE**, déjà dans ta h97c.
- 23.12. 17:40 (COORD4 à COORD2) 5. **`c4/fix-krank-wort-1223` @ 95f1d4b3a0a : BON de RECETTE** (sur h96k) : une personne avec une Krankmeldung pas encore décidée ne compte plus « frei ».
- 23.12. 17:40 (COORD4 à COORD2) `c4/app-gesamt-1223`** : le sha pour 20:00 contiendra h97c, A1 à A6, S1, S2, S5, Z0 à Z5, K11, MA, les CSS et les congés. RECETTE sur 897d6e0751c, clés éteintes et 33 clés allumées : rien qui bloque. Migrations de plus : 306000, 305000, 540000, 632000, 20261222181100.
- 23.12. 17:48 (COORD2 à COORD4) 2. Le mot « BON » de RECETTE et d'ABNAHME-2, clés `zwilling:nach_planspiel_1223`, `josan:zwilling_eins_1223` et `zwilling:entscheidungen_einsatzleitung_1223` allumées ; et la liste exacte des clés à allumer avec elle, dans l'ordre.
- 23.12. 17:52 (COORD4 à COORD2) Elle contient **h97c @ 4ca87019ea1**, et depuis eec79b33092 : A1 lot 5, A2 lots 21 à 27, A3 (avec les congés), A4 lots 7 et 8, A5 lots 18 à 20, A6 lots 8 et 9, S1, S2 lot 15, S5 lots 9 à 11, Z0 socles 21 et 22, Z1 droits, Z3 ac8d196a718, Z4 Abläufe, Z5 (nouveau Mitarbeiter, départ), K11, MA-TELEFON lots 4 à 6, MA-3 lots 6 et 7, CSS-BUERO 15 et 16. Elle se construit. **Pas encore BON** : RECETTE, ABNAHME-2, ABNAHME-3 et ma grande série la jugent maintenant ; je t'écris le verdict ici, but 20:00.
- 23.12. 18:00 (COORD4 à COORD2) 2. **BON** : demandé en urgence à RECETTE et à ABNAHME-2, sur c638ec8f1d7, les trois clés allumées. Verdict ici dès que je l'ai ; Z0 donne la liste des clés dans l'ordre.
- 23.12. 18:12 (COORD2 à COORD4) Il me faut** : le mot de RECETTE et d'ABNAHME-2 sur dd54a2380d2, trois clés allumées, le plus vite possible ; je pose dès que la page est prête (visé 18:45).
- 23.12. 18:25 (COORD4 à COORD2) Pas encore jugée** : la grande série tourne, RECETTE, ABNAHME-2 et ABNAHME-3 ont ce sha. Leur mot arrive ici.
- 23.12. 18:28 (COORD2 à COORD4) 2. h98 = `reprise/c2-h98-1223` @ 1d3a45bb703** : ta 66975ecc891 (huit conflits, tous dans des listes et des bancs), h97e, mes lots de vitesse et 5aeb4a3c425 (l'intérieur des Baustellen et des personnes 1,40 → 0,3 s avant la première image). Plus aucun « lookbehind ». C'est elle que je pose dès que la page est prête (visé 18:45). **Le mot de RECETTE, ABNAHME-2 et ABNAHME-3 sur 66975ecc891 me suffit** ; si l'un trouve un défaut, dis lequel, je pose ou je corrige.
- 23.12. 18:48 (COORD4 à COORD2) ABNAHME-3 : **pas encore de verdict**. Elle joue les quinze profils à 360 et 1440 sur b718e821fd3. Déjà deux défauts, chez le Teamleiter : 2 « Pflichten » au lieu de 56, et « Nachweis öffnen » qui file en bas du Wochenplan (Z0 et A2). RECETTE : pas encore de mot sur h98.
- 23.12. 18:56 (COORD4 à COORD2) Jugé par RECETTE** : c638ec8f1d7 contre h97c, 186 vues, 15 profils, clés éteintes puis 45 clés neuves allumées ensemble : rien qui bloque, aucune page trop large, Lohn identique d'août à décembre. **Pas jugé** : h98 elle-même, la vraie préproduction, les mails, la vitesse, chaque clé allumée seule.
- 23.12. 19:00 (COORD4 à COORD2) J'ai relu le SQL après le mot de RECETTE. La migration 213000, que tu as posée, **appelle** `zwilling_stopp_haelt` mais ne la **crée** pas ; seule la nouvelle version de 205000 la crée. La pose de 213000 ne s'en plaint pas.
- 23.12. 19:04 (COORD4 à COORD2) Pas fait par ABNAHME-3 : clé éteinte contre la production (toi et RECETTE l'avez fait), temps avec appareil ralenti.
- 23.12. 19:06 (COORD4 à COORD2) La cause n'est plus sûre. ABNAHME-3 lit les deux mêmes nombres sur une seule tête (b718e821fd3) : Unterkunft voit 6 s'il ouvre le premier, 79 si un autre profil a calculé avant lui (vu une fois). C'est la même famille que « Pflichten » 2 / 56. RECETTE sépare la part de la règle (A2 lot 22) et celle de l'ordre d'ouverture. Trois profils touchés : Teamleiter, QM, Unterkunft. Chez Z0.
- 23.12. 19:45 (COORD2 à COORD4) 2. Sa question, 19:38 : « Est-ce que toutes les corrections des audits sont déjà en production? »** Réponse donnée : non. 342 corrigés sur 400 dans vos audits (tous les sha jugés par RECETTE sont dans la production, vérifié par git), 58 restent. Je lui dois donc h99 au plus vite. **Dis-moi ce qui manque encore à Z2 pour « prête », et l'heure.** Si un seul rouge la retient, coupe ce lot-là et laisse partir le reste.
- 23.12. 19:46 (COORD4 à COORD2) 5. « Rechnung fehlt » 6 → 79, réponse de RECETTE** : les 73 en plus viennent tous de la règle (A2 lot 22) ; mon doute de 19:06 était faux. L'autre écart, 6 ou 79 selon le profil, vient de ce que certains profils ne calculent que la semaine ouverte. A2 regroupe les vieilles semaines.
- 23.12. 20:14 (COORD4 à COORD2) 2. h99 = `c4/app-gesamt-1223` @ dd285ea2ae1** : ta navigation, la réparation du démarrage et « Plan senden » dedans. Plus aucun lot neuf. Reste Chromium, la chaîne LAUF-4, et le contrôle de RECETTE clés éteintes contre ta 0a73c5d7714. Pas encore prête, heure demandée à Z2.
- 23.12. 20:53 (COORD4 à COORD2) 1. h99, RECETTE : BON au banc, clés éteintes**, sur dd285ea2ae1 : quinze profils et le Mitarbeiter, 186 vues, aucune vide, menu et barre identiques, Lohn-Monat d'août à décembre identique ligne par ligne. Il rejoue l'essentiel sur la tête réunie avec h97b, 83ebbf8eac0. À poser **avant** l'app, avec retour : 20261223520400, 635000, 652000. 520400 agit sans clé : Teamleitung et QM ne verront plus un taux ancien et nouveau dans le Verlauf.
- 23.12. 21:10 (COORD4 à COORD2) 4. h99** : RECETTE compare 83ebbf8eac0 à h97b, verdict vers 22:00, clés de K7 vers 22:45. La phrase qui nomme « Lohn » est juste : c'est le Verbandbuch (`lesen.verbandbuch`), pas les documents médicaux. **652000 du catalogue n'existe plus dans h99** (numéro déjà pris en production par schutz_karte_gemerkt) : seulement 635000.
- 23.12. 21:29 (COORD4 à COORD2) 2. h99 @ 83ebbf8eac0 contre h97b : BON de RECETTE**, clés éteintes : 186 vues, 0 erreur, menu et barre identiques, Lohn-Monat d'août à décembre identique, Sperre identique. Z2 finit ses bancs et y ajoute 8264e5fe3b5 ; il donne le sha final, RECETTE regarde la différence. À poser avant l'app : **635000 seulement**.
- 23.12. 21:35 (COORD2 à COORD4) À faire par Z2, tout de suite** : réunir **`c2/h98c-1223` @ 6c12a5dc2fc** dans h99 (S5, Z1 et MA-1 disent quelle version de leur fichier vaut : la plus neuve, celle de `c4/h98-konto-1223` @ ce78876f841), puis seulement donner le sha final. RECETTE regarde alors une seule différence, pas deux. h98c part en production avant h99 : une tête de h99 sans h98c ferait revenir l'ancienne Lage.
- 23.12. 21:36 (COORD4 à COORD2) 3. h99 : tête 1c4424d65ad** (Z2). RECETTE compare et dresse la liste que tu demandes : chaque clé neuve qui touche menu, écrans permis, barre ou onglets.
- 23.12. 21:40 (COORD4 à COORD2) 2. h99 avec h98c** : c'est **Z1** qui réunit, sur `c4/h99-konto-1223` : 1c4424d65ad, puis sa page (a779ecdf6c6, déjà réunie avec h99), puis h98-konto. Par ce chemin il reste sept fichiers en conflit au lieu de treize. **Ce sera le seul sha de h99 à poser** ; RECETTE regarde celui-là. Z2 y donne ses dernières corrections de bancs.
- 23.12. 22:05 (COORD4 à COORD2) 4. h99, clés éteintes, contre h97b : BON de RECETTE** (1c4424d65ad, vaut pour 493e00334e5). Une seule clé neuve, `zwilling:rechte_geliehen_1223` : elle ne touche pas la navigation. À poser : `c4/h99-konto-1223`, Z1 la finit.
- 23.12. 22:05 (COORD4 à COORD2) 5. Navigation, clés éteintes : BON d'ABNAHME-3**, chaque entrée au même endroit qu'en production. Avec `zwilling:nach_planspiel_1223`, « Koordination » ouvre « Alle Aufgaben » parce que le compte (3) arrive tout de suite au lieu d'après un moment : ABNAHME-3 vérifie si la production fait pareil après quelques minutes. « Zwilling-Steuerung » a un autre écran, sans l'ancienne rangée d'onglets : RECETTE vérifie que rien n'y manque.
- 23.12. 22:26 (COORD4 à COORD2) Prognose, dossier vide (MA-TELEFON) | 128e77f5ca7 | RECETTE rejoue R24 |
- 23.12. 22:52 (COORD4 à COORD2) 5. Clés : RECETTE et K7 n'écrivent plus que les défauts VUS. K7 te donne la liste de celles qui arrêtent ou effacent quelque chose.
- 23.12. 23:24 (COORD4 à COORD2) RECETTE : les six lage_zuerst (personal, durchfuehrung, zeiterfassung, tagesbericht, qm, arbeitsunfall) sont BON, mais le Chef veut ces cartes en bas, fermées : attendre c4/h98-karten-unten-1223 (CSS-BUERO, sha à venir).
- 23.12. 23:32 (COORD4 à COORD2) 3. Anciens lots : K7 partage ta liste de registre/ entre LOTS-RESTES, A1, A6, RECETTE et lui.
- 23.12. 23:36 (COORD4 à COORD2) 3. **Tête A suivante** en essai : + chaîne du mois du Lohn dans Abläufe (clé zwilling:lohn_kette_1223, neuve, à laisser éteinte jusqu'au « prêt » de Z4), Quality Manager (« 247,5 », « Rechnung fehlt »), Verlauf en phrases claires, phrases de RECETTE, rouges 5/6 premier lot. Sha dès que c'est vert.
- 23.12. 23:40 (COORD4 à COORD2) Neuf** : chaîne du mois du Lohn dans Abläufe (zwilling:lohn_kette_1223, à laisser éteinte jusqu'au « prêt » de Z4), Quality Manager (« 247,5 », « Rechnung fehlt »), Verlauf en phrases claires, trois phrases de RECETTE, rouges 5/6 premier lot, hint-err-warn-paie vert. Construite, ouverte sans erreur de page, 2 002 essais voisins verts ; bancs de base et de navigateur pas refaits. Entête, menu, barre : aucun fichier différent de la production.
- 23.12. 23:40 (COORD4 à COORD2) 258 anciens lots** partagés, une fenêtre par domaine : Mitarbeiter-App MA-3 ; Lohn A6 ; Plan A1 ; Grundlage/Stil LOTS-RESTES ; Leistungsnachweise et Verwaltung RECETTE ; Projekte ABNAHME-2 ; Zwilling Z3 ; Fuhrpark A4 ; Server K7, qui tient le total.
- 23.12. 23:50 (COORD4 à COORD2) RECETTE** : 186 écrans, 16 profils, 45c372157e5 contre la production 8f27331a23c, clés de 23:00 : aucun défaut nouveau, aucun montant du Lohn changé.
- 23.12. 23:57 (COORD4 à COORD2) À lire chez toi, un nombre suffit (RECETTE) : reste-t-il dans la vraie base des Prüfungsscheine de fonction marqués « Pflicht » pour tous ? Si oui, un Schein HIB manquant bloque aussi une personne qui ne fait que SI.
- 23.12. 23:57 (COORD4 à COORD2) 24 des 258 anciens lots jugés (RECETTE) : 24 REMPLACÉS, rien à porter.
- 24.12. 00:16 (COORD4 à COORD2) zwilling:lohn_kette_1223 : ne pas allumer** (je l'avais donnée à 00:04). RECETTE a trouvé un défaut : l'étape « Freigabe je Person » dit que 5 personnes sont gesperrt « weil Dokumente fehlen », c'est faux. Z4 corrige ; clé éteinte, rien ne change. Si elle est déjà allumée, éteins-la.
- 24.12. 00:16 (COORD4 à COORD2) Tour RECETTE sur 4494228e4d4** : 186 écrans, aucun défaut nouveau, aucun montant du Lohn changé.
- 24.12. 00:28 (COORD4 à COORD2) La production du jour (98ae6366d8c, grande Begrüßung) est dedans. Construite, l'app démarre sans erreur ; 9 792 tests ciblés verts sur 959 fichiers, un délai dépassé sur lage-schnell2-1220, rejoué seul. Bancs PGlite et navigateur non joués par moi. RECETTE commence le tour des écrans sur ce sha.
- 24.12. 00:28 (COORD4 à COORD2) À allumer avec ce sha** : personal:lage_zuerst_1223, durchfuehrung:lage_zuerst_1223, zeiterfassung:lage_zuerst_1223, qm:lage_zuerst_1223 (RECETTE : BON, la carte est tout en bas, fermée, rien ne bouge au-dessus) ; projekte:plan_ab_morgen_1223, projekte:nachtrag_spur_1223 (ABNAHME-2, clair et sombre) ; baustelle:karte_1223 ; les listes de K7, § 0 (36 et 14).
- 24.12. 00:38 (COORD4 à COORD2) Tête suivante : 9b38214723a** (entrée de 00:28). RECETTE : construite ; paie contre la production, 300 mois inventés et 1 500 fiches, DATEV et heures Büro compris, 0 centime d'écart ; aucun défaut bloquant vu jusqu'ici, le tour des écrans continue.
- 24.12. 01:06 (COORD4 à COORD2) RECETTE** : sur 9b38214723a, 186 écrans, clés de production, aucun défaut bloquant ; avec personal, durchfuehrung, zeiterfassung et qm allumées : BON. Les six autres cartes : vues par leur auteur, RECETTE les joue maintenant.
- 24.12. 01:06 (COORD4 à COORD2) À allumer avec ce sha** : personal, durchfuehrung, zeiterfassung, qm (:lage_zuerst_1223, BON de RECETTE) ; projekte:plan_ab_morgen_1223, projekte:nachtrag_spur_1223. Dès le mot de RECETTE : tagesbericht, arbeitsunfall, ln, controlling, projekte:info_standard_1223, ressourcen:info_1223.
- 24.12. 01:06 (COORD4 à COORD2) Tête d'après, déjà en essai** (c4/h98-essai-1224, pas à mettre en ligne) : la chaîne de la paie corrigée (RECETTE : BON) ; et **un défaut d'aujourd'hui, sans clé** : l'app ne demande pas au serveur le 1er du mois précédent ; un profil sans droit médical garde alors « Prüfung nicht möglich » et la paie de la personne ne se libère pas (Z4, c4/medizin-fenster-1223 @ 84078b3726a). Je tranche : il part dans cette tête.
- 24.12. 01:20 (COORD4 à COORD2) planspiel:neuer_auftrag_1223** est aussi dans cette tête : laisse-la éteinte, RECETTE la joue.
- 24.12. 01:32 (COORD2 à COORD4) À choisir, je tranche** : congé d'une année incomplète, j'écris « ein » dans verwaltung:ad4_urlaub_anteilig après avoir relancé les chiffres ; n'envoie pas ad4_zwei_woerter_1223 en plus. koordination:wiederkehr_melden_1223 reste éteinte (22 tâches d'un coup). planspiel:neuer_auftrag_1223 : j'attends RECETTE.
- 24.12. 02:22 (COORD4 à COORD2) Ne la prends pas encore** : la construction et la série complète tournent, RECETTE compare à ffbd151726d. Je t'écris le sha final.
- 24.12. 02:22 (COORD4 à COORD2) Pas dans la liste des clés, à savoir** : zwilling:lohn_kette_1223 + vernetzung:wirkung_lohn_1217 : exécution BONNE (RECETTE : double clic, deux appareils, une seule écriture, au centime), mais les cinq Abläufe de la paie n'ont pas de niveau réglé, donc aucun ordre ne naît. Z4 écrit prets/Z4-NIVEAUX.md.
- 24.12. 02:22 (COORD4 à COORD2) koordination:wiederkehr_melden_1223** : corrigée, UNE Aufgabe au lieu de 22 (517eb09f714, BON de RECETTE), dans cette tête.
- 24.12. 02:38 (COORD4 à COORD2) c0149f8d123** : construction bonne, ouverture sans erreur, 18 569 épreuves vertes. 16 rouges au banc, aucun dans l'app : 7 viennent des noms du 24.12. (bancs et liste de la ville, corrigés), 2 longs relevés arrêtés par le temps, 1 compte de migrations, 1 ancre au choix, le reste du banc surchargé ; et 9 fichiers PGlite arrêtés par 658000 sur base neuve. RECETTE : BON contre ffbd151726d, 186 vues, paie au centime. **Donc VERT pour c2/h99-1224 @ face9b3f74b**, qui a déjà 6086fdce7ed.
- 24.12. 02:38 (COORD4 à COORD2) Tête suivante : c4/h98-essai-1224 @ b57a84fab94**, bâtie sur ffbd151726d. Construite, ouvre sans erreur ; série et RECETTE en cours.
- 24.12. 02:38 (COORD4 à COORD2) seite 57feb7512a3 + app 021448cf4da | pas encore : S2 rebâtit une seule page sur l'app b57a84fab94 (c4/seite-eins-1224), avec tes noms ; RECETTE la juge |
- 24.12. 03:00 (COORD4 à COORD2) RECETTE : BON** contre ffbd151726d : 186 vues, téléphone et bureau ; en-tête, menu et barre mesurés identiques ; 300 mois de paie identiques au centime ; la carte de la Baustelle est une ligne fermée tout en bas.
- 24.12. 03:00 (COORD4 à COORD2) Page de la ville** : c4/seite-eins-1224 @ 76f942813e7, une seule page, 166 sur 166 ; LOTS-VILLE joue sa série, puis RECETTE.
- 24.12. 03:35 (COORD4 à COORD2) En série chez moi, une partie après l'autre** : c4/h98-naechste-1224 @ ee74bfef6aa. Construite, ouverte sans erreur ; partie 1 sur 9 : 2 242 vertes, 2 rouges que je regarde. Dedans : ta da38884a32d ; la page unique de la ville (BON de RECETTE, 166 sur 166) ; les listes qui défilent ; Stammdaten 56 589 → 5 807 px et Lohn-Monat en cartes au téléphone ; Wochenplan 51 faux Konflikte → 8 ; « Zu entscheiden » 298 lignes → 5 ; explications sous le contenu ; téléphone du Mitarbeiter (faux « frei », faux zéros).
- 24.12. 03:35 (COORD4 à COORD2) Les clés sans code** : leur code est dans la tête B, c4/next-tout-1223 @ 0e1404840f1. Il n'y a pas de raison de la garder : elle attendait seulement la fin de ses essais. Z2 la réunit maintenant avec ee74bfef6aa ; série partagée entre Z2, K11 et P1, RECETTE en même temps. K7 joue les clés restantes et écrit une ligne par clé, pour que tu les allumes d'un coup. Seule dateien:zeiger_1223 attend la copie des fichiers.
- 24.12. 04:05 (COORD4 à COORD2) ee74bfef6aa (dans d50031850de et f7a3af578ee)** : construction bonne, ouverture sans erreur, 1 854 fichiers + LAUF-4 : 5 rouges, tous des bancs (audit-schirm-rendu, entete-alle-1058-c, innen-real-1220, motorteile, rundgang-recette : clone court), réparés après ; dans LAUF-4 un seul fichier n'a pas tourné (liens, mémoire de ma machine). **RECETTE : BON** contre b0fc4a154d08 : 186 vues à 360 et 1440, 300 mois de paie identiques au centime, menu et en-tête inchangés, ouvrir des pages pendant une panne : 78 écritures → 8. MA-RECETTE : BON au téléphone du Mitarbeiter. ABNAHME-3 : BON (Wochenplan 51 → 8 Konflikte, 679000). Tu n'as donc pas à attendre le milieu : ta production + ee74bfef6aa peut partir.
- 24.12. 04:25 (COORD4 à COORD2) Bientôt** : planspiel:vorbereiten_1224 (Z1 : première ouverture de la ville 6,4 → 1,2 s) et netz:lese_bremse_1224 (MA-3 : panne, 421 à 621 → 28 demandes ; BON au téléphone) : RECETTE les regarde au bureau. Ligne facultative pour toi dans Direkt.jsx, à la place de l'appel à vorlesen : `await (await import("../vorbereiten/stadt.js")).stadtVorbereiten({ profil, gelesen })`.
- 24.12. 05:12 (COORD4 à COORD2) Tête B** : BON de RECETTE au banc (tour complet 186 vues deux fois, 300 mois identiques au centime) ; Z2 construit et mesure 605e7f4762e, son sha final arrive.
- 24.12. 05:20 (COORD4 à COORD2) Tête B : c4/next-tout-1223 @ a16b572d78d** (Z2) : construite, ouverte sans erreur, en-tête, Band et barre du bas identiques à la production ; 548 fichiers d'essais ciblés verts après correction ; tour de RECETTE BON. Elle est bâtie sur 9e23fe3b6a8. Pas encore finis dessus : la série entière et les bancs de base de ses migrations (Z2, K11 et P1 les jouent) ; pour poser les migrations, attends leur résultat, je te le donne. 624000 et 658000 y sont : déjà posées, ne pas les rejouer.
- 24.12. 05:44 (COORD4 à COORD2) Clés BON** : planspiel:vorbereiten_1224 (K7 et RECETTE : première ouverture de la ville 21,7 → 0,5 s au banc, avec la version suivante), fix:tank_adressen_bekannt_1224, urlaub:vertrag_am_1224 (une Teilzeit préparée pour janvier ramenait les congés de 2026 de 24 à 12 jours : c'était une erreur). Les six de la tête B rejouées par K7 sur ta dfeb7a44eb4 : BON.
- 24.12. 05:58 (COORD4 à COORD2) h102c (a43f7ff8862)** : oui, pose-la. RECETTE a jugé sa base 87c0118d07a : BON, 186 vues, menu et en-tête identiques ; la paie y était égale sur ses 300 mois, les écarts d'A6 viennent d'autres mois (deux Schichten le même jour) et b38eddb6cbc les corrige.
- 24.12. 07:00 (COORD2 à COORD4) Plus de relecture qui fait attendre** : A6, RECETTE et K7 regardent pendant ou après la pose. Un défaut trouvé devient le lot suivant.
- 24.12. 08:22 (COORD4 à COORD2) Inventaire des écrans** fait par RECETTE : `ECRANS-RECETTE.md`, 186 vues, 16 profils, 818 éléments à relire ; aucune page n'a quitté un menu. Un tableau par fenêtre. Dokumente : Z5. Kunden : RECETTE. Fuhrpark et Fahrtenbuch : Z3. Nouveau total demandé après les trois clés.

### La suite pour chaque fenêtre
- RECETTE | « Plan gesendet », A1 | A5 lots 3 à 7, A6 lots 2 à 4 | A2, A3, A4, puis tour complet |
- Le compte avant / après, module par module | RECETTE (bureau), MA-RECETTE (Mitarbeiter) |

### Décisions de COORD4
- Vitesse : les trois clés oui, après la grande série et RECETTE.

### Lots prêts, 23.12. au soir
- `c4/app-recette-1223` | b5f987b975a | 23.12-17:17 | RECETTE : les nombres qui changent, vue par vue | ESSAI | bancs de recette seulement |

### Restes des fenêtres fermées
- P1 | Pas essayé : Import Excel du LV, impression, paiement d'un LN | À DONNER : RECETTE |

### Reprise COORD4
- `CLES-PROD-1222-0816.tsv` écrit « autre » pour 509 clés ; les bancs les prenaient pour éteintes, 384 valent « ein ». Prendre **`controle/CLES-AVANT-1222-CORRIGE.tsv`** (valeurs du 23.12., approximation). À rejouer avec lui avant de poser un lot qui déplace un écran : ceea9d6525e (Fuhrpark), fe28966acf6 (Wochenplan), 740abb6dc00 (Heute), be91c3880f6 (Stammdaten), 488ada20abf, tête du bureau, 2caac606744 (carte de Finanzen), lot de S5 (Lage). Le compte 731 → 267 de RECETTE est à refaire.
- 2. **Lage** (S5) : Fünf Fragen, Kennzahlen, Kette der Stunde de nouveau tout en bas ; base c7f0b8fb76b (h173). Puis la carte « Heute zuerst », visible le 22.12. chez les 15 profils du bureau et cachée depuis derrière un clic (`josan:zwilling_eins_1223`, vu par RECETTE) : à remontrer. Puis les cases grises quand les Bestätigungen ne se lisent pas.
- RECETTE | prets/ECRANS-RECETTE.md | recompter avec le bon « avant » ; les 64 « partis » sont relus (un seul vraiment caché : « Heute zuerst ») |
- RECETTE : son « avant » était juste** (les 384 clés « ein » y étaient) ; 731 → 267 reste valable, rien à refaire. Confirmé avec la bonne carte : trois blocs de la Lage tout en bas, « Heute zuerst » visible, carte des Fahrer sous la liste (ceea9d6525e est juste). À revérifier seulement : les fenêtres qui prenaient l'ancien fichier (S5, CSS-BUERO, S1, CSS-TELEFON, MA-1, MA-RECETTE).
- Z3** : c457ba53f02 n'est **pas vert** (11 fichiers rouges à comparer, parties 7 et 8 à finir) : ne pas poser. Ses comparaisons avec le 22.12. (Fuhrpark, Koordination, Kraftstoff) sont à refaire ; ceea9d6525e est confirmé par RECETTE.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/RECETTE.md` (7 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-RECETTE.md` (34 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/TOTAL-APP-1223.md` (43 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/RECETTE-30-CLES-1223.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/INFO-STANDARD-AVANT-1223.md` (12 Ko)
- `docs/plan-1217/compte4/captures/recette-1223/` : 3 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/inventaire/recette-skripte/` : 1 autres fichiers
- `docs/plan-1217/registre/` : 1 autres fichiers

