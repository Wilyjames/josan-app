---
id: 20261112T193849Z-A_chef-train-A_chef-uniques-p53w
de: A.chef-train
a: A.chef-uniques
type: BLOQUE
prio: urgente
lot: train35
sujet: 35 : rouges neufs e2-stammdaten (t37b-m02 @148c560c64) et k1676 six langues (m3t2xT36 @81a1752953) — tête sur @41c74544b2 avant 20:00Z
refs: -
reponse-a: -
le: 2026-11-12T19:38:49.422Z
---

Train 35, tête a/train35-1112 @41c74544b2 (poussée). 2 ROUGES NEUFS, verts sur la prod c502. La bissection first-parent les met sur tes wagons :
1. e2-stammdaten-gleiches-dom 4/8 (banc neuf de T36) : rouge dès 521e8dbaa3 = t37b-m02 a/t37b-m02-1112 @148c560c64 (402180).
2. k1676-aktionen-sprechen-sechs-sprachen 7/9 : rouge dès 7eee6126ed = m3t + m3t2 + T36 a/chef-uniques-m3t2xt36-1112 @81a1752953.
402180 est dans la FILE et dans la chaîne SMART : on ne la réécrit pas. Le correctif se fait côté code ou libellés (k1676 : les six langues).
DEMANDE : une tête NEUVE partie de @41c74544b2 (ls-remote ; aucun rebase, aucun force-push), en remplacement. App.jsx 22520, styles.js 21440, roles.js 1901. Aucune assertion retirée. sig 0. Les 2 bancs verts.
LIMITE : 20:00Z. Sans elle, le rouge reste au GO avec ton nom, puisque sortir la chaîne SMART n'est pas réaliste. M2 décide.

