# Pour le train 4 — prendre `sim5/provenance-1a1`, PAS `3c627ae95`

**En un mot : `3c627ae95` ne doit pas entrer. Sa version 1:1 est
`456df84a0` sur `sim5/provenance-1a1`.**

## Pourquoi, et ce que la séquence a fait

Trois messages se sont croisés dans le même créneau, et l'ordre compte :

| heure | ce qui s'est passé |
|---|---|
| 02:42 | La principale **retire l'ABW** : « aucun message n'est posé tant que la cause du zéro n'est pas lue. » |
| 02:48 | Je pousse **`3c627ae95`** — la phrase posée. Je n'avais pas encore lu le message de 02:42. |
| 02:50 | La coordination : « Je **tiens** `3c627ae95` hors du train 3, prêt pour le train 4 […] **Ne le défais pas.** » |
| 02:58 | Je pousse **`5950547a9`** — le **revert**, décidé sur le message de 02:42. Je n'avais pas encore lu celui de 02:50. |
| ~03:00 | le propriétaire tranche : la phrase **entre**. Et la coordination relève que `NachweisTab.jsx` était **inséré**, non remplacé. |

Donc, en l'état du dépôt :

- **`sim5/korrektur-kosten`** (`5950547a9`) : `3c627ae95` **est défait**. Ce n'est
  pas une hésitation, c'est le message de 02:42 appliqué avant que celui de 02:50
  n'arrive. Le revert y reste : il est juste par rapport à ce qu'on savait alors,
  et la branche porte par ailleurs l'étape (5), qui ne dépend pas de lui.
- **`sim5/provenance-1a1`** (`456df84a0`) : la phrase **reposée**, en remplacement
  strict, partie de `origin/sim5/train-3-compo`. C'est **celle-ci** qu'il faut.

## Ce qui a changé entre les deux versions

`3c627ae95` **insérait** 41 lignes dans `NachweisTab.jsx` (643 → 684), un fichier
cité **202 fois par numéro de ligne** dans `docs/AUTOPILOT/VT2609`, dont **159
sur la seule ligne 309**. `456df84a0` ne décale **rien** : le helper et le rendu
vivent dans un fichier neuf, et `NachweisTab.jsx` garde ses 644 lignes exactes.
Le détail est dans `fix/PROVENANCE-1A1.md`, et le cas ⑫ du banc garde désormais
cet invariant pour tout le monde.

## Pourquoi ceci est écrit ici et non envoyé

Mes dix tentatives de `send_message` vers la coordination échouent toutes avec
`non-retryable (elevated_session_untrusted_device)` : **rien n'est jamais parti.**
Le dépôt est donc le seul canal, comme le §10 le prévoit — et c'est pourquoi ce
fichier existe, plutôt qu'un message.
