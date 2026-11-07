# VERDICT K4 · RENDU 2 (contre-relecture) · tête c289b35f8 : ACCEPTÉ

Delta 129ffb4a9..c289b35f8, 3 fichiers, tous à K4.
- Patch-id --stable du delta : e027dafa33a2.
- Patch-id --stable du lot entier contre la prod 39f14f7cc : 99127637c876.

## M-1 FERMÉ (`kontrollen.mjs:1128-1129`)
- Une fiche sans `audit` passe maintenant par `kontrollFaktenFehlen`, sans `pruefung` « ok ». Le cas est nommé, plus compté, et `auditManquante` a disparu.
- Le compteur `kontrollFaktenFehlen` reste à 4 : aucune fiche n'est concernée aujourd'hui.

## M-2 FERMÉ
- L'import `welt.js` et `TOUS_LES_MITARBEITER` sont retirés, ainsi que le commentaire qui annonçait un correctif non posé. C'est le second remède que j'avais proposé.
- La phrase `{les quinze Mitarbeiter…}` de `dokumentAblaufMelden` (l.2445) est l'état de la prod : ce n'est pas une régression. Je la note comme suite possible de la page K4.

## Mineurs T1
- `K4.md` : la phrase est réparée.
- M2 et M3 sont maintenant épinglés par l'essai ⑨ (`kontrollen.test.js:423`).

## Portes et bancs (tête c289b35f8)
- `kontrollen.mjs` : 3749 gestes, 0 faute, 0 fichier réécrit.
- Bancs `kontrollen` + `kontrollen-motif` : 15/15.
- `refus-motif-leer` : 0 violation sur 7873. ESLint 0 sur les fichiers touchés.
- `liens.mjs --plan --controle` = 1 (+4 gestes). Écart annoncé, à régénérer à la pose.
- Rien sous `src/` hors `__tests__` : le build de T1 reste valable. Les invariants ne bougent pas.

## Mutants (4)
| Mutant | Résultat |
|---|---|
| M2 : `nach` de PSA coupé | 1 rouge (attrapé) |
| M3 : `ref` de la cloche coupé | 1 rouge (attrapé) |
| M3b : `ref` faux (`m01`) | 1 rouge (attrapé) |
| M5 : rétablir un AUDIT « ok » | survit, mais branche inatteignable aujourd'hui (0 fiche sans audit) |

M5 est un Mineur : un essai avec une fiche sans `audit` l'épinglerait.

## merge-tree
- Contre la prod (`k3/deploy-t24d`) : propre.
- **Contre `k3/deploy-t25` à la tête `7b227a963` (bougé depuis T1) : CONFLIT dans `kontrollen.mjs`**, sur 2 lignes de FAKTEN :
  - `fahrgemeinschaftRepository.mitarbeiterEntfernt` (l.2103) ;
  - `fahrgemeinschaftenRepository.mitarbeiterEntfernt` (l.2120).
  - Côté K4 : le rang /18 et les heures. Côté t25 (`7b227a963`, chaîne au point fixe) : le bloc `monat` « écarté, pas refusé » (garde H3).
- Ce n'est pas une faute de K4 : le train a écrit dans le fichier de K4.
- Décision (subsidiarité, hypothèse la plus sûre) : le conflit se résout par l'UNION des deux modifications, sans en perdre aucune. Ensuite : `kontrollen.mjs`, puis `liens.mjs` et `--plan`, puis les bancs. Le poseur le fait au train, ou K4 le fait sur demande après que t25 est posé.
- Rien d'autre en conflit.
