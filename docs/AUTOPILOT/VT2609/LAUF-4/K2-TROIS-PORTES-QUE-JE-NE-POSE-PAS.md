# LAUF 4 · K2 — TROIS PORTES QUE JE NE POSE PAS, ET LA PREUVE POUR CHACUNE

Relevé daté de ma tête `l4c-k2` **000d900f0**, app lue au même commit.
Les trois dernières portes non triées de mon lot. **Aucun gabarit n'est posé
aujourd'hui pour elles, et c'est le résultat du travail, pas son absence :**
dans les trois cas un gabarit serait compté VERT par le juge (il ne fait que
constater qu'un gabarit déclare la porte) alors que l'écran ne jouerait pas le
geste. Un faux vert est pire qu'un rouge : personne ne va vérifier un vert.

---

## ① `notificationsRepository.sende` — 3 fautes — LA PORTE DU GESTE N'EST PAS LA PORTE QUE LE JOUEUR POUSSE

Les trois fautes du juge ne sont pas trois gestes d'un écran « sende ». Ce sont
les variantes **STALE VERSION (`ohne-s3`) de trois AUTRES portes** :

| geste | `tor` | la porte que son id nomme | `rezept.schirm` |
|---|---|---|---|
| `2026-11-29\|verwaltung\|ohne-s3\|…unterlageAnfordern#kontrolle` | `notificationsRepository.sende` | `datencenterRepository.unterlageAnfordern` | `datencenter` |
| `2026-11-30\|lohn\|ohne-s3\|…nachweisErzeugt#kontrolle` | `notificationsRepository.sende` | `lohnRepository.nachweisErzeugt` | `lohnauto` |
| `2026-12-03\|mitarbeiter\|ohne-s3\|…tuevAbweisen#kontrolle` | `notificationsRepository.sende` | `kraftstoffRepository.tuevAbweisen` | `ma:antr` |

**La cause est écrite dans la table, pas déduite.** Chacune des trois fiches de
`scripts/v10/lauf4/kontrollen.mjs` porte, DANS son bloc `STALE VERSION/CAS`, un
champ `"tor":"notificationsRepository.sende"` qui écrase le `tor` du geste :

> `"S3 : la porte n'écrit pas elle-même, elle fait écrire la cloche et la ligne
> de Verlauf ; deux onglets qui réclament deux pièces différentes de m06 se
> rejouent dans notificationsRepository.sende et les deux cloches subsistent"`
> — fiche `datencenterRepository.unterlageAnfordern`

C'est JUSTE pour l'oracle : la collision est bien portée par la cloche. Mais
`rezeptFuerGeste` apparie **par `geste.tor`**, et le joueur, lui, doit pousser
le bouton de la porte PARENTE. Les trois gestes gardent d'ailleurs l'eingabe,
l'ancre et l'écran du parent : `dok/akteur/drole/notiz` pour l'un,
`monat/mitarbeiterId/datei` pour l'autre, `fahrzeugId/betragVorschlag` pour le
troisième. **Aucun des trois ne porte une enveloppe de notification.**

Un gabarit `tor-notificationsRepository-sende.json` ne peut donc pas exister :
il n'a qu'un champ `schirm`, et les trois gestes en nomment **trois différents,
eux-mêmes, dans leur propre `rezept.schirm`**.

**LE REMÈDE EXISTE DÉJÀ DANS LE MÉCANISME, et il n'y a rien à construire.**
`rezeptFuerGeste` (`scripts/v10/lauf4/ecran/rezepte.mjs:110-117`) consulte
`geste.rezept.familie` AVANT la porte. Il suffit que le générateur pose
`rezept.familie = "tor-<porte parente>"` sur une variante dont le bloc `ohne`
écrase le `tor`. La porte parente est déjà connue du geste **à deux endroits** :
son id, et `herkunft` (`…gate-sweep.json#datencenterRepository.unterlageAnfordern`).
Un mot dans le générateur, zéro changement de langage de pas. C'est le côté
geste, donc CET — je le nomme, je ne le fais pas.

### CE QUE CE RELEVÉ SUIT, ET CE QU'IL NE SUIT PAS

Mesuré sur les 7 283 gestes : **218 gestes ont un `tor` différent de la porte
que leur id nomme.** Je ne prétends RIEN sur 208 d'entre eux — `rueckweg` (39),
`rechte-entzug` (47), `rechte-rueckgabe` (47), `ohne-r2` (50) et le reste
jouent une autre porte EXPRÈS, et je ne les ai pas lus.

Je ne suis que la famille `ohne-s3` : **10 gestes, 4 portes d'arrivée.**
Et elle se coupe en deux, ce qui est la moitié utile du relevé :

- **6 sont sans conséquence** — parent et porte d'arrivée partagent le MÊME
  écran (`plan` ×3 pour `planungRepository.*`, `dokumentation` ×3 pour
  `dokumentationRepository.archivieren`). Un seul gabarit les sert tous.
- **4 tombent sur `notificationsRepository.sende`**, et ce sont les seuls où
  les écrans divergent. Trois sont les fautes ci-dessus. **Le quatrième
  (`verwaltungRepository.dokumentAblaufMelden`) n'est pas une faute et n'a pas
  besoin de gabarit** : sa fiche dit « ansicht : aucune — effet au montage de
  `VerwaltungBereich` », son `rezept` ne porte aucun `schirm`, et aucun bouton
  ne l'appelle. Je l'ai vérifié avant de l'écrire plutôt que de compter 4.

---

## ② `datencenterRepository.unterlageAnfordern` — L'ÉCRAN EST PRÊT, LE GESTE NE L'EST PAS

**Les deux ancres existent, et je les ai résolues à la source :**

- la ligne du tableau : `<tr key={d.id} data-anker={"datencenter.dokument." + d.id}>`
  — `DatencenterView.jsx:586` ;
- le bouton qui ouvre la boîte : `data-testid={"pruefen-" + d.id}` — `:652` ;
- le bouton de la demande : `data-testid={"pruef-anfordern-" + dok.id}`
  — `DokumentPruefDialog.jsx:144` ;
- la boîte de question qui suit est un `frage()` avec `eingabe.mehrzeilig`
  et **sans mot de confirmation** (`:71-78`), donc `textarea.inp.frage-voll`
  (`Bestaetigen.jsx:111`) puis le pas `bestaetige`.

Tout est là. **Ce qui manque est l'id**, et il est dans le geste :
`dok.id = "md:<id du Dokument Typ 0 de m06>"` — une phrase, pas une valeur.
C'est la **forme ①** de la loi du 15.10.

**J'ai cherché un chemin qui s'en passe, et il n'y en a pas.** Le seul autre
accès à la ligne est la recherche, et `filtereDokumente`
(`src/modules/datencenter/logic.js:817-825`) ne compare que
`name`, `bezug`, `wer` et le libellé de catégorie. Le geste porte `name:
"Führerschein"` — que portent aussi les permis des quatorze autres hommes, tous
visibles pour la Verwaltung (`ma_dokument` a `rollen: ["verwaltung"]`,
`logic.js:43`, et `nurMeine` vaut `true` par défaut, `hooks.js:90`) — et
`herkunft.id: "m06"`, que `bezug` ne porte PAS : `bezug` est le NOM de l'homme
(`logic.js:458`). **Viser par le nom du document choisirait une ligne au hasard
parmi quinze.** Je ne pose pas un sélecteur ambigu.

Précédent de la maison, même cause, même décision : `dateienRepository.fotoVerschieben`
dans `PORTES-SANS-GABARIT.md` — ancre présente, eingabe de remplacement,
cause (ii), non posée.

**Rouge annoncé d'avance, pour qu'il ne passe pour une surprise :** les variantes
`falscher-akteur` (statistiker) et `recht-entzogen` (lnb) ne verront même pas la
ligne. `ma_dokument` est dans `VERTRAULICH` (`logic.js:113`) et n'est le domaine
d'aucun des deux profils : l'écran refuse AVANT le bouton. Le verdict WRONG ACTOR
sera juste, mais le motif lu à l'écran dira « ligne absente », pas « bouton
refusé ». Et le `falscher-akteur` porte en plus trois fautes qui ne sont pas de
mon ressort : `eingabe.basis` absent.

---

## ③ `datencenterRepository.einstellungenSpeichern` — UNE PORTE, DEUX FORMES, ET L'APP LE DIT ELLE-MÊME

`src/modules/datencenter/repository.js:53-63`, mot pour mot :

> « CETTE PORTE ÉCRIT POUR DEUX RAISONS, et une seule est une décision : le TRI
> et l'ordre des catégories — une préférence d'AFFICHAGE […] la COUCHE DOCUMENT
> (`dokumente`) — renommer, re-classer, mettre à la corbeille ou restaurer. »

Les cinq gestes se répartissent exactement ainsi : **quatre** portent
`patch.dokumente[<id en prose>]`, **un** porte `patch = {sortFeld, sortRichtung}`.
Le langage des pas n'a pas de branche, et un gabarit n'a qu'une liste de pas.

**La forme « document » est bloquée par le même id en prose que ②** — elle passe
par `dokumentSetzen` (`repository.js:135-149`), donc par le ✎ de la ligne, donc
par la ligne.

**La forme « tri » est bloquée par l'écran, et c'est un fait neuf que je n'ai
vu nulle part ailleurs :**

- ni la liste de tri (`DatencenterView.jsx:469-471`) ni le bouton de sens
  (`:475-476`) ne portent **une seule ancre** — pas de `data-anker`, pas de
  `data-testid`. Les deux barres `.dz-leiste` du centre n'en ont aucune.
- le bouton de sens **n'est pas un poseur, c'est une bascule** :
  `sortSetzen(dz.einst.sortFeld, dz.einst.sortRichtung === "asc" ? "desc" : "asc")`.
  Il n'existe aucun geste « mets asc » : il n'existe que « inverse ».
- et surtout : `sortSetzen` envoie TOUJOURS la paire complète
  (`hooks.js:178`). Depuis l'état de départ (`{datum, desc}`, `repository.js:49`),
  **aucun clic unique ne produit `{sortFeld:"name", sortRichtung:"asc"}`.** Il en
  faut deux, donc **deux appels de la porte**.

Et c'est précisément ce qui interdit de poser : le geste est un contrôle
**STALE VERSION**, dont l'attendu est « deux lectures puis deux écritures : la
seconde heurte la version ». Un gabarit qui écrit deux fois depuis le MÊME
onglet brouille l'ordre des écritures que ce contrôle mesure. Je peux
l'imaginer bénin ; je ne l'ai pas mesuré. **Et c'est exactement l'erreur que
j'ai commise six fois aujourd'hui : prendre un raisonnement commode pour la
chose.** Je ne pose pas.

### UN TROISIÈME UTILISATEUR DU `wenn`, ET PAS UNE TROISIÈME RAISON DE LE CONSTRUIRE

Cette porte serait servie par le `wenn` que j'ai proposé à CET, si sa condition
peut tester la PRÉSENCE d'une clef (`patch.dokumente` vs `patch.sortFeld`) et
pas seulement une valeur. **Mais je ne la compte pas comme un troisième cas, et
la raison tient en une phrase : ses DEUX branches resteraient bloquées** — l'une
par l'id en prose, l'autre par la bascule sans ancre. Un mécanisme qu'on
construit ne doit être compté que sur les portes qu'il DÉBLOQUE. Les deux cas
de ma proposition restent `kontrolleRepository.setzen` (3 fautes) et
`rueckRepository.erfassen` (4 fautes) : **deux portes, huit fautes.**

C'est la deuxième fois aujourd'hui qu'un cas se présente pour grossir ma propre
proposition, et la deuxième fois que je le lis bouton par bouton avant de
décider. Plus tôt aujourd'hui je l'ai corrigée vers le HAUT parce que c'était vrai ; ici je ne
la corrige pas, parce que ça ne l'est pas.

---

## CE QUE CES TROIS PORTES ONT EN COMMUN

Aucune des trois n'est bloquée par une ancre manquante. Elles sont bloquées par
**l'unité d'appariement** : le juge, le gabarit et le geste se rencontrent sur
le nom d'une porte, et dans ces trois cas le nom de la porte n'est pas ce qui
décide du geste à l'écran — c'est la cascade (①), la valeur de l'id (②), ou la
FORME de l'eingabe (③). C'est la même leçon que le tableau du 15.10 sous un
quatrième angle : **les gestes sont écrits depuis la signature de la porte, pas
depuis le formulaire de l'écran.**
