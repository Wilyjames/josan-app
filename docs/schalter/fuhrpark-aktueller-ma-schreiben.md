# `fuhrpark:aktueller_ma_schreiben` — la colonne suit l'attribution

**Lot** T44 · 42 FZ-13 · branche `m3/t44-42-fz13-1116` · base `8b2c35a640`
**État livré** ÉTEINT (clé absente = AUS = aucune requête, aucun champ posé)

## D'abord, ce qui existe déjà — et que ce lot NE touche pas

Le lot **E3** (migration `20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql`,
décision du Propriétaire du 05.11.2026) pose déjà
`fahrzeuge.aktueller_mitarbeiter_id` **côté serveur**, à chaque Zuordnung, par
le miroir du KV (`ma_von_source(daten.mitarbeiterId)`), et **rattrape** les
lignes anciennes (Nachzug). Son banc PGlite
(`src/__tests__/audit-e3/e3-fahrzeuge-aktueller-ma-pglite.test.js`) le prouve ;
il reste vert, inchangé, 6/6.

**La migration n'est pas réécrite d'une ligne, et le rattrapage des lignes
anciennes n'est pas refait ici** — un rattrapage client serait un geste à
part, à demander à M4.

## Le trou qui reste, mesuré

Quand le **double écrivain** travaille — `dualSchreiben() && !d5EinSchreiber("fuhrpark")`,
`repository.js:1693` — c'est `tSpeichern` qui pose la ligne `fahrzeuge` côté
client. Et il portait depuis toujours :

> `// aktueller_mitarbeiter_id volontairement absent : le mapping`
> `// mitarbeiter v1 ↔ uuid arrive avec la bascule tables.`

Trois faits mesurés :

1. **Ce mapping est câblé depuis.** `kraftstoff/repository.js#mitarbeiterUuidFinden`
   lit `mitarbeiter.source_key = maId` — exactement la convention que la
   migration E3 emploie (`ma_von_source`).
2. **`zuordnen` n'appelle jamais `tSpeichern`.** Dans cette configuration, la
   colonne ne bouge donc à **aucune** attribution.
3. **La branche « tables » de la façade est morte** : `fuhrparkBackend()`
   (`repository.js:163`) rend `"kv"` dans tous les cas, donc le
   `console.warn("Zuordnung tables übersprungen")` ne s'affiche jamais. Ce lot
   **ne la réanime pas** ; il passe par la main qui écrit vraiment.

## Ce que fait la clé

| | l'écriture |
|---|---|
| **AUS** | aucune colonne posée, **et aucune requête de correspondance** — ni sur `fahrzeuge`, ni sur `mitarbeiter`. La ligne écrite est celle d'aujourd'hui. |
| **AN** | `zuordnen` et la Zuordnung par période **ouverte** posent la colonne par un `update` ciblé (`eq("source_key", …)`) : la colonne seule, jamais le reste de la ligne. `tSpeichern` la porte aussi, dans son upsert. |

Trois cas, et le troisième est celui qui compte :

- un conducteur, correspondance trouvée → la colonne porte l'uuid ;
- **aucun** conducteur (véhicule rendu) → `null`, qui est une valeur voulue ;
- un conducteur dont la correspondance est **introuvable** → **on n'écrit
  rien**. Écrire `null` effacerait ce que le miroir du lot E3 a posé, sur la
  foi d'une lecture qui a échoué.

Une période **bornée** (`bis` rempli) ne touche pas la colonne : c'est de
l'histoire, pas le conducteur courant — la porte du dépôt le dit déjà
(`zuordnungPeriodeSpeichern` : « bis fixé = période bornée ajoutée à
l'historique sans toucher le courant »).

## Une seule main sur la colonne

L'écriture client est gardée par `tabellenHand()` = `dualSchreiben() && !d5EinSchreiber("fuhrpark")` —
la **même** main que `tSpeichern`, nommée une seule fois. C'est la règle D5
(« la table miroir appartient à la porte : une main par ligne »,
`lib/umzug/d5Zeilen.js:91`). La colonne suit donc exactement le sort du reste
de sa ligne ; ce lot n'ajoute pas un second écrivain.

Le miroir est **best-effort**, comme les autres du module : un miroir qui
tombe ne défait pas le geste déjà écrit au KV (`catch` + `console.error`).

## Où

- **neuf** `src/modules/fuhrpark/aktuellerMaSchalter.js` — `aktuellerMaFeld(uuid, maId)`,
  `aktuellerMaSchreibenAn()`, `aktuellerMaSchreibenSetzen()` (banc seulement).
- `src/modules/fuhrpark/repository.js` — `maUuidFinden` (muette : sans
  correspondance, `null`, jamais une erreur rendue au geste), `tAktuellerMa`,
  `tabellenHand`, la colonne dans `tSpeichern`, et les deux portes de la
  façade. Le commentaire de l.1656 est remplacé par ce qui est vrai.

## Le banc

`src/__tests__/t44-fz13/fz13-zuweisung-schreibt-aktuellen-ma.test.js`, 6 cas,
sur le chemin du double écrivain (supabase simulé, les appels enregistrés).

**Rouge d'abord, pour la bonne raison** : sur la base `8b2c35a640` avec le
**seul** module d'interrupteur greffé, ②, ③ et ④ tombent — `expected [] to
have a length of 1`, la colonne ne bougeait à aucune attribution. Vert sur la
branche : 6/6.

① AUS : aucune requête, ni correspondance ni colonne.
② AN : l'uuid posé, sur la seule colonne, filtrée par `source_key`.
③ AN : le véhicule rendu remet la colonne à `null`.
④ AN : période ouverte → la colonne bouge ; période bornée → elle ne bouge pas.
⑤ correspondance introuvable : on n'écrit rien.
⑥ carte absente : AUS, et le nom de la clé est gelé.

Voisinage vert : dépôt Fuhrpark, écritures muettes, **et le banc PGlite du
lot E3** (6/6, inchangé).
