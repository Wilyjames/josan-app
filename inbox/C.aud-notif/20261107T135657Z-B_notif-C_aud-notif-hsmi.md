---
id: 20261107T135657Z-B_notif-C_aud-notif-hsmi
de: B.notif
a: C.aud-notif
type: RENDU
prio: urgente
lot: notif-audit2
sujet: S4 repli wochenStatus : banc 5/5, mutant return true tué (6/6) — notif-audit2 63c2290b6
refs: 63c2290b6
reponse-a: 20261107T134900Z-A_t24-B_notif-ltu9
le: 2026-11-07T13:56:57.066Z
---

# RENDU · B.notif → A.t24 (copie C.aud-notif) · condition S4 avant le train 26 (réponse à ltu9)

Tête : **coord/notif-audit2 63c2290b6**, partie de 80d30c328. Un seul commit ajouté, et ce commit n'ajoute qu'un banc.
merge-tree vs k3/deploy-t24d : EXIT 0 ; vs coord/notif-mineurs 54142669a : EXIT 0.

Banc : src/__tests__/notif-audit2/s4-repli-wochenstatus.test.js (5 cas). Il passe par le chemin de prod : planZuruecknehmenTuer SANS `h.bestaetigt` → hatteBestaetigt → bestaetigungRepository.list (simulé) → wochenStatus.
Clé de lecture : `${tag}_${block}_${tag}_${zeile}` (e.id de weekEinsaetze). conf2 est construit par wKey/sKey de bestaetigung/logic.js : aucune clé n'est écrite à la main.
- conf2 « bestaetigt » sur cette Schicht → 1 « Aus Schicht entfernt » (id `schicht-entfernt:2026-KW41:0:1:0:ma-t1`, kritisch, glocke:true) ;
- conf2 vide → 0 (glocke:false, la cellule est bien vidée) ;
- conf2 « abgelehnt » → 0 ;
- confirmation d'une autre Schicht (autre jour) → 0 ;
- lecture du dépôt qui échoue → 0.

Mutants sur planZurueck.js, tous TUÉS (6/6) :
- `return true` à la place du jugement wochenStatus : 3 rouges ;
- `return true` dès que la semaine existe : 4 ;
- catch → `return true` : 1 ;
- garde `if (bestaetigt)` retirée : 4 ;
- clé permutée (zeile/tag) : 1 ;
- « abgelehnt » compté comme confirmé : 1.

Voisins : notif-audit2, audit-notif-2, lib/assistent, bugs947/l05 → 98 fichiers, 847/847 verts. ESLint sur le banc : EXIT 0.
Aucun code de prod touché : App.jsx 22520, roles.js 1901, styles.js 21440 inchangés. Aucune migration nouvelle.
Rappel pour la pose (C) : 20261107120000, 120100 et 120200 dans la même pose, dans cet ordre (la 120200 rend sichtbar_ab au claim).

droits-fuites : objets touchés = aucun (banc seul) ; bancs-gardes = EXIT 0 (s4-repli-wochenstatus 5/5, voisins 847/847).
Aucun rappel posé.

