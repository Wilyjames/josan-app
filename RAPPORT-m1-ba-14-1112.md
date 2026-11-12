# RAPPORT M1.ba-14 — T07 (12.11.2026)

Branche `m1/ba-14-t07-1112`, tirée de la prod TRAIN 33a @bcf6e6d236, en merge seulement.

## Tableau

| point du concept T07 | livré | où |
|---|---|---|
| Type « Bußgeld » : date + heure, montant, pièce | oui (ON seulement) | `fuhrpark/bussgeld.js`, `fuhrpark/logic.js` (libellé, `ereignisFehler(e,{bussgeld})`), `fuhrpark/repository.js#ereignisSpeichern`, `components/BussgeldTeil.jsx` |
| L'app PROPOSE le conducteur à la date, le bureau confirme | oui : protocole signé à la minute → Zuordnung couvrant l'instant → plan (paramètre, pas encore passé par l'écran) | `bussgeld.js#fahrerZurTatzeit`, `BussgeldFormTeil` |
| « Lohnabzug vorschlagen » → le Lohnmanager décide, rien d'automatique | oui ; Unfall (Selbstbeteiligung) par le même chemin ; matériel perdu : la porte Lohn accepte `material_verlust`, le bouton appartient à M1.ba-05 | `repository.js#abzugVorschlagen/abzugZurueckziehen`, `lohn/fuhrparkAbzug.js`, `lohn/components/FuhrparkAbzuegeTeil.jsx`, `lohn/logic.js#abzuegeJeMitarbeiter({fuhrpark})` |
| Le salarié est informé, avec la pièce | oui : cloche `ma:<id>` avec `dateiId` à la proposition, à la décision et au retrait | idem |
| Interrupteur AUS | `read_from["fuhrpark:bussgeld_abzug"] = "an"` | `docs/schalter/fuhrpark-bussgeld-abzug.md` |
| Migration | **aucune** : proposition sur l'Ereignis (`state:fuhrpark`), décision dans `state:lohnabzug_fuhrpark` (`state:lohn%` → `lohn.write`) | — |

## Bancs

- `src/__tests__/t07-1112/t07-bussgeld-abzug.test.js` : ① conducteur juste (5), ② aucune retenue sans décision Lohn (4), ③ AUS inchangé (4).
  - ROUGE sur la prod @bcf6e6d236 (worktree, même fichier) : `Cannot find module /src/modules/fuhrpark/bussgeld.js` (suite rouge).
  - Premier jeu sur la branche : 2 rouges réels (Zuordnung ouverte à 14:00 prise pour 13:00 → corrigé ; lecture des cloches du banc → espion sur `sende`), puis 13/13 VERTS.
- Rejeu `src/modules/fuhrpark src/modules/lohn src/modules/dokumentation` : voir la section ci-dessous.

## Rejeu des modules touchés

(rempli après le jeu)

## POINT D'ARRÊT

T07 livrée sur la branche ; reste : RENDU WAGON à A, retours de ba-05 / ba-11, puis T09 si M1 la donne.
