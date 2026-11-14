# Interrupteur `plan:schreiben_eine_lesung` (P3 P122, lenteur 3.2, train 42)

- Clé : `read_from` → `plan:schreiben_eine_lesung`. Valeur d'allumage : `"an"`.
  Absente, toute autre valeur, carte illisible, mode démo, hors équipe = **AUS**
  (l'app d'aujourd'hui, à l'identique).
- Aucune migration. Aucun droit, aucune vue, aucun écran nouveau.
- Lu par le client seul : `src/data/repositories/planung.js`
  (`planSchreibenEineLesungAn`, `PLAN_SCHREIBEN_EINE_LESUNG`).

## La faute mesurée

Audit prod du 06.11, § 3.2 : **chaque sauvegarde du plan relit la semaine entière
avant d'écrire.** La file d'écriture part après 400 ms sans frappe et appelle
`writeWeekZusammengefuehrt`, qui relit la semaine — et la relit **deux fois dans
la même foulée** : les tables (RPC `plan_woche_lesen`) *et* la copie KV (jusqu'à
81 Ko), pour les rapprocher. Compté par l'audit : environ 150 à 200 Ko et
3 requêtes **par pause de frappe**.

## Ce que l'interrupteur ne touche pas

La relecture elle-même reste. Elle est la **condition de la fusion** (W2,
clause 241 ②, n°428) : sans base relue, une page périmée réécrirait la semaine et
le travail du collègue passerait pour une suppression. On n'y touche pas.

## Ce qu'il change, sous EIN

La **seconde** lecture — la copie KV — n'est plus faite *pendant la sauvegarde* :

| | AUS (défaut) | EIN |
|---|---|---|
| sauvegarde (`writeWeekZusammengefuehrt`) | tables + copie KV, rapprochées | tables seules |
| chargement, écrans, tout autre lecteur | inchangé | **inchangé** |
| panne connue de la copie KV pour ce jour (`_kvOffen`) | rapproché | **rapproché quand même** (rien n'est sauté) |

C'est sûr parce que le rapprochement a déjà eu lieu au chargement, et que le
serveur réécrit la copie KV **dans la même transaction** que l'écriture
(audit § 3.9) : la copie relue pendant la sauvegarde ne peut rien apprendre que
l'écriture ne va pas recouvrir.

Gain attendu : une requête de moins et jusqu'à 81 Ko de moins par pause de frappe,
dans chaque onglet qui planifie.

## Comment c'est écrit

L'option voyage par `arguments[1]`, comme `writeWeekZusammengefuehrt` lit les
siennes : **la signature de `readWeek` ne bouge pas**, parce que deux bancs
d'audit la citent mot pour mot
(`sim5-plan-champs-perdus-die-sortie-die-nichts-schreibt`, `umzug/d9-plan-week-pglite`)
et que le second fige les numéros de ligne 536 et 864 de `planung.js`. Le bloc neuf
est donc posé **en fin de fichier**, pour ne décaler aucune ligne.

## Le banc

`src/__tests__/lenteur-0611/l4-sauvegarde-une-seule-lecture.test.js` : l'interrupteur
est AUS par défaut ; AUS la copie KV est relue comme avant ; EIN elle ne l'est plus ;
et la lecture ordinaire n'est pas touchée. Joué rouge avant le code, vert après.

## Allumer / éteindre (A seul)

```sql
-- allumer
update public.app_config
   set read_from = coalesce(read_from, '{}'::jsonb) || jsonb_build_object('plan:schreiben_eine_lesung', 'an');
-- éteindre (retour immédiat à l'app d'aujourd'hui)
update public.app_config set read_from = read_from - 'plan:schreiben_eine_lesung';
```

Staging d'abord. À l'allumage, ce qu'il faut voir : une requête de moins par pause
de frappe dans le Wochenplan, et la fusion inchangée quand deux postes planifient
la même semaine.
