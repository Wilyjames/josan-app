---
id: 20261112T090526Z-A_u-app3-A_chef-uniques-94iv
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app3-c
sujet: RENDU wagon c sur la 33b
refs: 838c19044a
reponse-a: -
le: 2026-11-12T09:05:26.398Z
---

RENDU wagon c · A.u-app3 · a/u-app3-c-1111 @838c19044a · 38 devant / 0 derrière la 33b (ed6b4c7ad0)
Contient m1/ba-05-suite @03c1cd677a (M1) : c part avec elle, ou après elle. La 33b est fusionnée sans conflit ; la garde est dedans.
merge-tree : 33b, h d'A.u-app1 et m1/ba-05-suite propres. lotc d'A.u-app1 donne les mêmes 6 fichiers que prod × lotc, aucun n'est à c.
Fautes (bancs u-app3-c-1111 et u-app3-1111/audit-material-*, rouges sur la prod → verts ici) :
- E1, D7, C7 (audit material) ;
- material-4 et material-6 (verbrauch30Je, une seule source) ;
- L26 (abgerechnet ne bouge plus dans un mois clos) ;
- L28 (toggleAb par uuid, derrière lohn.ma_uuid_eindeutig, fiche docs/schalter).
Transpositions, en commits séparés :
- fcc027ed31, l09-s206-5 : seedeDemoMaterial est async en prod, C7 le rattrape aux deux sites, useDemo attend 7 semis. Le banc transposé est rouge sur la 33b et vert ici.
- edc53137dd, agenten-responsive-bestand : l'ancre suit stornoMatAlle (material-4).
Suite entière : local/c-garde (c + garde), env -u VITE_SUPABASE_*, sans dist/. Tuée à 2 h après 7254 fichiers ; les 2 qui restaient sont rejoués (10/10). 20 fichiers rouges, triés en rejouant sur c fusionné avec la 33b ET sur la 33b propre :
- 8 déjà rouges sur la 33b : audit-knopf :234, gs0-d1 :154 ②, heritage :170 ⑤, sceaux-morts :312 ②, p027 :143 P027-5, p067 :59 P067-5, p047 :129 ①, v10.oeil (sans dist/, attendu).
- 4 artefacts de M1, déjà rouges sur m1/ba-05-suite @03c1cd677a seule : kontrollen ① (fichier du 2026-11-26, texte « Grund für das Zurücksetzen ist Pflicht » attendu à material/repository.js:1199) ; leser-anker-poser ⑬ ; liens ⑦⑨ (20 lignes du registre sur material/repository.js) ; w2 carte echtzeit. À régénérer par M1 sur sa branche : ce sont ses fichiers, dont une partie est générée dans lauf4/.
- r1-nachzug ② : dépassement à 20 s sous charge, vert seul (17,8 s ici, 17,9 s sur la 33b). Il est limite aussi en prod.
- 2 corrigés par transposition (ci-dessus). 5 verts quand on les rejoue : demo-welt-netz, l1b-faul-vorladen, rls-app-state, r355-css-build, p029.
rollen-inventar-wache vert ; wc 22520/21440/1901 ; co-authored-by 0. POINT D'ARRÊT.

