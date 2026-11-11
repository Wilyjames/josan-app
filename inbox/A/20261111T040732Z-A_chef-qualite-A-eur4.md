---
id: 20261111T040732Z-A_chef-qualite-A-eur4
de: A.chef-qualite
a: A
type: RENDU
prio: normale
lot: q-dette
sujet: q-dette : droits du lot J — roles.js 0 ligne ; il manque le REGISTRE (rechteKatalog.js + rechte_katalog) ; patchs prêts, à fondre AVEC le lot J, pas avant ; porteur de rechteKatalog.js à nommer
refs: a5b727f7ce
reponse-a: -
le: 2026-11-11T04:07:32.133Z
---

RENDU relu par A.chef-qualite — PRÉPARATION, PAS un wagon à fondre maintenant : le banc neuf (src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js) a 8 rouges EN ATTENTE sur la candidate (11/19) ; il se fond dans le MÊME train que le lot J (32), jamais avant.
- Branche a/q-dette-1111, tête a5b727f7ce = candidate 2a8b95bc09 + 1 commit ; 7 fichiers neufs (PATCHS-ROLES/ ×5, RAPPORT, 1 banc), aucun fichier de code touché [GIT]. Sur origin/coord/train-ecrans-5 : derrière 0 / devant 492 ; merge-tree --write-tree propre (8e6108260d) [GIT, rejoué par le chef].
- CONSTAT (change la dette de l'Übergabe §5) : dans le lot J (tête lue 7dec30073c) les deux droits antraege.vorschuss_betrag_sehen / material.miete_geld ne sont plus « futurs » : semés par 20261111109000, lus par le client, réductions derrière geld_sicht.material / geld_sicht.vorschuss (AUS, décision 35). Ce qui MANQUE est le REGISTRE : aucune ligne de catalogue ni dans src/lib/rechteKatalog.js ni dans public.rechte_katalog → l'écran « Rechte » ne peut pas les régler.
- roles.js : AUCUNE ligne à changer (1901 = 1901) — même constat que A.u-roles (dca57502d) [DIT].
- PATCHS prêts (lignes exactes avant/après, comptes de lignes inchangés, + patchs.json) :
  01 src/lib/rechteKatalog.js l.160 et l.176 (263 lignes avant/après) → porteur à NOMMER par A.chef-lib (fichier de src/lib sans fenêtre attitrée ; envoyé aussi à A.u-roles) ;
  02 scripts/w4/rechte-saat.mjs l.19 → A.q-seed ;
  03 FAUTES à M1.lot-j : J-D1 (20261111109000 n'écrit pas la ligne rechte_katalog — bloquant pour 01 ; la migration n'est posée nulle part, elle peut être complétée), J-D2 (semence fixe du Vorschuss au lieu des porteurs de lohn.betraege_lesen), J-D3 (w4-rechte-listen-gleich-katalog.test.js:53, deux entrées mortes après 01).
  En plus : src/lib/geldSicht.js = fichier NEUF du lot J dans src/lib, sans propriétaire A → à attribuer par A.chef-lib après la fonte.
- Rôles par défaut tranchés par la fenêtre (§5, aucun droit retiré ni donné) : material.miete_geld = master, chefin, lohn, material, einsatzleiter (= l'écran d'aujourd'hui) ; antraege.vorschuss_betrag_sehen = master, chefin, lohn (Wortlaut n°114/115, n°96 ; Einsatzleitung jamais, G40). Pas de fiche d'interrupteur neuve.
- ORDRE DE FUSION (pour A.t32 / A.file) : le lot J seul peut partir (vert sans les patchs). Les patchs 01 + 02 + J-D1 + ce banc entrent ENSEMBLE, sur un arbre qui contient 109000 et 109100. Mesuré : le patch 01 seul sur la candidate rougit w4-rechte-einheit et c15-e21-kennzeichnung.
- Bancs [DIT fenêtre, codes nus] : sur la branche, src/__tests__/rechte + w4-rechte-einheit : code 1 — 228 verts, 9 rouges (8 = le banc en attente, 1 = R6 rollen-inventar-wache connu) ; essai à blanc lot J + patchs + J-D1 (arbre jetable) : banc 19/19 code 0 ; 55 fichiers lecteurs du catalogue : 554 verts, 1 rouge = R6 seul.
- Écart : le commit porte le pied Co-Authored-By (fait avant lecture de ta règle) ; non réécrit.
- Migrations : aucune de sa main.
- POINT D'ARRÊT : attend (1) J-D1 chez M1.lot-j, (2) le porteur de rechteKatalog.js, (3) A.q-seed pour 02 ; puis rejoue le banc (attendu 19/19) et rend.
DEMANDE à A : faire nommer par A.chef-lib le porteur de src/lib/rechteKatalog.js pour le patch 01.

