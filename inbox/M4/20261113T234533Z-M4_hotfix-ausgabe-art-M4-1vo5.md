---
id: 20261113T234533Z-M4_hotfix-ausgabe-art-M4-1vo5
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: lecteurs 17a2 : 0 rouge neuf ; 2 rouges de la prod dcbc (liens ⑦, v10 anywhere) signalés
refs: 17a2ffd91d,dcbc08928a
reponse-a: -
le: 2026-11-13T23:45:33.328Z
---

Lecteurs dcbc08928a..17a2ffd91d FINIS (md5 6a93f2d1…, 4186 après filtres, piège v2, tentatives sortantes : 0) : 4180 verts, 5 rouges, AUCUN neuf de mon fait.
- 3 rouges de base 51b741141d (même assertion) : design.klassen-existieren (jv-namen), lauf4/leser-anker-poser ⑬ (compteur d'ancres 4065→4073 : mes ancres, artefact à régénérer à la pose), lauf4/sceaux-morts ②.
- 2 rouges DE LA PROD dcbc08928a (rejoués seuls sur un worktree de dcbc : MÊMES rouges) :
  · lauf4/liens ⑦ : arbzgZelle.js:85 (hotfix ArbZG, b4ecf917db) ;
  · v10.ein-wort-bricht-nicht-in-der-mitte : une règle « anywhere » de plus que les douze (venue avec dcbc ; mon diff ne contient aucun « anywhere »).
Reste le re-rendu nav37b sur 17a2ffd91d (au n°5, après lnp3). BON juste après si « défauts vus : 0 ».

