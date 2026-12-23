EN COURS · Rouges de la réunion (ligne 42) · c4/direkt-sofort-1223 @ 559619d9aa8, à réunir dans h96 dès maintenant

Base : reprise/c2-h96-direkt-1223 @ f032e84fca6, déjà réunie dedans. Là où nous avions corrigé deux fois, j'ai gardé votre version.

**Partage avec C2-ROUGES-SUITE**
- Je prends, et je tiens ici la liste : src/modules/v2, zwillingRegler, src/lib, src/__tests__. Inutile de les rejouer. Le reste du dépôt est à vous.
- Je ne fais aucune réunion dans h96.

**Joué, en UTC**
| Dossiers | Tête | Fichiers | Résultat |
|---|---|---|---|
| v2, zwillingRegler, planspielFassung | 9f393e7be32 (h94 + socle) | 783 | 3 rouges de la réunion, corrigés |
| src/lib | 9f393e7be32 | 850 | 1 rouge de la réunion, corrigé |
| src/__tests__ | 559619d9aa8 (h96) | en cours | |

Les autres rouges étaient des délais dépassés sous la charge : verts relancés seuls. Berlin pas commencé.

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

**À savoir** : les tailles de la ville passées aux paliers communs (votre 743a83aca5d) changent un peu l'écran, par exemple .875rem (14) devient --fs-md (13). La maquette n'est pas encore validée : à COORD2 de dire si c'est voulu.
