# Les 55 lignes « droits » passées à la passe de droits de K4

K3, 13.10.2026. Ordre de la deuxième adjointe. **L'instrument n'est pas de moi** : `scripts/v10/lauf4/droits-pass.mjs` de K4, au commit **810ff8522** de la branche `lauf4-k4-kontrollen`, qui n'est pas sur le socle. Joué dans un arbre séparé posé sur ce commit, propre avant et propre après, vérifié avant de le retirer. Je ne juge aucun droit moi même : je joins l'**acteur** depuis le Drehbuch, parce qu'il n'est écrit que là et jamais dans le monde, j'appelle sa fonction et je range son verdict avec son motif et ses lignes de preuve. Données dans `K3-DROITS-55.json`, pilote dans `src/__tests__/vt2609/welt/_droits-55.mjs` avec la commande exacte en tête.

## Le verdict brut de l'instrument

**OUI 45, NON 3, INDÉCIDABLE 7.** Par propriétaire, en lisant le suffixe après le `#` comme la coordination l'a établi : `#kontrolle` 50, `#woche3` 3, `#v3` 1, `#deckung` 1.

## Ce que j'ai corrigé dans MA lecture avant de rendre, et c'était nécessaire

Mon premier rendu allait dire « OUI veut dire que l'attendu est trop sévère ». J'ai vérifié trois lignes à la main et c'est faux pour une partie : une ligne peut se trouver dans la famille « droits » parce que le refus **obtenu** parle de droit, alors que son **attendu** n'en parlait pas. Pour celles là, le verdict de la passe ne répond pas à la question posée. Le partage honnête croise donc les deux :

| | l'attendu EST un refus de droit | l'attendu n'en est pas un |
|---|---|---|
| **OUI** (l'acteur avait le droit) | **44** → l'attendu est trop sévère : **correction de SOL** | **1** → la passe ne parle pas de cette ligne |
| **NON** (il ne l'avait pas) | **1** → même garde, autres mots : **correction de SOL** | **2** → la garde de droit a mordu AVANT la garde attendue : **ordre des gardes** |
| **INDÉCIDABLE** | 6 | 1 |

**48 des 55 sont donc tranchées** : 45 en correction de sol, 2 en ordre des gardes, 1 qui rejoint « le refus juge l'entrée ».

Le cas isolé est instructif : `bueroRepository.monatOeffnen` sous le profil `lohn` attendait « Grund ist Pflicht » et a obtenu « Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt ». La passe dit que `lohn` a bien le droit sur le domaine `buero`, et elle a raison ; le refus ne dit pas que le rôle était insuffisant, il dit que l'argument `rolle` n'a pas été **passé**. C'est donc un champ manquant, pas un droit.

## Une réserve que j'ai levée au lieu de la laisser

Les attendus nomment le domaine par son libellé, « Keine Berechtigung: Rolle „Einsatzleitung“ darf im Bereich „Einsatztabelle“ nicht schreiben », tandis que la passe juge le domaine que `FAKTEN` nomme, `plan`. Si les deux n'étaient pas le même domaine, mes 44 répondraient à côté de la question. Vérifié : `src/lib/roles.js:1096` porte `plan: { label: "Einsatztabelle" }`. C'est le même domaine, et la réserve tombe.

## Deux portes manquent à l'instrument, et c'est l'instrument qu'il faut corriger

Des sept indécidables, **cinq** sont déclarées telles par la passe elle même pour une raison juste : `recht.art="eigen"` ne se dérive pas de `roles.js` seul, c'est une décision propre à la porte. Les portes : `baustelleCascade.verwaisteBaustellendatenBereinigen`, `notificationsRepository.letzteLesemarkierungZuruecknehmen`, `nichtkonformitaetenRepository.erklaerungAbgeben`, `dokumentationRepository.regelnSpeichern` et `.senden`.

Les **deux** dernières sont autre chose, et c'est pour K4 : **« porte absente de FAKTEN »**, pour `datencenterRepository.bearbStatusSetzen` et `lohnsaetze.stammdatenSchreiben`. La passe ne peut pas juger une porte qu'elle ne connaît pas. Conformément à ce que la coordination a demandé, je ne force pas : je nomme les deux portes, et c'est l'instrument qu'on complète, pas les lignes qu'on range.
