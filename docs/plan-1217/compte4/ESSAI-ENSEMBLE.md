# Essai d'ensemble des douze paquets du compte 4 (K1, 22.12.2026, 13:10Z)

**Version essayée** : c4/banc-h94-rapide-1222 @ a4053eda10b, plus les têtes des paquets de 12:50Z : autopilot 2e0270b1dad, chiffres c2cb3002d09, entscheidungen bbd9076050a, fristen d83a54bc553, modi e712a25b82e, module-planung e536518942a (contient K2 b0e985eb12e), module-ressourcen 94e167f829c, passation 06a4e2519de, propagation e4f9d462d04, terrain a1bab5fc1c2, uploads 83503db1e59. La réunion est restée chez moi, jamais poussée.
**Clés** : docs/plan-1217/controle/CLES-CONTROLE-H94.tsv, tous les paquets AN. **Monde** : inventé, KW 52. **Vrais clics** (1440) et vrais touchers (390) dans l'app montée.
**Pas essayé** : un vrai téléphone, un ordinateur avec carte graphique, la tête K3 3f403826bbe (arrivée après). Les durées ci-dessous viennent d'un conteneur sans carte graphique : elles servent à comparer, pas à promettre.

## 0. Le plus récent, 13:35Z : la nouvelle base

**Version** : c4/banc-h94-rapide-1222 @ 0c412184d6d (repos de 11 h, carte au repos) avec c4/ville-module-planung-1222 @ 98d20067087. **Seulement K1, K2, K3 et ce que la base contient**, pas les autres têtes. **Clés** : CLES-CONTROLE-H94, plus `perf:planspiel_karte_ruhe_1222` AN. Rôle : Geschäftsführung.

| Point | 1440 | 390 |
|---|---|---|
| « Jemand fällt aus », Joris Fernbach, « Übernehmen », les 5 étapes | « Alles erledigt » | « Alles erledigt » |
| Plan relu dans la base | 23.12. et 24.12. Jaro Erfunden, 25.12. Kira Vorlage | pareil |
| « Rückgängig » touché quatre fois (tâche, puis les trois personnes) | les quatre repris, plan relu comme avant | pareil |
| Ville occupée au repos, sur 10 s | 51 % | 20 % |
| Ouvrir Einsatzleitung, puis Geschäftsführung | 2,1 s et 3,4 s | pas mesuré |
| Erreur de page | aucune | aucune |

- **Petit défaut (C2-UEBERNEHMEN)** : après les quatre « Rückgängig », la phrase dit « 1 zurück, 1 bleibt ». Quatre sont revenus. Elle ne compte que le dernier clic.
- **Les rues dans les écrans** (1440) : 17 écrans de Planung et Terrain ouverts par la porte de la ville (`PL_SEITE.innen`), chacun montre ses rues. `mod.kosten` et `mod.lohn` restent sans intérieur, comme voulu. Pas prouvé par un vrai clic sur la maison de l'écran. Depuis « Alles finden », la fiche d'un écran n'a pas de bouton pour entrer dans son bâtiment.

La suite décrit l'essai précédent, avec les douze paquets.

## 1. Résultat, les douze paquets ensemble

| Point | Rôle, largeur | Obtenu |
|---|---|---|
| Überblick avec tous les paquets | Geschäftsführung 1440 et 390, Einsatzleitung 1440 | Tous les blocs sont là, rien ne dépasse, aucune erreur de page. L'ordre des deux premiers blocs change (défaut A) |
| « Was wäre, wenn? » : « Jemand fällt aus », Joris Fernbach | les mêmes | Résultat affiché, options A et B. **« Übernehmen » : une seule fois** |
| De bout en bout : « Übernehmen », « Ja, diese 5 Schritte übernehmen », puis les deux questions de l'app | Geschäftsführung 1440 | **« Alles erledigt: 5 Schritte »**, « Gesendet an 4 von 4 ». Relu dans la base : 23.12. Jaro Erfunden, 24.12. Ida Fantasius, 25.12. Jaro Erfunden, chacun sous « abgerechnet als » ; Joris Fernbach reste sous « gemeldet » ; le 22.12., déjà fait, n'a pas bougé |
| Le même, au doigt | Geschäftsführung 390 | Les quatre premières étapes sont faites, plan relu juste ; la cinquième (tâche au Fuhrpark) tournait encore à la fin de l'essai. Refait en entier depuis, voir 0 |
| 19 lieux ouverts l'un après l'autre | Geschäftsführung 1440 | Tous s'ouvrent, sections empilées dans l'ordre, aucune erreur de page |
| 9 lieux | Geschäftsführung 390 | 7 ouverts. g3 et bed.person_regel n'ont pas été ouverts par le banc : il visait le sol, caché par un voisin ; au milieu de l'étiquette, c'est bien le lieu lui-même qui répond |
| 4 lieux | Einsatzleitung 1440 | Tous ouverts, aucune erreur de page |

« Übernehmen » était bloqué à tort sur h94 50f7da4be46 (« Der Stand hat sich geändert », avec ou sans nos clés). C2 l'a corrigé (P8 9c71a4501df, P3 5a1b5d46ef1). Ma correction c4/fix-uebernehmen-basis-1222 @ 58ddae0815f est la même : ne pas la prendre.

L'Überblick et « Wenn? » de l'Einsatzleitung ont été vus un peu plus tôt, sur la même branche @ 12ea008c205 avec les têtes de 12:15Z, pas refaits depuis.

## 2. AU-11.3 : la ville après l'ouverture

**Encore occupée.** Au repos, fenêtre « Wenn? » ouverte : 64 à 88 % du temps pris à 1440, 94 à 95 % à 390 (tâches longues mesurées sur 10 s). Les clics passent.

| Ouvrir un bâtiment, 1440 | h94 50f7da4be46 | base rapide |
|---|---|---|
| Einsatzleitung | 32 s | 8 s |
| Geschäftsführung | plus de 60 s | 12 s |

- Sur h94 seule, sans aucune clé du compte 4 : 22 s et 45 s. La lenteur vient donc surtout de la base.
- Mesure avec h94 et c6ba7c79ee1, ville au repos pendant 8 s : 5,0 s sur 8,6 dans `getPointAtLength` (animation de la carte, `p3-karte.js`, `stell` et `takt`). Elle continue aussi quand un bâtiment cache la carte.
- À 390, base rapide : Einsatzleitung 14 s, Geschäftsführung 26 s.
- Pour K6 : ne pas animer quand la carte est cachée, et garder les points d'un trait au lieu de les redemander à chaque image.

## 3. Défauts entre paquets

| | Qui | Où | Vu | Proposition |
|---|---|---|---|---|
| A | K9 et K11 | Überblick, en tête | « Zahlen, denen du trauen kannst » et « Was abläuft » changent de place d'une ouverture à l'autre : chacun se met en tête quand il a fini de charger | fixer l'ordre : « Was abläuft » d'abord, puis les chiffres |
| B | K5 | la carte, 1440 et 390 | le trait « Vertretung: Materialwirtschaft » couvre « Abweichung » dans l'étiquette du Zwilling ; à 390 il est trop petit pour être lu | le poser hors des étiquettes, ou le replier. Attend le « VALIDÉ » du Chef si l'aspect change |
| C | K12 et C2 | la carte, 1440 | « Seit deinem letzten Blick » cache la barre des modes : on ne voit plus que la fin de « Karte » | attend le « VALIDÉ » |
| D | K12 | la carte, 390 | cinq bandes au-dessus de la carte ; « Organisation » est coupé | attend le « VALIDÉ » |
| E | K6 | la carte, 1440 | une ligne très petite (« Neuer Auftrag: vom Angebot bis … ») passe sur « Person eingewiesen » et ne se lit pas | attend le « VALIDÉ » |

Vu sur une base plus ancienne, pas retrouvé ici : l'étiquette « Der Mitarbeiter » de K8 couvrait bed.unterkunft et ort.kanal à 390. Avec et sans la clé de K8, le résultat est maintenant le même.
La pièce « Übergabe » de K5 est bien dessinée dans cet essai (Fuhrpark, 1440). K10 l'a vue vide : les deux styles portent le même nom, le premier chargé gagne. Le défaut reste donc ouvert.

## 4. Conflits de fusion et ce que j'ai gardé

| Paquet | Fichier | Gardé |
|---|---|---|
| K9 | `stunde/anschluss.js` | la version de la base. L'idée de K9 (ne repeindre que si l'état d'une Schicht a changé) n'y est pas : à reprendre par C2 si on la veut |
| K5 | `host/spaet.js` | la version de la base **sans** `passationNach` : K5 se branche par `compte4/lots/`, et `ville-passation/tor.js` n'existe plus. Si on garde la ligne, l'app ne se construit pas |
| K6 | `ville-propagation/stil.js` | la version de la base |
| K4 | `host/innen.js` et la fiche innen_modell | la version de la base : `belegeDazu` après le modèle 1222, et l'import `projekteZeichen` |
| tous | `planspiel.gen.js`, `fichenIndex.json`, `schalterManifest.json` | toujours régénérer |

Pour rejouer : `scripts/planspiel-abnahme-1222/k1-ensemble.mjs` (les lieux) et `k1-fenster.mjs` (Überblick et « Wenn? »), sur c4/ville-module-planung-1222.
