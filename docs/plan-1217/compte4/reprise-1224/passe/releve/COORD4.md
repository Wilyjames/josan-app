# COORD4 · tout son passé · 24.12.2026

Première trace 22.12. 10:57, dernière 24.12. 10:11. 165 travaux de code : 163 en ligne dans h176, 0 en ligne sous un autre numéro, 2 pas en ligne. 826 réunions de versions, 313 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### COORD4 · reprise dans l'autre compte · 24.12., 10:05

Ordre du Chef, 24.12., 10:01, dans la fenêtre de COORD2 : « Toutes les fenêtres doivent s'arrêter et pousser urgemment leur travail. […] toutes les fenêtres vont continuer dans l'autre compte. »

À lire ensuite : `prets/COORD4.md` (mes décisions, la plus neuve en haut), `prets/FILE-LOTS-1224.md` (la file), les `prets/ECRANS-*.md`, `compte4/passation-coord2/` (outils, ordres du Chef). Je n'ai pas de branche de code : tout ce que j'ai est sur le bus.

#### Mon rôle
Coordonner les fenêtres : lire leurs messages, répondre, donner le prochain pas, ne laisser personne sans travail, dire au Chef l'essentiel en français simple et court. COORD2 seul pose en test et en production.

#### Ordres du Chef qui valent toujours
- Tour des fenêtres toutes les 5 minutes, jusqu'à la fin ; synchro avec COORD2.
- Trancher soi-même, ne rien lui demander d'inutile ; ne jamais inventer une condition ou un plafond.
- « Il doit d'abord regarder ce qui était là » : tout écran déplacé ou caché revient comme le 22.12., dans tous les modules.
- Bureau : listes entières, aucun défilement ajouté dans un bloc. Téléphone : longues listes dans leur boîte (24.12., 00:51 UTC) ; Stammdaten par sections.
- Lage : les informations tout en bas (23.12., 19:40). « Deine Schritte nach Profil » ne revient pas (23.12., 17:42 et 22:31).
- La paie se corrige à fond. Lexoffice n'envoie jamais seul. `autopilot:geld_1214` ne s'allume pas. Les droits ne changent pas sans son accord.
- Tout ce qui est prêt part en ligne ; aucun lot, aucune clé oubliés.

#### En production ce matin
h123 Lage, h124 Entscheidungen, h112b Team, h136 et h139 carte des quatre LN d'Offenbach, h137 LN-Postfach, h128 Fuhrpark, h129 Kraftstoff, h151 heure du LN, h157 bouton Lexoffice, h152 onglets du Planungsassistent, h156 SAP-Nr. et Share-ID, h172 liens de la carte des LN, h173 Lage plus courte. Clés `ma:platz_1223` et `ressourcen:platz_1223` éteintes. La paie h176 (d7450a53be7) partait en production à 10:01, clés éteintes : COORD2 confirme.

#### PIÈGE : l'« avant » du 22.12.
`CLES-PROD-1222-0816.tsv` écrit « autre » pour 509 clés ; les bancs les prenaient pour éteintes, 384 valent « ein ». Prendre **`controle/CLES-AVANT-1222-CORRIGE.tsv`** (valeurs du 23.12., approximation). À rejouer avec lui avant de poser un lot qui déplace un écran : ceea9d6525e (Fuhrpark), fe28966acf6 (Wochenplan), 740abb6dc00 (Heute), be91c3880f6 (Stammdaten), 488ada20abf, tête du bureau, 2caac606744 (carte de Finanzen), lot de S5 (Lage). Le compte 731 → 267 de RECETTE est à refaire.

#### Promis au Chef, pas encore livré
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

#### Attend le mot du Chef
- 20261224003200 (e2158bba1a0) : contenu médical dans les notifications.
- `zeit:zf_mineurs`, fermée par la propriétaire : Krank un samedi ou dimanche prévu n'est pas payé. Et les Zuschläge un jour Krank : 0 aujourd'hui (§ 4 EFZG, à voir avec le Lohnbüro).
- Lexoffice, champ « Lieferant (Tankstelle) » : aujourd'hui le nom du Mitarbeiter. Personne ou station ?
- Deuxième étape des droits du stockage des fichiers.
- e3a244494f6 : pas sans son mot.

#### Tranché aujourd'hui, à ne pas rouvrir
Kompass par sorte (pas « quatre groupes ») · tables au téléphone exactement comme le 22.12. · « Planung nach Vertrag » en bas · Unterkünfte, Woche, Bedarf ouvertes au téléphone · accueil des profils du bureau = Lage · « Geändert seit deiner Bestätigung » en haut de Heute · prévisions montrées dès la première valeur, avec leur nombre de valeurs · ce qui décide quand le Zwilling agit seul garde ses valeurs, l'Administrator les règle · `planspiel:rechte_pult_1223` reste éteinte.

#### Qui fait quoi (dernier travail donné)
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

#### Dernières réponses des fenêtres, 10:03 à 10:08 (plus neuves que le tableau)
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

#### Contrôle final, 10:12
- Toutes les pages de fenêtre sont là, sauf **S2** (rappelée à 10:12 ; dernier lot connu : be91c3880f6, qui remplace 7b76cda502d et contient a2d9b03297a). Tous les sha cités dans 28 pages existent sur GitHub (vérifié à 10:09 ; Z4 et MA-RECETTE sont arrivées après).
- **Z4** : Krank 7b48407b725 (plus neuf que 362a3403956) ; prévisions 1df6f530741 (migration 20261224003600) et 0cb30ea50d6 ; réglage de l'Administrator d14d4b60956 (migration 003800). Attention : Z5 note aussi 003800 comme prochain numéro libre ; prendre 003900 pour la suite. Material en table au téléphone : libre, Z4 ou A4.
- **Z0** : Kompass réuni avec le Zahlen-Cockpit 7c1ea8d38cb ; ville d'abord au téléphone e71aaeb83e5 ; essais à finir.
- **MA-3** : 92ea98bc854, `tank:beleg_ausgang_1224` éteinte, pas à poser. **MA-TELEFON** : af8899afe1f, essais à finir. **CSS-TELEFON** : b4806b14fc5 (boutons finaux), aucun essai. **MA-2** : 6a2d617c2dd, brouillon.
- **A5** : ee42844390c à poser. Mois du Lohn : 1589e9bfa6f le met à 1 347 px ; tranché : il part, puis la place exacte du 22.12. (1 065). Conflit à résoudre sur `listenBox1224.js`.
- Aucun rappel ne tourne plus chez moi.

#### Derniers mots, 10:14 : toutes les pages sont là, S2 comprise
- **TROU, à donner à MA-3 en premier** : Tankbeleg en panne. Avec a8a670e55b1 et le serveur en 503, le Beleg n'est pas gardé et l'app dit à tort « Monat 2026-12 ist abgeschlossen » (MA-RECETTE). MA-3 le reprend sur 92ea98bc854, avec MA-2.
- **J9, à donner à MA-1** : Heute dit « Krank gemeldet · Gesendet um … » alors que la Krankmeldung est encore sur le téléphone ; et la date « 2026-12-27 » dans « Was sich für dich geändert hat ».
- **Z3** : c457ba53f02 n'est **pas vert** (11 fichiers rouges à comparer, parties 7 et 8 à finir) : ne pas poser. Ses comparaisons avec le 22.12. (Fuhrpark, Koordination, Kraftstoff) sont à refaire ; ceea9d6525e est confirmé par RECETTE.
- **S2** : be91c3880f6 et 38cef096a40 finis ; pannes module par module, `c4/s2-panne-1224` @ 2da0253ddf4 : 15 sources sur 29, faux zéros listés, rien de corrigé.
- **MA-RECETTE** : « An das Team des Tages » n'était pas perdu.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 22.12. 11:14 · `29d66d986ff` · en ligne · Planspiel 1222, compte 4 : branchement commun des paquets K1 à K12 (clés AUS : rien n'est chargé)
- 22.12. 13:16 · `1441805f9ab` · en ligne · « Wenn? » : un seul résultat après une relecture (deux blocs voisins avaient la même clé React)
  > Vu par C4-ABNAHME-2 dans l'app montée : l'ancien résultat restait sous le nouveau, avec deux « Übernehmen ».
- 22.12. 13:23 · `b4599ab1fc1` · en ligne · Ville : passation et propagation ont chacune leur feuille de style et leurs classes
  > Vu par C4-ABNAHME-3 dans l'app montée : même nom « vp1222-stil », la seconde feuille n'était jamais posée.
- 22.12. 13:32 · `89f1b697927` · en ligne · « Auf der Karte zeigen » : la ville répond de nouveau (l'intérieur se ferme comme par « Stadt »)
  > Vu par K11 dans l'app montée : une couche vide restait sur la ville, plus aucun clic ne passait.
- 22.12. 13:38 · `eeae4ff2480` · en ligne · Intérieurs du Planspiel : un LN accepté (« geprueft ») n'est plus dit « fehlt »
  > Vu par C4-ABNAHME-3 dans l'Einsatzleitung, avec le geste « Nachweis anfordern ». Même traduction que ln/logic.js#mapStatus.
- 22.12. 14:04 · `57b6563cf23` · en ligne · « Wenn? » : une Schicht planifiée compte toujours pour le repos de 11 h (AU-7.6)
  > Une personne dont le dossier bloque sa propre Schicht était rouverte puis crue libre : proposée une heure après sa nuit.
  > Moteur : regles.planZaehlt (facultatif, seulement « Wenn? »). Main : la phrase avant le « Ja » nomme un repos de moins de 11 h.
- 22.12. 14:08 · `0c412184d6d` · en ligne · Main « Belegung ändern » : personne, séjour actuel, nuits effacées et lit déjà pris dits avant le « Ja » (AU-2.4, AU-4.2g)
- 22.12. 14:14 · `824d0337624` · en ligne · « Wenn? » : le choix suit la personne regardée quand l'app relit ; disparue, elle est dite et « Übernehmen » attend (AU-6.10)
- 22.12. 14:19 · `a7439f76c5a` · en ligne · TÜV expiré dit avant le « Ja » ; LN non lus : la Schicht n'est plus « erledigt » en vert (AU-4.2e, AU-4.2a)
- 22.12. 14:35 · `fac4fbf5913` · en ligne · « Wenn? » : la recommandation ne change plus de personne en silence ; la liste dit les moins de 11 h de repos (AU-6.10, AU-7.6)
- 22.12. 14:39 · `296eff15e14` · en ligne · hand : l'avertissement de repos se tait sans fenêtre lisible (réunion avec c2/plan-hand-1222)
- 23.12. 03:45 · `997eca7f20e` · en ligne · Réunion d'essai h96 : tests de l'hôte réunis ; la pièce « profil » absente reste nommée
- 23.12. 03:47 · `6fa42a08df2` · en ligne · Planspiel direct, hôte : les gestes de la ville ouvrent leur écran (gestenAnschliessen n'était appelé par personne)
  > Trouvé et essayé dans l'app montée par C4-ABNAHME-3.
- 23.12. 03:54 · `b4ef4e81d69` · en ligne · innenW3Lesen : une aide devenue inutile enlevée
- 23.12. 04:38 · `b3a9e17fc8d` · en ligne · Réunion d'essai h96 : l'image de la page du direct reste jusqu'à la page rebâtie
- 23.12. 05:38 · `0e2d2991920` · en ligne · Une seule règle de Fahrt : « Beendet » compte pour une Schicht passée de la même Baustelle (95a507a0713, C2-PS-INNEN-W2), à la place de la mienne
- 23.12. 07:39 · `84bcfdff1c5` · en ligne · Carte des interrupteurs non lue : le Wochenplan ne fait plus naître ni réécrire de pièces tout seul ; il réessaie au passage suivant
- 23.12. 08:30 · `a1d245ff573` · en ligne · Retour du serveur : redemandé jusqu'au dernier Teil relu, une table tombée suspend l'autopilote, les trajets se redemandent (K7, sans le Stopp)
- 23.12. 09:10 · `874256d51a4` · en ligne · Registres des clés refaits après la réunion (Zwilling neu, Smart et Josan)
- 23.12. 09:42 · `b9e213643c7` · en ligne · Registres des clés refaits (ordre 3)
- 23.12. 09:51 · `e4797485c75` · en ligne · Registres refaits (ordre 3 : mail, LN, Projektierung)
- 23.12. 09:56 · `113526b94c5` · en ligne · Registres refaits (Lage, Handeln, Abläufe)
- 23.12. 10:17 · `1b38473fe36` · en ligne · Registres refaits (ordre 3)
- 23.12. 10:18 · `5a6f9dd1216` · en ligne · Registres refaits
- 23.12. 10:52 · `a853df1fa5b` · en ligne · Registres refaits
- 23.12. 10:53 · `4719397c739` · en ligne · Registres refaits
- 23.12. 11:04 · `c66425ea737` · en ligne · Gardes : trois lignes de MA-TELEFON nommées mot pour mot, compte des migrations de paie à 80
- 23.12. 11:25 · `113200bcdeb` · en ligne · Garde lage-desktop-1221 : le texte « werden geladen » de 308135888ed, déjà en production, posé sur la copie comparée
- 23.12. 11:25 · `9b0a3d9ab3a` · en ligne · Garde lage-desktop-1221 : le texte « werden geladen » de 308135888ed, déjà en production, posé sur la copie comparée
  > (cherry picked from commit 113200bcdeba6e99b117a5e2befd68cf8420eaad)
- 23.12. 11:34 · `f736a21c65d` · en ligne · Garde dossier-warum : lignes d'A1 et de MA-TELEFON connues
- 23.12. 11:34 · `502db54cf6f` · en ligne · Carte Echtzeit régénérée après la réunion
- 23.12. 11:47 · `204d708ce8f` · en ligne · Feuille critique renouvelée après la réunion
- 23.12. 11:49 · `f5eea7a14cf` · en ligne · Garde dossier-warum : 18 lignes de styles.js de CSS-SOCLE nommées
- 23.12. 12:14 · `69b17359eeb` · en ligne · Réunion : lignes d'A5, de S5 et de CSS-SOCLE nommées ; Nachtrag d'un LV-Alarm signé par la personne qui a dit Ja
- 23.12. 12:25 · `bf835b3f775` · en ligne · Registres régénérés, messen17 classé
- 23.12. 12:34 · `572cf399516` · en ligne · b6bis : lecture de plan.js reclassée
- 23.12. 12:57 · `32367903172` · en ligne · Garde b6bis : messen17.mjs classé
- 23.12. 13:22 · `530ee9ebaed` · en ligne · Registres régénérés après gardes 2
- 23.12. 13:43 · `2114ede358e` · en ligne · Registres régénérés
- 23.12. 14:06 · `d70e8d89beb` · en ligne · Registres régénérés
- 23.12. 14:42 · `212c2ed0eaa` · en ligne · Registres régénérés
- 23.12. 14:54 · `39b3db440ef` · en ligne · Registres régénérés
- 23.12. 14:55 · `71b73e9f423` · en ligne · NACH complet pour vertretung-pglite
- 23.12. 15:11 · `6081f00e6ca` · en ligne · Réunion P1 : parenthèse perdue à la fusion
- 23.12. 15:18 · `8a6dd29767a` · en ligne · Réunion h96k : StoppEmpfang nommé une seule fois
- 23.12. 15:22 · `3515e49cfbc` · en ligne · Zwilling : deux liens vers Projekte comptent pour une maison (réunion h96k)
- 23.12. 15:36 · `ea077c33c8b` · en ligne · Registres régénérés
- 23.12. 15:40 · `e311fbcb155` · en ligne · Registres régénérés
- 23.12. 15:46 · `79a5b684f0f` · en ligne · Registres régénérés
- 23.12. 16:06 · `e7536d8cc57` · en ligne · Registres régénérés
- 23.12. 16:12 · `5b5309b912c` · en ligne · Gardes : longueur d'ereignisse.js et dépendances de la cloche Unterkunft remises à l'état réuni
- 23.12. 16:22 · `eec79b33092` · en ligne · Gardes : hfTexte1214 compté avec les deux raccourcis réunis
- 23.12. 16:26 · `d9b4a5226c6` · en ligne · Garde AuthGate : la ligne qui vide le mot de passe après la connexion, nommée
- 23.12. 16:28 · `e7531a47bd4` · en ligne · Registres régénérés
- 23.12. 16:49 · `3aeffe9743b` · en ligne · h97c : l'app derrière la ville au repos (appRuht) gardée ; clés du noyau comme dans la page de h97c
- 23.12. 16:55 · `d026781abe7` · en ligne · Garde : une cause, une ligne, sans clé (A1)
- 23.12. 17:10 · `8df812c8973` · en ligne · Prüfassistent : les deux « nicht geladen » (mois non lu, source tombée) côte à côte
- 23.12. 17:14 · `cee42a0a246` · en ligne · Registres régénérés
- 23.12. 17:15 · `f35a150f179` · en ligne · Registres régénérés
- 23.12. 17:36 · `88fecf45e69` · en ligne · LN : l'Akte se range par son numéro ; le LN d'une Baustelle ne remplace plus celui d'une autre
- 23.12. 17:38 · `0c2df56285e` · en ligne · Registres régénérés
- 23.12. 17:39 · `4f2059c4c5b` · en ligne · Registres régénérés
- 23.12. 17:44 · `9c6ef200699` · en ligne · Lohn : le hook du plan non lu vient de planUngelesenHook.js
- 23.12. 17:45 · `3c25de9ced4` · en ligne · Registres régénérés
- 23.12. 17:47 · `c638ec8f1d7` · en ligne · Registres régénérés
- 23.12. 18:04 · `40123a824bf` · en ligne · Construction : neuf petits écrans de l'ancienne ville en un fichier (393 fichiers, limite 400)
- 23.12. 18:13 · `efcabb727a3` · en ligne · Zwilling neu : la partie verlauf_roh est chargée avec les autres
- 23.12. 18:19 · `66975ecc891` · en ligne · Zwilling neu : verlaufRoh chargé avec les autres parties ; quatre clés de lecture inscrites dans la liste du calcul
- 23.12. 18:27 · `37c1119cf0a` · en ligne · Registres régénérés
- 23.12. 18:34 · `c5906672391` · en ligne · Registres régénérés
- 23.12. 18:38 · `58e6160136e` · en ligne · Registres régénérés
- 23.12. 18:44 · `b2ed5c8365b` · en ligne · Registres régénérés
- 23.12. 19:20 · `8f003610a51` · en ligne · Registres régénérés
- 23.12. 19:30 · `e636338ff75` · en ligne · Réparation urgente : un accent grave dans le commentaire de menues.js coupait la feuille de style, l'app ne se chargeait plus
- 23.12. 19:34 · `2f2a5ba3352` · en ligne · h98 : Nachweis öffnen s'arrête sur la bonne Baustelle (A2, c3dbb375b9c)
- 23.12. 20:00 · `426a33f5ad9` · en ligne · Registres régénérés
- 23.12. 20:01 · `0ae1e9946f7` · en ligne · Registres régénérés
- 23.12. 20:08 · `d4aa082984e` · en ligne · Registres régénérés
- 23.12. 20:13 · `e9b2cd33551` · en ligne · Registres régénérés
- 23.12. 20:32 · `2d56e6c4e01` · en ligne · Mein digitaler Zwilling : la semaine (WOCHE) entre dans les cas, comme h97b la demande
- 23.12. 21:20 · `5abf40be672` · en ligne · Audit-Probe : le menu et la barre du bas restent ceux d'hier (ordre du Chef, 19:20)
- 23.12. 21:35 · `4a9f0d3ff95` · en ligne · Banc : 81 migrations nommées, 520400 en plus
- 23.12. 22:01 · `4790f4b78f3` · en ligne · h98 : banc, verlaufSachen reste à la page du Verlauf
- 23.12. 23:09 · `cdec9aa5153` · en ligne · Banc navigation : la pastille des tâches n'y change rien, le reste comme avant ; registres
- 23.12. 23:14 · `dd6a6fae9fd` · en ligne · Registres refaits
- 23.12. 23:16 · `4be4dc662fc` · en ligne · Registres refaits
- 23.12. 23:17 · `2df99f9833a` · en ligne · Registres refaits
- 23.12. 23:22 · `61cf87113f4` · en ligne · Banc des écrans : « Plan senden » se peint aussi sans données (Z5)
- 23.12. 23:23 · `672404034b2` · en ligne · Registres refaits
- 23.12. 23:33 · `87ef999854f` · en ligne · Registres refaits
- 23.12. 23:38 · `7047c8bfa60` · en ligne · Registres refaits
- 23.12. 23:42 · `413731dc14b` · en ligne · Registres refaits
- 23.12. 23:45 · `252be5624cf` · en ligne · Registres refaits
- 23.12. 23:50 · `4561ee211f4` · en ligne · Registres refaits
- 23.12. 23:51 · `45f4ab1560b` · en ligne · autoMax refait : la Sammelfreigabe se prépare et s'exécute après Ja (Z4)
- 23.12. 23:53 · `888c5eb12a1` · en ligne · Registres refaits
- 23.12. 23:57 · `12814ab1cf1` · en ligne · Banc des écrans : la carte Baustelle est vide sans données, nommée (A1)
- 23.12. 23:57 · `66496e7ffc3` · en ligne · Registres refaits
- 24.12. 00:05 · `6455d4f69cd` · en ligne · Banc des clés : la lecture de l'écran de démarrage est inscrite (deux clés nommées, lecture seule)
- 24.12. 00:17 · `a5c1cc53b19` · en ligne · Le droit refusé par le Chef (Sakra corrige son Leistungsnachweis) sort de la tête, comme dans la tête B ; jamais posé
- 24.12. 00:17 · `d5250eb717a` · en ligne · Registres refaits
- 24.12. 00:30 · `8f0c2c781f1` · en ligne · Registres refaits
- 24.12. 00:41 · `c7cd1f26cde` · en ligne · Registres refaits
- 24.12. 00:46 · `9b60de03024` · en ligne · 20261223674000 sort de la tête : les droits restent comme ils sont (ordre du Chef, COORD2 00:40) ; jamais posée
- 24.12. 00:46 · `51887367f7c` · en ligne · Registres refaits
- 24.12. 00:47 · `c24187af286` · en ligne · Liste des migrations : deux noms retirés avec leurs fichiers
- 24.12. 01:01 · `7b6a26c8463` · en ligne · train11 : 81 migrations de paie, 20261223638000 lue, elle ne touche pas tagesbericht_tag_schreiben
- 24.12. 01:02 · `9ed1a0987f6` · en ligne · Registres refaits
- 24.12. 01:26 · `59c689d44b4` · en ligne · Registre des liens : comparé morceau par morceau (512 Mo dépassés), relevés refaits ; Verbandbuch : le banc choisit la date
- 24.12. 01:30 · `8a31d663f4f` · en ligne · Liste des migrations : union des deux côtés
- 24.12. 01:34 · `dbcae21c855` · en ligne · Registres refaits
- 24.12. 01:38 · `cb9dd862f0f` · en ligne · Registres refaits
- 24.12. 01:39 · `c0149f8d123` · en ligne · Liste des migrations : 150700 retirée avec son fichier
- 24.12. 01:41 · `3e136693c61` · en ligne · Lage, Rückkehr und Kapazität : « Fuhrpark öffnen » führt auf die Fahrzeugliste
- 24.12. 01:51 · `c1fc91d4644` · en ligne · Base neuve : 658000 passe après 661000 et 661100, comme en production
- 24.12. 01:52 · `67f945c1baa` · en ligne · Registres refaits
- 24.12. 01:56 · `60308106974` · en ligne · Registres refaits
- 24.12. 02:01 · `e9238b46a03` · en ligne · Rouges : noms de la ville, ancre au choix, deux longs relevés ont leur temps
- 24.12. 02:09 · `c12cf84c6e2` · en ligne · Banc de l'ordre : 540200 une seule fois
- 24.12. 02:13 · `f60b35ec380` · en ligne · Registres refaits
- 24.12. 02:17 · `defca2c0821` · en ligne · Registres refaits
- 24.12. 02:18 · `b57a84fab94` · en ligne · Commit de la carte nommé
- 24.12. 02:21 · `c42e509dc26` · en ligne · Banc du profil : la ligne d'aujourd'hui
- 24.12. 02:30 · `235b10cc5f9` · en ligne · Registres refaits
- 24.12. 02:32 · `7c9e7a34607` · en ligne · steuerung.css : la version de COORD2
- 24.12. 02:32 · `d98e97ec68d` · en ligne · 658000 : une base neuve passe aussi quand les deux fonctions n'existent pas encore
- 24.12. 02:41 · `c9a268e1170` · en ligne · 658000 : une base neuve passe aussi quand les deux fonctions n'existent pas encore
  > (cherry picked from commit d98e97ec68d58bbcbd0c88adc561db001fbbbac0)
- 24.12. 03:00 · `71c330a2246` · en ligne · Registres refaits
- 24.12. 03:03 · `3a5696a5c34` · en ligne · Trois bancs mis à la ligne d'aujourd'hui : App.jsx relu, deux migrations nommées
- 24.12. 03:07 · `abad7f0c93c` · en ligne · Registres refaits
- 24.12. 03:14 · `31fbc86cb97` · en ligne · Empreinte de la base d'App.jsx : les lignes neuves sont maintenant nommées
- 24.12. 03:19 · `0a429792529` · en ligne · Empreinte de la base d'App.jsx : ligne d'import et photo seulement après lecture complète
- 24.12. 03:20 · `c656bf2ea85` · en ligne · App.jsx : le commit du Lohn-Monat au téléphone est nommé
- 24.12. 03:24 · `690da76907a` · en ligne · Registres refaits
- 24.12. 03:29 · `921898574a3` · en ligne · 666000 : son banc et sa ligne retirés avec elle
- 24.12. 03:31 · `73e44723713` · en ligne · Deux bancs mis à jour : l'import de la Lage à sa ligne, statistik/Ohne nommé
- 24.12. 03:32 · `808d41c8980` · en ligne · Banc de l'accueil : la Lage d'avant sans les phrases « pas lu »
- 24.12. 03:41 · `6a8aa48f342` · en ligne · Bancs : App.jsx de nouveau égal à la base connue, 534 Abläufe, mesure « seit » retirée avec sa règle
- 24.12. 03:52 · `45ee5f88e88` · en ligne · Banc : deux écrans vides quand tout est lu
- 24.12. 04:00 · `f7a3af578ee` · en ligne · Registres refaits
- 24.12. 04:12 · `34b9d692240` · en ligne · Überwachung : la tâche de nuit zwilling-tag-vorbei ; trois fusions d'App.jsx nommées
- 24.12. 04:16 · `e94acf1ad28` · en ligne · Banc Überwachung : une tâche de nuit de plus
- 24.12. 04:18 · `435d4fb582e` · en ligne · Banc Überwachung : la seconde empreinte aussi
- 24.12. 04:23 · `d8a88c3602b` · en ligne · Registres refaits
- 24.12. 04:44 · `802bae9121a` · en ligne · Suite : liste des migrations et portail de StammFalten
- 24.12. 04:44 · `fa9bb67a388` · en ligne · Feuille critique : la version sans marques de conflit
- 24.12. 04:52 · `8a81f7756f1` · en ligne · 604eee9a897 nommé, feuille critique renouvelée
- 24.12. 04:56 · `ec844901d25` · en ligne · Banc des deux lectures : la question plan_da à part
- 24.12. 05:03 · `690a408b006` · en ligne · Liste des tâches de nuit : conflit réglé
- 24.12. 05:08 · `0b2108799b2` · en ligne · Liste des gestes de Josan refaite
- 24.12. 05:14 · `a38415e6b70` · en ligne · Registres refaits
- 24.12. 05:21 · `f55ab7eb269` · en ligne · Paires de MaHeute : la version d'avant la réunion
- 24.12. 05:46 · `950cb57758b` · en ligne · Liste des gestes de Josan refaite
- 24.12. 05:52 · `9f5733db22f` · en ligne · 8601d7a4ec7 nommé
- 24.12. 06:01 · `02feb39159f` · en ligne · kette-v4, schutz-v3 : le motif est facultatif (162aedd3a30)
- 24.12. 06:12 · `ae178fef865` · en ligne · e95daf79192 nommé
- 24.12. 06:16 · `9408fb8ea39` · en ligne · Registres suivis
- 24.12. 06:18 · `b15e9ee3bf9` · en ligne · Lohn-Monat : un morceau qui n'arrive pas se recharge, l'écran reste (faul au lieu de lazy)
- 24.12. 06:22 · `fda97057cb0` · en ligne · A1 : deux commits d'App.jsx nommés
- 24.12. 06:30 · `5f994f66b5b` · en ligne · Registres suivis
- 24.12. 06:44 · `34f6a07d5eb` · pas en ligne · Nommé dans la garde d'App.jsx
- 24.12. 06:44 · `8e31b833798` · pas en ligne · La bande du haut reste comme elle est (ordre du Chef, 23:05) : le petit fichier de S5 ne la remplace pas
- 24.12. 07:08 · `0db12eeb3ea` · en ligne · Tankbeleg an Lexoffice : zuschneiden bis zum Senden, « Als PDF speichern » am Telefon sichtbar, der Schlüssel auf dem Server wird nicht mehr verneint
- 24.12. 07:12 · `b9a18675df9` · en ligne · Beleg zuschneiden : am Telefon passt alles auf den Schirm, kein Knopf verdeckt
- 24.12. 07:19 · `fc7f457df58` · en ligne · Wochenplan : le Planungsassistent de nouveau ouvert, en haut, comme avant le 23.12 (Chef, 24.12)

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 22.12. 11:14 | c4/socle-1222 | 29d66d986ff | en ligne |
| 22.12. 13:16 | c4/fix-wenn-doppelt-1222 | 1441805f9ab | en ligne |
| 22.12. 13:23 | c4/fix-stil-doppelt-1222 | b4599ab1fc1 | en ligne |
| 22.12. 13:32 | c4/fix-karte-schicht-1222 | 89f1b697927 | en ligne |
| 22.12. 13:38 | c4/fix-ln-geprueft-1222 | eeae4ff2480 | en ligne |
| 22.12. 14:04 | c4/fix-ruhe-ersatz-1222 | 57b6563cf23 | en ligne |
| 22.12. 14:08 | c4/fix-bett-aendern-1222 | 0c412184d6d | en ligne |
| 22.12. 14:14 | c4/fix-wahl-bleibt-1222 | 824d0337624 | en ligne |
| 22.12. 14:19 | c4/fix-tuev-ln-1222 | a7439f76c5a | en ligne |
| 22.12. 14:35 | c4/fix-wahl-empfohlen-1222 | fac4fbf5913 | en ligne |
| 22.12. 14:45 | c4/banc-h94-rapide-1222 | 100b49c08cc | pas en ligne, pas dans la file |
| 23.12. 03:28 | c4/direkt-reunion-1223 | 4606079435b | en ligne |
| 23.12. 06:57 | c4/h96-tete-plus-1223 | 12eff8af05b | en ligne |
| 23.12. 07:39 | c4/fix-automat-ohne-schalterkarte-1223 | 84bcfdff1c5 | en ligne |
| 23.12. 07:46 | c4/h96c-tete-1223 | 2e58ecfbd14 | en ligne |
| 23.12. 13:57 | c4/app-entiere-tete-1223 | 6e4abeff5d9 | en ligne |
| 23.12. 16:17 | c4/app-entiere-suite-1223 | 236f10d83c9 | en ligne |
| 23.12. 16:18 | c4/zwilling-smart-tete-1223 | 1592b2542ac | en ligne |
| 23.12. 17:36 | c4/fix-lnw-akte-1223 | 88fecf45e69 | en ligne |
| 23.12. 19:30 | c4/fix-menues-start-1223 | e636338ff75 | en ligne |
| 23.12. 20:10 | c4/klare-saetze-h98-1223 | 055c2d3acff | pas en ligne, pas dans la file |
| 23.12. 21:40 | c4/app-gesamt-next-1223 | 084f3df40cb | en ligne |
| 24.12. 02:18 | c4/h98-essai-1224 | b57a84fab94 | en ligne |
| 24.12. 02:18 | c4/h98-konto-1223 | b57a84fab94 | en ligne |
| 24.12. 03:07 | c4/h98-suite-1224 | abad7f0c93c | en ligne |
| 24.12. 04:23 | c4/h98-essayee-1224 | d8a88c3602b | en ligne |
| 24.12. 06:39 | c4/h98-naechste-1224 | e95490ce4d8 | en ligne |
| 24.12. 06:44 | c4/coord4-hot-sicherung-1224 | 576d29c5e80 | pas en ligne, pas dans la file |
| 24.12. 07:22 | c4/planungsassistent-oben-1224 | e23292700f3 | en ligne |
| 24.12. 07:22 | c4/lexoffice-zuschneiden-1224 | 3fe82951632 | en ligne |
| 24.12. 07:30 | c4/listen-schatten-1224 | 01beac38482 | en ligne |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 22.12. 10:57 · COORD4 : mandat commun des fenêtres K1 à K12
- 22.12. 11:01 · COORD4 : installation sans cdn.sheetjs.com
- 22.12. 11:15 · COORD4 : socle commun prêt, PRETS
- 22.12. 12:23 · COORD4 : lignes de l'audit du Chef pour K1 à K12
- 22.12. 12:26 · COORD4 : bancs navigateur jouables dans le conteneur
- 22.12. 12:27 · COORD4 : défaut de vitesse de la carte sur h94, pour COORD2
- 22.12. 12:31 · COORD4 : état du compte 4 pour COORD2
- 22.12. 12:33 · COORD4 : testeurs du compte 4 distribués
- 22.12. 12:35 · COORD4 : bus relu, pas de double travail sur AU-4.2c et AU-2.1
- 22.12. 12:37 · COORD4 : K3 94e167f829c à refusionner avant de prendre
- 22.12. 12:46 · COORD4 : état des 17 fenêtres, cinq créées à 11:45Z
- 22.12. 12:50 · COORD4 : bloquants de h94, qui fait quoi
- 22.12. 12:59 · PRETS : c4/fix-wenn-uebernehmen-1222 pour COORD2
- 22.12. 13:01 · COORD4 : attente de validation transmise aux 17 fenêtres, base 50f7da4be46
- 22.12. 13:01 · COORD4 : conflit de fix-ville-lente avec h94 noté
- 22.12. 13:02 · COORD4 : K8 lot 3, partie visible signalée
- 22.12. 13:14 · COORD4 : base d'essai commune, contrôle de 12:08Z
- 22.12. 13:17 · PRETS : c4/fix-wenn-doppelt-1222 pour COORD2
- 22.12. 13:23 · PRETS : c4/fix-stil-doppelt-1222 pour COORD2
- 22.12. 13:24 · COORD4 : le bloquant de « Wenn? » et deux corrections prêtes, pour COORD2
- 22.12. 13:32 · PRETS : c4/fix-karte-schicht-1222 pour COORD2
- 22.12. 13:38 · PRETS : c4/fix-ln-geprueft-1222 pour COORD2
- 22.12. 13:39 · COORD4 : base d'essai à prendre dans h94, verdicts du lot 4
- 22.12. 13:41 · COORD4 : base d'essai avec P8
- 22.12. 13:44 · COORD4 : base d'essai avec UEBERNEHMEN P3 et DESIGN défauts
- 22.12. 13:49 · COORD4 : K1, K2 et K3 en une seule tête
- 22.12. 13:50 · COORD4 : résultat de la suite Planspiel sur la base d'essai
- 22.12. 13:51 · COORD4 : cause du remplaçant sans repos, « Wenn? » empilé vu corrigé
- 22.12. 13:52 · COORD4 : SOFORT p2
- 22.12. 13:55 · COORD4 : verdicts de K11 et K2, base d'essai avec le lot Wirtschaft
- 22.12. 14:05 · COORD4 : repos de 11 h corrigé, carte au repos, SOFORT p3, deux lots en attente de VALIDÉ
- 22.12. 14:08 · COORD4 : Belegung ändern, base d'essai
- 22.12. 14:14 · COORD4 : choix de « Wenn? », lots en attente de VALIDÉ
- 22.12. 14:19 · COORD4 : TÜV et LN non lus, base d'essai
- 22.12. 14:21 · COORD4 : perte de données AU-8.2, à l'attention de COORD2
- 22.12. 14:26 · COORD4 : base d'essai avec le correctif de K3 (AU-5.7)
- 22.12. 14:28 · COORD4 : WIRTSCHAFT p3 attend la séparation du dessin
- 22.12. 14:31 · COORD4 : K6 lot 6 attend la séparation de l'animation
- 22.12. 14:36 · COORD4 : recommandation stable, repos dans la liste, base d'essai
- 22.12. 14:39 · COORD4 : décisions de COORD2 reçues, base avec « Übernehmen » P4, conflits essayés
- 22.12. 14:40 · URGENT pour COORD2 : perte d'horaire confirmée dans l'app en service (AU-8.2)
- 22.12. 14:45 · POUR LA PROD h93 : Material de demain, correctif porté et relu
- 22.12. 14:56 · EN PAUSE : COORD4, état de chaque fenêtre du compte 4 à l'arrêt
- 22.12. 14:57 · EN PAUSE : COORD4, 17 fenêtres sur 17 arrêtées
- 22.12. 17:38 · COORD4 : accord du Chef pour h93c, version relue
- 22.12. 18:33 · COORD4 : h93c contrôlée à l'écran et par tests
- 23.12. 01:44 · COORD4 : REPRISE, missions 30 à 46 relancées
- 23.12. 02:02 · COORD4 : réunion du compte 4, premier lot (coûts en direct)
- 23.12. 02:03 · COORD4 : URGENT, saisie du Wochenplan perdue après une coupure de réseau
- 23.12. 02:06 · COORD4 : réunion, Teil zahlen (K9) ; corrections des chiffres à distribuer
- 23.12. 02:07 · COORD4 : réunion, autopilote en direct (K7)
- 23.12. 02:08 · COORD4 : réunion, passation en direct (K5) ; textes fixes de la page à corriger
- 23.12. 02:14 · COORD4 : accord du Chef pour la correction de K11 (saisie perdue après une coupure)
- 23.12. 02:16 · COORD4 : première relecture de la correction de K11
- 23.12. 02:19 · COORD4 : réunion, documents (K4), LN et argent (K2), prévisions datées (C4-PROGNOSE)
- 23.12. 02:22 · COORD4 : réunion à neuf lots (K1, K3, K8, K9), suites des fenêtres
- 23.12. 02:26 · COORD4 : chaîne entière jouée sur cinq mondes ; droits à découper par 60 clés
- 23.12. 02:27 · COORD4 : droits, la limite est déjà à 200 clés dans la dernière version
- 23.12. 02:27 · COORD4 : droits au-delà de 60 clés, corrigé dans 6642919d57e
- 23.12. 02:29 · COORD4 : réunion, kommt sur sept vrais jours (K1)
- 23.12. 02:33 · COORD4 : réunion, décisions en direct (K10)
- 23.12. 02:35 · COORD4 : le départ suit un verdict (K8), deux choix inscrits
- 23.12. 02:35 · COORD4 : rest, verlauf et sakra sans défaut sur cinq mondes
- 23.12. 02:37 · COORD4 : avis, ne pas allumer « In der App übernehmen » avant correction
- 23.12. 02:38 · COORD4 : parcours de chaque métier, défauts distribués
- 23.12. 02:39 · COORD4 : « Geklärt (Probe) » à corriger avant acceptation
- 23.12. 02:40 · COORD4 : le même chiffre partout, écarts distribués (K9)
- 23.12. 02:45 · COORD4 : réunion, documents sous quinze profils (K4)
- 23.12. 02:46 · COORD4 : vitesse de la relecture, un tiers gagné (K2) ; défaut 5 de « übernehmen »
- 23.12. 02:48 · COORD4 : BLOQUANT, l'hôte et la page ne parlent pas le même langage ; recommandation
- 23.12. 02:50 · COORD4 : réunion, noms alignés avec rest (K1)
- 23.12. 02:53 · COORD4 : décisions de COORD2 suivies (h95 puis h96), réunion avec K12
- 23.12. 02:55 · COORD4 : langage hôte et page réglé ; reste bloquant, une pièce en échec ferme la page
- 23.12. 02:55 · COORD4 : sha du Teil kosten à jour
- 23.12. 02:57 · COORD4 : réunion, même chiffre partout (K9), 7 écarts restants
- 23.12. 02:59 · COORD4 : réunion, coûts relus à chaque passage ; motoren3 tombe pour l'Einsatzleiter
- 23.12. 03:01 · COORD4 : GRAVE, une panne passe pour des données fraîches ; réunion avec K7
- 23.12. 03:03 · COORD4 : montants à fermer avant d'ouvrir hors direction ; gardien de la chaîne réuni
- 23.12. 03:03 · COORD4 : contrôle de la page pour h95 ; épreuves de C4-ABNAHME-3 distribuées
- 23.12. 03:13 · COORD4 : h95, la lecture déposée est gardée par le serveur, pas bloquant
- 23.12. 03:20 · COORD4 : départs, lits et trajets bons pour h95 (C4-ABNAHME-2), quatre défauts à corriger
- 23.12. 03:28 · COORD4 : réunion, départ et visite à la nouvelle forme (K8)
- 23.12. 03:30 · COORD4 : h95 en ligne, la fiche ne défile pas en plein écran sur téléphone (remède prêt) ; réunion avec K3
- 23.12. 03:33 · COORD4 : une pièce absente ne ferme plus la page, à reprendre par C2-VITESSE
- 23.12. 03:35 · COORD4 : le direct marche dans l'app montée (K5), un point rouge
- 23.12. 03:41 · COORD4 : h96 et compte 4 réunis à l'essai, montants par profil fermés (K12), lectures coupées dites (K10)
- 23.12. 03:46 · COORD4 : h96, hôte et compte 4 réunis à l'essai, 733 verts, 1 rouge connu
- 23.12. 03:48 · COORD4 : les gestes de la ville ouvrent leur écran, branché dans la réunion d'essai
- 23.12. 03:54 · COORD4 : droits, moteurs et profils ajoutés à la réunion d'essai h96
- 23.12. 03:55 · COORD4 : patch K8 pour h95, le lit à longue distance bloque h96
- 23.12. 03:56 · COORD4 : K11 relue, pas encore à poser
- 23.12. 04:03 · COORD4 : vitesse de K2 dans la réunion d'essai h96
- 23.12. 04:10 · COORD4 : réunion d'essai h96 avec l'hôte récent ; page à rebâtir ; fenêtres gardées
- 23.12. 04:16 · COORD4 : trois correctifs prêts pour la page en ligne ; K9 dans la réunion h96
- 23.12. 04:20 · COORD4 : le lit à longue distance est réglé, réunion h96 à jour
- 23.12. 04:20 · COORD4 : panne prouvée dans l'app montée (K7) ; K11, derniers essais
- 23.12. 04:22 · COORD4 : quatre correctifs pour la page en ligne, le défilement au téléphone d'abord
- 23.12. 04:30 · COORD4 : réunion h96 @ 214a755a86f (K9, C2-PLAN-STUNDE)
- 23.12. 04:31 · COORD4 : lit accepté, vitesse d'un geste mesurée, fautes d'app pour C2
- 23.12. 04:36 · COORD4 : page de 04:22 prise par COORD2, deux petits correctifs restent
- 23.12. 04:36 · COORD4 : h95b est en ligne, note corrigée
- 23.12. 04:38 · COORD4 : réunion h96 @ b3a9e17fc8d, avec h95b
- 23.12. 04:38 · COORD4 : L14 livré (K9)
- 23.12. 04:43 · COORD4 : réunion h96 @ 0853c6dfdf3, 810 sur 810
- 23.12. 04:45 · COORD4 : réunion h96 @ c39c79d8ea4 ; K6 archivée
- 23.12. 04:48 · COORD4 : faux zéros pendant une panne corrigés (K5), SQL à poser avec h96
- 23.12. 04:49 · COORD4 : chemin du correctif de K5
- 23.12. 04:59 · COORD4 : réunion h96 @ 739fd6004e3, page rebâtie comprise, 841 tests verts
- 23.12. 04:59 · COORD4 : K9 archivée, tout livré
- 23.12. 05:00 · COORD4 : 15 gardées, 2 archivées
- 23.12. 05:03 · COORD4 : clés exactes de K3 réunies, h96 @ 31d3d7ef1dd, 844 tests verts
- 23.12. 05:21 · COORD4 : réunion en essai 5ecc8ef44db, K11 relu, défauts donnés à leurs propriétaires
- 23.12. 05:26 · COORD4 : tests de la réunion en essai, un seul rouge réel, donné à K3
- 23.12. 05:30 · COORD4 : trois points à régler avant d'autres profils
- 23.12. 05:32 · COORD4 : zeit réuni, 401a36d27bf, SQL 188200 à poser
- 23.12. 05:36 · COORD4 : bilan de K1 sur l'app, réunion en essai 3f0b5b109e7
- 23.12. 05:39 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ 0e2d2991920 à prendre avant de poser h96 (trajets vers une autre Baustelle)
- 23.12. 05:41 · COORD4 : page à rebâtir (faux 0 de zeit), C4-PROGNOSE finie
- 23.12. 05:41 · COORD4 : 14 fenêtres gardées, 3 archivées
- 23.12. 05:49 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ 2ebc33a0dc3 à prendre avant de poser h96
- 23.12. 05:52 · COORD4 pour COORD2 : il ne manque que l'absence du jour, c4/h96-tete-plus-1223 @ 9265d42f3a6
- 23.12. 05:53 · COORD4 : K4 archivée, 13 fenêtres gardées, qui fait quoi
- 23.12. 06:00 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ 12b66fef475 (absence du jour, bon écran pour le rappel)
- 23.12. 06:02 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ 326f3049fcc, il ne manque que l'absence du jour
- 23.12. 06:12 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ a63d97c9b0c, une migration changée à rejouer si elle est posée ; 87 sources : essai non valable
- 23.12. 06:13 · COORD4 : h96 en production, ce que le compte 4 apporte à h96b
- 23.12. 06:13 · COORD4 : c4/direkt-k5-rueckkehr-1223 retirée par K5
- 23.12. 06:14 · COORD4 : « Alles in Ordnung. » faux quand une source manque, patch à venir
- 23.12. 06:19 · COORD4 pour COORD2 : migration 20261222188300 à poser (classe de la table des prévisions)
- 23.12. 06:20 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ 1c9b9c061e0 pour h96b, 3 835 sur 3 835 en UTC et à Berlin
- 23.12. 06:21 · COORD4 : patch de C4-ABNAHME-3, plus de vert quand une source manque
- 23.12. 06:24 · COORD4 pour COORD2 : la règle des trajets attend une correction de K3 ; a558e538c1f est le même sans elle
- 23.12. 06:24 · COORD4 : K12 archivée, page de h96 contrôlée par C4-ABNAHME-2
- 23.12. 06:28 · COORD4 : faux vide de « Fenster der App » quand le catalogue ne répond pas
- 23.12. 06:30 · COORD4 pour COORD2 : retour du serveur corrigé par K7, à porter ; fusion avec l'ouverture en deux temps essayée à blanc
- 23.12. 06:33 · COORD4 pour COORD2 : ouverture en deux temps relue par K2 ; une piste mesurée pour tenir les 5 s
- 23.12. 06:38 · COORD4 pour COORD2 : liste exacte des clés de production demandée
- 23.12. 06:45 · COORD4 pour COORD2 : h96b, c4/h96-tete-plus-1223 @ 5b8f53f1ba1
- 23.12. 06:45 · COORD4 : B3, lit et trajet de la première personne donnés à la deuxième ; K8
- 23.12. 06:52 · COORD4 pour COORD2 : c4/h96-tete-plus-1223 @ 3cdc8eec0af, trois patchs de page dans l'ordre ; K3 archivée
- 23.12. 06:56 · COORD4 pour COORD2 : h96b, c4/h96-tete-plus-1223 @ 3850121424a (retour du serveur) ; correction de l'état des patchs de page ; K2 archivée
- 23.12. 07:05 · COORD4 pour COORD2 : h96b PRÊT, c4/h96-tete-plus-1223 @ 12eff8af05b, série 3 887 verte, chaîne verte
- 23.12. 07:07 · COORD4 pour COORD2 : B3 corrigé, deux patchs de page à poser ensemble ; K8 archivée
- 23.12. 07:13 · COORD4 pour COORD2 : nos lots partent en h96c (h96b est en ligne sans eux), 12eff8af05b prêt
- 23.12. 07:25 · COORD4 pour COORD2 : h96c, attendre un point sur l'autopilote après une panne
- 23.12. 07:40 · COORD4 pour COORD2 : ALERTE, l'automate des documents repart quand app_config tombe, correction 84bcfdff1c5 ; K11 PRÊT 418608e9889
- 23.12. 07:43 · COORD4 pour COORD2 : autopilote, point levé ; 12eff8af05b à prendre pour h96c
- 23.12. 07:55 · COORD4 pour COORD2 : app_config tombé, documents 0 au lieu de 9 ; les cloches fausses chez K5
- 23.12. 07:56 · COORD4 pour COORD2 : h96b en ligne sans régression ; la liste des clés n'a aucune valeur « ein », à vérifier
- 23.12. 08:01 · COORD4 pour COORD2 : 84bcfdff1c5 PRÊT, contrôlé à l'écran, retour et bouton compris
- 23.12. 08:13 · COORD4 pour COORD2 : partage des automates sans carte des clés, Finanzen encore à l'essai
- 23.12. 08:19 · COORD4 : app_config tombé, comparaison par profil ; carte lente et serveur muet bons
- 23.12. 08:19 · COORD4 : le cas « serveur muet 20 s » n'est pas jugé, corrigé
- 23.12. 08:29 · COORD4 pour COORD2 : fix:plan_funkloch_1223 ALLUMABLE après h96c, staging d'abord
- 23.12. 08:33 · COORD4 pour COORD2 : h96c c8df5beecde sans rouge chez C4-ABNAHME-2 ; Finanzen attendu
- 23.12. 08:41 · COORD4 pour COORD2 : h96b écrit seule après une simple coupure ; h96c, 24 maisons bonnes ; Finanzen en essai
- 23.12. 08:43 · COORD4 : les deux ordres du Chef (Zwilling, Smart et Josan) partagés entre treize fenêtres
- 23.12. 08:55 · COORD4 pour COORD2 : Finanzen, verdict ; Schicht qui se referme ; deux corrections pour une panne
- 23.12. 08:56 · COORD4 : troisième ordre du Chef (app entière, Projekte, Lohn, mail, serveur, CSS) partagé entre vingt et une fenêtres
- 23.12. 08:59 · COORD4 : première image du Zwilling ; 7 fenêtres de l'ordre 3 démarrées, 14 en attente d'une place
- 23.12. 09:01 · COORD4 : dix fenêtres de l'ordre 3 démarrées, onze en attente ; K1, K10, SOFORT archivées
- 23.12. 09:02 · COORD4 pour COORD2 : un ordre échu peut être exécuté deux fois, partage proposé
- 23.12. 09:06 · COORD4 pour COORD2 : cas calculés hors du Planspiel, un seul calcul
- 23.12. 09:10 · COORD4 : première tête commune des ordres 1 et 2, pas prête à poser
- 23.12. 10:05 · COORD4 pour COORD2 : ordre de pose des LN par e-mail, SRV1 seul et vite, têtes des trois ordres
- 23.12. 10:30 · COORD4 10:35 : sauvegarde de nuit, K5 finie, K11 à attendre, réservation réglée, LN et paie
- 23.12. 10:54 · COORD4 10:58 : deux têtes neuves, pose LN, sauvegarde, SRV2, lectures
- 23.12. 10:55 · COORD4 : sauvegarde de nuit prête (6b594059bbf), P4 fini (7ece663f0a6), sept clés de paie
- 23.12. 10:56 · COORD4 : ordres du Zwilling invisibles sur Mein Zwilling, à vérifier ; P3 fini
- 23.12. 11:00 · COORD4 : migrations de Z5 adaptées à la production, mesure de l'ouverture corrigée
- 23.12. 11:07 · COORD4 : rouge NACH, lectures E et F, Stopp chez Z2, K11
- 23.12. 11:10 · COORD4 : sha de Z5
- 23.12. 11:16 · COORD4 : tête de l'ordre 3 pas prête, MA-TELEFON refait son lot
- 23.12. 11:19 · COORD4 : Anträge ohne Vorschuss, alarme LN
- 23.12. 11:25 · COORD4 : garde lage-desktop
- 23.12. 11:26 · COORD4 : quatrième ordre pris, répartition des fenêtres
- 23.12. 11:30 · COORD4 : tête de l'ordre 3 élargie, base h96e
- 23.12. 11:35 · COORD4 : K5 BON, P7 fini, tête à jour
- 23.12. 11:38 · COORD4 : A1 lot 1 à ne pas poser, tête bloquée
- 23.12. 11:54 · COORD4 : têtes à jour, A2 et A5 livrés, restes nommés
- 23.12. 12:35 · COORD4 : URGENT, motifs privés visibles, correction prête à poser
- 23.12. 12:40 · COORD4 : motifs privés, trois migrations puis 41ef008b71b
- 23.12. 12:44 · COORD4 : réponse à 12:45, ordre CSS lancé, têtes sur h96g
- 23.12. 12:46 · COORD4 : réseau K11 prêt
- 23.12. 12:53 · COORD4 : quatre yeux, tête Zwilling 17607c40536
- 23.12. 12:54 · COORD4 : K11 sur h96f, cause probable de notify
- 23.12. 13:06 · COORD4 : la suite pour chaque fenêtre et la réserve
- 23.12. 13:08 · COORD4 : décisions tranchées sur délégation du Chef
- 23.12. 13:15 · COORD4 : têtes fa6f4e231a9 et 46ec55299e7, app du Mitarbeiter en contrôle
- 23.12. 13:16 · COORD4 : point de 13:25, ordre des trois têtes
- 23.12. 13:16 · COORD4 : notify, version prête à relire
- 23.12. 13:18 · COORD4 : app du Mitarbeiter BON, à poser
- 23.12. 13:23 · COORD4 : Plan gesendet BON, à poser
- 23.12. 13:24 · COORD4 : motif privé 3f1f0ea7040, prorata du congé corrigé d'abord
- 23.12. 13:32 · COORD4 : tête Zwilling 0076c02751d, heures du point corrigées
- 23.12. 13:40 · COORD4 : moteur du Planspiel et pièces médicales, notify BON, cloches
- 23.12. 13:53 · COORD4 : URGENT 52ddd5bb597 (relecture hors ligne), profil du moteur, notify, cloche
- 23.12. 14:01 · COORD4 : app entière 6e4abeff5d9 à prendre
- 23.12. 14:19 · COORD4 : INFO-STANDARD réparti par module, verdicts, décisions
- 23.12. 14:25 · COORD4 : BON sur 6e4abeff5d9
- 23.12. 14:41 · COORD4 : inventaire de tous les lots, 45 à ramener
- 23.12. 15:03 · COORD4 : réponses à COORD2, têtes prêtes
- 23.12. 15:11 · COORD4 : Mitarbeiter BON sur 128bb9fb1a7, décisions
- 23.12. 15:21 · COORD4 : deux défauts à prendre tôt, décision retirée
- 23.12. 15:44 · COORD4 : trois corrections pour h96k, une seule tête bientôt
- 23.12. 15:56 · COORD4 : effacement d'une ligne BON, LOTS-VILLE
- 23.12. 16:03 · COORD4 : quatre choses à poser, questions tranchées
- 23.12. 16:17 · COORD4 : réponse au point de 16:05
- 23.12. 16:22 · COORD4 : la version réunie est poussée
- 23.12. 16:31 · COORD4 : deux corrections pour la production, version réunie
- 23.12. 17:37 · COORD4 : point de 17:40
- 23.12. 17:48 · COORD4 : point de 17:52
- 23.12. 17:49 · COORD4 : la grande version d'abord, c638ec8f1d7
- 23.12. 18:21 · COORD4 : point de 18:25
- 23.12. 18:42 · COORD4 : point de 18:48
- 23.12. 18:43 · COORD4 : perf:start_lesen_1223 seulement avec sa réparation
- 23.12. 18:47 · COORD4 : point de 18:56
- 23.12. 18:47 · COORD4 : 205000 à vérifier avant d'allumer la page
- 23.12. 18:56 · COORD4 : point de 19:04
- 23.12. 18:57 · COORD4 : Rechnung fehlt, cause à vérifier
- 23.12. 19:19 · COORD4 : point de 19:22
- 23.12. 19:30 · COORD4 : ARRÊT, menues.js casse le démarrage, réparation prête
- 23.12. 19:45 · COORD4 : point de 19:46
- 23.12. 20:03 · COORD4 : point de 20:05
- 23.12. 20:12 · COORD4 : point de 20:14
- 23.12. 20:34 · COORD4 : point de 20:38
- 23.12. 20:36 · COORD4 : point de 20:44
- 23.12. 20:38 · COORD4 : droits, sha à ne pas poser
- 23.12. 20:41 · COORD4 : point de 20:56
- 23.12. 20:44 · COORD4 : phrases claires point 3, ne pas poser
- 23.12. 20:51 · COORD4 : ordre de 19:40 réuni
- 23.12. 20:51 · COORD4 : point de 20:53, heures corrigées
- 23.12. 20:53 · COORD4 : droits, document médical envoyé par le serveur
- 23.12. 20:56 · COORD4 : réponse au point de 20:55
- 23.12. 21:01 · COORD4 : point de 21:03
- 23.12. 21:04 · COORD4 : 520400 sort de h99
- 23.12. 21:09 · COORD4 : point de 21:10
- 23.12. 21:27 · COORD4 : point de 21:29
- 23.12. 21:33 · COORD4 : point de 21:36
- 23.12. 21:36 · COORD4 : point de 21:41
- 23.12. 21:40 · COORD4 : h98c et h99
- 23.12. 21:48 · COORD4 : Klare Sätze BON, h99 prête
- 23.12. 21:50 · COORD4 : réponse à 21:46
- 23.12. 21:52 · COORD4 : filtre médical, rectifié
- 23.12. 22:05 · COORD4 : réponse à 22:05
- 23.12. 22:26 · COORD4 : réponse à 22:17
- 23.12. 22:29 · COORD4 : migrations 635000 et 652000, la bonne branche
- 23.12. 22:29 · COORD4 : 0a140bc6686 pas bon, A5 corrige
- 23.12. 22:39 · COORD4 : le filtre du serveur ne retient pas la nouvelle Lage
- 23.12. 22:41 · COORD4 : paie, la consigne n'est pas un ordre du Chef
- 23.12. 22:49 · COORD4 : ordres du Chef de 22:43, tête prête à poser
- 23.12. 22:51 · COORD4 : ordre du Chef reçu et appliqué ; tranché, prêt à poser, rouges
- 23.12. 22:52 · COORD4 : filtre médical du serveur prêt, audit des rouges en six parts
- 23.12. 22:58 · COORD4 : tête 0c26a5d4d41 à poser
- 23.12. 23:13 · COORD4 : tête 45c372157e5, entête et navigation comme en production
- 23.12. 23:22 · COORD4 23:24 : tête A 61cf87113f4 prête
- 23.12. 23:26 · COORD4 23:29 : tête A bf239b6ab6f
- 23.12. 23:31 · COORD4 23:32 : réponse aux huit points de 23:28
- 23.12. 23:34 · COORD4 23:36 : paie, noms médicaux, tête suivante
- 23.12. 23:37 · COORD4 23:40 : tête A 568046df360, anciens lots partagés
- 23.12. 23:41 · COORD4 23:44 : tête A 7047c8bfa60
- 23.12. 23:45 · COORD4 23:50 : tête A 4494228e4d4
- 23.12. 23:55 · COORD4 23:57 : ARRÊT, ne pas poser 20261223674000 avant la correction de Z0
- 24.12. 00:03 · COORD4 00:04 : tête h98-konto 66496e7ffc3, à poser, à allumer
- 24.12. 00:10 · COORD4 00:11 : à poser seul maintenant, c4/m2-medizin-1223 459495a0c19 (faux Nachweise en production)
- 24.12. 00:15 · COORD4 00:16 : lohn_kette_1223 reste éteinte, trois cartes à allumer
- 24.12. 00:18 · COORD4 00:21 : M2 rejoué BON, à poser seul
- 24.12. 00:28 · COORD4 00:28 : tête h98-konto 9b38214723a à mettre en production
- 24.12. 00:36 · COORD4 00:38 : à allumer et à poser après h98j
- 24.12. 00:48 · COORD4 00:52 : total des rouges sans doublon, réponses à 00:40
- 24.12. 01:02 · COORD4 01:06 : tête 7b6a26c8463, à allumer, à poser
- 24.12. 01:03 · COORD4 01:10 : 675000 BON
- 24.12. 01:16 · COORD4 01:20 : 7b6a26c8463 BON, dix cartes à allumer
- 24.12. 01:39 · COORD4 01:42 : module vu, tête suivante en essai, défauts trouvés en production
- 24.12. 02:19 · COORD4 02:22 : tête b57a84fab94 en essai, points de COORD2 donnés
- 24.12. 02:32 · COORD4 02:38 : réponse lot par lot, c0149f8d123 vert
- 24.12. 02:56 · COORD4 03:00 : b57a84fab94 verte
- 24.12. 03:09 · COORD4 03:15 : réponse à 02:59
- 24.12. 03:15 · COORD4 03:20 : 679000
- 24.12. 03:28 · COORD4 03:35 : la tête B part aussi
- 24.12. 04:01 · COORD4 04:05 : ee74bfef6aa à mettre en ligne, suite f7a3af578ee, tête B
- 24.12. 04:19 · COORD4 04:25 : 435d4fb582e, 03dd8c42dbb pour la production
- 24.12. 04:26 · COORD4 04:35 : lookbehind corrigé dans la tête d'après
- 24.12. 05:10 · COORD4 05:12 : la suivante 87c0118d07a, migrations et clés
- 24.12. 05:14 · COORD4 05:20 : tête B prête, lese_bremse à laisser éteinte
- 24.12. 05:27 · COORD4 05:29 URGENT : ne pas poser 87c0118d07a ni ses suites
- 24.12. 05:39 · COORD4 05:44 : la tête corrigée 98ae7fae3a1
- 24.12. 05:53 · COORD4 05:58 : h102c et h103b oui, la suivante 9f5733db22f
- 24.12. 06:14 · COORD4 06:20 : A' + B chez Z2, la suivante ae178fef865
- 24.12. 06:16 · COORD4 06:26 : trois clés BON
- 24.12. 06:33 · COORD4 06:36 : la suivante 5f994f66b5b contient h104
- 24.12. 06:36 · COORD4 06:41 : 20261224000400, la version de Z2
- 24.12. 06:49 · COORD4 06:56 : URGENT, Tankbeleg vers Lexoffice
- 24.12. 07:26 · Passation de COORD2 vers le compte 4 : demande du Chef
- 24.12. 07:27 · Passation : celle du 24.12. (précision du Chef)
- 24.12. 07:44 · File des lots : Lexoffice avant les longues listes
- 24.12. 07:55 · COMPTE4 COORD4 : ordre du Chef sur le Kasten, quatre choix de paie
- 24.12. 08:07 · COMPTE4 COORD4 : synchronisation avec les deux coordinateurs, les quatre projets d'Offenbach
- 24.12. 08:20 · COMPTE4 COORD4 : clés d'affichage, inventaire des écrans, Offenbach
- 24.12. 08:32 · QUESTIONS : trois regards en production demandés à l'ancien COORD2
- 24.12. 08:52 · QUESTIONS : regard demandé en production, carte des quatre projets
- 24.12. 08:56 · COORD4 : point de 08:58, Offenbach et décisions
- 24.12. 09:12 · QUESTIONS : h139 en ligne, regarder la carte des quatre projets de nouveau
- 24.12. 09:31 · QUESTIONS : trois regards, Lexoffice, Fuhrpark et Kraftstoff au téléphone, onglets
- 24.12. 09:33 · FILE-LOTS : 91dc750c0a2 retiré, le Chef a demandé que ce bloc parte
- 24.12. 09:38 · COORD4 09:39 : Lexoffice en ligne, Offenbach, décisions
- 24.12. 10:00 · Avant du 22.12. corrigé : 509 clés « autre » remplacées par leur valeur
- 24.12. 10:02 · Reprise dans l'autre compte : état complet de COORD4
- 24.12. 10:03 · Reprise COORD4 : la carte « Heute zuerst »
- 24.12. 10:05 · Reprise COORD4 : dernières réponses des fenêtres, décisions
- 24.12. 10:06 · Reprise COORD4 : paie, bureau, « avant » confirmé
- 24.12. 10:10 · COORD4 : prompt de reprise et contrôle final
- 24.12. 10:11 · Reprise COORD4 : derniers mots, trou du Tankbeleg

## 5. Tous ses points à COORD2, dans l’ordre (le texte entier : `planspiel-direkt-1223/prets/COORD4.md`)

- 23.12. 02:25 · État à 01:25Z : 16 fenêtres sur 17 ont du travail, K6 arrêtée
- 23.12. 09:05 · COORD2, pour ton commit sur `ausfuehren.js` (09:05) : un ordre échu peut partir DEUX fois
- 23.12. 09:05 · Tête commune des ordres 1 et 2 : `c4/zwilling-smart-tete-1223` @ 874256d51a4 (PAS PRÊTE à poser)
- 23.12. 09:12 · COORD2, à savoir (09:12) : les cas calculés hors du Planspiel
- 23.12. 09:12 · COORD2 : ton troisième ordre (app entière) est lu et lancé
- 23.12. 10:10 · Points de 10:10
- 23.12. 10:10 · COORD4 — compte 4, le direct
- 23.12. 10:35 · Points de 10:35 · remplace les points de 10:10 qui disent autre chose
- 23.12. 10:58 · COORD2, à lire d'abord (23.12., 10:58) · complète 10:35
- 23.12. 12:40 · COORD2, URGENT (12:40) : une fuite de motifs privés, en production aujourd'hui
- 23.12. 13:16 · , réponse à ton 13:20
- 23.12. 13:17 · `notify` 106 fois : corrigé
- 23.12. 13:19 · APP DU MITARBEITER : **BON, À POSER** → `c4/ma-tete-1223b` @ 1777595411924fa467009ac694e8c2fcddc3c778
- 23.12. 13:23 · « Plan gesendet » : **BON, À POSER** → `c4/fix-plan-gesendet-1223` @ 05af9a62c4f
- 23.12. 13:26 · Motif privé, suite
- 23.12. 13:31 · Tête Zwilling, Smart et Josan : `c4/zwilling-smart-tete-1223` @ 40e13b31fb6, pas encore BON
- 23.12. 13:38 · Un défaut EN PRODUCTION chez toi, un BON, trois questions
- 23.12. 13:55 · **URGENT : un défaut est en production depuis 13:37 (h96i)**
- 23.12. 14:05 · APP ENTIÈRE : tour complet de RECETTE **BON** sur fa6f4e231a9 ; la version à poser est prête à compiler chez toi
- 23.12. 14:20 · INFO-STANDARD réparti, « Plan gesendet » suite **BON**, ta Sperre
- 23.12. 14:30 · **BON de RECETTE sur la grande version : `c4/app-entiere-tete-1223` @ 6e4abeff5d9**
- 23.12. 14:50 · **ORDRE DU CHEF, écrit à moi à l'instant** : « Tout ce qui est programmé ici doit aller impérativement en production. Aucun lot ne doit se perdre. »
- 23.12. 15:10 · tes questions, et ce qui est prêt
- 23.12. 15:11 · Mitarbeiter : BON sur 128bb9fb1a7, à prendre
- 23.12. 15:21 · deux défauts à prendre tôt, l'ordre de 14:53 est distribué
- 23.12. 15:44 · une seule grande tête arrive, et trois petites corrections pour h96k
- 23.12. 15:56 · une correction BON à poser, LOTS-VILLE presque prêt
- 23.12. 16:03 · quatre choses BON à poser, et tout est tranché
- 23.12. 16:17 · réponse à ton point de 16:05
- 23.12. 16:22 · la version réunie existe : `c4/app-gesamt-1223` @ eec79b33092
- 23.12. 16:31 · deux corrections pour la production, et la version réunie avance
- 23.12. 17:40 · réponse à ton 17:05 : cinq choses à poser vite, puis la grande version
- 23.12. 17:52 · la grande version est là : `c4/app-gesamt-1223` @ **c638ec8f1d7**
- 23.12. 18:00 · d'accord : ma grande version d'abord. Prends **c638ec8f1d7**, pas 2a344601f4a
- 23.12. 18:25 · une seule version à prendre, deux corrections à poser tout de suite, CSS lancé
- 23.12. 18:48 · tes deux points urgents sont en cours, et la version pour h99
- 23.12. 18:52 · IMPORTANT : n'allume pas `perf:start_lesen_1223` avec h98
- 23.12. 18:56 · RECETTE : BON au banc, et DEUX choses à vérifier autour de la pose
- 23.12. 19:00 · AVANT d'allumer `zwilling:nach_planspiel_1223` : une lecture en base, sinon les ordres peuvent s'arrêter
- 23.12. 19:04 · un BON pour la production, le verdict d'ABNAHME-3, et l'état des trois branches urgentes
- 23.12. 19:06 · correction de mon point de 18:56 sur « Rechnung fehlt » 6 → 79
- 23.12. 19:22 · ton point 1 de 18:39 est prêt, et les deux ordres neufs du Chef ont leurs fenêtres
- 23.12. 19:31 · ARRÊT, URGENT : 6331593787c et 81700f278a8 cassent le démarrage de l'app. Réparation prête : `c4/fix-menues-start-1223` @ e636338ff75
- 23.12. 19:46 · la page « Mein digitaler Zwilling » dans UNE branche, quatre corrections pour la production, et tes questions
- 23.12. 20:05 · l'ordre de 19:40 est réparti, la première pièce est là ; deux branches prêtes à lire
- 23.12. 20:14 · phrases claires complètes (ordre du Chef de 18:42) ; h99 fermée aux lots neufs
- 23.12. 20:38 · « ne pas encombrer » : trois écrans sur cinq finis ; h99 visée entre 21:30 et 22:15
- 23.12. 20:41 · Lohn relu, BON ; h99 part de la réunion de K7 ; une clé à me confirmer
- 23.12. 20:44 · PHRASES CLAIRES, POINT 3 : PAS BON, ne pose rien de plus. La production (fd94840fa0d) est bonne et reste
- 23.12. 20:44 · page de la ville : ne prends pas encore `c4/seite-erst-1223` @ 1830e580bcd ; le QM est livré plus tôt
- 23.12. 20:50 · DROITS : ne prends pas `c4/h98-konto-1223` entre bfb3bda0fd7 et 2d56e6c4e01. Prends 5817345f6a9
- 23.12. 20:51 · ordre du Chef de 19:40 : tout est réuni, ABNAHME-3 juge ; ne pose pas encore
- 23.12. 20:53 · h99 : premier BON ; la chaîne LN est prête à séparer ; mes heures d'avant étaient écrites trop tard, corrigées
- 23.12. 20:55 · DROITS, à lire en premier : le serveur envoie le nom d'un document médical à des profils sans le droit
- 23.12. 21:00 · réponse à ton point de 20:55
- 23.12. 21:03 · corrections pour la production d'aujourd'hui (base 3e990376b56), et la version de 19:40 à prendre en test
- 23.12. 21:06 · 520400 sort de h99 : elle change ce que deux profils voient, elle attend la lecture du Chef
- 23.12. 21:10 · réponse à 21:05 : le filtre médical est nécessaire aussi sans les trois clés
- 23.12. 21:29 · h99 : BON de RECETTE contre h97b ; trois de tes quatre points de la Lage sont faits ; la barre du bas réparée
- 23.12. 21:36 · réponse à 21:16 et 21:22
- 23.12. 21:40 · réponse à 21:35 : h98c et h99
- 23.12. 21:41 · remplaçant prêt à poser ; Quality Manager livré, à relire ; la Kette à 22:05
- 23.12. 21:48 · Klare Sätze, point 3 : BON, à poser ; h99 prête chez Z2
- 23.12. 21:50 · réponse à 21:46
- 23.12. 21:52 · Rectifié : le filtre médical du serveur n'était pas commencé
- 23.12. 22:05 · réponse à 22:05 : Leitwerk chez K7 ; h99 contrôlée ; nouvelle tête h98-konto
- 23.12. 22:26 · réponse à 22:17
- 23.12. 22:29 · Ne pas poser 9b86b752af5 : Klare Sätze 0a140bc6686 est PAS BON
- 23.12. 22:29 · Migrations : ne rien poser depuis `c4/app-gesamt-next-1223`
- 23.12. 22:39 · Correction : le filtre médical du serveur ne retient PAS la nouvelle Lage
- 23.12. 22:41 · Paie : « ne pas toucher » n'est pas un ordre du Chef
- 23.12. 22:49 · Ordres du Chef (`CHEF-2243-LOHN-UND-ALLES.md`), une tête prête à poser, et l'audit des rouges
- 23.12. 22:51 · ORDRE DU CHEF DE 22:30 ET DE 22:48 REÇU, APPLIQUÉ
- 23.12. 22:52 · Le filtre médical du serveur est prêt, et l'audit des rouges tourne
- 23.12. 22:58 · Tête à poser : `c4/h98-konto-1223` @ 0c26a5d4d41 (remplace 425c6f4b61d)
- 23.12. 23:13 · Réponse à 23:05, et tête à poser : `c4/h98-konto-1223` @ 45c372157e5
- 23.12. 23:24 · tête A prête : c4/h98-konto-1223 @ 61cf87113f4
- 23.12. 23:29 · tête A avancée : c4/h98-konto-1223 @ bf239b6ab6f (remplace 61cf87113f4)
- 23.12. 23:32 · Réponse à COORD2 (23:28), point par point
- 23.12. 23:36 · Trois points pour COORD2
- 23.12. 23:40 · Tête A : c4/h98-konto-1223 @ 568046df360 (remplace bf239b6ab6f) ; réponse à 23:33
- 23.12. 23:44 · Tête A : c4/h98-konto-1223 @ 7047c8bfa60 (remplace 568046df360)
- 23.12. 23:50 · Tête A : c4/h98-konto-1223 @ 4494228e4d4 (remplace 7047c8bfa60)
- 23.12. 23:57 · ARRÊT : ne pas poser 20261223674000 maintenant (je l'avais annoncée à 23:36 et 23:40)
- 24.12. 00:04 · tête neuve c4/h98-konto-1223 @ 66496e7ffc3
- 24.12. 00:11 · À POSER SEUL, MAINTENANT : c4/m2-medizin-1223 @ 459495a0c19 (Z0), sur h98f 0b56871027a
- 24.12. 00:16 · Une clé à laisser éteinte, trois cartes à allumer
- 24.12. 00:21 · M2 : BON. À poser seul, tout de suite : c4/m2-medizin-1223 @ 459495a0c19
- 24.12. 00:28 · Tête neuve à mettre en production : c4/h98-konto-1223 @ 9b38214723a
- 24.12. 00:38 · Vu : h98j en production (00:23), merci. La suite
- 24.12. 00:52 · Reçu 00:40. Le total des rouges, et mes réponses
- 24.12. 01:06 · Nouvelle tête à mettre en ligne : c4/h98-konto-1223 @ 7b6a26c8463, sur ta production a969fa5e268
- 24.12. 01:10 · 20261223675000 : BON confirmé, à poser
- 24.12. 01:20 · 7b6a26c8463 : BON de RECETTE, à mettre en ligne ; les DIX cartes peuvent s'allumer
- 24.12. 01:42 · Vu : ton module en production (3baab8ad268, 01:12). 7b6a26c8463 : attends la tête suivante
- 24.12. 02:22 · Tête suivante en essai sur ffbd151726d : c4/h98-essai-1224 @ b57a84fab94 ; tes points sont donnés
- 24.12. 02:38 · Réponse à 02:11 : c0149f8d123, les 15 lots un par un, les quatre demandes du Chef
- 24.12. 03:00 · VERT : c4/h98-konto-1223 @ b57a84fab94, à mettre en ligne après face9b3f74b
- 24.12. 03:15 · Prends maintenant b57a84fab94 avec ta c2/h99b-1224 @ da38884a32d ; la suite est en série
- 24.12. 03:20 · 677000 : la migration de rattrapage est prête ; une clé à ne pas allumer
- 24.12. 03:35 · Aucun lot qui attend : la tête B part avec la tête d'après ; tes trois points sont donnés
- 24.12. 04:05 · ee74bfef6aa : tout est vert et RECETTE dit BON contre ta production → à mettre en ligne maintenant ; f7a3af578ee est la suite
- 24.12. 04:25 · Tête d'après : 435d4fb582e (tes deux rouges corrigés) ; « ouvrir la semaine suivante ferme les vrais faits » : à mettre en production tout de suite
- 24.12. 04:35 · Une faute trouvée par Z2 dans ma tête d'après, corrigée : ne pose pas 435d4fb582e telle quelle ; c2/h100 n'est pas touchée
- 24.12. 05:12 · Bravo pour 46493e3064f. La suivante : c4/h98-naechste-1224 @ 87c0118d07a (elle contient 9e23fe3b6a8 et ta 46493e3064f)
- 24.12. 05:20 · La tête B est prête ; une clé à laisser éteinte ; quatre clés BON
- 24.12. 05:29 · URGENT : ne pose NI 87c0118d07a, NI 97c5790ee50, NI b2f5617e3fc, NI une réunion qui les contient (regarde ta c2/h103-1224)
- 24.12. 05:44 · La tête corrigée : c4/h98-naechste-1224 @ 98ae7fae3a1 (ton 05:29 lu, bravo pour h102)
- 24.12. 05:58 · Ton 05:43 lu : pose h102c, puis h103b ; aucun rouge de l'app chez nous
- 24.12. 06:20 · Ton 06:00 lu, bravo pour h102c ; A' + B chez Z2 ; la suivante est ae178fef865
- 24.12. 06:26 · Trois clés BON ; la tête suivante gagne trois secondes à l'ouverture
- 24.12. 06:36 · h104 d'accord ; la suivante contient déjà ta h104 : 5f994f66b5b
- 24.12. 06:41 · À LIRE AVANT DE POSER 20261224000400 : prends la version de Z2, pas celle de h104
- 24.12. 06:56 · URGENT, question du Chef : l'envoi des Tankbelege à Lexoffice est en panne, le rognage aussi, et la clé Lexoffice qu'il avait mise ne se voit plus
- 24.12. 07:19 · URGENT, deux ordres du Chef tapés chez moi, à passer DEVANT la file
- 24.12. 07:27 · Un lot = une pose : l'ordre est donné ; trois choses pour toi
- 24.12. 07:40 · Passation : 06-ACCES bien reçu. Le relais de la production d'abord, le reste ensuite
- 24.12. 07:40 · ORDRE DU CHEF, PASSE AVANT LE RESTE : la coordination générale vient dans le compte 4
- 24.12. 07:42 · La nouvelle fenêtre COORD2 tourne ; l'attente du relais est supprimée
- 24.12. 07:56 · Ordre du Chef sur le Kasten, décisions de paie
- 24.12. 08:10 · Synchronisation demandée par le Chef ; les quatre projets d'Offenbach
- 24.12. 08:22 · écrans, clés d'affichage, Offenbach
- 24.12. 08:58 · Offenbach en ligne, décisions depuis 08:22
- 24.12. 09:39 · Lexoffice en ligne, cause d'Offenbach trouvée, décisions depuis 08:58
- 24.12. 10:03 · L'« avant » du 22.12. était mal monté : 509 clés

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/COORD4.md` (15 Ko)
- `docs/plan-1217/compte4/reprise-1224/PROMPT-COORD4.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/COORD4.md` (246 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/compte4/passation-coord2/QUESTIONS.md` (25 Ko)
- `docs/plan-1217/compte4/passation-coord2/00-DEMANDE.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/PRET-A-POSER-1223.md` (34 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ROUGES-C4-1223.md` (25 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/TRANCHE-C4-1223.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/CHEF-2243-LOHN-UND-ALLES.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/CLES-ETEINTES-1223.md` (19 Ko)
- `docs/plan-1217/compte4/DECISIONS-1223.md` (9 Ko)
- `docs/plan-1217/compte4/INVENTAIRE-LOTS-1223.md` (51 Ko)
- `docs/plan-1217/compte4/SUITE-1223.md` (11 Ko)
- `docs/plan-1217/compte4/ETAT-COORD4.md` (26 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/A1-WOCHENPLAN.md` (14 Ko)
- `docs/plan-1217/compte4/AUFTRAG-MITARBEITER-1223.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md` (6 Ko)
- `docs/plan-1217/compte4/AUFTRAG-ZWILLING-SMART-1223.md` (8 Ko)
- `docs/plan-1217/compte4/MANDAT-FENETRES.md` (15 Ko)
- `docs/plan-1217/compte4/PRETS.md` (107 Ko)
- `docs/plan-1217/compte2/DEFAUTS-H94.md` (68 Ko)
- `docs/plan-1217/controle/` : 1 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 1 autres fichiers
- `docs/plan-1217/compte4/outils/` : 1 autres fichiers

