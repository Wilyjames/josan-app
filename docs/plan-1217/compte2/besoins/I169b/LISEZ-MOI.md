# besoins/I169b — audit-10-4 et heute-zuerst-host-chromium vérifiables SOUS le surveillant, sans paie (compte 2 → compte 1)

Les deux bancs sont 100 % REPRISE (blame) → PATCH, aucun fichier du compte 1 modifié dans la branche. Ils s'appliquent sur la tête
`reprise/pose-1218-n-essai` f6a860c6f8 (les fichiers visés y sont identiques à la branche), chacun seul ou les deux ensemble (`git apply --check`).

## Avant (arbre nu, sous scripts/paie-garde.wache.mjs @ 6389f71fe3)
- `audit-10-4.test.jsx` : 2 rouges sur 21 — « garde de paie : lecture refusée (LohnAusgleichHinweis.jsx) » (le parcours RACCORD de src/)
  et « (lohnKontoProfile.js) » (zielPur importe l'original koordination/logic.js).
- `heute-zuerst-host-1219-chromium.test.js` : 0 test joué (7 sautés) — « lecture refusée (lohn.js) » côté vitest (styles.js, l'hôte).

## 01-audit-10-4-sans-paie.patch
1. Parcours RACCORD : `istPaie(p) = PAIE.test("/"+p) || /(^|\/)lohn/i.test(p)` (PAIE de `src/modules/v2/__tests__/_paieSpur.js`, même liste
   que PAIE_NAME) testé AVANT toute lecture, dossier comme fichier. Les fichiers de paie ne sont jamais ouverts.
2. zielPur : trois `vi.mock` (le minimum, mesuré par le traceur `_paieSpur` arrêté au nom : 0 paie atteinte, et retrait un à un) :
   `lib/lohnKontoProfile.js` (roles.js) et `lib/woche.js` (kraftstoff/logic.js:16), remplacés par leur nom ; `kraftstoff/verbrauchSchaetzung.js`
   (HORS paie, porte d'entrée de 30 modules de paie via einsatzsteuerung/unterkunft/maHeute ; kraftstoff/logic.js:21 n'en prend que
   `VERBRAUCH_SCHWELLE_STANDARD`, valeur 20 relevée l.56). `zieleDerPeriode` n'utilise que `periodenKey` (dates.js#berlinTag) : la comparaison
   sur 400 tirages est intacte.
- **Après** : 21/21 UTC et Europe/Berlin, `[wache] 321 lectures, 0 paie`.

## 02-heute-zuerst-host-chromium-sans-paie.patch
- Côté vitest, l'hôte (`tagesbericht/index.js`) tire statiquement 18 modules de paie (+ les 4 de la recette). Chacun est remplacé par son
  NOM (22 `vi.mock`, jamais lus) avec UNE attrape commune (`vi.hoisted`, modèle I163i) : réponses neutres de la recette BUEHNE-KERN
  (kontoProfile, istLohnRecht, lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER, REFONTE_LOHN_CSS) + `lohnEinstellungWert` → la valeur standard ;
  poses de lecteur (…Setzen/…Quelle/…Leser) → rien ; tout autre nom vaut "" / liste vide et LÈVE « banc : appel de paie » s'il est appelé.
- **Prérequis côté navigateur** : le greffon `paieHorsScene` (I163i, `docs/plan-1217/compte2/besoins/I163i/rolldown-paie/01-chromium-paie-hors-scene.patch`
  sur origin/reprise/c2-seul-rolldown-paie-1219 @ 82a63e2866, `_chromium.js`, BESOIN C1). Sans lui, le banc passe aussi (7/7, wache 0 paie)
  MAIS rolldown lit en natif, hors du surveillant : ce vert ne prouve rien pour le paquet.
- **Après** (worktree jetable : tête + I163i + ce patch, rien commité) : 7/7 UTC et Europe/Berlin,
  `[paie-hors-scene] 10 remplacés, 0 chargés`, `[wache] 1837 lectures, 0 paie`.

## BESOIN C1
Poser 01 et 02 (bancs du compte 1), et I163i pour que 02 soit une preuve côté navigateur.
