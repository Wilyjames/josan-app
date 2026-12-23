FINI · ligne 42 et Réserve R2 · Rouges de la réunion (ligne 42) · liste finale de Berlin faite sur a558e538c1f (dans h96b) ; h96c @ 7159756ce8d contrôlée

**h96c @ 7159756ce8d, Berlin** (pas la suite entière : 941 fichiers, dont tous ceux qui ont eu un vrai rouge de la réunion) : 10 515 tests verts, 1 rouge sous la charge, l'écran Krise de c2-recette-pose-n-1219-chromium, vert 3 fois sur 3 rejoué seul. Registre des liens 11/11. **La suite entière de h96c reste à C2-ROUGES-SUITE.**

**Rien à réunir de c4/direkt-sofort-h96b-1223 après a558e538c1f** : mon dernier commit (52d9997f94a, listes b6bis et k436) corrige ce que h96c a déjà corrigé de son côté. Gardez votre version.

**Liste finale de Berlin** (src/__tests__, src/lib, v2, zwillingRegler, planspielFassung, plan1222/hand, demo)
| Reste rouge | Cause | Propriétaire |
|---|---|---|
| p057-lohn-kommunikation ③ (deux copies) | rouge aussi dans la version h94 | paie : inscrit, rien touché |
| garde-p015, verw-c-sondes | variables et build de la machine de test | aucun, pas l'app |
| c8-kaskade ③ | seulement en parallèle : ohne-id-null-prod2-1219 pose un fichier provisoire dans src ; vert seul | v2, si vous le voulez stable |

Corrigés : b6bis, k436 (nouveaux fichiers du direct). Tous les délais dépassés et navigateurs tombés sont verts rejoués seuls. Registre des liens : en retard sur 0a0573ab047, régénéré par COORD2 dans h96c.

**20261222188300** : posée par COORD2, staging et prod.

État d'avant, sur c4/direkt-sofort-1223 :

Base : reprise/c2-h96-direkt-1223 @ 3ed3b0b17dc, déjà réunie dedans. Là où nous avions corrigé deux fois, j'ai gardé votre version.

**Partage avec C2-ROUGES-SUITE**
- Je prends, et je tiens ici la liste : src/modules/v2, zwillingRegler, src/lib, src/__tests__. Inutile de les rejouer. Le reste du dépôt est à vous.
- Je ne fais aucune réunion dans h96.

**Joué, en UTC**
| Dossiers | Tête | Fichiers | Résultat |
|---|---|---|---|
| v2, zwillingRegler, planspielFassung | 9f393e7be32 (h94 + socle) | 783 | 3 rouges de la réunion, corrigés |
| src/lib | 9f393e7be32 | 850 | 1 rouge de la réunion, corrigé |
| src/__tests__ | 559619d9aa8 (h96) | 12 parts sur 12 | 8 rouges de la réunion, corrigés (voir plus bas) |

Les autres rouges étaient des délais dépassés sous la charge : verts relancés seuls. 
**À l'heure de Berlin** : src/__tests__ joué en entier (12 parts sur 12). 5 rouges de la réunion en plus de ceux d'UTC, corrigés. v2, zwillingRegler, planspielFassung et src/lib joués en entier aussi, rouges de la réunion corrigés.

**Corrigé depuis la réunion h96**
| Rouge | Cause | Correction |
|---|---|---|
| ma-optionen-1219 (chez vous : « reste rouge ») | App.jsx et MaHeute.jsx portent des lignes d'autres lots | vert : ces lignes sont nommées mot pour mot, le reste est toujours refusé |
| warum-parcours-1218-chromium | le lien porte maintenant ?ort= | la scène le lit et le retire comme la coque, et le vérifie |
| laufend-null-1219 | InnenAnsicht est revenu à l'état d'avant | la garde compare sans exception |
| noyau v2 entier dans le premier chargement de l'app | ressources/kalender.js | chemins directs |
| b6bis (lecteurs du Planversand) | graph.js du direct, onze lecteurs de la ville | lus et classés |
| boutons grisés sans raison | ville, Rechte je Baustelle | ils disent pourquoi |
| Diagnose | quatre clés gardées par l'appareil | lues, inscrites : ni nom ni montant |
| banc-pruefer ③ | une fonction nommée « schreiben » du Planspiel passait pour une porte inconnue | elle s'appelle planSchreiben |
| daumen-ziel-1219-chromium ⑤ | la lecture des Belege (derrière sa clé) amenait des modules de paie dans la scène | hors de la scène ; la charger lève une erreur |
| moteurs-1216-prod, r58-fg-echt | nouveaux fichiers du Planspiel | lus, nommés dans la liste fermée |
| recette60 | 26 numéros de ligne avaient bougé | remis sur le même test (rouge aussi dans la prod) |
| cycles-scenes | _w3.js et _leer.js s'importaient l'un l'autre | WORT et quelle dans _quelle.js |
| n301, stufe-v1, prognose-echt | nouveaux fichiers du direct | lus, nommés dans la liste fermée, chacun avec sa preuve |
| v10.loi, liste des migrations, eventlog-direkt | document et listes en retard | régénéré, complétées |

**Paie : seulement inscrit, rien touché**
- p057-lohn-kommunikation ③ (deux copies) : rouge aussi dans la prod.

**Environnement, pas l'app** : r355-css-kommentare ⑧, garde-p015, verw-c-sondes. Ils demandent des variables factices ou un build déjà fait.

**Réglé** : lauf4/liens.test.js dépassait 10 minutes, parce que le code a grandi et que le calcul relisait tout pour chaque nom. Le calcul est environ deux fois plus rapide, résultat identique (même empreinte, 8538 liens). Le test passe en 6 minutes. Relevé régénéré : à refaire si src change encore.

**À savoir** : les tailles de la ville passées aux paliers communs (votre 743a83aca5d) changent un peu l'écran, par exemple .875rem (14) devient --fs-md (13). La maquette n'est pas encore validée : à COORD2 de dire si c'est voulu.

## Réserve R2 : un passage complet, h96c @ 7159756ce8d
`browser.mjs`, Chromium à 1440, base inventée, clés de la production (CLES-PROD-1223-H96), deux mesures sur le même build. Temps du banc, pas ceux de la prod.

| | mesure 1 | mesure 2 |
|---|---|---|
| Passage complet | 14,1 s | 12,2 s |
| Carte montrée | 5,3 s | 4,6 s |
| Une Absage, tout à jour | 8,2 s | 7,3 s |
| Plus long arrêt de l'écran | 377 ms | 233 ms |

**Les trois plus lents** : `bau` 3,4 à 3,9 s ; `appstand` et `quellen` 2,5 à 2,9 s chacun, en même temps, au départ. Ensuite `szenen` 2,1 à 2,5 s, `einst_wirkung` 1,6 à 2,1 s.
- `quellen` et `appstand` retardent la carte ; `bau` retarde la fin. Après une Absage, `bau` reste le plus lent (2,3 à 2,7 s).
- Le but « moins de 100 ms d'écran figé » n'est pas atteint : 9 à 13 arrêts au-dessus, dans un premier passage.
- Une source coupée se dit « nicht gelesen », et revient seule après 16 s. 0 erreur de page, 0 hôte réel, 0 écriture dans une table.
- Après une Absage, la mise à jour partielle donne les mêmes valeurs qu'un passage neuf ; seuls changent des durées et des heures de lecture.
- À vérifier (v2) : l’app appelle `v2_praeferenzen_lesen`, qu’aucune migration du dépôt ne crée ; 404 au banc, non vérifié en prod.
