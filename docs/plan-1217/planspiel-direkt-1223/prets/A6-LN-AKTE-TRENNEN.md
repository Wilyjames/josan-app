# Séparer la chaîne de LN qui mélange deux Baustellen · pour COORD2

Écrit et essayé, **pas joué par nous**.

| | |
|---|---|
| Script | `A6-LN-AKTE-trennen.sql` |
| Retour | `A6-LN-AKTE-trennen-zurueck.sql` |
| Contrôle avant et après | `A6-LN-AKTE-lecture.sql` (après : 0 partout) |

## Ordre
1. D'abord l'app qui porte `c4/fix-lnw-akte-1223`, sinon la chaîne peut se remélanger.
2. La lecture. Elle doit encore dire 1 chaîne, 2 documents. Sinon le script s'arrête seul, sans rien écrire.
3. Le script, d'un bloc. Résultat attendu : `dokumente_getrennt 2`, `ketten_jetzt 2`, `noch_falsch 0`.
4. La lecture encore.

## Ce qui change
Trois champs dans deux documents : la chaîne, le prédécesseur, l'Akte. Le premier document revient de l'archive dans la liste. Il y reste aussi dans l'archive.
L'Akte n'est écrite que si une seule Akte porte la Baustelle ; sinon elle reste vide, jamais devinée.
Le texte d'avant est gardé dans la table `a6_ln_trennung_1223`, fermée à l'app. Ne pas l'effacer : le retour en a besoin.

## À lire dans le résultat
- `gleiche_ln_nummer` vrai : les deux LN portent le même numéro. Une personne doit choisir, le script n'y touche pas.
- `gleicher_kunde` vrai : normal si les deux Baustellen sont chez le même client, sinon à regarder.
- `mit_richtiger_akte` sous 2 : une Akte est à choisir à la main.
- Le deuxième LN garde le numéro de version 2, comme sur un papier déjà sorti.

## Essayé (app montée, base d'essai, noms inventés)
La même situation, créée à l'écran avec l'ancien défaut, puis :

| Geste | Résultat |
|---|---|
| Séparer | 983 → 984 documents, 2 chaînes, 2 bonnes Akten, lecture à 0 |
| Séparer deux fois | la deuxième s'arrête, rien d'écrit |
| Ouvrir ensuite l'écran des LN | les deux restent séparés |
| Retour | 983 documents, texte identique à l'octet |
| Retour deux fois | s'arrête |
| Retour après une modification d'un des deux LN | s'arrête, la modification reste |
| Le LN de la liste déjà « gesendet », avec un PDF (le cas de production) | état et renvoi au fichier intacts, dans les deux sens |

## Pas prouvé
- La copie ligne par ligne des documents (`kv_zeilen`, `ausgangsdokumente`) est vide dans la base d'essai. Il n'y a pas eu d'erreur, mais son suivi n'a pas été vu. **Après le script, vérifier là aussi** que les deux documents ont chacun leur chaîne.
- Le cas où le texte est en retard sur les lignes : le script appelle la fonction prévue pour cela, je n'ai pas pu créer ce retard au banc.
- Le fichier PDF lui-même : le script n'y touche pas, seul le renvoi a été contrôlé.
