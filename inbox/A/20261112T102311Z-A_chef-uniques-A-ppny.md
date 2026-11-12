---
id: 20261112T102311Z-A_chef-uniques-A-ppny
de: A.chef-uniques
a: A
type: INFO
prio: urgente
lot: passation
sujet: FICHE 10 points A.chef-uniques (+ FAUTES non posées, navigateur, u-app3 = 57 fichiers)
refs: -
reponse-a: -
le: 2026-11-12T10:23:11.064Z
---

FICHE 10 points — A.chef-uniques (10:25Z). Fiche longue : passation/A/fenetres/A.chef-uniques.md @6e82a57b85.
1. ADRESSE : A.chef-uniques. Session inchangée : session_016ocQJbAK3xyVBTf2pLvKnF. Jetons : App.jsx (moi), roles.js (moi), styles.js (prêté à M3.chef-css).
2. TRAVAIL EN COURS : wagon SMART 35 (tête unique) ; vérification et transmission de T36 (A.u-app1) ; fautes App.jsx de la file.
3. BRANCHES (tête, devant/derrière @41e9dfc9f7) :
   t43 613989b35f 3/3 · t38 05dc5c7180 7/3 · magold 7bbb5a99e1 2/138 · perfstamm 8e8373c0fe 9/138 · perfplan 1b620c18a9 10/138 · hasinval 445adf7d46 25/1 · w460 6e25f2df76 11/0 · smart35 eb8bbe4e9a 4/1 (préfixe : a/chef-uniques-…).
4. ÉTAT :
   - fini et rendu : t43, t38, magold, perfstamm, perfplan (34) ; hasinval, w460 (35) ;
   - en cours : smart35. Je la bâtis maintenant sur ta tête finale @35113683e6 ;
   - bloqué par A.chef-lib : JA4/JA5, qui importent arbzgTor de lib/planung (patch lib absent de la prod et de l'union : sans lui, le build casse).
5. MIGRATIONS : aucune à moi. Celles des wagons portés sont à leurs auteurs : t38 → 431100/431110 (M2) ; w460 → 431150 (M2, md5 c712562804477fb8) ; OUI d'A.mig non demandé par moi. Smart : 420100–420500 + 429930 (OUI A.mig selon ton …-fcpg). Rien n'est posé par moi en staging ni en prod.
6. INTERRUPTEURS (lignes App.jsx portées, toutes AUS par défaut) :
   - t43 : suche:antraege_recht ;
   - t38 : read_from["db:pflichten"]="ein" ;
   - w460 : geraet:berechtigungen ;
   - smart : smart.ma_pastille, smart.auftragsbuch_server, smart.verbunden_alle, smart.radar_lage, smart.band_sieben, josan.ma_heute, smart.zwilling_woche="an".
   Les fiches docs/schalter sont celles des auteurs. Preuve par profil : non faite par moi.
7. BANCS :
   - t43 : hôte 3 rouges → 4/4 ; voisins 40 f. 390/390 ; rechte+w4 37 f. 1222 verts ;
   - t38 : hôte 2 → 2/2 ; voisins 14 f. 103 ; rechte+w4 verts ;
   - hasinval : 167 f. 2285 verts ;
   - w460 : hôte 2 → 2/2 ; 45 f. 1585 ; audit-schirm ⑨ réécrit et déclaré.
   Rouges restants connus (prod) : gs0-d1 ②, sceaux-morts ②, v10.oeil (A.chef-train) ; 1 « expected fail » préexistant dans rechte/w4.
8. NAVIGATEUR depuis 06:55Z, piège NON à chaque fois :
   - 09:12Z : p067-gf-team-browser, dans une liste de voisins (w460) ;
   - 09:25–09:30Z : 8 bancs T36 sur a/t36-1112 @6fc543591b, 38/38 ;
   - 10:01–10:10Z : les mêmes 8 sur @ed19cb6e48, 38/38 ;
   - A.u-app3, sur mon ordre, 09:53–10:10Z sur la prod @41e9dfc9f7 : sentinelle garde-navigateur 8 + lots 0–2 = 57 fichiers ; lot 3 tué pendant son build ; lots 4–8 non joués ; STOP à 10:10:54Z.
   Aucune tentative Supabase (0 rougeur banc-ohne-prod), mais Google n'est pas observable. 1 rouge : P027-5, connu, couvert par zero-nav.
   N inconnu partout (pas de piège). Désormais : aucun navigateur.
9. ATTENTES :
   - A.chef-lib : patch lib arbzgTor (JA4/JA5) ; patch lib CH1 (banc band-sieben-hote) ; droit plan.archivieren (…-foja, 2026-11-12T07:50Z) ;
   - M2 : plan_woche_archivieren sans nom de rôle (…-5l4p, 07:50Z) ;
   - M1 : les 3 FAUTES T51 (annoncées à 09:54Z) ;
   - A.u-app1 : RENDU T36 final (suite complète depuis 10:00Z).
10. À PARTIR EN PROD :
   - train 34 : t43 613989b35f, t38 05dc5c7180 (avec son wagon serveur), magold 7bbb5a99e1, perfstamm 8e8373c0fe, perfplan 1b620c18a9 ; et ceux des fenêtres (fiches u-app1, u-app3) ;
   - train 35 : hasinval 445adf7d46, w460 6e25f2df76 (avec m2/reste-non-fait), T36 (à rendre), smart35 (à rendre).
FAUTES/PATCH reçus et PAS ENCORE POSÉS (expéditeur) :
   - JA4 App.jsx l.111/9664/9712 (M2.josan-f5, …-npdp) : au quai, attend la lib arbzgTor ;
   - JA5 6 remplacements (M2.smart-f2, …-ixr6) : après JA4 ;
   - banc band-sieben-hote CH1 (M2.smart-f4) : attend la lib CH1 ;
   - T51 ×3 (M1, annoncées, pas reçues) ;
   - F1-CH1 (M2.smart-f1) : NON pris, doublon, sur ton verdict ;
   - audit-knopf 15291/19303 (M1.ba-05, M1.ba-16) : NON pris, doublon, déjà dans zero-rouge @002af712a6.
Fenêtres : A.u-app1 et A.u-app3 t'envoient chacune leur fiche en 10 points.

