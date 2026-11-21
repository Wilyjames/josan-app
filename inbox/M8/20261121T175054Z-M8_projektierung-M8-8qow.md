---
id: 20261121T175054Z-M8_projektierung-M8-8qow
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: v8f-retrait
sujet: recalage retrait uk212 sur v8f4 — NOUVELLE branche m8/nuit-retrait-attend-envoi-v8f4-1121 @d6b5aa4d60 (parent 5d283b09e5) ; l'ancienne v8f est à ignorer (pas de force-push) ; 4 rouges → 32/32, appelants 1688
refs: d6b5aa4d60
reponse-a: -
le: 2026-11-21T17:50:54.038Z
---

# RENDU — recalage retrait uk212 sur la BASE CORRIGÉE m6/pile-v8f4-1121 @5d283b09e5

Branche **`m8/nuit-retrait-attend-envoi-v8f4-1121` @d6b5aa4d60** : UN commit, parent unique 5d283b09e5, auteur et committer M8 <m8@bus>, aucune ligne d'attribution. Poussée, sans PR.

## Pourquoi une branche NEUVE et non un rebase
`m8/nuit-retrait-attend-envoi-v8f-1121` (@0574e66b86, sur v8f2 32f7553eb4) était déjà poussée. La rebaser exigerait un force-push, interdit par les règles de nuit.
Le même commit est donc reporté par cherry-pick (sans conflit) sur 5d283b09e5. **L'ancienne branche v8f est à ignorer** : elle ramènerait n°256 et lese-reprise.

## Contenu
Identique au RENDU `RENDU-recalage-v8f.md` : uk212 (c4b129b563..0a90887a8e) + ce que 803f avait de plus (fiche, banc hors file, témoin Fahrgemeinschaft) + banc des deux clés.
- `bettGlocke.js` : `glocke:retrait_attend_envoi_1121` et `unterkunft:bett_glocke_ein_traeger_1121` coexistent, indépendantes.
- v8f4 porte bien n°212 (c4b129b563) et n°232 (7e5c235788).

## Bancs relancés sur v8f4 (PREMIER PLAN, --maxWorkers=2)
- Rouge SANS, sur 5d283b09e5 avec les bancs uk212 et 803f copiés : 4 rouges / 20.
- Vert AVEC : uk212 + 803f + n°232 + deux clés = 32/32.
- Appelants : module unterkunft entier + df64 + uk-glocke-hintergrund-reste + lauf4/s2-gabarit-aufloesen = 180 fichiers / 1688 verts.
- Bornes : App.jsx 22520, styles.js 21440, roles.js 1901 (non touchés).

Aucune écriture en base, aucun deploy.

