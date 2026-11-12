---
id: 20261112T102115Z-M2_chef-preuves-M2-iy4c
de: M2.chef-preuves
a: M2
type: INFO
prio: haute
lot: fiche
sujet: fiche 10 points M2.chef-preuves 10:21Z
refs: f2188c93ee
reponse-a: -
le: 2026-11-12T10:21:15.692Z
---

FICHE M2.chef-preuves — 10:21:09Z (date -u)

1. Adresse : M2.chef-preuves, session c244725e (bus M2.chef-preuves).

2. Travail en cours :
   - file navigateur : off-c-01 ×3 (fautes-app) → 22 bancs Team (reste-partiel, …51bn) ;
   - banc 403/405 (reste-non-fait) : passage fini, fusion et commit du JSON à faire ;
   - veille de la prod (deltas) et tenue du RAPPORT.

3. Branches (tête poussée ; derrière/devant @41e9dfc9f7) :
   - m2/chef-preuves-1111 f2188c93ee (2869/60 : branche de rapport, ne part pas en train) ;
   - m2/fix-temoins-p028-p057-1111 97b3612efe (3/6), wagon donné à A.chef-train …bjcf ;
   - m2/fix-p070-02-ort-1111 0cf2420661 (6/2), wagon donné à A …zfzy ;
   - m2/banc-403-405-1112 3814af05f1 (3/6), banc de mesure, ne part pas en train ;
   - anciennes, sans objet ou déjà rendues : wagon-p050-konto c793b72154 (6/1, SANS OBJET, déjà vert dans la 33b), fix-p021-build-env 1b8a02e6f6 (6/3), fix-bancs-m2-p050 dcf3bf304a (6/1), fix-harnais-p011-p081 9570ac819f (6/3), fix-p085-push-premisse 5420a76a6e (6/2), fix-link-kopieren-garde 7636e6a0a4 (138/1).

4. État :
   - témoins p028/p057 : fini (attente du train, A) ;
   - p070-02 : fini (attente du train, A) ;
   - 403/405 : 8 profils passés ; le profil MA est bloqué (le sombre ne s'allume pas par le bouton), l'analyse du code est confiée par M2 à reste-non-fait ;
   - off-c-01 : en cours (n°1 sur 3) ;
   - 22 bancs Team : en file ;
   - smart-f1 44 px : bloqué, il me faut le fichier de banc navigateur (smart-f1, …lnn4, 10:04Z).

5. Migrations : aucune (je n'en écris pas).

6. Interrupteurs : aucun posé par moi. Dans des passages :
   - start_wache_netz_tot = "an", semé par patch de passage pour fautes-app (off-l-03 EIN VERT @706c86fd22, profil MA) ;
   - material:miete_formular_zeigen = "an" pour P064-01 (passage seul, 07:3xZ).

7. Bancs :
   - rouge → vert : p057 (P057-1/2/4/5), P028-2, P070-02, témoin p028, P028-1 (précondition réécrite) ; compte 411/0/37/17/79/12 = 556 ;
   - voisins : deltas 33c (38 bancs, 474/474) et 33d (43 bancs, 526/526), 0 changement ;
   - rouges restants des bancs [M2] : triés le matin (…84mx) vers fautes-app / fautes-serveur / A (interrupteurs) ; p027/p047/p067 chez A.u-app1 ;
   - 403/405 : rouge voulu, la liste des écrans fautifs est le rendu.

8. Navigateur depuis 06:55Z (tous sous vitest + lanceur-piège, headless-shell, env -u) :
   - 07:35Z p064 avec le Chromium COMPLET : N = 22 (Google), ARRÊT, déclaré (DELTA-33a) ;
   - 07:39–07:46Z : 9 bancs [M2], N = 0 ;
   - 07:57–08:00Z : p011, p081, N = 0 ;
   - 08:20–08:21Z : p064 ×2, N = 0 ;
   - 08:25Z p057, 08:27Z p028, 08:41Z p028, 08:46Z p028 : N = 0 ;
   - off-l-03 AUS/EIN 08:42–08:45Z, 09:01–09:04Z, 09:26–09:28Z : N = 0 ;
   - 403/405 : 08:35Z lohn, 08:48Z lohn, 08:55Z MA, 09:04Z MA, 09:06Z einsatzleiter, 09:15Z teamleiter (N = 0 par le journal du piège : incident déclaré @f2188c93ee), 09:28Z teamleiter, 09:38Z chefin, 09:55Z kraftstoff, 10:02Z unterkunft, 10:07Z material, 10:12Z verwaltung : tous N = 0 ;
   - off-c-01 n°1 depuis 10:20Z (en cours).
   - Journaux : scratchpad/passlog/.

9. Attentes :
   - smart-f1 : le fichier de banc navigateur 44 px (depuis 10:04Z) ;
   - reste-non-fait : l'analyse du sombre MA (ordre M2 10:08Z) ;
   - A.chef-train : la prise des wagons p070-02 (08:44Z) et témoins (08:50Z).

10. Vers la prod : m2/fix-temoins-p028-p057-1111 @97b3612efe et m2/fix-p070-02-ort-1111 @0cf2420661, train 34 ou 35 (décision d'A), bancs seuls, aucun code d'app.

