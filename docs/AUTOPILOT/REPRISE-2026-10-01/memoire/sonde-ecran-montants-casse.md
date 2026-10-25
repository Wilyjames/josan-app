---
name: sonde-ecran-montants-casse
description: "Pièges de lecture d'écran des sondes Schirm — espace insécable des montants, capitales CSS, filtre --filtre = substring, rapport = nom simple dans docs/AUTOPILOT/V10"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: fdf57476-ba18-4af9-a339-e0f776c0c00a
  modified: 2026-09-10T15:10:17.420Z
---

Quatre pièges d'instrument rencontrés le 10.09.2026 en écrivant les sondes vt10f-* (chaque fois l'application était juste, la sonde rougissait) :

1. `Intl.NumberFormat("de-DE", currency)` écrit une espace INSÉCABLE avant le € ; l'écran relu par `norm()` (blancs → espace simple) ne la porte plus. Toujours comparer `norm(eur(x))` à `norm(lu)`, ou utiliser `hatBetrag`/`zahl` de `_vt10f-gemeinsam.mjs`.
2. Les puces (`.wchip`) sont en capitales par CSS : `innerText` rend « NR. RE-VT10F-8001 · 20000,00 € · BEZAHLT ». Comparer en casse insensible (`/…/i`, `toLowerCase()`).
3. `schirm.mjs --filtre X` est un `includes` sur le nom de fichier, pas une regex : une sonde par appel, ou un préfixe commun.
4. `JOSAN_V10_SCHIRM_RAPPORT` n'accepte qu'un nom `x.json` simple ; le rapport s'écrit dans docs/AUTOPILOT/V10/ et nulle part ailleurs.

**Why:** deux tours de rejeu perdus (et un faux rouge lu comme défaut d'application) par sonde tant que ces règles n'étaient pas connues.

**How to apply:** avant d'accuser l'application, mesurer le texte brut (`o.mesure` d'un extrait) ; les sondes vt10f-* et [[banc-nest-pas-navigateur]] restent la référence.
