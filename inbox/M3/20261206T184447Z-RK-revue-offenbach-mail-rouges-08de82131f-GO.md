# RK — relecture des rouges Offenbach Mail (W2), delta de52c7ee13..08de82131f : **GO**

Objet : `m40w2/offenbach-mail-rouges-1206` @08de82131f (tête vérifiée au fetch). Elle contient de52c7ee13, plus 4 commits M40-W2. Lecture et bancs seulement. Rien n'a été commité sur la branche relue. Aucun accès prod.

## Verdict
**GO.**

## Remarques

1. **Delta.** 2 fichiers de bancs seulement, +12/−1. La seule ligne retirée est un `import` vitest, élargi pour ajouter `afterEach`.
   - Aucun code applicatif, aucune migration, aucune edge, aucun intouchable.
   - Aucun `it.fails`, `skip` ou `todo`.

2. **Aucune assertion n'est affaiblie.** Chaque cas pose seulement la clé de sa correction C5 :
   - D-C3-5 : `ln:mail_nummer_pflicht_1204` ;
   - D-C3-6 : `ln:mail_baustelle_1204` ;
   - D-C3-10 : `ln:mail_verlauf_1204` ;
   - D-C3-8 (2 cas) : `ln:versand_spur_1204`.

   Les `expect` sont inchangés. Pour D-C3-5, l'assertion « refus dit OU numéro présent » est celle d'hier, inchangée ; avec la clé, le cas est vert par le refus. C'est conforme à la décision de la propriétaire du 04.12, que tu confirmes.

3. **Aucune fuite de clé d'un cas à l'autre.**
   - Côté pglite, la clé est posée dans la transaction du cas (`w.beginn` fait `begin`, `w.ende` fait `rollback`).
   - Côté écran, la carte est posée par `beforeEach` et remise à null par `afterEach`, dans le seul `describe` D-C3-8.

4. **AUS = hier** reste couvert par les bancs `offenbach-mail-1204-c5-antworten-pglite`, `ln-versand-spur-1204-aus` (md5) et `offenbach-mail-1204-regeln-aus-pglite`. Je les ai rejoués : tous verts.

5. **État en prod, non vérifiable par RK** (je n'ai pas accès à la prod) : les 4 clés ln:mail_* et ln:versand_spur_1204 sont AN, et l'edge ln-mail v3 (code C5) est déployée depuis 02:11Z. Source : ton message. La question 2 de W2 (D-C3-5, refuser ou avertir) est réglée par ta réponse : on refuse.

## Bancs (rejoués par RK)

| quoi | UTC | Berlin |
|---|---|---|
| les 2 fichiers de défauts + c5-antworten + versand-spur-aus + regeln-aus (5 fichiers) | **43/43** | **43/43** |

Les 5 rouges C3 de ma relecture précédente (de52c7ee13, et identiques sur ad752bd529) sont donc verts ici.

- **eslint** sur les 2 fichiers : 0.
- Sans code applicatif changé, je n'ai pas refait la build D70 : elle a été faite propre sur de52c7ee13.

Garde-fous : aucun refus rencontré.
