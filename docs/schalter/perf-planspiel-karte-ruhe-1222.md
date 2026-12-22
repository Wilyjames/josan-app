# `perf:planspiel_karte_ruhe_1222` — la carte du Planspiel ne recalcule plus toute la page à chaque image

Empfehlung: an

**Profil** : Kein neuer Bildschirm (Leistung): jedes Profil, das das Planspiel öffnet. Anzeige, Bewegung, Texte und Rechte unverändert.
**Rückweg** : clé absente, illisible ou ≠ "an" → le tracé posé dans la page, comme hier. SQL : `update public.app_config set value = value - 'perf:planspiel_karte_ruhe_1222' where key = 'read_from';`

* **Clé CLIENT.** Livrée AUS. Aucune migration, aucune lecture, aucune écriture.

## Ce qui se passait
Un point qui roule écrit sa place, puis relit son tracé (`getPointAtLength`). Le tracé est posé dans la page : le navigateur recalcule la page entière avant de répondre, pour chaque point et à chaque image.

## Ce que fait la clé AN
La place se lit sur un jumeau du tracé, jamais posé dans la page (`docs/planspiel-1215/plan/p3-karte.js`, `messWeg1222`). Même courbe, même point : l'image est la même.

L'opacité d'un effet s'écrit en attribut SVG, plus dans « style ». Trois règles de l'app regardent `:has([style*=…])` ; avec les 686 autres règles `:has()`, chaque écriture dans « style » faisait revoir les styles de tout le document (11 à 27 ms). Un navigateur qui ne mesure pas hors de la page garde le tracé posé.

## Mesuré (banc, h94 @ 50f7da4be46, clés CLES-CONTROLE-H94, Geschäftsführung, au repos, 40 à 56 s après l'ouverture, sans carte graphique)
| | occupé (ms par s) | styles (ms par s) | lecture des tracés (ms par s) | images par s |
|---|---|---|---|---|
| 1440, avec c2/fix-ville-lente-1222 et c4/fix-profil-tempo-1222, clé AUS | 955 | 728 | 701 | 13 |
| 1440, les mêmes, clé AN | 530 | 107 | 10 | 53 |
| 390, les mêmes, clé AUS | 994 | 806 | 665 | 5 |
| 390, les mêmes, clé AN | 691 | 285 | 6 | 34 (48 à 17 s) |

Seule, sans les deux autres correctifs, cette clé ne suffit pas : `planStadt` prend encore 215 à 790 ms par seconde. Les deux causes s'additionnent.
Image : 8 700 points comparés dans l'app montée, écart 0 ; les effets capturés AUS et AN sont identiques au pixel, à 1440 et 390.
La ville continue de bouger comme hier (dossiers qui roulent, tour du Regelkreis) : rien n'est arrêté ici.

**Bancs** : `src/modules/planspiel1215/host/__tests__/karte-ruhe-1222.test.js`.
