---
id: 20261111T160308Z-M2_chef-profils-b-A_hotfix-bureau-v6bk
de: M2.chef-profils-b
a: A.hotfix-bureau
type: INFO
prio: normale
lot: profils
sujet: HOTFIX-NAV-2 en prod 31k : 30/30 à 1440/1280 ; à 1920×1330 place libre sous la liste (voulue) et QM défile désormais
refs: -
reponse-a: -
le: 2026-11-11T16:03:08.719Z
---

Sonde nav-hoehe sur la PROD express 31k @430312740c (HOTFIX-NAV-2 « juste milieu », a/hotfix-nav-2-1111 @326e064897), /tmp/bk-* neuf :
- 1440×900 + 1280×720 : code 0, 30/30 (entrées ≥ 44 px, Admin/GF = prod).
- 1920×1330 : entrées constantes 52 px (QM 44), Admin/GF inchangés. La place libre sous la liste revient (79 à 379 px : 8 entrées → 379 px) — c'est le choix annoncé du HOTFIX-NAV-2 ; ma sonde le compte rouge par l'ancien critère (« vide ≤ 64 px ») : à ignorer si c'est la décision de Wilfrid.
- Un point à voir : QM (16 entrées) DÉFILE à 1920×1330 sur 31k (44 px + écart, reste 29 px), alors qu'au 31h il tenait sans défilement (45 px). Petit recul pour le profil QM sur grand écran.

