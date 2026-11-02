# ABW-X16-LANG — un mot de la maison se traduit, un nom de personne non

**O4** · 22.10.2026 · `sim5/korrektur-o4` · routages d'O6, `ROUTAGE.jsonl` l.8 et l.10

## §1 · Ce qu'O6 avait mesuré, et ce qu'il n'avait pas pu localiser

Les libellés de profil « Lohnbuchhaltung », « Einsatzleitung », « LN-Management »
restaient en allemand à 375 px. O6 a routé en disant honnêtement ce qu'il savait et ce
qu'il ignorait : *« le dictionnaire PORTE ces mots : la cause est l'appel au traducteur
qui manque au moment de peindre, pas la table. […] Je n'affirme pas la ligne exacte : je
n'ai pas lu ce composant, il n'est pas à moi. »*

**Sa lecture était juste**, et c'est vérifié : les trois libellés sont au dictionnaire
(`Lohnbuchhaltung` 5/5, `Einsatzleitung` 5/5, `LN-Management` 5 en `i18n.auto.js`).

## §2 · La maison avait déjà la bonne forme — et ne l'appelait qu'une fois

`DatencenterView.jsx:887-894` portait `werWort`, et son commentaire dit le dilemme mieux
que je ne le ferais :

> *« Ces deux champs portent tantôt une DONNÉE (le nom d'une personne, le nom d'un
> fichier déposé), tantôt un MOT DE LA MAISON. Un `tt` posé sur toute la valeur
> traduirait un fichier nommé "Rechnung" et une personne qui s'appellerait comme un
> profil : on ne traduit donc que ce qui EST un mot de la maison, et la table le dit. »*

Elle était appelée **une seule fois** (`:640`, la colonne « Von »).

**Balayage des six modules d'O4 — quatre champs d'acteur peints à cru :**

| | peint | ce que la valeur peut être |
|---|---|---|
| `datencenter/components/DatencenterView.jsx:778` | « Wer » du LÖSCH-PROTOKOLL | qui a supprimé |
| `verwaltung/components/VerwaltungBereich.jsx:2677` | « Zugriff durch » (journal DSGVO) | **acteur par défaut = le mot de maison « Verwaltung »** (`repository.js:1737`) |
| `lohn/components/BueroTab.jsx:675` | « Erfasst von » | qui a saisi |
| `dateien/components/DokumentAnsicht.jsx:1755` | le « wer » d'une signature | qui a signé |

Le cas de `verwaltung` est le plus net : une personne qui ne s'est pas nommée apparaît
dans le journal DSGVO **sous un mot de la maison**, jamais traduit. C'est le chemin que
le banc monte.

## §3 · Le correctif : la loi déménage, elle ne se recopie pas

La loi passe dans **`src/modules/datencenter/hausWorte.js`** (neuf), **sans un mot de
changé**, et les quatre écrans l'appellent. Je ne l'ai pas recopiée : *deux copies de la
même loi en auraient fait une de trop* — un profil ajouté demain doit se traduire
partout, ou nulle part. C'est le défaut que j'avais déjà refusé de créer dans `lohn`
(décisions n°392, R05/A1, bloc BE).

`dokName` **reste** dans `DatencenterView.jsx` : elle juge un nom que le **centre** pose
(`istAutoName`, `logic.js`), ce qui est propre à cet écran.

**Aucune clé ajoutée au dictionnaire** : les mots y étaient. Le prêt du dictionnaire
(`PERIMETRES-SIM5.md`, 21.10 21 h 20) m'autorisait à en ajouter — je n'en ai pas eu
besoin, et je n'ai touché ni `i18n.js` ni `i18n.auto.js`.

## §4 · Le rouge n'a pas lu la source

La maison n'a ni jsdom ni testing-library, et ses bancs d'écran lisent souvent la
graphie — un rouge d'intention. Celui-ci éprouve **par langue** (`setActiveLang`,
`i18n.js:3414` ; `ttFor`, `:3356`) et **monte** un écran.

La loi a été posée dans son fichier partagé **avant** le rouge, reprise mot pour mot,
pour que le rouge dise ce qui manquait **vraiment** :

- **① ② ③ passent** — la loi est juste, elle couvre **tous** les profils de `DROLE_LABEL`
  dans les cinq langues, et elle épargne un nom de personne comme un fichier nommé
  « Rechnung ».
- **④ ⑤ tombent** — l'écran monté (journal DSGVO, en français) peint « Verwaltung » à cru.

C'est la confirmation **mesurée** du routage d'O6. `evidence/X16-LANG-HAUSWORT/fix/rouge.txt`.

## §5 · `ROUTAGE.jsonl` l.10 : déjà clos, et désormais verrouillé

Le routage disait de ses deux libellés qu'ils n'avaient *« aucune entrée au
dictionnaire »*. **Ce n'est plus vrai**, et je l'ai vérifié par **comportement**, pas en
comptant des lignes : `ttFor` rend les cinq langues pour les deux.

Et pour le second, `DokumentationBereich.jsx:268`, **il n'y avait rien à corriger dans
l'écran** : `Sec` — local à ce fichier (`:46-53`) — applique déjà `tt(sub)` à son
sous-titre. Le libellé n'était pas peint à cru ; seul le dictionnaire manquait, et il ne
manque plus.

La clause ⑥ existe pour qu'un retrait au dictionnaire ne rouvre pas l'écart en silence.

## §6 · Ce qui est touché

| fichier | geste |
|---|---|
| `src/modules/datencenter/hausWorte.js` | **neuf** — `werWort`, `ROLLEN_WORTE` |
| `datencenter/components/DatencenterView.jsx` | **10 lignes pour 10**, 902 → 902 |
| `verwaltung/components/VerwaltungBereich.jsx` | **2 pour 2**, 3114 → 3114 |
| `lohn/components/BueroTab.jsx` | **2 pour 2**, 1021 → 1021 |
| `dateien/components/DokumentAnsicht.jsx` | **2 pour 2**, 1810 → 1810 |
| `datencenter/__tests__/sim5-x16-lang-…` | **neuf** — 6 clauses |

Les quatre écrans sont référencés par ligne par les recettes `scripts/v10/lauf4` : donc
**ligne pour ligne partout**, chaque hunk `@@ -N +N @@`, et chaque import replié sur une
ligne existante plutôt qu'inséré.

## §7 · Le vert

| | |
|---|---|
| banc | **6 / 6** |
| `datencenter` / `verwaltung` / `lohn` / `dateien` | **305 fichiers / 3515 clauses** |
| `i18n.coverage` + `i18n.doublons` | **15 / 15** |
| ESLint, les 6 fichiers touchés | **propre** |
| Gate Sweep | **673 / 4206 / 0 / 3197 / 69** — identique à toute la campagne |

## §8 · Ce que je n'ai pas fait

- **Aucune clé de dictionnaire**, ni dans `i18n.js` ni dans `i18n.auto.js` : inutile.
- **`src/styles.js` intact** : les trois routages de mise en page (l.17, l.20, l.22) ont
  leur cause dans la feuille, **à O1** depuis le 21.10. Ils sont triés, pas corrigés.
- **Les cinq fonds de volet de `ABW-FUHRPARK-02` ne sont pas touchés** : §0 bis du 22.10
  14 h 45 point 7 dit « ils ne se corrigent pas » tant qu'aucun écran ne les a montrés,
  et le routage lui-même les donne pour « candidat de famille, pas écart prouvé ».
- **Aucun droit, aucune dépendance**, et `src/lib` seulement **lu**.
