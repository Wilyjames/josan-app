# Chantier ③ · les deux adaptateurs, joués avec un monde chargé

> Socle `12d5b06e7`. Monde : `SCHNAPPSCHUSS-BANC-2026-11-30.json`, remis avant
> CHAQUE essai. La remise est fidèle — posée deux fois sans porte entre les
> deux, elle rend la même empreinte, et les 378 clefs du magasin comme les
> 770 avis sont identiques clef par clef.

J'avais refusé de dire « il manque » ou « il ne manque pas » tant que je ne les
avais pas joués : ma sonde hors monde levait avant d'atteindre le constructeur
et ne prouvait rien. Voici la réponse mesurée. Elle n'est pas la même pour les
deux portes, et pour la seconde elle n'est pas celle que j'aurais devinée.

---

## ① `verwaltungRepository.urlaubSpeichern` — IL NE MANQUE PAS D'ADAPTATEUR

Signature : `urlaubSpeichern(maId, konto, akteur)` — trois paramètres nommés.

Six gestes la nomment. **Cinq ont été joués au rejeu, tous les cinq en mode
`signature`**, c'est-à-dire que le constructeur a lu la signature de la porte et
rempli chaque paramètre par son nom. Vérifié en rejouant le constructeur :

```
contrôle du 27.11   arg[0]="m15"  arg[1]={anspruch:30,genommen:6,…}  arg[2]="Petra Sommer"
```

Les cinq rendent un verdict qui parle de l'app et non de mon outil : deux verts,
un FAIL `DOUBLE CLICK`+`IDEMPOTENCE` (`urlaubKonto.m15.anspruch : 30 → 32`), un
FAIL « refus attendu, obtenu ok », un vert avec `RÜCKWEG` non jouable.

**Le sixième n'est pas un trou d'adaptateur.** Le geste v3 du 27.11
(`verwaltung-urlaubskonto-bearbeiten#v3`) est déclaré injouable **par le
Drehbuch lui-même** (`banc.spielbar: false`), et à juste titre : son eingabe est
`{datum, mitarbeiter, name, text}` — elle ne porte **aucun compte à écrire**.
Aucun adaptateur ne peut inventer les chiffres de congés que personne n'a saisis.

Reste le geste `woche3` du 15.12, seul à tomber en mode `objet` : il nomme
`mitarbeiter: "Nadia Schäfer"` — un NOM, pour M16, l'embauche de la semaine 3 que
le monde ne porte pas. Il a été refusé **sur le rôle**, à la garde, avant le
corps : son vert ne dit rien de l'argument. Un adaptateur devrait y changer un
nom en identifiant pour un homme absent du monde : c'est un `MONDE`, pas un
adaptateur.

---

## ② `verwaltungRepository.dokumentAblaufMelden` — IL EN MANQUAIT UN, ET CE N'EST PAS CELUI QU'ON CROIT

Signature : `dokumentAblaufMelden({ mitarbeiter = [], now = new Date() } = {})`.

**Quatre gestes morts, tous sur la même levée** — `(mitarbeiter || []).map is not
a function` — les contrôles des 26.11, 30.11 et 04.12, et le geste v3 du 01.12
(« le document de M06 expire le 02.12 »). Le dernier était **compté FAIL contre
l'app** alors que la faute était chez moi.

### La réparation évidente aurait fabriqué un vert qui ne prouve rien

Le geste écrit `mitarbeiter: "M06"` ; envelopper la chaîne dans une liste est la
correction qui vient à l'esprit. Joué, monde remis avant chaque essai :

| ce qu'on passe | geprueft | gesendet | anMitarbeiter |
|---|---|---|---|
| `["M06"]` — aucun homme du monde | 9 | 9 | **0** |
| `["m06"]` — l'id que le monde porte | 9 | 9 | **0** |
| `["pas-un-homme-du-monde"]` | 9 | 9 | **0** |
| rien du tout — le défaut `[]` de la porte | 9 | 9 | **0** |
| `[l'OBJET m06 du monde]` | 9 | 9 | **1** |
| les quinze OBJETS `m01..m15` | 9 | 9 | **2** (à m06 et m12) |
| les 120 OBJETS du monde | 9 | 9 | **9** |

L'identifiant juste, l'identifiant faux et le vide font **le même travail**.
`mitarbeiter` n'est pas un filtre : les neuf documents sont contrôlés et les neuf
cloches sonnent quoi qu'on passe.

### La cause, lue à la source

`laeuftAbListe` (`src/modules/verwaltung/logic.js:545`) en fait
`new Map((mitarbeiter || []).map((m) => [m.id, m]))`. **La porte veut des FICHES,
pas des identifiants** : d'une chaîne elle lit `.id === undefined`, et la liste
entière se replie sur rien — exactement comme `[]`.

### Le banc passe l'effectif, et il ne l'invente pas

C'est ce que la maison passe elle-même, aux deux seuls endroits qui appellent
cette porte :

```
VerwaltungBereich.jsx:2852   vw.dokumentAblaufMelden({ mitarbeiter: ma, now: new Date() })
App.jsx:3736                 dokumentAblaufMelden({ mitarbeiter: (stammdaten&&stammdaten.mitarbeiter)||[], now })
```

Personne ne SAISIT ce champ. Il est du contexte, comme l'acteur et son rôle, et
il se lit par le lecteur de la maison (`stammdatenLesen`), pas par une liste
recopiée.

### Ce que le banc ne décide pas, et qui se dit au lieu de se taire

Les trois contrôles écrivent `{les quinze Mitarbeiter des Stammdaten, m01 à m15}`
— de la prose là où une valeur va. Le monde en porte **120** : les 15 du VT2609
et 105 fiches de garniture, **présentes dès la veille du premier jour** (la
graine de démo, pas ma saleté — vérifié au 25.11, au 30.11 et au 07.01, la
composition ne bouge pas).

Lire cette prose comme « les quinze » serait le banc décidant ce que le geste a
voulu dire : **même refus qu'aux lectures écartées**, et ici il change le compte
(2 cloches au lieu de 9). Le banc passe donc l'effectif **tel que l'écran le
passe**, et sa trace écrit les deux moitiés :

```
effectif du monde lu par « stammdatenLesen » (120 fiches), comme l'écran le passe ;
le geste écrivait « {les quinze Mitarbeiter des Stammdaten, m01 à m15} » dans ce
champ — ce n'est pas un argument de cette porte, et le banc ne le lit pas
```

Un champ qu'on ignore en silence est un champ que personne ne corrigera jamais.

### Et ce qui reste au Drehbuch

Le `mitarbeiter` du geste et le `mitarbeiter` de la porte sont **deux choses
différentes sous un même nom** — une collision de nom à l'intérieur d'une porte,
la même famille que le `plan` de la table d'ancres. Le geste v3 du 01.12 nomme le
SUJET de son histoire (« c'est le document de M06 qui expire ») ; la porte ne
prend pas de sujet. Ce que le geste veut voir — une cloche personnelle pour m06 —
est l'affaire de son **oracle**, pas de son argument. Mesuré : avec les quinze,
les deux cloches personnelles vont bien à **m06 et m12**.

### Après

Les quatre gestes atteignent la porte et la font répondre
(`geprueft=9 gesendet=9 anMitarbeiter=9`, le monde bouge d'une clef). Six témoins
dans `banc-spielen`, dont un qui refuse explicitement la liste de chaînes et un
qui exige que la trace nomme ce qui est tombé. Banc du lot : 6 fichiers,
**301 cas**, EXIT 0.

---

## Une erreur de sonde, dite parce qu'elle a failli devenir un rendu

Ma première mesure annonçait « le monde remis n'est pas le monde d'avant » — une
panne d'instrument qui aurait mis en doute tout `RÜCKWEG` et tout `IDEMPOTENCE`.
C'était **ma sonde**, pas le banc : `fussabdruck` rend un OBJET et je le
comparais par `===`, et `unterschiede` prend **deux empreintes**, à qui je
passais deux états. Les deux lignes disaient donc « différent » quoi qu'il
arrive. Comparé clef par clef : 378 clefs, 770 avis, **aucune différence**. La
remise est fidèle, et je ne l'ai su qu'en isolant au lieu de publier.
