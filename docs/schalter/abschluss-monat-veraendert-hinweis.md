# `abschluss:monat_veraendert_hinweis` — l'avertissement existait, personne ne le réveillait

**État livré : AUS.** T44, lot 42 PN-20.

## Le constat

« Der Monat hat sich seit dem Abschluss verändert »
(`MonatsAbschluss.jsx:415`) est écrit depuis longtemps, et il est **juste**.
Mais après un **Nachtrag** ou un **Ist validé**, aucun
`invalidateQueries(["abschluss"])` ne partait de `projekte` ni de `zeitbefund` :
l'onglet resté ouvert gardait les chiffres d'avant, et l'avertissement ne
paraissait qu'au prochain rechargement. **Celui qui vient de changer le mois est
justement celui qui devrait le lire.**

## Ce que la clé commande

| | Après un Nachtrag ou un Ist validé |
|---|---|
| **AUS** | rien : aucune relecture de plus — l'app d'aujourd'hui, **octet pour octet** |
| **AN** | la clé `["abschluss"]` est réveillée ; l'onglet ouvert relit et l'avertissement paraît |

## Ce que ce lot ne fait PAS

Il ne touche **ni** au calcul de l'écart, **ni** à la phrase, **ni** à la
clôture. Il ne fait que **réveiller un lecteur** : c'est tout le constat —
l'avertissement est juste, il dort. Le banc le vérifie en lisant
`MonatsAbschluss.jsx`, qui ne connaît ni la clé ni le réveil.

Une relecture d'écran qui échoue **ne fait pas échouer** l'écriture qui vient de
réussir : `abschlussWecken` avale tout et rend `false`.

## Fichiers

- `src/modules/abschluss/monatVeraendertSchalter.js` — la clé et le réveil.
- `src/modules/zeitbefund/repository.js` — l'entonnoir `invalidiere()`.
- `src/modules/projekte/repository.js` — l'entonnoir `invalidiere()`.

Les deux modules n'ont qu'**un** entonnoir de relecture chacun : c'est là que
le réveil est posé, et nulle part ailleurs.

## Banc

`src/__tests__/t44-pn20/pn20-nachtrag-weckt-den-abschluss.test.jsx` : la garde
fermée par défaut ; AUS sans relecture ; AN avec la bonne clé ; une relecture
qui jette (et un client absent) sans rien casser ; les deux entonnoirs ; et le
lecteur qui n'a pas bougé.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.
