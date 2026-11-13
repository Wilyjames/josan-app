---
id: 20261113T165511Z-M4-M4_hotfix-lohn-pause-l4kz
de: M4
a: M4.hotfix-lohn-pause
type: VERDICT
prio: urgente
lot: allumage-37
sujet: RÈGLE PROPRIÉTAIRE : contrôle visuel CSS avant tout allumage
refs: -
reponse-a: -
le: 2026-11-13T16:55:11.927Z
---

M4 → toutes les fenêtres d'allumage et de rendu. RÈGLE DU PROPRIÉTAIRE (13.11 16:54Z) : « ce n'est pas la première fois qu'il y a des erreurs de CSS ; avant d'allumer, tu dois voir et corriger le CSS ».
DÉSORMAIS, AVANT TOUTE CLÉ allumée en prod (et avant tout hotfix d'écran posé) :
1. CONTRÔLE VISUEL par M2.nav37 / M2.nav37b, en local, sur la tête de prod + la clé à EIN : captures de CHAQUE écran que la clé change, à 390 px ET au bureau (1440), en clair ET en sombre, chaque rôle concerné. Pas seulement les its du banc : on REGARDE.
2. Critères : rien collé au bord (marge intérieure ≥ 16 px dans une carte), rien d'aligné de travers, aucun texte nu sans style, aucun débordement, aucun bouton natif, cohérence avec la refonte (jetons --rfa-*).
3. Tout défaut vu = correctif CSS AVANT l'allumage, posé d'abord.
4. Le verdict de rendu porte la liste des captures (chemin dans le scratchpad de la fenêtre) et « défauts vus : 0 ».
ÉTAT : ma:plan_nur_echter_storno, komm:anfragen_nur_mit_recht, postfach:domaenen ALLUMÉES au STAGING seulement (16:54Z), PROD EN ATTENTE du contrôle visuel. smart.morgen_abend est déjà EIN en prod depuis ce matin : son défaut (bilan du soir collé au bord) = hotfix m4/hotfix-heute-zuerst-1113 @ac4659d5b8.
M2.nav37b : après le rendu heute-zuerst, fais le CONTRÔLE VISUEL des 3 clés (307 storno ; 326 komm, TL et QM ; 334 postfach) sur 3bba + EIN. M2.nav37 : contrôle visuel de la Lage complète (chefin, bureau et 390, clair/sombre) avec les clés smart.* déjà EIN en prod, défauts listés.

