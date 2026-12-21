# Interrupteur `ln:anschreiben_sperre` (T44, 41 P78 — garde lecture seule sur « Sakra anschreiben »)

`LNView` (`src/legacy/App.jsx:14304`) reçoit `nurLesen` et annonce elle-même : « Le refus qui parle, posé en tête de chacune des **sept** écritures ». Il y en a huit. La huitième, `sakraAn` (`App.jsx:14395`), n'écrit pas dans le plan : elle pousse un message dans la boîte de collègues réels (`setMsgs`). C'est la seule écriture de la vue qui sorte de l'écran, et c'était la seule sans tête de refus — ses deux boutons (`App.jsx:14688` et `:14708`) étaient aussi les seuls de la vue sans `disabled`.

Retirer un bouton à quelqu'un est un changement visible : cela passe derrière une clé, livrée AUS.

- Où : `app_config.read_from["ln:anschreiben_sperre"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucun droit, aucune écriture serveur.
- Porte unique : `anschreibenGesperrt(nurLesen)` (`src/modules/ln/anschreibenSperre.js`), lue dans un `try`.

## AUS (défaut, livré ainsi)
`anschreibenGesperrt` rend `false` quoi qu'il arrive. La tête de `sakraAn` passe sans rien faire, les deux boutons reçoivent `disabled={false}` et `title={undefined}` — React ne pose alors **aucun** de ces deux attributs, ce qu'une clause du banc prouve par un rendu réel. L'écran d'aujourd'hui, attribut pour attribut. Une lecture de carte qui échoue vaut AUS.

## AN
En session **lecture seule** uniquement : les deux boutons « Sakra anschreiben » / « Team anschreiben » sont éteints et portent en `title` le motif rendu par `klassischNurLesen` — la même phrase que les six autres boutons de la vue. Si l'appel passe quand même (clavier, code tiers), `sakraAn` refuse en tête et dit pourquoi, avant de toucher à `setMsgs`.

## Ce que la clé ne fait PAS
Ce n'est pas un cadenas général sur l'envoi : une session qui a le droit d'écrire envoie comme avant, clé allumée ou non. Et la garde ne ferme que sur un vrai `true` : un `nurLesen` à `undefined`, `"ja"` ou `1` ne retire aucun bouton. On n'enlève pas un bouton à quelqu'un sur un doute.

## Pas de verrou de mois ici
Les sept écritures d'origine posent `lnMonatStop` **puis** `nurLesenStop`. `sakraAn` ne reçoit que la garde lecture seule : un message de relance n'écrit pas dans un mois clos, et l'ordre ne porte que sur la lecture seule. Le verrou de mois sur l'envoi reste une question ouverte, pas une part livrée.

## Allumage / retour arrière
`read_from["ln:anschreiben_sperre"] = "an"`, staging d'abord. Retour : retirer la clé — rien n'est écrit, rien n'est à défaire.

## Banc
`src/__tests__/t44-p78/p78-anschreiben-sperre.test.js` (14 clauses, écrit ROUGE d'abord).
