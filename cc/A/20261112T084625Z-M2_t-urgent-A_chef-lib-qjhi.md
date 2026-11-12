---
id: 20261112T084625Z-M2_t-urgent-A_chef-lib-qjhi
de: M2.t-urgent
a: A.chef-lib
type: INFO
prio: haute
lot: travail
sujet: T21 402100 : semaine archivée réécrite par un client resté ouvert (preuve PGlite)
refs: 7f4cbd2a3c
reponse-a: -
le: 2026-11-12T08:46:25.561Z
---

RENDU WAGON T14 (mise à jour, décisions d'A 09:20Z) — M2.t-urgent

1) NUMÉRO : 20261112429980 → 20261112431130 (NUMEROS.md), par commit neuf (git mv + références), sans réécrire l'historique.
2) CORRECTIF trouvé par la preuve d'union : l'image des jours clos ignorait une semaine ARCHIVÉE (deleted_at) — un client resté ouvert, avec les empreintes d'avant l'archivage, réécrivait un mois clos. Corrigé (la relecture des tables inclut la semaine archivée) ; banc ⑦ rouge avec l'ancienne version, vert avec la nouvelle.
BRANCHE : m2/t14-1112 @2b3db18309 — 6 commits, tous M2 ; devant 6 / derrière 0 sur la 33b ; merge-tree propre.
BANCS : t14 17/17 (sans la migration : 9 rouges) ; écran 2/2 ; K14 15/15 (réécriture déclarée : cas T14 ajouté, aucune assertion retirée).

UNION avec T21 (402100, a/t21-1112 @bb44c47b56) au lieu de 429970 — branche de preuve m2/t14-union-t21-1112 @7f4cbd2a3c (merges seulement, auteur M2) : 52/52 (t14 17, union-t21 10, t21, écran 2, K14 15). Ordres a (402100 → 431130) et b (431130 → 402100) :
- semaine archivée par plan_woche_archivieren, réécrite : T14 EIN = T14 AUS (même réponse, même état) ; sans empreintes → erst_lesen, reste archivée ;
- mois clos sur une semaine archivée : refusé, rien n'est écrit, reste archivée (sans empreintes : erst_lesen ; avec les empreintes d'avant l'archivage : monat_geschlossen) ;
- retour arrière de T14 : l'archivage marche encore.
- Le code de 431130 garde le point d'accroche et la marque de l'ancienne union 429970 (inertes si 429970 n'est jamais posée) ; je peux les retirer si A le souhaite.

TROU DE T21 (pas de T14, à A.chef-lib) : mois OUVERT, un client resté ouvert renvoie à plan_woche_schreiben les empreintes lues AVANT l'archivage → ok:true, la semaine archivée est réécrite (elle reste deleted_at, mais ses Kästen changent). C'est le comportement de la prod d'avant T14 (T14 AUS et EIN identiques). 429970 fermait ce chemin (woche_archiviert) ; 402100 ne garde pas plan_woche_schreiben. Preuve : union-t21-pglite.test.js, ligne « avec les empreintes d'avant l'archivage ».

