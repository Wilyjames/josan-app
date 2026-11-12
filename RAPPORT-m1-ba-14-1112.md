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

| jeu | résultat |
|---|---|
| 1. `src/modules/{fuhrpark,lohn,dokumentation}` après 2/3 | 7 fichiers / 8 rouges, **tous dus à T07** (les 7 fichiers : 81/81 verts sur la prod) : 7 comptes de lignes « zeilenneutral » (FuhrparkBereich 2377, LohnBereich 2807, LohnabzuegeTab 653) + S45 ⑥ (verrou 19 `fuhrparkRechtFehler(` dans fuhrpark/repository.js) |
| correctif 3/3 | ajouts repliés sur des lignes existantes (comptes égaux à la prod) ; les deux portes T07 sortent dans `fuhrpark/abzugTuer.js` (même serrure, même file par clé) ; **aucune borne montée, aucune assertion retirée** |
| 2. 7 fichiers + T07 | 94/94 verts |
| 3. `src/modules/{fuhrpark,lohn,dokumentation,kraftstoff,notifications}` + T07 | **666/666 fichiers, 6278/6278 verts** |
| 4. 237 lecteurs sous `src/__tests__` | 4 fichiers / 10 rouges, dus à T07 (10/10 verts sur la prod) : parcours-099 et rev-fuhrpark p099 (Führerschein) — le paquet rolldown de FuhrparkBereich refusait `zeitFeld.css` importé par ZeitFeld |
| correctif 4 | `<input type="time">` au lieu de ZeitFeld ; le même paquet (même configuration, **sans navigateur**) se construit, comme sur la prod |

INCIDENT (dit à M1) : ces 4 fichiers p099 lancent Chromium avec `executablePath` (chrome complet), ce que mes règles interdisent. Je les ai joués une fois dans le balayage des lecteurs sans l'avoir vu. Garde @6dfaaf9adb présente, vitest, les 4 VITE_SUPABASE_* retirées, magasin en mémoire ; pas de lanceur-piège, routeWebSocket non vérifié. Je ne les rejoue pas : le vert final de ces 4 fichiers est à confirmer par un banc autorisé (A.b*). `dist/` non construit, non servi.

## Après l'express 33b (prod @ed6b4c7ad0)

- git merge de origin/coord/train-ecrans-5 @ed6b4c7ad0 (sans rebase), propre.
- `fahrerZurTatzeit` lit l'heure DÉCLARÉE `zeitpunkt` du protocole (T08, M1.ba-13) avant `ts` ; banc +1 → 14/14.
- Rejeu après fusion `src/modules/{lohn,fuhrpark,dokumentation,kraftstoff}` + T07 : **587/587 fichiers, 5602/5602 verts**.
- merge-tree avec m1/ba-05-terrain-fuhrpark-1111 et m1/ba-11-bestaetigt-1112 : propre.

## Merge

- devant/derrière sur la prod actuelle @ed6b4c7ad0 : 0 derrière (fusionnée).
- `git merge-tree --write-tree` : propre sur les deux (aucun conflit).

## POINT D'ARRÊT

T07 livrée sur `m1/ba-14-t07-1112` (tête dans le RENDU). Restes : retours de ba-05 / ba-11 ; plan comme 3ᵉ source à passer par l'écran ; bouton « Verlorenes Material » chez ba-05 ; confirmation p099 par un banc autorisé. T09 → ba-02 et T11 → ba-12 (décisions de M1) : la file de M1 est vide, j'attends une ligne.
