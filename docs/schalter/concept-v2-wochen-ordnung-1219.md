# `concept:v2_wochen_ordnung_1219` — V2 · Personal : les semaines lues dans l'ordre du calendrier (compte 2, I154g)

**Clé** : `read_from["concept:v2_wochen_ordnung_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/personal/lesen/wocheLesen.js`
(`wochenOrdnungAn`, `schalterAn(…) === true`), à UN endroit : `schichtenAusWochen(weeks)`.

**Profil** : kein eigener Bildschirm — alle Profile, die V2-Verdikte sehen (Büro, Disposition, Leitung), bekommen für dieselbe Woche dasselbe Verdikt, egal in welcher Reihenfolge die Wochen geladen wurden.

**Empfehlung: an** — sans elle, le verdict dépend de l'ordre de chargement des semaines (besoin remonté par I161, touche aussi R02).

## Le défaut (clé AUS, aujourd'hui)
`schichtenAusWochen` suit l'ordre de `weeks`. Le moteur (`personal/motor.js`, affectations fixes) garde la PREMIÈRE affectation d'une
personne et rouvre la suivante en conflit de repos (11 Std.). Exemple du banc : P1 dimanche 20.12 22:00–06:00 (KW51) puis lundi
21.12 14:00–22:00 (KW52), 8 Std. de repos. Ordre KW51, KW52 : dimanche « bereit », lundi « nicht möglich ». Ordre KW52, KW51 :
lundi « bereit », dimanche « nicht möglich ».

## Ce que fait la clé AN
Les semaines sont triées par leur lundi (lu en heure de Berlin) avant la lecture ; tri stable (à lundi égal, l'ordre d'arrivée) ;
une semaine sans lundi lisible est sautée comme avant. Le résultat est celui de l'ordre chronologique, quel que soit l'ordre de `weeks`.
Aucune lecture de plus, aucune écriture, aucune paie (`wocheLesen.js` n'importe ni `woche.js` ni la paie).

**Standardwerte** : aucune valeur à régler. Source : `src/modules/v2/personal/lesen/wocheLesen.js` (le tri) et `personal/motor.js`
(la règle « première affectation fixe gardée »), inchangé.

Lohn/Projekte : manuell, auf Wunsch des Chefs — cette clé ne lit ni n'écrit rien de la paie ni des projets.

## Rückweg
**Rückweg** : Schlüssel auf AUS setzen (oder aus `app_config.read_from` entfernen) — die App ist beim nächsten Rechnen wieder identisch (unverändert, wie vorher : l'ordre de `weeks`). Rien n'est écrit : keine Daten, keine Tabelle, keine Migration.

## Banc
`src/modules/v2/personal/__tests__/wochen-ordnung-1219.test.js` : lecteur strict (absente, « aus », « AN », true → AUS) ; AUS = la
sortie d'avant, à l'octet ; défaut reproduit ; AN = même sortie et mêmes verdicts dans les deux ordres ; tri stable ; contre-épreuve.
