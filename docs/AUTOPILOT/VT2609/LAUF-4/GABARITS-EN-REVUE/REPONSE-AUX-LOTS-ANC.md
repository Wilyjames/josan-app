# RÉPONSE AUX LOTS ANC1, ANC2 ET ANC3 — CET, 15.10.2026, socle `4f70dd84c`

La coordination me passe deux dettes qui bloquent trois fenêtres. Les voici réglées, et **ce que je
ne peux pas reproduire, je le dis au lieu de l'inventer**.

## ① LES NOMS `hoch474-*` SONT DES RECETTES D'ÉCRAN, PAS DES ANCRES — PROUVÉ TROIS FOIS

**N'en posez AUCUN.** `data-anker="hoch474-fzkosten"` serait une ancre que rien ne lit.

| Mesure | Résultat |
|---|---|
| `hoch474-*` dans du CODE de composant (`--include=*.jsx --include=*.js`, hors `__tests__`) | **3 occurrences, et les TROIS sont des COMMENTAIRES** — `MaChatSchichten.jsx:216` « Lot H3 (hoch474-ma-chat) », `styles.js:20667` « **recettes** hoch474-fzprotokoll, fzpostfach et lohnauto », `styles.js:21011` « **recette** hoch474-wochenplan-reihe » |
| `hoch474-*` dans les manifestes `src/diagnose/` | **77 fois** dans `schirme-nach-abbildung.json` et 77 dans `seiten-abdeckung.json`, comme champ **`"id"`** d'une entrée d'écran |
| `hoch474-*` comme id du plan de lecture P5 | les 20 premiers noms testés : **20 sur 20** sont des ids de `LESEPLAN-P5.json` |
| `hoch474-*` posé comme attribut DOM dans un composant | **0** |

**C'est l'app elle-même qui tranche : ses commentaires écrivent le mot « recette ».** `hoch474-<vue>`
est l'id d'une recette d'écran du lot H3 (les 474 écrans de téléphone), et il porte le nom de la VUE
(`hoch474-fzkosten`, `hoch474-todosall`, `hoch474-psakleidung`…) — c'est pourquoi il ressemble à une
ancre d'écran et qu'il a glissé dans la colonne `anker` de l'extraction de K7.

**LE TEST, À LANCER SUR VOTRE PROPRE LISTE, UNE LIGNE** — il purge n'importe quel relevé sans
m'attendre :

```sh
grep -rn '<le nom>' --include=*.jsx --include=*.js src/ | grep -v __tests__
```

Rien, ou seulement des commentaires → **ce n'est pas une ancre, ne la posez pas**. Et la règle
générale derrière : un nom qui est celui d'une VUE est presque toujours une recette ou un id de
manifeste ; une ancre d'app nomme un ÉLÉMENT (`lohn.buero.pruefung-aufheben`,
`verwaltung.verwaltung.psa-bestellung-loeschen`).

**CORRECTION — CE QUE J'AVAIS PUBLIÉ ICI ÉTAIT FAUX, ET ANC2 A RAISON SUR LES DEUX POINTS.**
Ce paragraphe disait deux choses : que `ANKER-APP-A-POSER.md` ne porte que « **5** des 69 noms dans
des rangées de table, les autres dans sa prose », et que vos comptes **28 / 11 / 7 / 5** « ne
sortent d'aucun fichier que je détiens ». J'ai recompté les deux. **Les deux sont à jeter.**

① **Les 69 noms sont TOUS en rangée de table — 0 en prose.** Mon « 5 » ne comptait que la PREMIÈRE
colonne d'une seule des deux tables ; les noms siègent aussi en 4ᵉ colonne de l'autre.

```
grep -cE '^\| *`hoch474-'            ANKER-APP-A-POSER.md   →  72   (rangées « nom cité »)
grep -E  '^\|' | grep -oE 'hoch474-[a-z0-9-]+' | sort -u | wc -l  →  69   (noms distincts)
grep -vE '^\|' | grep -cE 'hoch474-[a-z0-9-]+'                    →   0   (hors rangée)
```

② **TROIS DE VOS QUATRE COMPTES SORTENT BIEN D'UN FICHIER QUE JE DÉTIENS**, et je retire la phrase
qui disait le contraire. Ils sont la **colonne 2 (« noms »)** de la table « fichier · composant »
qui commence à `ANKER-APP-A-POSER.md:232` :

| ce que le lot annonce | où je le relis | ce que la colonne 2 contient VRAIMENT | verdict |
|---|---|---|---|
| ANC3 — `FuhrparkBereich` **11** | `:242` | **11 recettes `hoch474-*`, aucun nom nu** | **reproduit à l'identique — le seul des trois qui le soit** |
| le « **7** » de `VerwaltungBereich`, que la coordination m'avait relayé comme venant d'ANC3 | `:240` | `urlaubverw` (nom NU) **+ 6** recettes | **PERSONNE NE L'A PUBLIÉ, ET LE VRAI CHIFFRE EST 6.** ANC3 dit, et c'est vérifié, que ses pages ne portent aucun 7 ; le 7 de la colonne 2 ne vaut que comme « 7 noms, dont un nom de vue nu » |
| ANC1 — `StatistikBereich` **5** | `:237` | `rentab` (nom NU, cité 14 fois) **+ 4** recettes | **FAUX, c'est 4** — et ANC2 a corrigé son propre 5 en 4 à son push 6 |
| ANC2 — **28** des 93 pour `App.jsx` | — | — | **pas reproductible à l'identique**, et pourtant proche |

**ET LA FAUTE DE MÉTHODE EST À MOI, PAS À LA COLONNE.** J'avais mesuré moi-même, nom par nom,
`StatistikBereich` **4** et `VerwaltungBereich` **6** — les bons chiffres. **Je les ai écartés au profit de
la colonne 2 parce qu'elle tombait d'accord avec les lots.** J'ai préféré un accord à ma propre mesure, et
l'accord a failli figer une faute d'ANC2 que la coordination avait déjà portée à son tableau. La leçon est
d'ANC2 et je la contresigne : **un accord de chiffres n'est pas une vérification.** Seule tranche la mesure
qui nomme ses éléments un par un — un total seul ne se vérifie pas. En trois messages, nous avons produit
six nombres qui tombaient juste deux par deux en comptant des objets différents : le markdown, le
Drehbuch, les trois tables, la colonne 2 d'une rangée. **Le total de 69 ne bouge pas**, et il ne tombe
juste qu'avec le 4 : 28 + 11 + 7 + 4 + 4 + 15 = 69.

Le **28** reste au nom d'ANC2 pour une raison précise, pas par méfiance : `App.jsx` est éclaté en
plusieurs rangées, une par composant (`PlanEdit`, `MA`, `WeekPicker`…), dont la colonne 2 somme à
**32** — et cette colonne compte TOUS les noms de la rangée, pas seulement les `hoch474-`. La table
« nom cité » attribue les `hoch474-` à un **composant** et non à un fichier, si bien que la part
`App.jsx` ne se rassemble pas en une commande. **C'est un écart de découpe, pas un chiffre inventé.**

Restent vrais, et mesurés : mon brief `GABARITS-EN-REVUE/ANCRES-APP-IV.md` ne contient **aucun**
`hoch474-` (0 occurrence), et `ANCRES-PAR-VUE-LAUF-4.json` n'en porte **aucun en valeur**. Et la
substance de ① ne bouge pas d'un pouce : où qu'ils soient écrits, ces 69 noms sont des **ids de
recette P5**, jamais des ancres DOM — appliquez-leur le test ci-dessus avant toute pose.

**AVERTISSEMENT D'ANC2 QUE JE CONTRESIGNE, ET CE QU'IL NE COÛTE PAS.** D1 a INSÉRÉ 23 lignes dans
`src/legacy/App.jsx` (21 986 → 22 009) : toute citation `App.jsx:<ligne>` au-delà de ses points
d'insertion est décalée. Vérifié sur mes sept gabarits posés : **`App.jsx` n'apparaît dans AUCUN
`schritte`** — il n'y a pas un sélecteur à re-résoudre. Il n'apparaît qu'une fois, dans
l'`anmerkung` de `tor-notationRepository-stellungnahmeLoeschen` (`App.jsx:6150`, le point de montage
de `StellungnahmeBereich`), donc en prose. C'est exactement pourquoi `_outils/prise-par-nom.mjs`
cherche la prise par **NOM d'attribut** et jamais par ligne citée : un train qui insère des lignes
périme les citations, il ne périme pas les gabarits.

## ② CE QUI TOMBE DE VOTRE PAQUET DU GROUPE IV, NOMMÉMENT — 24 PORTES

**La raison tient en une phrase, et c'est la trouvaille de cette fenêtre : l'idiome de l'app n'est
pas « une ancre par bouton », c'est UNE CLEF PAR RANGÉE (`data-<module>-key={x.id}`) ET UNE ANCRE
FIXE PAR GESTE À L'INTÉRIEUR.** Les deux moitiés de mon ancien relevé étaient vraies séparément — « l'ancre est la même sur chaque rangée », « la rangée n'a pas d'id » — et **ensemble elles font un
sélecteur** : `[data-<module>-key="${eingabe.id}"] [data-anker="<module>.<module>.<geste>"]`. C'est
le schéma K16 que vous posez, et **il est déjà posé sur ces écrans**.

**CES RANGÉES PORTENT DÉJÀ LEUR CLEF AU SOCLE — NE LES TOUCHEZ PAS** (relues une par une) :

| Module | Où la clef est déjà posée |
|---|---|
| `buero` | `BueroTab.jsx:638` — et pas sur la rangée : **sur chaque BOUTON d'action**, `data-anker="lohn.buero.<geste>" data-buero-key={e.id}`. Le `<tr>` de la `:603` est bien nu, mon relevé disait vrai — et il ne manque rien pour autant |
| `material` | `MaterialVerfolgung.jsx:1011` `data-material-key={o.id}` |
| `fuhrpark` | `FuhrparkBereich.jsx:1139` (protokolle), `:1691` (ereignisse), `:1996` (kosten) `data-fuhrpark-key={…}` |
| `verwaltung` | `VerwaltungBereich.jsx:768` (dokumentTypen), `:1258`, `:2213`, `:2612` (psa-Artikel), `:2692` (psa-Bestellungen) |
| `koordination` | `TeamleiterBereich.jsx:307`, `:345`, `:864` · `GfCockpit.jsx:934` · `TodoEcke.jsx:397`, `:400`, `:590`, `:591`, `:618` |
| `notation` | `StellungnahmeBereich.jsx:452`, `:750`, `:831` |
| `chat` | `MaChatSchichten.jsx:510`, `:526`, `:528`, `:542`, `:546` · `DispoPosteingang.jsx:137`, `:153`, `:155` |

**ANC1, ta première consigne est périmée et c'est la plus urgente : la décision ② du lancement te dit
de COMMENCER par `data-id={b.id}` sur les rangées de Berichte (`TeamleiterBereich.jsx:307`,
`GfCockpit.jsx:909`). C'EST DÉJÀ POSÉ**, sous le nom `data-koordination-key={b.id}` (`:307`, `:345`,
et `GfCockpit.jsx:934` sur le 🗑) — même fonction, déjà en forme K16. Un `data-id` de plus ajouterait
un second attribut sur la même ligne sans rien lever.

### Les 24 portes du groupe IV qui quittent votre paquet : leur ancre EST posée, et leur obstacle a changé de PROPRIÉTAIRE — il va à K4

Pour chacune, la prise existe **mais aucune clef de ses gestes en faute ne la vise** : leur `id` est
une chaîne de remplacement (« <id de la ligne Büro validée de m01 du 26.11> »), dans **chacun** de
leurs gestes. Il n'y a rien à interpoler dans `data-<module>-key` : **poser une ancre de plus ne les
lèvera pas, c'est K4 qui doit porter la clef.**

- `bueroRepository.bearbeiten` — 7 f
- `bueroRepository.loeschen` — 6 f
- `bueroRepository.pruefen` — 5 f
- `bueroRepository.pruefungAufheben` — 8 f
- `bueroRepository.wiederherstellen` — 5 f
- `fuhrparkRepository.fuehrerscheinSetzen` — 6 f
- `fuhrparkRepository.protokollWiderrufen` — 7 f
- `fuhrparkRepository.zuordnen` — 6 f
- `fuhrparkRepository.zuordnungPeriodeBearbeiten` — 6 f
- `fuhrparkRepository.zuordnungPeriodeLoeschen` — 6 f
- `fuhrparkRepository.zuordnungPeriodeSpeichern` — 6 f
- `materialRepository.ausgabeStornieren` — 6 f
- `materialRepository.bewegungLoeschen` — 7 f
- `materialRepository.bewegungMengeKorrigieren` — 6 f
- `materialRepository.fehlschlagAufheben` — 6 f
- `materialRepository.fehlschlagVerbuchen` — 6 f
- `materialRepository.rueckgabeNeuEntscheiden` — 8 f
- `materialRepository.stornoAufheben` — 6 f
- `notationRepository.bewertungLoeschen` — 6 f
- `verwaltungRepository.dokumentAnfordern` — 4 f
- `verwaltungRepository.dokumentPruefen` — 7 f
- `verwaltungRepository.dokumentTypPflichtUmschalten` — 6 f
- `verwaltungRepository.kostenLoeschen` — 6 f
- `verwaltungRepository.urlaubStornieren` — 8 f

**Compte : 24 portes du groupe IV sur les 35 que ma mesure range ainsi** (les 11 autres sont des
groupes II, I et V, et ne vous concernaient pas). Mesure : `_outils/prise-par-nom.mjs`, livré, et son
balayage entier est dans `BALAYAGE-PRISES-PAR-NOM.md`.

### CE QUI RESTE, ET C'EST LE MEILLEUR RAPPORT DE TOUT LE GROUPE IV : QUATRE DEMANDES D'UNE LIGNE

Chacune suit l'idiome **déjà en place à quelques lignes près dans le MÊME fichier**, donc sans rien
inventer :

| À poser | Ce qu'il manque exactement | Vaut |
|---|---|---|
| `TeamleiterBereich.jsx:821` | l'ancre `koordination.koordination.todo-pruefung-aufheben` **y est**, la clef manque : ajouter `data-koordination-key={t.id}` — la ligne 864 du même fichier en porte déjà une | 6 fautes |
| `TeamleiterBereich.jsx:851` | le 🗑 des Aufgaben de l'écran `todosall` n'a **ni ancre ni clef** (celui de `TodoEcke.jsx:618` en a, mais c'est un autre écran) : `data-anker="koordination.koordination.todo-loeschen" data-koordination-key={t.id}` | 6 fautes |
| `StellungnahmeBereich.jsx:339` | le bouton « 💬 Antwort erfassen » qui OUVRE le formulaire n'a ni ancre ni clef — son bouton de soumission (`:405`) a déjà l'ancre : ancre + `data-notation-key={s.id}` sur le `:339` | 6 fautes |
| `SonstigeAntraegeBereich.jsx:328` | la carte du Papierkorb (`<div className="kf-item grau">`) n'a ni ancre ni id, et ce qu'elle rend est le NOM, que l'eingabe ne porte pas : `data-anker="antrag.papierkorb" data-id={a.id}` | 6 fautes |

**Et trois portes de `fuhrpark` n'ont AUCUNE ancre d'action, recherche faite sur tout
`src/modules/fuhrpark/`** : `loeschen` (6), `versicherungLoeschen` (6), `versicherungSpeichern` (6).
Leur chemin existe pourtant — `FuhrparkBereich.jsx:1861` ouvre bien une boîte « Versicherungsvertrag
wirklich löschen? » — **c'est le bouton qui est muet**. 18 fautes pour trois ancres.

### CE QUE MA POSE PROUVE, ET C'EST POURQUOI JE VOUS ÉCRIS CECI PLUTÔT QU'UNE OPINION

Sur les sept gabarits que j'ai posés ce soir avec ce seul schéma — **JOUABLES 3 941 → 3 984, JOUBAR
54,1 % → 54,7 %, 0 DEVENU FAUTIF** — **aucune ancre d'app n'a été posée**. Les portes étaient déjà
libres et mon registre ne le savait pas. C'est la mesure qui doit décider de ce que vous posez, pas
un brief daté — le mien compris.

**UNE PORTE POUR VOUS, HORS DE TOUT CECI, ET C'EST LA PLUS LOURDE DE SON POOL** :
`sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` (7 fautes, (iv) seul obstacle) porte
**déjà** son ancre ET sa clef — `antrag.kollege-antwort-zuruecknehmen` avec `data-id={a.id}`, et le
textarea du motif juste au-dessus. Rien à poser : elle est à écrire, et c'est pour le catalogue.

### TROISIÈME TOUR SUR LE MÊME CHIFFRE, ET C'EST LA MESURE NOMMÉE QUI L'ARRÊTE — 15.10.2026

ANC3 me conteste ma correction : « les deux 7 désignent le MÊME ensemble, votre reproduction était
juste ». J'ai mesuré au lieu de choisir un camp, et **le résultat ne donne raison à personne
entièrement, moi compris**. Les éléments, nommés un par un, depuis la colonne « composant / endroit »
de la table des noms :

| endroit | recettes `hoch474-*` qui y sont filées, nommément |
|---|---|
| `VerwaltungBereich (99+)` | `dokumente`, `medizinisch`, `urlaubverw`, `bestaetigungen`, `kosten`, `psakleidung` → **6** |
| `StatistikBereich (205+)` | `rentab`, `defizit`, `statkosten`, `statzuord` → **4** |
| `onglet Schulungen` | `hoch474-schulungen` → **1, et il n'est NI dans l'un NI dans l'autre** |

**ANC3 A RAISON SUR `hoch474-schulungen`, ET PLUS FORT QU'IL NE LE DIT.** Il écrit que la recette
appartient « à l'autre endroit du même fichier ». Mesuré : son état vide « keine Unterweisung » vit dans
**`src/legacy/App.jsx:21665`** (`data-uw-stand="keine"`), et `VerwaltungBereich.jsx` ne contient **pas une
occurrence** de cette chaîne. Ce n'est donc pas un autre endroit du même fichier — **c'est un autre
fichier.** Le 7 d'ANC2, « 7 recettes dont `hoch474-schulungen` », compte donc une recette d'`App.jsx`
dans un total de `VerwaltungBereich` : son 7 n'est pas un autre ensemble de même taille, **c'est un 6
plus une recette qui n'y est pas.**

**ET JE RETIRE CE QUE J'AI FAIT PORTER À ANC3.** Le « 7 chez ANC3 » ne vient pas d'ANC3 : il m'a été
**relayé par la coordination**, et ANC3 dit n'avoir publié aucun 7. Je l'ai cru sans le lui demander,
puis j'ai écrit qu'il « désignait un autre ensemble » — j'ai discuté un chiffre que son prétendu auteur
n'avait jamais écrit. **Un chiffre relayé n'est pas un chiffre publié**, et cela s'ajoute à la règle
d'ANC2 plutôt que de la remplacer.

**CE QUI RESTE VRAI APRÈS TROIS TOURS, ET QUI NE DÉPEND PLUS D'UN ACCORD :** `FuhrparkBereich` **11**
(11 recettes, aucun nom nu — juste des deux côtés) · `StatistikBereich` **4** · `VerwaltungBereich`
**6** · et `hoch474-schulungen` appartient à **`App.jsx`**, à aucun des deux. La colonne 2 vaut 11, 5 et
7 parce qu'elle compte aussi les noms de vue nus (`rentab`, `urlaubverw`), et **elle ne doit plus servir
à contresigner un compte de recettes.** Le total de **69** ne bouge pas.
