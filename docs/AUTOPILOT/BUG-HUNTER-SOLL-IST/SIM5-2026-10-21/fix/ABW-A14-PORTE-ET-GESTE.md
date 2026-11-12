# ABW-A14-PORTE + ABW-A14-GESTE — la coche existe maintenant pour de bon

**Clause.** Wortlaut, note 29, amendée le 22.10.2026 sur la parole de le propriétaire,
donnée directement : « oui, la personne qui a contrôlé peut cocher elle-même
dans l'app avec son nom et l'heure ».

**Assigné par la coordination** (22.10, 21 h 14 UTC) après la mesure d'O1
(`20a300c60`) : « il n'y a RIEN à poser dans App.jsx ». O1 a mesuré juste, et
j'ai revérifié ses trois faits avant d'écrire : `<Checkliste>` est monté par
`src/modules/phasec/PhaseCSchirme.jsx:885`, ses gestes voisins vivent dans ce
module chacun sous son droit, et la coque (`src/legacy/App.jsx:5265-5272` —
pas `src/App.jsx`, qui n'existe pas) passe déjà `akteur =
akteurPerson(verlaufAkteur())`, `drole` et `schreibRechte`.

## Ce qui était

L'écran livré le matin (`0c78f780f`) savait **montrer** une coche et **rendre**
un geste, et rien d'autre : aucun appelant ne lui passait `pruefungen` ni
`onPunktGeprueft`, donc `darf` était faux et la case restait l'image d'avant.
La moitié haute du geste existait, la moitié basse n'existait pas. Tout ce que
la note 29 amendée promet — le nom, l'heure, le rôle, la trace d'une reprise,
le Verlauf — dépendait d'une porte qui n'était écrite nulle part.

## Le rouge d'abord

`src/modules/projekte/__tests__/sim5-a14-die-pforte-zeichnet-ab.test.js`, écrit
avant la porte : **13 échecs sur 14**, le premier étant
`aktenRepository.punktGeprueft: expected 'undefined' to be 'function'`. Seule
la clause « la porte n'est pas improvisée dans la vue » était verte d'avance,
ce qui est son rôle.

## La porte

`aktenRepository.punktGeprueft(akteNr, punkt, geprueft, { … })`, dans
`src/modules/projekte/repository.js`. Signature sur **une ligne** : le
commentaire de `konsolidieren`, juste en dessous, dit pourquoi — « sur deux
lignes il ne lisait que la première » et classait la porte « nur Lesen ».

| ce que la note 29 exige | où c'est tenu |
|---|---|
| l'heure | `new Date().toISOString()` **dans la porte**, nulle part ailleurs |
| le nom et le rôle | `verlaufAkteur()` / `akteurPerson` — la SESSION, jamais un argument d'écran |
| la trace d'une reprise | `zurueckVon` / `zurueckAm` s'ajoutent ; `geprueftVon` / `geprueftAm` **restent** |
| jamais pré-coché | aucune entrée = aucune coche, l'état ne vient d'aucun défaut |
| le Verlauf | `logEreignis("checkliste_punkt_geprueft")`, avec le point, l'acteur, le rôle, l'avant et l'après |
| le droit | `darfSchreiben("projekte", …)`, la session d'abord (`aktenRolle`) |
| deux clics | l'appelant passe l'état VOULU, pas une bascule ; idempotente, elle n'écrit ni ne journalise deux fois |

Elle refuse un dossier inconnu, un point sans clé, et un acteur sans droit — et
elle n'écrit rien dans ces trois cas.

## Le geste

`punktPruefen` dans `PhaseCSchirme.jsx`, avec ses frères `akteAnlegen` et
`entwurfLegen`, sous `kannPunktPruefen = darfSchreiben("projekte", …)`. Il est
**synchrone** et avale sa promesse lui-même (`.then/.catch/.finally` + verrou
`punktLaeuft`), exactement comme ses frères : le `geste()` de l'écran est
synchrone, et le rejet d'une `async` lui échapperait — le refus de la porte
n'arriverait jamais à celui qui a cliqué.

## LA CLÉ STABLE — le piège que ce lot a fermé

`lib/checkliste.js` numérote les lignes de matériel `A.4.<i+1>`, où `i` vient
du plan après regroupement et tri. **Mesuré dans le banc** : avec deux
articles, le second est `A.4.2` ; retirez le premier, il devient `A.4.1`. Une
coche rangée sous le numéro aurait donc migré sur un autre article — une
attestation de contrôle sur une chose que personne n'a contrôlée, soit
exactement le faux qu'A14 existe pour empêcher.

La clé existait déjà, calculée au regroupement : `"a:" + artikelId`, ou
`"n:" + nom` pour un article hors catalogue. Elle est désormais **exposée sur
la ligne** (`schluessel`), calculée une seule fois, et c'est elle qui range.
L'écran la lit (`z.schluessel`, repli `z.nr` pour les seize points fixes dont
le numéro est stable). C'est l'option (a) de mon contrat, pas la (b) : une
ligne dans l'écran, et la clé ne quitte jamais la couche des données.

## Trois choses mesurées qui ont changé ma main

### ① Mon propre contrat se contredisait sur la clé

Il disait « clé = le numéro du point », puis, deux sections plus bas, que
ranger sur le numéro était faux pour les `.4.x`. Corrigé sur place dans
`A14-CONTRAT-DE-LA-PORTE.md`, marqué « CORRIGÉ ».

### ② `_<repo>Roh` n'est pas ce que le balayeur exige

Mon piège ③ (et la consigne de la coordination qui le reprenait) disait que
Gate Sweep ne résout que `_<repo>Roh.<méthode>`. **Faux** : `aktenRepository`
est un objet exporté nu — ni `mitWache`, ni suffixe `Roh` — et ses quatre
méthodes sont dans `gate-sweep.json`. Ce que le balayeur résout, c'est
`<repoExporté>.<méthode>` ; ce qu'il perd, c'est une écriture **sortie** de la
méthode. La leçon d'ABW-CHAT-203-01 reste entière, elle était mal énoncée. Le
même correctif est porté dans l'en-tête de la garde d'O1.

### ③ Mon `|| kannPunktPruefen` était du CODE MORT, et il faisait rougir autrui

J'avais ajouté `kannPunktPruefen` au `darfSchreiben` de l'écran. La clause ⑧
du banc `f1-der-knopf-hing-an-keinem-draht` est partie au rouge : elle pince
cette ligne mot pour mot. Avant de toucher à la garde d'un autre lot, j'ai
mesuré si le terme servait : **aucun** des quatorze profils n'a `projekte` sans
avoir aussi `dateien` ou `akte` — ni d'usine, ni avec une surcharge qui retire
les deux. Le terme était donc mort. Je l'ai **retiré**, la clause ⑧ est restée
verte et intacte, et la mesure est écrite dans le code à côté du droit.

## NOTIFICATION : le rouge que j'ai eu, et pourquoi il est devenu « ohne »

Première passe du balayeur : **rot 1**. `NOTIFICATION = rot`, motif **N1**,
« das Tor entscheidet und benachrichtigt niemanden » — parce que le nom de la
porte porte `pruef`, que le moteur lit comme décidant.

Je n'ai ni masqué ce rouge ni ajouté une cloche pour l'éteindre. Personne
n'attend d'être prévenu qu'un point a été coché : celui qui coche est celui qui
vient de contrôler, et une cloche par case — vingt-neuf et plus par feuille —
serait précisément ce que le moteur nomme dans son propre motif N7, « Lärm
ohne benannten Empfänger ». Le mécanisme prévu pour ce cas est le **lecteur
déclaré et vérifié**, et le moteur le vérifie lui-même (symbole exporté par un
module importé, et chaque fichier nommé l'appelle dans son code) :

```
@leser aktenRegisterAus src/modules/phasec/PhaseCSchirme.jsx
```

Résultat : `NOTIFICATION = ohne`, motif **N7**.

## Gate Sweep, avant et après, sous serrure

| | portes | gruen | **rot** | ohne |
|---|---|---|---|---|
| avant | 673 | 4206 | **0** | 3197 |
| après | 674 | 4213 | **0** | 3201 |

La porte neuve est balayée : `aktenRepository.punktGeprueft`, `schreibend:
true`. GOOD ACTOR, WRONG ACTOR, LIVE RIGHT REMOVED, STALE VERSION/CAS, DOUBLE
CLICK, IDEMPOTENCE, AUDIT : **gruen**. NOTIFICATION : ohne (N7). CLOSED MONTH,
MISSING REASON, RÜCKWEG : ohne.

La serrure réseau (`c018d8e19`) est présente sur cette branche depuis le socle
— `netzsperre` 5/5 vert, revérifié. Tout ce rejeu a tourné sous elle.

## Le rejeu

| banc | résultat |
|---|---|
| `sim5-a14-die-pforte-zeichnet-ab` (neuf) | **14 / 14** |
| `sim5-a14-die-schale-…` (garde d'O1, clause ⑥ réécrite) | **6 / 6** |
| `projekte` + `phasec` + `f1-der-plan-fuellt-die-checkliste` + les 7 gardes i18n/charte + `netzsperre` | **522 / 522** (34 fichiers) |
| `gate-sweep` ×3 | **55 / 55**, rot 0 |

**CE QUE CE REJEU NE PROUVE PAS.** Aucun composant ne se rend ici (ni jsdom ni
testing-library) : la chaîne est mesurée en source et la porte en unité, contre
le vrai `lib/storage.js` en mémoire. Le clic réellement peint, le toast qui
part, le contraste du vert en sombre et la cible de 44 px au doigt restent dus
à une sonde d'écran. « PASS · écran vérifié » d'après ce banc serait un faux
vert.

## LA LISTE POUR O1 — les clés i18n des refus de la porte

Comme demandé. Les trois sont des **phrases constantes**, sans interpolation,
précisément pour qu'elles puissent être des clés : `geste()` et
`schreibFehlerText(e)` livrent `e.message` à `tt()`, et un message interpolé
n'est la clé d'aucun dictionnaire.

1. `Keine Berechtigung: einen Punkt der Checkliste zeichnet nur ab, wer Projekte schreiben darf.`
2. `Für diese Baustelle gibt es keine Akte: ein Punkt wird erst nach dem Anlegen der Akte abgezeichnet.` — **déjà posée** dans les cinq langues, parce que le geste l'affiche aussi avant d'appeler la porte ; rien à faire sur celle-ci.
3. `Dieser Punkt hat keinen Schlüssel: ohne ihn wüsste niemand, was abgezeichnet wurde.`

J'ai posé moi-même les cinq langues des trois textes que **mon geste** affiche
(`Punkt abgezeichnet`, `Prüfung zurückgenommen`, et la n° 2 ci-dessus) : sans
elles la garde des cinq langues serait partie au rouge sur mon propre code.
Restent donc **la 1 et la 3** pour O1.

Et une chose mesurée en passant, qui n'est pas d'A14 : les deux refus plus
anciens du même fichier (`aktenRechtFehlt`, `akteAnlegenRechtFehlt`) portent
leur `drole` **dans le texte**. Ils ne peuvent donc pas être traduits, et ils
sortent en allemand nu par le même chemin. Je ne les ai pas touchés — ce n'est
pas mon lot, et le corriger changerait le message de deux portes existantes.
À la coordination de dire si cela devient un ABW.

## Ce qui reste, et que je ne décide pas

- **Le papier.** Le PDF imprime toujours le carré vide, et
  `CHECKLISTE_KASTEN_HINWEIS` (« Ein leeres Kästchen ist kein OK ») reste vrai
  mot pour mot. Que le document sorti **porte** les coches est une décision de
  plus, que personne n'a prise.
- **La ligne `A.4` sans indice** (le bouchon « Material », parfois
  `entfaellt`) reçoit une case et n'a pas de clé : l'écran la montre donc
  toujours vide et un clic y rangerait sous `"A.4"`. La porte l'accepterait.
  Mon contrat proposait de le refuser ; je ne l'ai pas fait, parce qu'un refus
  sur une ligne que l'écran présente comme cochable serait un cul-de-sac
  visible. Le vrai correctif est de ne pas lui donner de case — et c'est la
  logique du gabarit, donc une décision sur `okKaestenAnzahl`, pas une
  rustine dans la porte.
- **Le mot français.** La maison dit « Vérifié » pour `Geprüft` et « Non
  contrôlé » pour `Nicht geprüft`. Les deux ne font pas la paire dans une même
  colonne ; je ne les ai pas harmonisés, parce que toucher le second toucherait
  `NkRegister` et `DiagnoseView`.
