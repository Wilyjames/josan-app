# M4 · FAMILLE **LIVE RIGHT REMOVED** — 14 cas, 1 cause, 1 verdict

**Juge** : M4, branche `lauf4-m4-reprise`. **Tête** : `v2-socle` = `27ed65415` (train 64).

> **CE QUE LE CONTRÔLE DEMANDE** : le droit du domaine est retiré dans la
> matrice (`setSchreibRechteAktuell`) **entre deux appels de la même session**,
> et le second doit être refusé.

## LA CONCLUSION, D'ABORD : **AUCUN VERROU N'A ÉTÉ FRANCHI**

C'est la question qui compte dans cette famille, et elle se répond par la
mesure, pas par une impression.

| | cas |
|---|---|
| total | **14** |
| **où l'état a bougé** (`geschrieben` non vide) | **8** |
| où rien n'a été écrit | 6 |

Et les **8** où l'état a bougé sont **exactement les 8** où le banc a retiré un
droit **que la garde de la porte ne juge pas**. Huit sur huit.

---

## LA CAUSE — **(B) DÉFAUT DE CONTRÔLE : il retire le mauvais domaine**

`torWache(bereich, { je })` (`src/lib/torwache.js:62`) juge **le domaine du
`bereich` global, SAUF pour les portes nommées dans `je`**, qui ont le leur.
Le banc, lui, calcule le domaine d'une porte par une **expression régulière sur
le fichier entier** — `torBereich` (`scripts/v10/lauf4/banc/tore.mjs:270-286`)
prend le **premier** `torWache("…")` du fichier et **ne lit jamais la carte
`je`**. Il retire donc un droit que la porte ne consulte pas, la garde n'est
jamais interrogée, et l'écriture passe — **comme elle le doit**.

| porte · l'état a bougé | le banc a retiré | **la garde juge en réalité** |
|---|---|---|
| `verwaltungRepository.einsatzFreigabeAnfordern` | `verwaltung` | **`abwesenheit`** |
| `lnAnfrageRepository.anfordern` | `ln` | **`ln_anforderung`** |
| `lnAnfrageRepository.erledigen` | `ln` | **`ln_anforderung`** |
| `lnManagementRepository.boxManuellZuordnen` | `ln` | **`dateien`** |
| `lnManagementRepository.dateiLoeschen` | `ln` | **`dateien`** |
| `lnManagementRepository.lnHochladen` | `ln` | **`dateien`** |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | `ln` | **`dateien`** |
| `rechnungRepository.aufheben` | `ln` | **`dateien`** |

Les déclarations `je`, relues dans le code d'aujourd'hui :
`src/modules/ln/anfrageRepository.js:171`, `src/modules/ln/managementRepository.js:1119`,
`src/modules/ln/rechnungRepository.js:276`, `src/modules/verwaltung/repository.js:3278`.

**LE SENS VOYAGE AVEC LE CHIFFRE** : **ces 14 cas tomberont sans que
l'application ait changé d'une ligne**, et surtout — la ligne de la
coordination « ZÉRO VERROU FRANCHI dans toute la campagne » **TIENT**, et on
sait maintenant POURQUOI : la garde n'a pas cédé, elle n'a pas été interrogée.

## LA CORRECTION EXACTE, chez ses propriétaires

- **K2 — `scripts/v10/lauf4/banc/tore.mjs`, fonction `torBereich` (l.270-286).**
  Elle doit lire la carte `je` de la porte, pas seulement le premier
  `torWache("…")` du fichier : pour la porte `X.m`, le domaine est
  `je[m]` s'il existe, sinon le `bereich` global. **Et quand le fichier porte
  plusieurs `torWache(…)`, elle rend aujourd'hui `null`** (l.284) : un domaine
  inconnu ne doit pas se deviner, il doit rendre l'essai INJOUABLE avec sa
  phrase, jamais le jouer sur un domaine approché.
- **K4 — le registre.** `bereich` est **`null`** dans `gate-sweep.json` pour
  les 8 portes ci-dessus : il n'y a aucune valeur de repli. Le registre devrait
  porter le domaine EFFECTIF de chaque porte, `je` appliqué.
- **La preuve que ça suffit** : la table ci-dessus. Les 3 cas où le domaine
  retiré ÉTAIT le bon (`dateienRepository.baustelleArchivieren`,
  `dateienRepository.statusSetzen`, `chatRepository.abteilungPosteingang`)
  n'ont **rien écrit** — ils relèvent de la cause de WRONG ACTOR, instruite
  dans `M4-WRONG-ACTOR.md`.
