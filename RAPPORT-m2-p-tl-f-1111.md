# RAPPORT m2/p-tl-f-1111 — M2.p-tl-f (Teamleiter, axe F) — chef M2.chef-profils-a

## Fait
- Branche neuve depuis la candidate du train 30 @2a8b95bc09. Aucun fichier de l'app touché.
- Harnais local + tour des 36 écrans du Teamleiter aux 3 tailles (108 ouvertures) : 0 débordement de page, 0 erreur console, 0 réponse ≥ 400, 0 requête étrangère.
- 3 fautes CSS neuves prouvées (PR-tl-f-01 à 03). 1 faute connue retrouvée sur la candidate (P078-F2, vaut aussi pour le Teamleiter).
- Détail : `docs/PROFILS-1111/tl-f.md`.

## Fautes
| n° | gravité | propriétaire | message bus | état |
|---|---|---|---|---|
| PR-tl-f-01 | MAJEUR | A.u-styles | (à envoyer) | trouvée, prouvée rouge |
| PR-tl-f-02 | mineur | A.u-styles | (à envoyer) | trouvée, prouvée rouge |
| PR-tl-f-03 | mineur | A.u-styles | (à envoyer) | trouvée, prouvée rouge |

Trouvées 3 · routées 0 · corrigées 0 · prouvées (fondues) 0 · restantes 3.

## Bancs (codes nus)
- `npx vitest run src/__tests__/profils-1111/tl-f-css.rouge.test.js` → 1 (13 rouges voulus, 1 témoin vert).
- `TZ=UTC node scripts/profils-1111/tl-f-css-rouge.mjs --dist <dist>` → 1 (38 champs < 16 px, 12 textes < 4,5:1, 3 boutons < 44 px).
- `TZ=UTC node scripts/profils-1111/tl-f-rundgang.mjs --dist <dist> --json <f>` → 0 (tour fait).

## POINT D'ARRÊT
En cours : gestes de fonction (chaîne Aufgabe zuweisen, compteurs, textes longs à 390), puis routage par le bus.
