# La fusion de `sim5/korrektur-r26` dans `sim5/korrektur-kosten` — 22.10.2026

Demandée par la coordination, et pour une raison mesurée : la serrure du réseau
(`c018d8e19`) n'était pas dans la branche des coûts, qui part d'Istzeiten et non
de train-2. Rejouer `statistik` + `lohn` sans elle, c'était rejouer sous le
régime que R26 a dénoncé — des bancs qui sortent pour de vrai vers l'hôte que
`src/supabase.js` l.40 nomme PRODUKTION.

Tête de fusion : **981895b6f** (`b77cf3921` + `origin/sim5/korrektur-r26`).

## 1. `src/lib/storage.js` — union de deux ajouts en fin de fichier

Les trois côtés, mesurés et non supposés :

| côté | lignes | ce qu'il porte | le corps (1646 l.) |
|---|---|---|---|
| `:1:` base | 1646 | — | référence |
| `:2:` Istzeiten/coûts | 1695 | `spiegelVergessen` (X14) | **identique à la base** (diff vide) |
| `:3:` r26 | 1716 | `mitSchreibFrist` + l'appel de la borne | diffère en **sept** lignes |

Prendre le corps de `:3:` ne perd donc **rien** d'Istzeiten ; prendre celui de
`:2:` aurait perdu tout le train 2. Les deux queues sont ajoutées dans l'ordre
que `fix/SSERIELL-CLE-TENUE.md` prescrit : `spiegelVergessen` puis la borne.

Les sept lignes du corps, chacune tracée à son commit — aucune étrangère :

| ligne | commit | ce que c'est |
|---|---|---|
| 253 | `88c226350` | revue adverse d'O6 : un oubli explicite oublie aussi la version parquée |
| 433 | `88c226350` | idem — une version `null` n'est jamais gardée |
| 676 | `37aaf2a58` | l'appel de la borne (S010, le mien) |
| 711 | `d643574d4` | le dépôt de la doctrine B, découplage `Verlauf` d'O2 |
| 717 | `6b994012a` | CONF2 upsert-après-timeout : la dernière version lue survit à part |
| 726 | `5a23574d8` | le garde `ausstandErledigt(key,json)` (S010, le mien) |
| 735 | `877d188a0` | complément de nuit du lot A, la 736 épinglée restant intacte |

Vérifications sur le fichier composé : **1767 lignes**, zéro marqueur, **un**
seul `spiegelVergessen`, **un** seul `mitSchreibFrist`, l.720 et l.736 intactes
mot pour mot, module chargé (**42 exports**).

### La faute, et qui l'a arrêtée

Une première composition avait laissé le fichier cassé : mon découpage avait pris
le `}` final de `spiegelVergessen` pour une frontière de conflit, et `import()`
rendait « Unexpected end of input ». La seconde tentative a été arrêtée **avant
toute écriture** par mon propre garde-fou : il affirmait que `:3:` ne différait
que de la l.676, ce qui était faux (sept lignes). La composition a été refaite
sur une affirmation **vraie**, pas sur une affirmation **retirée**.

## 2. `src/i18n.auto.js` — union de clefs

Les deux côtés n'ajoutent qu'aux **cinq mêmes ancres** (fin de chaque bloc de
langue) et ne touchent aucune ligne existante : 23 clefs par bloc du côté
Istzeiten+A17 (AZK, cas particulier de paie, et mes trois seaux), 3 du côté CONF2
(retour plus ouvert / décision plus valide / déjà repris). Jeux **disjoints**,
assertion dans le script de composition. Résultat : **13231 clefs par langue**,
les cinq blocs égaux, module chargé (fr, en, tr, pl, ro).

## 3. `ROUTAGE.jsonl` — union de lignes

48 entrées du côté coûts (les autres lots + mes deux A17) + 3 du côté r26 (S010,
R26, `praefixliste`). Aucun recoupement (`comm` : les trois de r26 absentes du
côté coûts). **51 entrées**, toutes relues comme JSON valide.

## 4. `etat/LOT-A.json` — union nichée

Le côté r26 est **déjà** une union et dit sa convention dans le fichier même
(`⚠_ce_fichier_est_une_UNION`) : chaque ligne du même lot est nichée sous
`ligne_<nom>`, la plus ancienne au niveau du haut. La ligne A17 suit cette
convention sous `ligne_A17_kosten` au lieu d'écraser S010. **Cinq** lignes du lot
A y cohabitent désormais : S010 (haut) + témoin S10 + R26 + serrure + A17.

## Vérification exigée par la coordination

`netzsperre.test.js` **vert** sur la tête de fusion — et, parce que `storage.js`
a été recomposé à la main, tous ses bancs avec :

```
netzsperre + S010 d'O2 + S010 réponse-tardive + R26 ⒣ + témoin S10 konf2
Test Files  5 passed (5)
      Tests  26 passed (26)
```

Aucun rouge masqué, aucun délai relevé, aucune dépendance ajoutée,
`src/diagnose/gate-sweep.json` non touché.
