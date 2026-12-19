# BESOIN COMPTE 1 — I159 (C2-SANS-KOPIE, 19.12.2026) : 5 lignes de code C1 retombent sur la Kopie avec echte_daten AN

Branche du compte 2 : `reprise/c2-seul-sans-kopie-1219` (essai `reprise/pose-1218-n-essai` @ 94624ae905 + scène
`reprise/c2-seul-aus-octet-global-1219-essai` @ 3e8272d8cf). Clé : `fix:v2_sans_kopie_1219` (fiche
`docs/schalter/fix-v2-sans-kopie-1219.md`, livrée AUS) — la même que les correctifs c2 (Choix, InverseEcht, Tafel).
Chaque patch ajoute **0 ligne** : il complète une ligne d'import et une ligne existante. Clé AUS : l'élément d'hier, même
objet (à l'octet). Aucun fichier épinglé, aucun fichier de paie, aucune migration.

| patch | fichier (auteur des lignes) | repli trouvé | après le patch (clé AN + echte_daten AN) |
|---|---|---|---|
| 01-stadt | `ansicht/stadt/V2StadtSchicht.jsx` l.79-81 (REPRISE) | la couche « Planspiel · Baustellen A · B · C (erfunden) » et ses verdicts de copie, TOUJOURS sur copie, aussi avec echte_daten AN (banc : scènes D, E, F) | la couche se retire, comme sous `planspiel:ohne_maquette_1218` |
| 02-szenarien | `ansicht/zwilling/V2Zwilling.jsx` l.299-301 (REPRISE) | « Szenarien » : Übung sur données inventées (Baustellen A, B, C), bandeau Simulation (D, E, F) | carte « nicht gelesen » (`ohnekopie/NichtGelesen.jsx`) |
| 03-lage-verdikte | `anschluss/EchtAnsicht.jsx` l.25-29, `useV2Verdikte` (REPRISE, zone interdite) | lecteur réel qui lève → `datenWahl` (`anschluss/schalter.js` l.14-23) rend `kopieVerdikte` : la Lage, le Terrain Leitung et Mein Zwilling montrent « Mitarbeiter X », « Baustelle A/B », « alle Daten erfunden » (scène F) | `[]` : aucun verdict, le bandeau des sources dit « nicht gelesen » |
| 04-lage-voll | `ansicht/lage/V2LageVoll.jsx` l.149-153 (REPRISE) | même repli pour la Lage complète (scène F) | quelle vide, « Stand: nicht gelesen » |
| 05-terrain-ma | `ansicht/terrain/V2TerrainMa.jsx` l.109-117, `MaEcht` (REPRISE ; le hotfix 37181e7807 est déjà dans l'essai) | `maSicht` qui lève → `maFiktiv` (Baustelle A/B, Tor 5). Le banc F ne l'atteint pas : ceinture | `maSicht` sans Schicht, « nicht gelesen » |

`datenWahl` lui-même (`anschluss/schalter.js`) n'est PAS patché : ses appelants attendent une forme non nulle (V2LageKopf
fait `verdikte.map`), le vide se donne donc à l'appel (03, 04, 05, Tafel c2).

## Preuve (Chromium, sans réseau, 3 profils × 18 scènes × 390/1280)
```
git apply docs/plan-1217/compte2/besoins/sans-kopie/0*.patch
SANS_KOPIE_STRENG=1 TZ=UTC           npx vitest run src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js --maxWorkers=1   # 0
SANS_KOPIE_STRENG=1 TZ=Europe/Berlin npx vitest run src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js --maxWorkers=1   # 0
```
Sans les patchs, `SANS_KOPIE_STRENG=1` est rouge (D/E/F · stadt, D/E/F · szenarien, F · lage, F · lageVoll, F · mz) ; le
banc normal (sans STRENG) attend exactement cette liste (`BESOIN_C1`) : une fois les patchs posés, retirer la liste
(`BESOIN_C1 = {}`) — le banc l'exige, un écart en moins est aussi rouge. Codes relevés : voir `audit/SANS-KOPIE.md`.

Registre : ajouter `fix:v2_sans_kopie_1219` au registre de livraison (`docs/v2-1216/REGISTRE-LIVRAISON.md`, zone C1)
avec sa fiche ; le compte 2 ne l'écrit pas.
