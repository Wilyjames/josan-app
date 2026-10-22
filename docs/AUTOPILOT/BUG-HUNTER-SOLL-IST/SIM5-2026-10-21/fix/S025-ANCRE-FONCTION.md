# S025 · le champ « Funktion je Schicht » n'avait aucune ancre

**Ligne** O5 (LN, projets, chiffres) · **branche** `sim5/korrektur-o5` ·
**22.10.2026** · **base** `origin/sim5/kampagne`, fusionnée avant le geste ·
**commit** `df2aafa74`

**L'ancre posée, c'est elle que le train LN doit lire : `machbarkeit.funktion-0`.**

## Le blanc, et pourquoi c'en était un

L'étape S025 du Soll (`paket/02-SOLL-144-ETAPES.json`, chapitre 5, entrée
« Projektmanager → projet C → Machbarkeit prüfen ») demande de « renseigner la
période, les fonctions et les besoins disponibles dans le formulaire, puis
lancer l'examen ». Le train LN ne pouvait pas franchir le mot « fonctions » :
rien dans l'écran ne lui donnait prise sur ce champ.

La recette de l'écran, au registre, le disait déjà sans le voir
(`src/diagnose/schirme-nach-abbildung.json`, écran `machbarkeit`, recette
`machbarkeit-r1`) : « renseigner dans machbarkeit.anfrage la période, l'horaire
et les fonctions par vacation, puis presser machbarkeit.pruefen ». Les deux
ancres citées existaient, celle du champ au milieu, non.

## La cause, lue dans le composant

`src/modules/projekte/components/MachbarkeitPanel.jsx:139-148`. Les quatre
premiers champs de l'Anfrage (Baustelle, Uhrzeit, von, bis) sont des `<input>`
que leur `<label>` nomme, donc atteignables par leur étiquette. Le champ des
fonctions, lui, est une **`JosanWahl`**, et deux choses s'additionnent :

1. **Elle ne rend pas un `<select>`.** `src/modules/gemeinsam/JosanWahl.jsx:230-244`
   rend un `<button class="jw-knopf">` et, une fois ouvert, une feuille
   `role="listbox"`. Aucun `selectOption` ne la remplit.
2. **Son `<label>` couvre deux champs.** La même étiquette « Funktion je
   Schicht » enveloppe la liste ET le petit `<input type="number">` de l'Anzahl
   (`MachbarkeitPanel.jsx:140-147`) : chercher par libellé rend deux éléments,
   donc aucun.

Il ne restait que le libellé traduit, et un libellé change de langue. La règle
de la maison est l'inverse : une ancre naît avec sa vue, et la mesure se fait
par ancre, pas par mot.

## Le nom, et pourquoi celui-là

`machbarkeit.funktion-${i}`, première ligne `machbarkeit.funktion-0`.

* **Le vocabulaire du panneau.** Ses voisines sont `machbarkeit.panel`,
  `machbarkeit.anfrage`, `machbarkeit.pruefen`, `machbarkeit.simulation`,
  `machbarkeit.stand`, `machbarkeit.tabelle`, `machbarkeit.optionen`,
  `machbarkeit.option-A/B/C`, `machbarkeit.wirtschaft`,
  `machbarkeit.variante`, `machbarkeit.variante.speichern`,
  `machbarkeit.varianten`, plus trois gabarits indexés déjà posés :
  `machbarkeit.zeile-0`, `machbarkeit.annehmen-0`, `machbarkeit.verwerfen-0`.
  Le préfixe de l'écran, le nom de la chose, l'indice de la ligne répétée.
* **La grammaire est écrite et tenue par un banc.** `s7-machbarkeit-kette.test.jsx:65`
  exige `/^machbarkeit\.[a-z.]+(-([0-9]|[ABC]))?$/` : aucune ancre ne porte de
  texte traduit ni de valeur de donnée. `machbarkeit.funktion-0` la tient.
* **Un gabarit, pas un littéral.** Le champ vit dans un `.map()` sur
  `form.funktionen` : une ancre littérale se dédoublerait au premier clic sur
  « ➕ Funktion », et deux éléments du même nom ne désignent plus rien.
* **La ligne 0 existe toujours.** `anfrageAus` (`MachbarkeitPanel.jsx:70`) pose
  `funktionen: [{ code: "", anzahl: "1" }]`, donc `machbarkeit.funktion-0` est
  atteignable dès l'ouverture du panneau, sans aucun geste préalable.
* **Le nom est libre.** Aucune ancre de la maison ne commence par
  `machbarkeit.funktion` (relevé sur `src/`, littéraux et gabarits). Les
  voisines `funktionsliste.funktion` et `kondition.funktion` sont d'autres
  écrans, et confirment l'idiome `<écran>.funktion`.

**Ce que le train lit.** `[data-anker="machbarkeit.funktion-0"]` est le bouton
qui ouvre la liste ; une fois ouvert, la feuille porte
`machbarkeit.funktion-0.blatt` (`JosanWahl.jsx:212` compose `<ancre>.blatt`) et
chaque option y porte son `data-wert` (le code de la fonction). La deuxième
ligne, après « ➕ Funktion », est `machbarkeit.funktion-1`.

## Rouge d'abord

`src/modules/projekte/__tests__/sim5-s025-das-funktionsfeld-traegt-seinen-anker.test.jsx`,
un banc ordinaire de la maison (`renderToStaticMarkup` sur le monde inventé de
Musterstadt), cinq contrôles :

| | ce qu'il exige | avant | après |
|---|---|---|---|
| ① | à l'ouverture, la première ligne porte son ancre, et les trois anciennes n'ont pas bougé | rouge | vert |
| ② | l'ancre est sur le CHAMP, le `<button class="jw-knopf">`, pas sur l'étiquette | rouge | vert |
| ③ | c'est un gabarit sur l'indice, pas un littéral qui se dédoublerait | rouge | vert |
| ④ | la liste partagée et le registre la nomment | rouge | vert |
| ⑤ | témoin positif : la grammaire tient, aucun autre écran ne porte ce préfixe | vert | vert |

`evidence/S025-ANCRE-FONCTION/fix/rouge.txt` : 4 échecs sur 5, le témoin seul au
vert, ce qui montre que le banc sait dire non.
`evidence/S025-ANCRE-FONCTION/fix/vert.txt` : 5 verts.

## Le correctif, et les trois fichiers qu'il touche

1. **`src/modules/projekte/components/MachbarkeitPanel.jsx:142`**, l'attribut
   seul : `data-anker={`machbarkeit.funktion-${i}`}` sur la `JosanWahl`.
   `JosanWahl.jsx:233` le fait voyager jusqu'au bouton avec le reste des props.
   **REMPLACER, JAMAIS INSÉRER** : `1+/1-`, le fichier garde son compte de
   lignes, et les quinze citations de `MachbarkeitPanel.jsx` dans
   `docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-PAR-VUE-LAUF-4.json` gardent leur
   numéro (`machbarkeit.anfrage` l.129, `machbarkeit.pruefen` l.169, etc.,
   toutes revérifiées après le geste).
2. **`src/lib/zwilling/anker.js`**, une entrée dans
   `MACHBARKEIT_ANKER_GABARIT`. C'est là que la maison inscrit les ancres de ce
   panneau : « une seule liste, trois lecteurs » (le composant, le banc de
   rendu, le générateur du registre). Ce fichier n'est cité par ligne nulle
   part dans le LAUF 4, l'ajout y est donc sans effet de bord.
3. **`src/diagnose/schirme-nach-abbildung.json`**, **réécrit par l'outil de la
   maison** `node scripts/v10/register-schirme-p5.mjs`, jamais à la main
   (interdit du §9). Sortie : « 53 écrans au registre (53 avant), 909 ancres
   d'écran, 298 recettes », et le diff fait exactement cinq lignes, celles du
   nouveau gabarit. Aucune dérive, donc aucun autre écran touché.
4. **`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md`**, un compteur, lui
   aussi réécrit par son outil : `node scripts/v10/lauf4/leser-anker-poser.mjs`.
   Ce n'était pas prévu, et c'est le banc qui l'a dit : `leser-anker-poser.test.js`
   ⑬ (« l'artefact sur disque est au niveau de son générateur ») est passé au
   rouge au premier rejeu. Vérification avant de toucher quoi que ce soit : le
   diff entre l'artefact et la sortie fraîche du générateur tient en UNE ligne,
   `` `data-anker={… + …}` **cuite** `` de 199 à 200. C'est donc bien mon ancre,
   la maison compte une forme cuite de plus, et le recompte est la seule
   réponse honnête. Le compteur des littéraux (2 340) ne bouge pas, ce qui
   confirme que l'ancre est bien posée en gabarit.

## Rejeu

* Le banc du geste : **5 verts** (`fix/vert.txt`).
* Les voisins du domaine et le juge du registre :
  `npx vitest run src/modules/projekte/__tests__ src/__tests__/schirme-nach-abbildung.test.js --maxWorkers=1`
  → **17 fichiers, 271 verts** (`fix/vert-voisins-projekte.txt`), dont
  `s7-machbarkeit-kette.test.jsx`, qui tient la grammaire des ancres de ce
  panneau et la liste partagée.
* Les bancs d'ancres du LAUF 4 (relevé du code, gabarits dynamiques, table des
  ancres par vue, lecteurs) : `fix/vert-lauf4-ancres.txt`.
* Les autres lecteurs du registre réécrit : `fix/vert-lecteurs-registre.txt`.
* **Gate Sweep : rien à rejouer, et ce n'est pas une dispense.** Aucune porte
  n'est touchée : le geste n'ajoute qu'un attribut de DOM, ne modifie aucun
  repository, aucune migration, aucun droit, et n'écrit rien. Les contrôles du
  Gate Sweep portent sur les portes d'écriture ; aucune n'entre dans ce diff.

## Ce que ce lot ne prouve pas, et ce qui reste ouvert

**Aucune preuve d'écran.** Un banc n'est pas un navigateur : ces verts disent
que l'app POSE l'ancre, pas que le staging la rend. La relecture à l'écran
revient à la ligne de mesure, et c'est elle qui ferme S025.

**Un point nommé, qui ne bloque pas.** L'`<input>` de l'Anzahl, voisin immédiat
dans le même `<label>`, n'a pas d'ancre non plus. Il ne bloque pas S025 : il
naît rempli à « 1 », et l'étape peut se jouer sans y toucher. S'il faut un jour
saisir une autre quantité par ancre, le nom qui suit la même grammaire est
`machbarkeit.anzahl-${i}`. Non posé ici, parce que le geste demandé est le champ
Fonction, et qu'une ancre qu'aucune mesure ne réclame est une ancre que
personne ne relit.
