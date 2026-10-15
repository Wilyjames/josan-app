# LOT K2 · quatre portes de plus, et **une limite du MÉCANISME des gabarits** (pas des gestes)

Tête `eac9b6514`. Quatre portes triées par la loi du jour avant d'écrire une ligne de gabarit.

## ① `kontrolleRepository.setzen` (4 fautes) — **UNE PORTE, TROIS BOUTONS, UN SEUL EMPLACEMENT DE GABARIT**

C'est la première porte de mon lot qui ne bute **ni** sur l'id **ni** sur l'ancre. Son eingabe est
entièrement réelle — `{tag, bi, d, status, wer, bemerkung, baustelle, schichtDatum, rolle}` — et son
écran est lisible : `PraesenzKontrolle.jsx:625-632` offre **trois boutons dans le même
`div.pkx-actions`**, que seul leur libellé sépare :

| `eingabe.status` | le bouton | ligne |
|---|---|---|
| `bestaetigt` | `✓ Situation bestätigen` | `:626-627` |
| `abgeschlossen` | `🔒 Kontrolle abschließen` | `:628-629` |
| `offen` | `↩ wieder öffnen` | `:630-631` |

**ET C'EST LÀ QUE ÇA BLOQUE, POUR UNE RAISON QUI N'EST NI DANS L'APP NI DANS LE GESTE :**

> **Le langage des pas n'a pas de branche, et `rezepte.mjs` n'apparie qu'UN gabarit par porte.**
> Un gabarit qui écrirait le pas du premier bouton **cliquerait « Situation bestätigen » sur les gestes
> qui demandent `offen` et `abgeschlossen`** — c'est-à-dire exactement le piège de `lehren` : un verdict
> fabriqué, et vert la plupart du temps.

Les gestes en faute couvrent au moins deux statuts (`bestaetigt` et `offen`), et un troisième
(`abgeschlossen`) est porté par des gestes voisins de la même porte. **Donc aucun gabarit n'est écrit,
et le motif est ici.**

**CE QUE JE PROPOSE À CET, puisque `rezepte.mjs` est son fichier** — une condition d'appariement, qui ne
casse rien de l'existant :

```json
{ "familie": "tor-kontrolleRepository-setzen-bestaetigt",
  "toren": ["kontrolleRepository.setzen"],
  "wenn": { "status": "bestaetigt" },
  "schritte": [ … ] }
```

`rezeptFuerGeste` refuse déjà d'apparier quand deux gabarits déclarent la même porte — **c'est ce refus
qui protège, et c'est lui qu'il faut assouplir d'un cran** : deux gabarits qui déclarent la même porte
**avec des `wenn` disjoints** ne se disputent rien. Sans `wenn`, le refus reste. Trois gabarits, trois
boutons, zéro devinette. **Je ne touche pas `rezepte.mjs` : ce n'est pas mon lot, et c'est une décision
de mécanisme, pas de contenu.**

> **La mesure honnête de la portée : UNE porte de mon lot est clairement dans ce cas** (4 fautes).
> `entscheidungRepository.statusSetzen` porte aussi quatre valeurs de `status`, mais elle est **déjà**
> bloquée par son id de remplacement : le `wenn` ne la débloquerait pas. **Je ne gonfle pas le chiffre :
> une porte, quatre fautes, et un mécanisme qui manquera à d'autres lots avant le mien.**

## ② `faelleRepository.entfernenWo` (4 fautes) — **LE GESTE PORTE UNE FONCTION, PAS UNE VALEUR**

```
"pruefer": "fonction : la clé du fil contient l'identifiant du semis (P-)"
"akteur":  "saat-panel"
```

Ce n'est ni un id, ni une prose qui remplace un id : **c'est un PRÉDICAT, décrit en français.** La porte
prend une fonction de filtrage et purge tout ce qu'elle retient. **Aucun écran ne demande une fonction**,
et `akteur: "saat-panel"` n'est pas une personne — c'est un outil. **Quatrième forme de la loi du jour**,
et la seule qui ne se répare pas en ajoutant un champ : cette porte-là n'a pas de geste d'écran du tout.
Elle entre dans la catégorie « motif écrit », comme `dokumentationRepository.archivieren`.

## ③ `todoRepository.aufgabeErinnerungenSenden` (2) — **AUCUNE LIGNE VISÉE, ET POURTANT PAS D'ÉCRAN**

`{drole, akteur, schreibRechte, now}` : aucune cible, c'est une action globale — le cas que la loi
prédit comme JOUABLE. **Et elle ne l'est pas, pour une raison plus nette encore** : elle est déclarée
`src/modules/todo/repository.js:97` et **personne ne l'appelle — nulle part dans `src/`, pas même son
propre fichier** (seul un commentaire la nomme, `:12`). Ce n'est pas « une porte sans bouton » comme
`dokumentationRepository.archivieren`, qui est au moins une sous-routine de ses sœurs : **c'est une
porte sans aucun appelant.** Motif écrit, et la remarque vaut d'être relayée telle quelle à qui tient
le registre des portes.
Sa sœur `aufgabeErinnerungenZuruecknehmen` (3) est bloquée par la prose
(`aufgabeId: "{id de l'Aufgabe du Lohn échue le 07.12.}"`).

## ④ `notifications` (8) — **TRIÉ, PAS ENCORE TRANCHÉ**

`sende` (3) porte l'enveloppe complète `n: {id, an, typ, titel, text, …}` — **c'est la SORTIE de la
porte, forme ② de la loi**, et c'est la même chose que j'ai mesurée ce matin en écrivant l'adaptateur
`avisTor` du banc : *l'enveloppe n'est pas la cloche*. `ablehnungGrundKorrigieren` (3) et `erinnern` (2)
portent des ids RÉELS (`schicht-zuweisung:m03:30.11-06.12.26:2:0`) : **elles sont les deux seules
candidates sérieuses du reste de mon lot**, et elles dépendent de ce que le panneau de la cloche rend.
**Je ne les tranche pas sans avoir lu son balisage** — c'est précisément ce que je me suis fait
reprocher quatre fois aujourd'hui.

---

# ⚠ CORRECTION DE PORTÉE — LE `wenn` A DEUX CAS, PAS UN. ET CELLE-CI VA DANS MON SENS.

J'ai écrit plus haut : « **la mesure honnête de la portée : UNE porte de mon lot est clairement dans ce
cas** … je ne gonfle pas le chiffre ». **C'est à corriger vers le HAUT, et je le signale d'autant plus
nettement que la correction ARRANGE ma propre proposition.**

`rueckRepository.erfassen` (**4 fautes**) est le second cas, et il est pire que le premier :
`UnbestaetigtBoard.jsx` offre **QUATRE** boutons, choisis par le CROISEMENT de deux champs du geste —
`umfang` (`woche` / `schicht`) × `antwort` (`bestaetigt` / `abgelehnt`) :

| `umfang` × `antwort` | bouton | ligne |
|---|---|---|
| `woche` · `bestaetigt` | `button.bst-ok` « ✓ Ganze Woche bestätigt » | `:596-598` |
| `woche` · `abgelehnt` | `button.bst-nein.solid` « ✕ Ganze Woche abgelehnt » | `:599-602` |
| `schicht` · `bestaetigt` | `button.bst-ok.mini` « ✓ » | `:622-623` |
| `schicht` · `abgelehnt` | `button.bst-nein.mini` « ✕ » | `:625-626` |

**Et aucun des quatre ne porte le moindre `data-*`.** Le 2×2 n'est encodé que dans les classes, et pas
par substitution directe : `schicht` → `.mini`, `woche` → *l'absence* de `.mini`. **Aucune interpolation
`${eingabe.umfang}` ne fabrique « l'absence d'une classe ».**

**Ce n'est donc PAS le cas `erinnern`**, où un mot dans `logic.js` suffisait parce que le bouton rendait
déjà `data-wert`. Ici il n'y a rien à poser dans le DOM qui ferait l'affaire sans toucher aussi aux
classes. **Le `wenn` est le remède, et il couvre maintenant deux portes et huit fautes** —
`kontrolleRepository.setzen` (4, trois boutons par `status`) et `rueckRepository.erfassen` (4, quatre
boutons par `umfang` × `antwort`).

> **UNE CORRECTION QUI RENFORCE MA PROPRE PROPOSITION MÉRITE PLUS DE VÉRIFICATION, PAS MOINS.**
> J'ai donc lu les quatre boutons un par un avant de l'écrire, au lieu de compter les portes « qui
> ressemblent au cas ». C'est la septième correction de la journée, et la première qui va dans mon
> sens : raison de plus pour qu'elle soit la mieux étayée.

Et cette porte est **aussi** une ligne « les deux » de mon tableau : la rangée de la personne ne porte
aucun attribut non plus, donc même avec un `wenn`, il resterait à trouver `z.name` par une valeur rendue.
**Un `wenn` la rendrait écrivable, pas jouable tout de suite.** Je le dis pour que personne ne compte ces
quatre fautes comme gagnées le jour où le mécanisme changera.
