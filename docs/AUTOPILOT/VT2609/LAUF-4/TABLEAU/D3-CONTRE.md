MODÈLE EXIGÉ : claude-opus-5

# D3 · SECONDE FENÊTRE — la contre-mesure

Branche d'écriture : **`l4c-d3-b`**, et elle seule. Je n'écris plus rien sur
`l4c-d3` : elle est à la première fenêtre D3, qui l'a reprise au socle du train
78 (`e00ad80b3`). Je ne touche pas ses fichiers. **Je rends des verdicts.**

**ADRESSES.** Cette fenêtre : `session_01MtUxkxN5DJmJz35zyBuKGP`. La première
fenêtre D3 : `session_01J6LXKqLyNPCJ5KV22PRms4` (RUNNING, `list_sessions`).
Modèle de cette fenêtre, lu par `get_session` : `session_context.model` =
`external_metadata.last_served_model` = `claude-opus-5`. Clause 548 tenue.

Socle : `origin/v2-socle` = **`18a7ba85a`** (trains 78 et 79, la chaîne entière à zéro).
Branche rebasée dessus.

---

## VERDICT 1 · LA FAMILLE DU FAUX VERT N'ATTEINT PAS MES TROIS PORTES

**3 portes · 3 gestes · 0 défaut d'app.** COORD a retiré ce point de ma file le
15.10 avec un motif plus fort que le mien : l'écran ne passe **jamais**
d'enveloppe à ces portes, et une porte n'est pas défectueuse sur une entrée
qu'elle ne reçoit jamais. Je confirme son retrait **par un second chemin, et par
la mesure** — ce qui vaut mieux qu'un argument, et c'est le rôle d'une
contre-mesure.

Banc : `src/__tests__/lauf4/contre-d3b-enveloppe-un-cran.test.js`, code de
sortie nu **0** (4 clauses). Chaque porte jouée sur MEM/DEMO, chacune avec son
témoin contraire.

| porte | témoin (la valeur) | l'enveloppe | magasin |
|---|---|---|---|
| `fuhrparkRepository.speichern` | REND, magasin CHANGE | **LÈVE** « Kennzeichen ist Pflicht » | inchangé |
| `materialRepository.inventarSpeichern` | REND, magasin CHANGE | **LÈVE** « Name ist Pflicht » | inchangé |
| `verwaltungRepository.psaBestellungLiefern` | REND, magasin CHANGE | **LÈVE** « Bestellung nicht gefunden » | inchangé |
| `notificationsRepository.zurueckziehenAlle` (témoin de la famille, hors de mes domaines) | — | **REND `{entfernt: 0}` SANS lever** | inchangé |

**CE QUE LA MESURE AJOUTE AU MOTIF DE COORD.** Un refus qui LÈVE ne peut pas
fabriquer un faux vert : le banc le lit comme un refus, jamais comme « ok ». La
famille exige qu'une porte **rende une valeur bénigne sans lever** — ce que fait
`zurueckziehenAlle`, et qu'aucune des trois miennes ne fait. Donc même si le
repli de l'instrument leur passait l'enveloppe, elles ne verdiraient pas : elles
rougiraient. La forme mécanique (« un seul paramètre dont le nom est la seule
clef du geste ») **ne suffit pas** à mettre une porte dans la famille ; il faut
en plus qu'elle rende un compte ou une valeur neutre au lieu de lever. C'est le
critère que je propose pour la suite de la liste de K2, qui est « à ce jour » et
non exhaustive.

---

## VERDICT 2 · `D-MOIS-CLOS-SANS-GARDE` : LES TROIS ENTRÉES DE MES DOMAINES SONT FAUSSES

**3 entrées · 3 gestes · 0 défaut d'app · 0 garde à bâtir.**
La file (`BEFUNDE-M4-PART-D-APP.jsonl` sur `origin/l4c-m4`) porte trois lignes
`defaut: "D-MOIS-CLOS-SANS-GARDE"`, un geste chacune, toutes
`chez: "(à attribuer)"`. Question posée, celle de D1 : **« RIEN NE PASSE, OU ÇA
PASSE ? »**, jamais « y a-t-il un motif de refus ? ».

Banc : `src/__tests__/lauf4/contre-d3b-mois-clos-sans-garde.test.js`, code de
sortie nu **0** (9 clauses), chaque porte jouée avec son témoin contraire en
mois ouvert.

| porte (ligne de la file) | mois ouvert | mois clos | verdict |
|---|---|---|---|
| `fahrgemeinschaftenRepository.aktualitaetPruefen` (`:1297`) | rend le constat, statut → « Problem » | rend `[]`, statut reste « Bestätigt », magasin inchangé | **SAUTE déjà** (garde l.1309) |
| `zeitbefundRepository.kastenNachPlan` (`:878`) | `anzahl: 1`, `state:ist` écrit | `anzahl: 0`, ligne nommée dans `uebersprungen`, `state:ist` vide | **SAUTE déjà, motif par ligne** |
| `zeitbefundRepository.kastenNachPlanZuruecknehmen` (`:1008`) | `anzahl: 1` | `anzahl: 1` et ça ÉCRIT — **mais c'est la doctrine** | **garde présent, il dit OUI** |

**LA TROISIÈME DEMANDAIT LA QUESTION DE PLUS, ET C'EST TOUT L'INTÉRÊT DE LA
CONTRE-MESURE.** « Ça passe » n'est pas « il manque un garde » : il fallait
demander *si ce passage est autorisé*. `korrekturPruefen`
(`src/modules/durchfuehrung/abschluss.js:112`, liste des rôles l.132) autorise
la correction d'un mois clos à **quatre rôles** — `einsatzleiter`, `master`,
`chefin`, `teamleiter` — **à condition d'un motif**, parce que « après
Monatsabschluss = correction tardive ou Nachtrag identifiée » (§9.3). Les deux
refus sont mesurés ici, et ils tiennent :

- mois clos, rôle autorisé, **sans** motif → **LÈVE** « Eine Rücknahme braucht
  einen Grund », `state:ist` intact ;
- mois clos, motif mais **rôle non autorisé** (`lohn`) → saute avec « dieses
  Profil darf eine abgeschlossene Schicht nicht ändern », `state:ist` intact.

**ET `kastenNachPlan` NE PEUT JAMAIS ÉCRIRE DANS UN MOIS CLOS**, même pour un
`master` : elle appelle `abschlussKontext` avec `grund: ""`, donc le garde
répond toujours « Grund ist Pflicht ». C'est cohérent, pas boiteux : un geste de
**masse** ne peut pas porter un motif par ligne. Mesuré aussi.

**DONC : NE BÂTISSEZ AUCUN GARDE SUR CES TROIS PORTES.** Transformer le saut de
`aktualitaetPruefen` en refus casserait un contrôle qui passe sur toute une
journée — le code écrit lui-même pourquoi il ne lève pas : « une exception
emporterait les autres Fahrten avec elle ». Et poser un garde sur
`kastenNachPlanZuruecknehmen` interdirait la correction tardive que la maison
autorise expressément.

**UNE SEULE RÉSERVE, QUE JE NE TRANSFORME PAS EN DÉFAUT.** Le saut de
`aktualitaetPruefen` est **muet** : elle rend `[]`, indiscernable de « aucun
problème trouvé » — la même indiscernabilité que le `{entfernt: 0}` qui a produit
le faux vert de K2. Rien ne se perd (le statut reste « Bestätigt », donc le
contrôle repassera au mois suivant), et nommer chaque saut d'un contrôle
quotidien ferait du bruit. À appliquer **si** un lot ouvre cette porte pour une
autre raison, selon la règle que COORD a gardée : une porte qui rend un compte
ne rend jamais 0 en silence quand elle n'a pas su lire ce qu'elle a reçu.

---

## LA LEÇON, ÉCRITE POUR LES PROCHAINES LIGNES DE LA FILE

Deux fois de suite, la même erreur a été évitée de deux façons différentes, et
elle mérite d'être nommée : **un défaut vu par un banc n'est un défaut d'app que
si l'app peut recevoir cette entrée-là, et qu'une porte qui écrit n'est en faute
que si cette écriture n'est pas autorisée.** Les deux questions sont distinctes
et toutes deux nécessaires :

1. **Qui, dans l'app réelle, appelle la porte de cette façon ?** Si personne, le
   défaut est dans l'instrument (la famille du faux vert, le descripteur de
   `notificationsRepository.list` qui est `{ art: "ma", id }` et jamais
   `"ma:<id>"`).
2. **Ce qui passe, est-il autorisé à passer ?** `kastenNachPlanZuruecknehmen`
   écrit dans un mois clos et a raison de le faire.

Et le témoin contraire à chaque fois : un rouge sur un témoin qui devait être
vert dit que la MESURE est fausse, pas le code.

## VERDICT 3 · LA LIVRAISON FUHRPARK DE LA PREMIÈRE FENÊTRE (`ec70bdaff`), REJOUÉE

**5 lignes du ledger · 5 gestes · 3 défauts confirmés · 2 entrées fausses
confirmées · 1 défaut NEUF qu'elle n'a pas vu.**

Banc : `src/__tests__/lauf4/contre-d3b-fuhrpark-loeschen.test.js`, **9
clauses**, code de sortie nu **0 sur les DEUX mondes** — joué sur le socle
`18a7ba85a` (sa correction non posée) **et** sur sa tête `ec70bdaff`. Il lit la
forme de chaque porte dans la source (écrit-elle `grund:` dans sa trace ?
nomme-t-elle un `monatsWache` ?) et énonce la loi de cette forme, donc il reste
vert à la pose et devient la sentinelle des trois portes.

**① `D-JOURNAL-MUET` — JE CONFIRME, et son défaut passe ma première question.**
Les trois portes lèvent « Grund ist Pflicht » quand le motif manque, puis
suppriment sans l'écrire : la ligne de `ereignisLoeschen` ne porte que son
`ref`, celle de `versicherungLoeschen` est vide. Et **l'app peut recevoir cette
entrée** — l'écran passe bien un motif (`FuhrparkBereich.jsx:1577`, `:1875`,
`:1934`), donc c'est un défaut d'app et non d'instrument. Sa correction est au
bon endroit.

**② LES DEUX LIGNES DE MOIS CLOS — JE CONFIRME QU'ELLES SONT FAUSSES.**
`ereignisLoeschen` lève « Monat 2026-11 ist geschlossen — Ereignis loeschen
nicht mehr möglich », `kfzKostenLoeschen` la même phrase pour les Kfz-Kosten, et
rien n'est écrit. Son second argument tient aussi, mesuré : un Ereignis ne peut
pas naître sans date (« Datum ist Pflicht »), donc le repli muet de
`monatsWache` sur un mois illisible n'est pas atteignable par cette porte. Elle
a eu raison de laisser les deux portes intactes.

**③ MA TROUVAILLE — `versicherungLoeschen` N'A AUCUN GARDE DE MOIS.** Personne
ne l'avait dit, et c'est de l'argent. Mesuré, avec son témoin contraire :

| geste | mesure |
|---|---|
| `versicherungSpeichern`, `von` dans le mois clos | **LÈVE** « Monat 2026-11 ist geschlossen — Versicherung speichern nicht mehr möglich » |
| `versicherungLoeschen`, police dont le `von` est dans le mois clos | **PASSE** — supprimée, il en restait **zéro** |

**L'ENTRÉE GARDE LE MOIS, LA SORTIE NON.** C'est exactement l'asymétrie du
constat ① du lot M4 (`freigeben` écrivait là où `belegungWiederOeffnen`
refusait), sur une autre porte, et la prime est un coût que la Statistik
répartit. La file ne range `versicherungLoeschen` que sous `D-JOURNAL-MUET` :
cette seconde moitié n'y est pas.

**JE NE LA CORRIGE PAS**, et c'est volontaire : `fuhrpark/repository.js` est
ouvert par la première fenêtre, qui vient d'y écrire, et deux fenêtres
n'écrivent jamais le même fichier. Je mesure, je nomme, je lui écris
directement pour qu'elle l'ajoute dans le même passage plutôt qu'au train
suivant, et COORD attribue. La clause ③ du banc est écrite dans les deux
mondes : le jour où le garde est posé, elle exige le refus au lieu du passage.

## ÉTAT

RENDU `18a7ba85a` + trois verdicts — **11 portes examinées, 11 gestes**.
Verdicts 1 et 2 : **0 défaut d'app, 0 garde à bâtir** (6 portes). Verdict 3, la
contre-mesure de `ec70bdaff` : **3 défauts confirmés**, **2 entrées de file
confirmées fausses**, et **1 défaut NEUF** —
`fuhrparkRepository.versicherungLoeschen` supprime la police d'un mois CLOS
alors que `versicherungSpeichern` le refuse. Trois bancs neufs, code de sortie
nu **0** (22 clauses au total), chacun avec ses témoins contraires, et le banc
du verdict 3 vert sur **les deux mondes** (socle et `ec70bdaff`). Aucun fichier
de la première fenêtre touché, aucun code d'app modifié, aucun chantier ouvert.
Je continue de contre-mesurer ce qu'elle rend.
