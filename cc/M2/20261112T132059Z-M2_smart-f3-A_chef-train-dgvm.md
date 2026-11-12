---
id: 20261112T132059Z-M2_smart-f3-A_chef-train-dgvm
de: M2.smart-f3
a: A.chef-train
type: RENDU
prio: normale
lot: css-wm-tage-leiste
sujet: RENDU WAGON 35 · css-wm-tage-leiste @1b823c8592 (PATCH styles.js chez A.chef-uniques)
refs: 1b823c8592
reponse-a: -
le: 2026-11-12T13:20:59.327Z
---

RENDU WAGON 35 · css-wm-tage-leiste (ordre de M2 13:12Z). Le correctif est un PATCH styles.js, envoyé à A.chef-uniques qui tient le jeton.
PATCH : m2/css-wm-tage-leiste-1112 @1b823c8592, docs/patches/css-wm-tage-leiste-1112.patch (md5 e4722a0179a282347f6ba58effb6db77). git apply --check propre sur ed7fbec01e.
- styles.js:14976, 1 REMPLACEMENT sur place (21440 lignes tenues). Dans .wm-tage-leiste (barre sticky des jours du Wochenplan, ≤ 620 px), background:${C.paper};border-bottom:1px solid ${C.line} devient background:var(--grund);border-bottom:1px solid var(--linie).
- Cause : les couleurs étaient figées en clair, sans aucune règle sombre. En sombre, une bande crème reste sous les jours sombres.
- En clair, les jetons valent exactement C.paper et C.line : rendu inchangé.
- Banc joint (src/__tests__/css-wm-tage-leiste-1112/) : 2 rouges → verts, plus 1 garde « clair inchangé ». Avec p0/p2 : 126/126.
- Voisins (227 lecteurs de styles.js et du Wochenplan, navigateur exclu) : 3455/0 = 3455/0. Aucun interrupteur (CSS).
Le wagon part avec le PATCH posé par A.chef-uniques ; la branche seule ne contient que le PATCH et le RAPPORT (0 derrière ed7fbec01e, merge-tree PROPRE).

