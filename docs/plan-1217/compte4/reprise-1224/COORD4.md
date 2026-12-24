# COORD4 · reprise dans l'autre compte · 24.12., 10:05

Ordre du Chef, 24.12., 10:01, dans la fenêtre de COORD2 : « Toutes les fenêtres doivent s'arrêter et pousser urgemment leur travail. […] toutes les fenêtres vont continuer dans l'autre compte. »

À lire ensuite : `prets/COORD4.md` (mes décisions, la plus neuve en haut), `prets/FILE-LOTS-1224.md` (la file), les `prets/ECRANS-*.md`, `compte4/passation-coord2/` (outils, ordres du Chef). Je n'ai pas de branche de code : tout ce que j'ai est sur le bus.

## Mon rôle
Coordonner les fenêtres : lire leurs messages, répondre, donner le prochain pas, ne laisser personne sans travail, dire au Chef l'essentiel en français simple et court. COORD2 seul pose en test et en production.

## Ordres du Chef qui valent toujours
- Tour des fenêtres toutes les 5 minutes, jusqu'à la fin ; synchro avec COORD2.
- Trancher soi-même, ne rien lui demander d'inutile ; ne jamais inventer une condition ou un plafond.
- « Il doit d'abord regarder ce qui était là » : tout écran déplacé ou caché revient comme le 22.12., dans tous les modules.
- Bureau : listes entières, aucun défilement ajouté dans un bloc. Téléphone : longues listes dans leur boîte (24.12., 00:51 UTC) ; Stammdaten par sections.
- Lage : les informations tout en bas (23.12., 19:40). « Deine Schritte nach Profil » ne revient pas (23.12., 17:42 et 22:31).
- La paie se corrige à fond. Lexoffice n'envoie jamais seul. `autopilot:geld_1214` ne s'allume pas. Les droits ne changent pas sans son accord.
- Tout ce qui est prêt part en ligne ; aucun lot, aucune clé oubliés.

## En production ce matin
h123 Lage, h124 Entscheidungen, h112b Team, h136 et h139 carte des quatre LN d'Offenbach, h137 LN-Postfach, h128 Fuhrpark, h129 Kraftstoff, h151 heure du LN, h157 bouton Lexoffice, h152 onglets du Planungsassistent, h156 SAP-Nr. et Share-ID, h172 liens de la carte des LN, h173 Lage plus courte. Clés `ma:platz_1223` et `ressourcen:platz_1223` éteintes. La paie h176 (d7450a53be7) partait en production à 10:01, clés éteintes : COORD2 confirme.

## PIÈGE : l'« avant » du 22.12.
`CLES-PROD-1222-0816.tsv` écrit « autre » pour 509 clés ; les bancs les prenaient pour éteintes, 384 valent « ein ». Prendre **`controle/CLES-AVANT-1222-CORRIGE.tsv`** (valeurs du 23.12., approximation). À rejouer avec lui avant de poser un lot qui déplace un écran : ceea9d6525e (Fuhrpark), fe28966acf6 (Wochenplan), 740abb6dc00 (Heute), be91c3880f6 (Stammdaten), 488ada20abf, tête du bureau, 2caac606744 (carte de Finanzen), lot de S5 (Lage). Le compte 731 → 267 de RECETTE est à refaire.

## Promis au Chef, pas encore livré
1. **Offenbach** (LOTS-RESTES, le plus attendu) : aucune heure ne manque au Wochenplan du 14.12. ; trois LN gardent un vieux manque. Bouton « Uhrzeit aus dem Wochenplan · Übernehmen » sur la carte et dans le LN, un geste, avec retour ; Kaiserlei : 6 lignes au LN, 7 personnes au plan, « Plan seither geändert ». Marktplatz est prêt à signer ; Mühlberg demande aussi le Funktionscode 275. Ensuite : akzeptieren, Archiv, signature au doigt.
2. **Lage** (S5) : Fünf Fragen, Kennzahlen, Kette der Stunde de nouveau tout en bas ; base c7f0b8fb76b (h173). Puis la carte « Heute zuerst », visible le 22.12. chez les 15 profils du bureau et cachée depuis derrière un clic (`josan:zwilling_eins_1223`, vu par RECETTE) : à remontrer. Puis les cases grises quand les Bestätigungen ne se lisent pas.
3. **Bureau sans boîtes** (CSS-BUERO) : tête refaite sur `coord2/buero-c-1224` ; elle passe devant.
4. **Wochenplan** (A1) : fe28966acf6, une seule tête ; elle contient aussi la bande « Josan denkt mit » de S1 (168c4e86904).
5. **Paie, deux défauts de production** (décompte oublié après une absence annulée ou un Kasten dupliqué, +64,88 € dans l'essai) : poser 285419308ed (Z5, par-dessus d7450a53be7). Les deux clés `abrechnung_trotz_abwesenheit_1224` et `abrechnung_folgt_schicht_1224` s'allument ensemble, après le « bon » d'A6, d'ABNAHME-2 et de Z5. Question ouverte pour A6 : absence en cours et décompte le même jour, jamais payé deux fois. En production : 0 décompte, donc personne n'est touché.
6. **Paie, le reste** (A6) : lot 1 (8 rouges à finir un par un), lot 2 avec les congés **avant le 31.12.**, Krank en pleine Schicht 362a3403956 (Z4, pas encore vu à l'écran).
7. **Lexoffice** : le Chef doit essayer un premier envoi réel ; s'il est refusé, la raison est au-dessus du bouton.
8. **Zahlen-Cockpit** : 8593747c503 (S5) + Kompass, une ligne par sorte avec son nombre de cas (Z0) ; un seul lot.
9. **Tankbeleg perdu** (MA-3) si tout le serveur est en panne et l'app fermée avant l'envoi.
10. **Anträge** rapides et parties rouvertes (Z1) ; **Kraftstoff** (A4 : 70caf9f0db4, bc243b80ac3) ; **Bilanz** 99f1eb48df2 (contient 15d4559fd90) ; **Heute** 740abb6dc00.

## Attend le mot du Chef
- 20261224003200 (e2158bba1a0) : contenu médical dans les notifications.
- `zeit:zf_mineurs`, fermée par la propriétaire : Krank un samedi ou dimanche prévu n'est pas payé. Et les Zuschläge un jour Krank : 0 aujourd'hui (§ 4 EFZG, à voir avec le Lohnbüro).
- Lexoffice, champ « Lieferant (Tankstelle) » : aujourd'hui le nom du Mitarbeiter. Personne ou station ?
- Deuxième étape des droits du stockage des fichiers.
- e3a244494f6 : pas sans son mot.

## Tranché aujourd'hui, à ne pas rouvrir
Kompass par sorte (pas « quatre groupes ») · tables au téléphone exactement comme le 22.12. · « Planung nach Vertrag » en bas · Unterkünfte, Woche, Bedarf ouvertes au téléphone · accueil des profils du bureau = Lage · « Geändert seit deiner Bestätigung » en haut de Heute · prévisions montrées dès la première valeur, avec leur nombre de valeurs · ce qui décide quand le Zwilling agit seul garde ses valeurs, l'Administrator les règle · `planspiel:rechte_pult_1223` reste éteinte.

## Qui fait quoi (dernier travail donné)
| Fenêtre | Dernier sha ou branche | Prochain pas |
|---|---|---|
| A1 | fe28966acf6 | revérifier avec le bon « avant », jouer les gestes sur la réunion, puis Disposition |
| A4 | 70caf9f0db4, bc243b80ac3 | chemin complet du Tankbeleg simulé ; boutons finaux Material, Unterkunft |
| A5 | ee42844390c (BON d'ABNAHME-3) | hauteur du mois ; boutons PDF, Excel, CSV, DATEV du Lohn 1 000 px trop bas ; Stundenlöhne en table |
| A6 | d7450a53be7, c4/paie-lot1-1224, c4/paie-lot2-1224 | relire 285419308ed, lot 1, lot 2 |
| ABNAHME-2 | — | rejouer les deux gestes sur 285419308ed, Krank 362a3403956, mois rouvert |
| ABNAHME-3 | 82f72c3a898, c07ba6afb65 | QM et Leitwerk autres profils, quatre feuilles Excel, vorlesen |
| CSS-BUERO | coord2/buero-c-1224 | tête du bureau sans boîtes |
| CSS-TELEFON | 488ada20abf, à ne pas poser tel quel | retirer les sections des Stammdaten et la part Dokumente ; boutons finaux hors écran au bureau |
| K7 | 0a65c856371 | 84 clés : ville, réglages en Administrator ; « Std. » |
| LOTS-RESTES | 90d9dd37c00 (posé), 69aebacb263 | point 1 ci-dessus |
| LOTS-VILLE | c4/… de la ville | réunir b69cbe34f39, page 14a2fdab94e et h138 ; R34 |
| MA-1 | 740abb6dc00 | tout en 503, J2, petits Verlauf, une journée entière à 360 |
| MA-2 | a8a670e55b1 | deux rouges, panne sur Unterschrift et Tagesbericht |
| MA-3 | 6bbe5a175eb | point 9 ci-dessus |
| MA-RECETTE | prets/ECRANS-MA-RECETTE.md | refaire l'« avant », Mitarbeiter et Teamleiter |
| MA-TELEFON | a8b3d83c40d | feuilles /ma/ dont le bouton final est hors de l'écran |
| P1 | 7b4bff24135, 40a3cabcc74 | un projet de bout en bout, projekte-panne à l'écran |
| RECETTE | prets/ECRANS-RECETTE.md | recompter avec le bon « avant » ; les 64 « partis » sont relus (un seul vraiment caché : « Heute zuerst ») |
| S1 | 1f0a59207b9, 3cbf5028f3e | Leitwerk, recherche et Assistent en panne, registres sur la tête réunie |
| S2 | be91c3880f6 | revérifier l'« avant » ; écrans du bureau en panne, module par module |
| S5 | 8593747c503 | point 2 ci-dessus |
| SRV2 | a8a670e55b1, f027b20fbf7 | material-rueckgabe, 7 essais au navigateur, prod-gleich |
| Z0 | 2cf5c6d0ef9, ad84d4dd2ae | Kompass ; haut de la « Bisherige Ansicht » au téléphone |
| Z1 | Anträge, réunion en cours | sha des Anträge, ligne Geld « Stufe 4 · allein », R35 |
| Z2 | 99f1eb48df2, 277ef9f04f1, 2caac606744 | revérifier la carte de Finanzen ; écarts Finanzen, Bilanz, Rentabilität |
| Z3 | ceea9d6525e, c457ba53f02 | revérifier ceea9d6525e, finir les rouges, panne pendant une décision |
| Z4 | 362a3403956, 9a893b19cc3, c4/schwellen-admin-1224 | quatre minimums restants, réglage Administrator, comptage des jours Krank |
| Z5 | 285419308ed, a2d9b03297a, b58d90bde5d | bâtir et essayer la chaîne de COORD2 (d9b351047a9) |

91dc750c0a2, 5a2db27fc63, bbe13972203, f3540e01d61 : ne jamais poser.

## Dernières réponses des fenêtres, 10:03 à 10:08 (plus neuves que le tableau)
- **Offenbach** (LOTS-RESTES) : écrit, 6bb58787d4c, `c4/h110-ln-uhrzeit-plan-1224` ; essai large et app à rejouer une fois, puis poser. Premier pas de la reprise.
- **Paie** (A6) : pas encore son « bon ». Krank et Schicht du même jour : ABNAHME-2 a vu que les deux sont payés **déjà aujourd'hui, sans les clés** ; le remède est `lohn:krank_tag_antwort_1224` (lot 2, Z4 362a3403956). Urlaub et Schicht du même jour : pas mesuré, à faire avant d'allumer les deux clés. L'ajout de Z5 (285419308ed) lui paraît juste, pas rejoué.
- **Wochenplan** (A1) : fe28966acf6 **tient** avec le bon « avant », à 1440, 390 et 360. Si 55499819dd3 est posé : prendre 09ff4f9e3d7. Rapproché de 44058a2ead1 (réunion de COORD2).
- **Finanzen et Bilanz** (Z2) : tiennent avec le bon « avant ». Cinq écarts de chiffres trouvés, rien de codé. Tranché : un même nom montre partout la même valeur, avec la même période écrite à côté ; « GEWINN » dit s'il compte les Schichten à venir ; une personne sans Stundensatz est nommée « Stundensatz fehlt », jamais comptée 0 sans le dire. Les Pauschalen qui semblent manquer dans la Statistik : trouver la cause d'abord.
- **Lage** (S5) : le lot « informations en bas » n'est **pas commencé**. Avec lui : « Heute zuerst » visible, « Tagesplan öffnen » vers le Wochenplan. Ses longueurs « 22.12. » sont à recompter.
- **Anträge** (Z1) : e312c99f89b, dans la file ; remplace e35d3479aac. Ville plus vite 0435e57e58a : à ne pas poser.
- **Ville** (LOTS-VILLE) : app 08abcb18b83, page 74a5f1e45dc, essais à finir. Tranché : `seite/kommt.js` montre la prévision dès la première semaine, avec son nombre de valeurs. R35 est à Z1.
- **Heute** (MA-1) : « Geändert seit deiner Bestätigung » **reste en haut**. af9da22b783 (J2) n'a pas d'effet : à ne pas poser.
- **Projets** (P1) : eca8218e693, « Speichert … » dès la première seconde, suite d'essais à finir.
- **K7** : b9e6c305d6d est un brouillon, à ne pas poser. 8 bâtiments sur 16 vus.
- **S1** : son « rien ne manque » est à rejouer avec le bon « avant ».
- Mon brouillon de page « Suite » : branche `c4/coord4-hot-sicherung-1224` @ 576d29c5e80, sauvegarde seulement, à ne pas poser.
- **RECETTE : son « avant » était juste** (les 384 clés « ein » y étaient) ; 731 → 267 reste valable, rien à refaire. Confirmé avec la bonne carte : trois blocs de la Lage tout en bas, « Heute zuerst » visible, carte des Fahrer sous la liste (ceea9d6525e est juste). À revérifier seulement : les fenêtres qui prenaient l'ancien fichier (S5, CSS-BUERO, S1, CSS-TELEFON, MA-1, MA-RECETTE).
- **Paie** (ABNAHME-2) : 285419308ed pas joué, donc pas de « bon ». Vu sur h136 : absence en cours et décompte le même jour, le mois compte les deux (exemple d'essai : 3.098,13 au lieu de 2.980,75). Tranché : une journée n'est jamais payée deux fois ; le total reste celui d'une seule journée et l'écran dit la contradiction au Lohn. Les deux clés du décompte s'allument donc **avec** `lohn:krank_tag_antwort_1224` ou après elle, pas avant. Ce n'est plus une question pour le Chef.
- **Bureau** (CSS-BUERO) : 155e0d809b7, `c4/bureau-tete-c-1224` ; y joindre 2caac606744 (la carte de Finanzen en haut) avant de poser, puis les essais. « Fristketten » de la Lage : tranché, comme le 22.12. (fermées si elles l'étaient, chacune s'ouvre en entier d'un clic) ; pas de boîte.

## Contrôle final, 10:12
- Toutes les pages de fenêtre sont là, sauf **S2** (rappelée à 10:12 ; dernier lot connu : be91c3880f6, qui remplace 7b76cda502d et contient a2d9b03297a). Tous les sha cités dans 28 pages existent sur GitHub (vérifié à 10:09 ; Z4 et MA-RECETTE sont arrivées après).
- **Z4** : Krank 7b48407b725 (plus neuf que 362a3403956) ; prévisions 1df6f530741 (migration 20261224003600) et 0cb30ea50d6 ; réglage de l'Administrator d14d4b60956 (migration 003800). Attention : Z5 note aussi 003800 comme prochain numéro libre ; prendre 003900 pour la suite. Material en table au téléphone : libre, Z4 ou A4.
- **Z0** : Kompass réuni avec le Zahlen-Cockpit 7c1ea8d38cb ; ville d'abord au téléphone e71aaeb83e5 ; essais à finir.
- **MA-3** : 92ea98bc854, `tank:beleg_ausgang_1224` éteinte, pas à poser. **MA-TELEFON** : af8899afe1f, essais à finir. **CSS-TELEFON** : b4806b14fc5 (boutons finaux), aucun essai. **MA-2** : 6a2d617c2dd, brouillon.
- **A5** : ee42844390c à poser. Mois du Lohn : 1589e9bfa6f le met à 1 347 px ; tranché : il part, puis la place exacte du 22.12. (1 065). Conflit à résoudre sur `listenBox1224.js`.
- Aucun rappel ne tourne plus chez moi.

## Derniers mots, 10:14 : toutes les pages sont là, S2 comprise
- **TROU, à donner à MA-3 en premier** : Tankbeleg en panne. Avec a8a670e55b1 et le serveur en 503, le Beleg n'est pas gardé et l'app dit à tort « Monat 2026-12 ist abgeschlossen » (MA-RECETTE). MA-3 le reprend sur 92ea98bc854, avec MA-2.
- **J9, à donner à MA-1** : Heute dit « Krank gemeldet · Gesendet um … » alors que la Krankmeldung est encore sur le téléphone ; et la date « 2026-12-27 » dans « Was sich für dich geändert hat ».
- **Z3** : c457ba53f02 n'est **pas vert** (11 fichiers rouges à comparer, parties 7 et 8 à finir) : ne pas poser. Ses comparaisons avec le 22.12. (Fuhrpark, Koordination, Kraftstoff) sont à refaire ; ceea9d6525e est confirmé par RECETTE.
- **S2** : be91c3880f6 et 38cef096a40 finis ; pannes module par module, `c4/s2-panne-1224` @ 2da0253ddf4 : 15 sources sur 29, faux zéros listés, rien de corrigé.
- **MA-RECETTE** : « An das Team des Tages » n'était pas perdu.
