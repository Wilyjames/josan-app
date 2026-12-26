# LOTS-RESTES · état dans le nouveau compte
26.12.2026, 16:50. Complète `LOTS-RESTES.md` (ancien compte) et `LOTS-RESTES-MIGRATIONS.md`.

## Poussé
| sha | branche | quoi |
|---|---|---|
| a98f9bd5a93 | c4/restes-migr-67-1226 | « Files: Lauf » hors du relevé, 20261226011200 et son inverse ; fichiers de K7 (010200, 010300), 001700, 003200, 004100 |
| 311a25f1aa6 | c4/zug67-restes-1226 | S5, Lage, 290d35dc3c1, a98f9bd5a93, 368ca7d80a1 réunis ; registres, catalogue, quatre paquets |

Tête à poser, donnée par COORD : **2f647c0561a** (c4/zug67-stand-1355) = 311a25f1aa6 + S5 36cbfc4f58e + S1 « außer ».
**20261226011200 : ne pas poser sans le mot du Chef** (elle retire une ligne du catalogue).

## Contrôlé
- 2f647c0561a : construction bonne (faite par S1) ; quatre paquets à jour ; tout est lu et inscrit.
- 2f647c0561a : 163 phrases, même résultat qu'avant (152 comme attendu), aucune carte dangereuse.

## Grande série (12 parties ; les listes 06 à 11 et `teil.sh` : `outils/LOTS-RESTES/serie67/`)
| Partie | Sur | Demandés = rendus | Verts | Rouges |
|---|---|---|---|---|
| 00 | 311a25f1aa6 | 1 045 | 10 047 | c2-sicht-ma-tete/inventar (ancien) |
| 01 | 311a25f1aa6 | 1 045 | 10 104 | n91-euro ① (réparé par 36cbfc4f58e) ; c2-allumage-post-pose, maPlan (ancien, mêmes empreintes sur le 66) |
| 02 | 311a25f1aa6 | 1 045 | 9 187 | css-seitenweit (ancien, fichiers CSS identiques au 66) ; leser-anker ⑪ (ancien) ; simulation-n (navigateur tué, mémoire pleine ; **rejoué seul sur 2f647c0561a : vert**) |
| 03 | 311a25f1aa6 | 1 044 | 11 753 | ueberwachung-datum : **neuf**, l'essai seul (empreinte + le nom « dateien-nacht », prouvé) ; réparé b046d96fdc5, dans le 67b |
| 04 | 311a25f1aa6 | 1 044 | 12 279 | c3-recette60 (ancien, une ligne citée) ; un-trou-de-motif ④ (ancien) |
| 05 | 311a25f1aa6 | 1 044 | 10 201 | eventlog-direkt-garde (**neuf**, liste) ; cycles-scenes-1219, 2 (ancien) ; fusion-2183 et ressourcen/fuhrpark (verts rejoués seuls sur 2f647c0561a) |
| 06 | 2f647c0561a (S1) | 1 044 | 9 569 | serveur-ausschluss ①② (ancien) ; praefixliste (ancien, clé josan:platz:) ; einstellungen-1225 (vert rejoué seul) |
| 07 | 2f647c0561a (S1) | 1 044 | 9 957 | q9 et t44-i1 (**neufs**, LehrenDerWoche) ; stufe-v1 (ancien) |
| 08 | 2f647c0561a (S1) | 1 044 | 10 955 | modul-band-1213 (ancien) |
| 09 | 2f647c0561a (A1) | 1 044 | 9 756 | m3-fix-tranche1 (3, ancien) ; css-has-eben (ancien) |
| 10 | 2f647c0561a (A1) | 1 044 | 10 673 | d2-banc : une ligne (**neuf**, catalogue), les écritures (ancien) ; app-teile, innen-real-1220 (anciens) |
| 11 | 2f647c0561a (A1) | 1 044 | 10 397 | w2-datenschicht (**neuf**, echtzeitKarte) ; b6bis-wa, ukn-bedarf (anciens) |

**Verdict 16:10 : rien ne bloque. 124 878 verts, 12 531 fichiers sur 12 531.** Les rouges neufs sont réparés dans le 67b.

## Reste
1. Rassembler les parties, rejouer chaque rouge seul sur 2f647c0561a, puis « vert » à COORD.
2. (fait) 163 phrases.
3. Rouges anciens à réparer après le 67 : inventar (compter 2 chargements de `sofortZeigen.jsx` dans `scripts/c2-sicht-ma/pruefen.mjs`, avec la preuve pour le Mitarbeiter) ; maPlan (chercher ce qui a changé à l'écran avant de changer la référence) ; css-seitenweit (réécrire trois sélecteurs de gleitTabelle1226.css et rundeBuero1226.css, même rendu) ; et la liste 5 e du prompt.
4. Lots oubliés : recomptés, voir ci-dessous.

## Pièges
- `npx vitest … $(cat liste)` échoue sans rien dire (rc 249) avec plus de 1 500 fichiers environ : appeler `node node_modules/vitest/vitest.mjs`.
- vitest saute les bancs PGlite listés dans `scripts/pglite-ausschluss-1219.json` sans le dire : comparer demandés et rendus.
- Un travailleur prend jusqu'à 9 Go par moments : pas de construction ni de second essai lourd pendant la série.
- `git branch --contains` et un grep sur tout l'arbre durent des minutes.

## Lots oubliés, recomptés contre 2f647c0561a (26.12., 15:20)
Mesure : pour chaque branche c4/ et c2/ pas entrée dans le 67, les lignes de code ajoutées par ses commits et absentes du code du 67.
Limites : essais, listes générées et textes .md pas comptés ; un commit de réunion n'est pas mesuré ; une ligne absente peut avoir été récrite.

**Résultat : aucun lot fini n'est oublié.** 403 branches : 291 avaient déjà un jugement écrit ou datent d'aujourd'hui (des lots en cours de leurs fenêtres), 112 n'en avaient pas. Aucune de ces 112 n'apporte une clé qui manque au 67, côté c2/.

| Branche | Jugement |
|---|---|
| 28 branches de page de la ville (seite-…, jumeau1/2/3-…, buero-…, smart3-absicherung-tempo…) | dans le train 68 (c4/seite-kontrolle-pm-1224, c4/leitstand-vereint-1226) : rien à faire |
| jumeau3-vorschlag-motor, -wort, -reunion, jumeau3-gleichwertig (1226) | dans le train 68 |
| z3-wily-qm-1224 @ a3dc760c314 | **à moitié fait, chez Z3** : « Vor Ort », Unterwegs, Feierabend et accident gardés sans réseau. La suite est c4/z3-halb-1226 @ 9fe6d718edb. Pas dans le 67. Seul vrai travail en attente. |
| smart3-halb-1226 @ 8b20ddeeb47 | mesure pas finie, chez SMART-3 |
| s1-vereint-57 @ 3e28c414072, a4-wily-auftraege @ 35c639d8b2d, josan-neu-sieben-h98 @ f2616ac9197, restes-gefahr @ 764d48c9635 | version plus neuve dans le 67 |
| z1-worte @ 530c362e66f | remplacé par f122cdf4b2f, dans le 67 |
| z1-halb @ e141a4f7a8f, leben-vorlauf @ 7b3119ac973 | essais abandonnés, ne pas poser |
| ma-bester-plan @ 64c57cf15a6, -b @ b4d287022b9 | remplacés ; pour 64c57cf15a6, la carte a été refaite depuis (jugement du prompt, pas comparé à l'écran) |
| ma-ruhe-schluessel, ma-ruhe-mein, ruhe-app (1224) | remplacés par la clé unique de JUMEAU-1 |
| bau-speicher-zug34 @ f88aa6b056f | même réparation dans le 67 sous le nom `unterkunft/stilleSicht.js` |
| paie-lot3, wenn-zahl, suche-panne, s1-panne-suche, ma-lohn-wege, dossier-tuer, blatt-fuss, ma3-lohn-verlauf, paie-leitstand-…, coord-leser, s5-coupe | 1 à 8 lignes récrites depuis ; ne pas poser |
| c2/zug66b-1226 @ 726861db082 | même code dans le 67 (Unfall, rappel) : rien ne se perd |
| 56 branches c2/ du 21. au 26.12. | anciens trains et vieux lots : 0 ligne absente pour 42, 2 à 19 lignes récrites pour 14 |

## Rouges anciens réparés, pour le 68 (c4/restes-rouges-1226, registres pas encore refaits)
css-seitenweit, css-has-eben (877 éléments comparés à 390 et 1280 : même rendu), inventar (la carte « Ersatzplan » se ferme derrière la même porte de rôle, prouvé), praefixliste, m3-fix-tranche1, app-teile ④, ukn-bedarf ⑧, modul-band-1213, serveur-ausschluss ①②, un-trou-de-motif ④, leser-anker ⑪ (fiche corrigée, essai pas rejoué).
**Ne pas régénérer la liste serveur-ausschluss sans ce lot** : une méthode `exec()` de wortAnfang1225.js était prise pour un lancement de programme, 8 891 bancs auraient été exclus.
Reste : maPlan (c2-allumage-post-pose).

## 67b
Tête dans la file : 71857c31c3775c079acc074bec6b75532d4a8230 (= mon 7eb6f5f2b9ba8520f11d9570e510c802034be8c7 + un essai de S5). Aucune migration.
Construction bonne. Essais touchés et voisins : liste 1, 3 645 verts, un rouge ancien (app-teile) ; liste 3 (A1), 7 500 verts ; liste 2, 4 366 verts, un rouge ancien (b6bis-wa). **Mot final 16:52 : bon pour la production.**

## Rouges anciens : tous réparés, pour le 69
c4/restes-rouges-1226 @ 2fb70a3f31b9b7df4061d9ee181b8fb1de190328 (contient 71857c31c37), 258 fichiers, 2 507 verts, registres refaits. En plus de la liste ci-dessus : cycles-scenes-1219, b6bis-wa-leser-garde, stufe-v1, c3-recette60, maPlan (une espace insécable), innen-real-1220 (catalogue des Abläufe : à refaire s'il bouge, après comparaison des pages).
Limite vue, pas réparée : « Plan verschickt » de Wily ne lit pas la clé « <tag>#<maId> » ; avec deux personnes du même nom, l'envoi pourrait ne pas être vu.

## Lots oubliés, second passage après le 67 (26.12., 16:45, contre 71857c31c37)
441 branches pas entrées, dont 54 dont le sha n'est nommé nulle part sur le bus ni dans la mesure de 15:20. **Aucune n'est ancienne : les 54 datent d'aujourd'hui.** Aucun lot fini oublié parmi les branches d'avant.
À surveiller, car dans aucun train en préparation : c4/z2-tempo3-1226 @ e26aceee583 (Z2, dit « pas encore » fini) ; c4/fonctions-2-meintest-1226 @ 73d67499540 (clé éteinte, encore en mesure).
Les lots encore chez leur fenêtre (A1, A4, A6, MA-3, SMART-3, K7, Z4, CSS-BUERO, SMART-4) sont à redemander à la fermeture du 69.

## Depuis le 67b (état du 26.12., 19:15)
| Train | sha | État |
|---|---|---|
| 68 | af7aa2909ed | en production, 17:53 |
| 67d (+ 68) | 1eda2fa4430 | en production ; 22 587 verts, aucun rouge dû aux lots |
| 67e | eaa1b415bbd | en production, 19:05 ; 91 fichiers, 1 047 verts, le seul rouge réparé et vert |
| 67f | c4/zug67f-1226 @ db91eaca578 = la Lage e44f5a407e2 + SMART-4 672b7ffd28d + S5 6c86c109ddb et 06859cbe72f (toujours les deux) | registres et lecture faits ; construction et 255 fichiers en cours (19:46) |
| 67g | A6 (nouvelle tête attendue, après fusion de la Lage) + S1 | à faire après le 67f |
| Leitstand 1/3 | 32ee7fc057b | **fini, 19:44** : 4 188 fichiers, 12 rouges, tous anciens, réparés ailleurs ou verts seuls ; bilan à LOTS-VILLE |
| 69 réuni | c4/zug69-mit-68-1226 | contient le 67e ; reste : 67f et Lage à y porter, registres, liste, série |

**Ne pas poser S5 6c86c109ddb** (aussi dans 1514f2d5a5d, tête du 69) : `app_state_lesbar('state:antraege')` répond non à l'Einsatzleitung, qui lit par les tables. Plan sans congés possible si la lecture tombe. **Réglé par 06859cbe72f**, joué par la vraie porte de lecture (recht-echte-tuer-1226.test.js, 8 verts). 6c86c109ddb seul reste interdit.
Clé neuve du 67f : `komm:baustellen_wochen_1226`, éteinte.

## 69 final (état du 26.12., 20:25) : un seul train remplace le 67f et le 69
Tête : c4/zug69-final-1226 @ c2156bdbf8c = Lage + correctif d2cc0b0f01f (avec S1 2bc8b43c5c3), « Wer ist da? » d'A4 5f648ff8f05, 69 de S5 0a8737828d4, 67f db91eaca578, S5 2cd3b9b4088. **Pas encore à poser.**
- Registres et construction de cette tête en cours. Série (listes : `outils/LOTS-RESTES/serie69final/`) : n.1 et r.1 ici, n.2 MA-1, n.3 MA-TELEFON, r.2 Z2, r.3 FONCTIONS-2. Ici : 750 fichiers joués, un rouge, réparé (garde des chats).
- App construite, jouée par S5 sur b972f2a2bf1 : congés 0 sur 8, trois plans et Nachweise bons. Avec plan:verfuegbarkeit_woche_1226 allumée : pas encore joué.
- À redéployer : zwilling-nacht, zwilling-ersatz. Pas nécessaire : lohnkosten-rechnen, ks-schaetz-waechter (calcul identique).
- 67g : c4/zug67g-1226 @ 75e8f9ea827 (SMART-1 2d7891e5f64 ; S1 déjà dans le 69) ; manque A6, à porter sur le 69 final.

**Piège, documentation D1 et D5 :** ne pas lancer `d1-zusammenfuehren.mjs` après `nachtragen.mjs` : il efface les ajouts faits à la main dans D1.json (arrivé dans le 67e, réparé dans le 69 final). `d1-md.mjs` seul suffit. Une entrée neuve de D5 va dans `d5bis/D5-erzeugt.json`, sinon `register-vor-zug.mjs` l'efface.
**Piège, mémoire :** registres ou construction à côté d'une série : trois programmes tués ce soir. Les jouer l'un après l'autre.
