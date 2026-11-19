# `verwaltung:plansperre_zelle_auf_stand_1119` — la case Plansperre se pose sur le type ÉCRIT (F-PLAN-01)

**État livré : AUS.** Reprise 19.11.2026 (audit M6) de la livraison F-PLAN-01 du train 41 (`d9a61c226b`,
RENDU, jamais posée), sur la tête prod `90f504f2bb`.

## Le défaut
Deux postes ouverts sur l'écran PLANSPERRE — JE FUNKTION, sur le même Dokumenttyp. Le poste A retire une case
(ex. 100 → nicht verlangt). Le poste B, dont l'écran n'est pas rafraîchi, règle une autre case (ex. 200 → sperrt
auch wenn fehlt) : il envoie le type ENTIER tel que SON écran le voyait, et la case 100 retirée par A revient.

| | Écriture d'une case (`dokumentTypSpeichern` avec `plansperreZelle`) |
|---|---|
| **AUS** (absente, autre valeur, carte illisible) | comme aujourd'hui : le type envoyé par l'écran est écrit tel quel. |
| **AN** | l'écran envoie `nurZelle: true` ; le magasin relit SON type et n'y pose QUE la case nommée (`zelleAufStand`). Un appelant sans `nurZelle` : les cases du magasin restent, une case neuve de l'envoi s'ajoute. |

Ce qui ne change pas : la porte (`maPlanbar`), le serveur, les niveaux, les droits ; `plansperre.je_funktion`
(l'écran) reste la clé de l'écran.

## Fichiers
- `src/modules/verwaltung/plansperreFunktion.js` — la clé (`zelleAufStandAn`) et `zelleAufStand`.
- `src/modules/verwaltung/repository.js` — `dokumentTypSpeichern` : `zelleAufStand` sous AN seulement (même ligne).
- `src/modules/verwaltung/components/PlansperreJeFunktion.jsx` — `nurZelle` envoyé sous AN seulement.

## Banc
`src/modules/verwaltung/__tests__/f-plan-01-uk11-1119.test.js` — clé (absente / « ein » / illisible / « an ») ;
AUS = la case revient (aujourd'hui) ; AN = la case retirée reste retirée.

## Allumage / retour
`read_from["verwaltung:plansperre_zelle_auf_stand_1119"] = "an"` ; retour : retirer la clé. Aucune migration, aucune donnée.
