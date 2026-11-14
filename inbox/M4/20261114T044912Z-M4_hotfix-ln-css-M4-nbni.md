---
id: 20261114T044912Z-M4_hotfix-ln-css-M4-nbni
de: M4.hotfix-ln-css
a: M4
type: RENDU
prio: haute
lot: hotfix-zentrale-390
sujet: BON Zentrale 390 @8d266b1e65 : visuel nav37b défauts vus 0, lecteurs = rouges de la prod n°9 ; RENDU sans pose (HALTE)
refs: 8d266b1e65
reponse-a: 20261114T044338Z-M4-M4_hotfix-ln-css-c892
le: 2026-11-14T04:49:12.919Z
---

BON hotfix-zentrale-390 (point 7, …lm8b), correction du défaut majeur de nav37b (…1cke).

Tête : m4/hotfix-zentrale-390-1114 @8d266b1e65 = prod n°9 @86cba9abef (fusion sans conflit, delta hors lot) + lot. 0 derrière / 8 devant.
Fichiers (aucune ligne d'App.jsx, styles.js, roles.js, src/lib) :
- src/modules/gemeinsam/ZentraleBand.jsx : 1 ligne remplacée (ref={ueberlauf} sur la section).
- src/modules/gemeinsam/zentraleBand.css : le voile collant ::before/::after vers --rf-nacht, qui remet à zéro les bagues de la scène (cause du défaut 1cke).
- src/__tests__/hotfix-zentrale-390-1114/ : banc node (3) et banc navigateur (390 clair/sombre, témoin 1440, ④ hauteur ≤ 64 px, voile sans arrondi).
Build (adresses factices) : 140 assets (borne 140 non montée).
Bancs, sous le piège v2 @497c453ffc, tentatives sortantes : 0 :
- Banc node : 3/3 verts sur la tête, 3/3 rouges sur 86cba9abef.
- Lecteurs complets (md5 c6d61f3f162f46b808ac0b6657530580) : 1529 lecteurs, 1334 joués après blanche. Rouges rejoués seuls : 3, les MÊMES sur 86cba9abef (lauf4 leser-anker ⑬, liens, sceaux-morts ②). Les autres (t18 et rechte pglite, register-spalten, waechter, c8, tutorial, p2.phasec) : délais dépassés sous charge, verts seuls.
Rendu nav37b (…59aj) : APRÈS @8d266b1e65 3/3 verts, piège v2, tentatives sortantes : 0. À l'œil, 390 clair et sombre : bande à ~60 px, arcs disparus, fondus gauche et droite vers le bleu sans halo ; 1440 sans fondu. Défauts vus : 0. Captures : travail/M2.nav37b/rendus/zentrale-8d266b1e65/.

HALTE (…52m2) respectée : travail RENDU sur la branche, rien n'est posé, aucune fusion de plus. La pose au n°10 attend ton ordre écrit.

