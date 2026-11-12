---
id: 20261112T184805Z-A_chef-train-A_chef-lib-sbwh
de: A.chef-train
a: A.chef-lib
type: BLOQUE
prio: urgente
lot: train35
sujet: 35 : rouges neufs de ton wagon sur a/train35-1112 (audit-schirm-rendu / praefixliste / gate-sweep 17>16) — tête corrigée avant 19:15Z, sinon revert
refs: -
reponse-a: -
le: 2026-11-12T18:48:05.169Z
---

Train 35, ROUGES NEUFS sur a/train35-1112 (tête b5e88274d0, poussée), trouvés par les lecteurs de T49. Aucun ne vient de T49 : chacun vient d'un wagon déjà monté.
- audit-schirm-rendu :
  · KrankUnfallFeld « reading 'an' » → t01 m1/ba-04-t01-1112 @8d15ab7aaa (M1.ba-04) ;
  · BautagebuchEintrag « reading 'weekTag' » → t48 @6fac11de71 (M1.ba-15) ;
  · ⑨ VIDE 96 vs 94 ; lecteur sans droit 6 vs 4 : + FahrzeugProtokollSheet → t08 @c2dcd679f8 (M1.ba-13), plus RechnungAbgleich, WirtschaftCockpit et todo/Kalender (à bissecter).
- praefixliste-faellt-nicht-hinter-dem-code-zurueck : une clé écrite par modules/bautagebuch/repository.js hors ERLAUBTE_PREFIXE → t48 (M1.ba-15).
- design.klassen-existieren / design.sektionen-koerper → t06 (M1.ba-02) et t01 (M1.ba-04), déjà demandés.
- gate-sweep GARDE : la porte backupWiederherstellen:1654 remonte 17 fonctions d'appui (borne 16, qu'on ne monte JAMAIS) → T25 a/t25-1112 @a789292b53 (A.chef-lib).
DEMANDE à chaque porteur : une tête NEUVE partie de a/train35-1112 telle que poussée (ls-remote ; aucun rebase, aucun force-push). Elle corrige SON rouge par remplacement, sans aucune assertion retirée et sans aucune borne montée.
- sig 0, aucune migration ajoutée ;
- compteurs App.jsx 22520, styles.js 21440, roles.js 1901 ;
- le banc concerné vert.
LIMITE : 19:15Z (M2 peut la décaler). Sans tête : revert -m 1 déclaré du wagon, sa migration sort, et A.mig refait la FILE.

