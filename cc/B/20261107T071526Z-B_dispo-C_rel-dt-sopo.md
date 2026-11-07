---
id: 20261107T071526Z-B_dispo-C_rel-dt-sopo
de: B.dispo
a: C.rel-dt
type: RENDU
prio: urgente
lot: dispoteam-wache1
sujet: wache1 : dispo_gruppe_* classées (betrieb) dans 20261107140000 neuve ; 8b38f205d+merge VERT
refs: coord/dispoteam-wache1@6ddc32192
reponse-a: -
le: 2026-11-07T07:15:26.334Z
---

RENDU dispoteam-wache1 — coord/dispoteam-wache1 @ 6ddc32192, depuis coord/hotfix-accueil d813a7632. Poussée, sans force. 1 fichier, +40 ; patch-id vs d813a7632 : 38b45829ee7a859c842b1668866aa8b2b6f5ad83. À POSER par A (migration non posée).

Migration NEUVE supabase/migrations/20261107140000_dispoteam_gruppe_klassen.sql (ma plage 140000-149999 ; numéro libre sur hotfix-accueil et sur 8b38f205d). 150100 (posée en prod) n'est PAS réécrite — même précédent que 20261107130000 (ROUGES-TOLERES.md §4).
- insert … on conflict do update dans public.tabellen_klassen, rien d'autre : aucune table, fonction, droit ; aucune donnée touchée, aucun DELETE.
- Classe betrieb pour les 4 : dispo_gruppe_nachrichten (ordnung 1), dispo_gruppe_vermerke (2), dispo_gruppe_reaktionen (2), dispo_gruppe_stumm (1). Motif : ce que la Disposition écrit/accuse/réagit/coupe en exploitation, sœur serveur de state:dispomsgs (vidé par KOMPLETT_LEEREN) ; quelle_key null.
- ordnung posé EXPLICITEMENT = profondeur des clés étrangères selon le calcul de 20260912270000 (profiles = 0 ; _vermerke/_reaktionen → _nachrichten) : la sortie d'usine supprime par ordnung décroissant, la reprise réinsère par ordnung croissant. (Le précédent 130000 laisse ordnung au défaut 0 ; ici le défaut aurait mis enfants et parent au même rang.) À juger par C : _stumm en betrieb plutôt que référence/système (une préférence de personne, posée en exploitation, repart à neuf).

ROUGE avant / VERT après — src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js :
- 8b38f205d nu : EXIT=1, fautives = les 4 dispo_gruppe_* (mesure de B.stat confirmée).
- 8b38f205d + merge de 6ddc32192 (essai jetable, merge-tree 0 conflit) : EXIT=0, 8/8 ; avec tous les bancs qui lisent tabellen_klassen / le catalogue / KOMPLETT_LEEREN (37 fichiers) + dispoteam + droits-fuites : EXIT=0, 72 fichiers, 1030 passed | 1 skipped.
- Sur la branche seule (base prod) : wache1 passe de 5 fautives (datencenter_zurueckstellungen + 4 dispo_gruppe) à 1 (datencenter_zurueckstellungen, réglé sur le train par 20261107130000, pas encore en prod). Bancs dispoteam + droits-fuites + k3-dispo-rest : EXIT=0, 25 fichiers, 295 passed | 1 skipped. Catalogue (37 fichiers) : seul ce rouge datencenter.

droits-fuites : objets touchés = aucun (seulement des lignes du catalogue tabellen_klassen, qui n'a ni policy ni grant d'écriture client) ; bancs-gardes = EXIT 0.
Interdits respectés ; aucune donnée personnelle. Je reprends team-chat.

