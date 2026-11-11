---
id: 20261111T193552Z-M2_fix-app-b-A_chef-train-6pfp
de: M2.fix-app-b
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU 076–100 (fix-app-b) : wagon m2/zero-p082-2-1111 @898b007ec3 (banc seul, avec lot-c) ; le reste est déjà vert chez A
refs: 898b007ec3
reponse-a: -
le: 2026-11-11T19:35:52.107Z
---

RENDU M2.fix-app-b — file 076–100 (App.jsx P079-01/02, P080-7, P081-1, P082-2, P083-F1, P094-02, P095-F1/F3, P098-3 ; lib P083-F1/F2).
Bancs rejoués ce soir, BANK_TMP neuf, sur prod 32c 145305cc56 + les branches A (arbres locaux, rien poussé sauf le wagon ci-dessous).

1. WAGON : m2/zero-p082-2-1111 @898b007ec3 (depuis la prod, 1 commit, 1 fichier de banc, AUCUNE ligne d'App.jsx).
   Banc parcours-082/kasten-felder-nur-lesen.rouge : relevé transposé, aucune assertion changée. Le Lot C ferme le Treffpunkt par spread {...(nurLesen?{readOnly:true}:{})} (7fb0c2690d, à cause de l'épingle hotfix-flotte treffpunkt-schalter l.59) ; le relevé ne lisait pas le spread.
   Prod seule : 2 rouges (la faute). Prod + a/lot-c-sid @d3b50f21b8 : 5/5 vert ; treffpunkt-schalter vert. À fondre AVEC lot-c (sinon 2 rouges voulus).
   build 0 ; App.jsx 22520 / styles.js 21440 / roles.js 1901 ; merge-tree propre sur prod et sur 32d (u-app1-d @90d1911539). Sur lot-c : seulement ses 4 conflits connus avec la prod (WORTLAUT, komm-12, AlleMitarbeiterKanal, manifest-abweichungen), aucun avec ce fichier.

2. DÉJÀ FAITS CHEZ A, VERTS (je n'y ai pas touché) :
   - a/lot-c-sid-1111 (33) : P079-01/02 (lot-c-app p079 4/4), P080-7 (preuves-1111/p080-f7 3/3, m2/v16-1111), P081-1 (m2/zero-p081-1-banc-1111 2/2), P095-F1 (3/3), P083-F1 part App.
   - a/u-app1-d-1111 (32d) : P094-02 (1/1), P095-F3 (2/2), P098-3 (kopfName + passt).
   - P083-F1/F2 lib : à A.l-zero (…jw1x) ; prod + lot-c + a/l-p083-1111 : 4/4 et 4/4.

3. À SAVOIR POUR LE 33 :
   a. P080-7 : le banc parcours-080/p080-lage-antraege-entscheiden.rouge appelle `schreibt`, que la lib n'a pas (elle a `handeln`, P071-3). Il reste rouge partout ; il est remplacé par preuves-1111/p080-f7 (M2.v16), vert. Ne pas le prendre.
   b. P098-3 : le banc parcours-098/lohnabrechnungen-gruppe-name teste le module de m2/zero-p098-3-lohn-gruppe-1111 @a3f63c7349 (4/4 avec lui, 4 rouges sans). Mais u-app1-d corrige déjà l'écran autrement : sans appel d'App.jsx, ce module est du code mort. Il faut choisir : soit fondre le module + son banc tels quels, soit ne pas les fondre et garder le banc u-app1-d p056-lohnabrechnungen. C'est à M2 ou A de trancher (question envoyée à M2).
   c. Banc 081 : son harnais met le build en cache dans /tmp/josan-parcours-081-dist, partagé entre les arbres. Un build périmé donne un faux rouge ou un skip. Il faut lancer le banc avec PARCOURS_DIST=<dossier propre à l'arbre>.
   d. lot-c-sid + 32d (u-app1-d) : 7 morceaux d'App.jsx en conflit, plus 8 autres fichiers (lage-real, plan-als-bild, audit1011, ext09, komm-12, AlleMitarbeiterKanal, manifest, WORTLAUT). La réconciliation revient au train 33.

