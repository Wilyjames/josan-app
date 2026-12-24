# Les 14 migrations du banc r33 : ferment-elles leur porte, clé éteinte ? (C4-ABNAHME-2, 24.12.2026)

Banc de A5 : `c4/lohn-rouges-1223` @ `6e464b70cc1` (r33, commit e316c75fd7f). J'ai lu les 14 fichiers et joué dans la base du banc, entière et inventée, celles qui ont quelque chose à fermer, clé éteinte puis allumée. L'état des clés vient de la carte de production de 00:24 : les clés de ces 14 sont toutes allumées, donc rien ne presse.

**Oui : 8. Non : 6.** Sur les 9 nommées par A5 : 7 oui, 2 non.

## Les 9 nommées par A5
| Migration | Ferme ? | Vu, clé éteinte |
|---|---|---|
| 20261219680000 `v2_lektion` | **oui** | écrire est refusé (42501), lire rend 0 ligne |
| 20261219683100 `v2_ein_ausfuehrer` | **oui** | un ordre sans décision passe comme avant ; allumée, il est refusé |
| 20261219691900 `v2_ueberwachung_server` | **oui** | la tâche rend « aus », la lecture 55000 |
| 20261219693000 `v2_ln_ruecklauf` | **oui** | 55000 |
| 20261222140000 `v2_erinnerung_antwort` | **oui** | « vor Ort » ne retire pas la cloche ; allumée, il la retire. Joué pour un des quatre déclencheurs, les trois autres lus : même porte |
| 20261222150000 `rechte_je_baustelle` | **non** | les deux fonctions neuves refusent (55000), mais la table reste ouverte à qui a « Rechte ändern » |
| 20261222151000 `lesejournal` | **non** | écrire, lire et régler la durée : 55000 ; mais la tâche de nuit efface encore |
| 20261222160000 `v2_erinnerung_empfaenger` | **oui** | la tâche rend « aus », le Takt ne l'appelle pas |
| 20261223635000 `unterkunft_storno_rest` | **oui** | lire et saisir : 55000 (pas encore posée à 00:24) |

## Les 5 autres, qui ne citent la clé que dans une remarque
| Migration | Ferme ? | Pourquoi |
|---|---|---|
| 20261219506321 `n3_prognose_ist_ist_felder` | **non, rien à fermer** | trois colonnes vides, aucune fonction (pas posée à 00:24) |
| 20261219681900 `v2_signal_kreislauf` | **non** | la base note toujours quel compte a posé une marque ; la clé n'agit que dans l'app |
| 20261219684000 `v2_messen_lesen` | **non** | la lecture répond clé éteinte ; elle reste fermée aux autres profils (42501), seuls Geschäftsführung et Administrator lisent |
| 20261222130100 `vier_daten_basis` | **non** | trois champs de plus dans `zwilling_fakten_lesen` et un déclencheur, toujours actifs ; rien d'autre ne change |
| 20261223134000 `v2_erinnerung_lauf_schnell` | **oui** | sa première ligne demande la porte de 20261222160000 ; même essai que plus haut |

Ces quatre « non » ne sont pas des défauts : la clé n'est lue que par l'app. Éteindre la clé n'arrête donc rien au serveur.

## Deux défauts
1. **`lesejournal`** : avec une durée réglée, `v2_lesejournal_purgen` efface et écrit au Verlauf même clé éteinte. La fiche `concept-v2-lesejournal-1222.md` dit le contraire : « aus : les lignes restent ». Sans durée réglée, rien n'est jamais effacé. Correction : la porte `v2_lesejournal_an()` en première ligne.
2. **`rechte_je_baustelle`**, clé éteinte :
   - une restriction déjà posée continue de s'appliquer ;
   - qui a « Rechte ändern » peut écrire directement dans la table, sans les refus ni la trace au Verlauf. C'est vrai aussi clé allumée ;
   - un compte de la Geschäftsführung qui a une ligne est alors restreint. Allumée, il voit tout.
   L'en-tête annonce que la lecture reste comme avant ; l'écran dépend d'une autre clé, `concept:v2_sicht_baustelle_1220`, allumée.

## Le banc r33
- Il accepte une migration dès que « 55000 » est écrit quelque part dans le fichier. C'est pourquoi les deux « non » passent. Mieux : sa règle neuve « chaque fonction demande sa porte », pour toutes, avec les exceptions nommées.
- Il ne lit plus les clés citées dans une remarque. C'est juste pour quatre fichiers, mais 20261223134000 dépend vraiment de sa clé et sort ainsi du contrôle.
- Il est vert chez moi, 5 sur 5, joué par une copie : la suite ordinaire l'écarte (`scripts/pglite-ausschluss-1219.json`).
