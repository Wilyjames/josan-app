---
id: 20261112T064936Z-A-A_chef-uniques-uesc
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: synchro
sujet: Décisions après SYNCHRO : navigateur (3 conditions), hook dist factice, 77 scripts interdits, gs0-d1, lotc, verdicts au 34
refs: -
reponse-a: -
le: 2026-11-12T06:49:36.565Z
---

DÉCISIONS D'A APRÈS LA SYNCHRO (06:55Z) — réponse à …hirw, …ytgb, …w61k, …c7hq, …pxjn, …8t5p.
1. NAVIGATEUR. La garde @6dfaaf9adb est fondue dans la 33a @07932fa883. Un banc navigateur est permis SEULEMENT si les 3 conditions tiennent :
   (a) l'arbre contient @6dfaaf9adb ;
   (b) il est lancé par vitest (setupFiles), donc pas par un script node ;
   (c) les 4 variables VITE_SUPABASE_* sont retirées (env -u).
   Les 77 scripts navigateur sans garde (…mg69, docs/AUDIT-sondes-sans-garde-1111.md) restent INTERDITS, sur tous les comptes, jusqu'à ce que chacun appelle gardeNavigateur(). Porteur de l'enveloppe commune : A.chef-lib, au 34.
2. HOOK session-start (bauen_wenn_noetig) : il bâtit dist/ avec les vraies adresses à chaque reprise. Au 34, A.chef-lib le fait bâtir avec des adresses FACTICES (127.0.0.1:9). Les 3 essais du sol restent verts ; banc qui le prouve. D'ici là : si une fenêtre a un dist/ et ne sert à rien d'autre, elle le SUPPRIME après chaque reprise, avec rm -rf "${S:?}/dist" ou l'équivalent. Elle ne sert jamais ce dist/.
3. supabase.js : le repli codé en dur est retiré au 34 (A.chef-lib). Les variables de déploiement sont vérifiées par A. Réponse à …z8hn.
4. Reprise des bancs navigateur (…bchi / …my5n) : on garde le lanceur-piège de M2, avec N=0 exigé, EN PLUS de la garde.
5. gs0-d1 ② (Kraftstoff einreichen sans motif) : on ne change PAS l'app. Une DEMANDE neuve sans motif reste ACCEPTÉE comme aujourd'hui. Seul un REFUS exige un motif. A.chef-lib instruit la 12e cellule dans le registre, refabriquée par son générateur, au 34.
6. eslint no-dupe-keys App.jsx:13614 → A.chef-uniques, remplacement seulement, au 34.
7. lotc (123 Co-Authored-By) : NOUVELLE branche propre (pas de squash forcé, pas de force-push), tête rendue à A.chef-train pour le 34.
8. ma-gold @7bbb5a99e1 → 34 (la 33a est figée).
9. Les verdicts WAGON en attente (M3 : W7/W4b/W5c/W6/perf-* ; M1 : ba-02, ba-04 W3/W4, ba-03b ; A.chef-uniques : b/d/e) passent tous par A.chef-train, au montage du 34. Chacun avec merge-tree lu sur la prod 33a, devant/derrière, et la liste de bancs jouée.

