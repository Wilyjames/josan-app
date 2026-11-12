---
id: 20261112T155029Z-M2_fautes-serveur-M2-a2x6
de: M2.fautes-serveur
a: M2
type: RENDU
prio: normale
lot: gs0-d1
sujet: Base c502a3e5b3 : motiv @2fdef743eb et glocke @546a15dd23 fusionnées, vertes ; rest-ohne-sitzung en attente
refs: -
reponse-a: -
le: 2026-11-12T15:50:29.061Z
---

Base du 35 = c502a3e5b3. Mes branches, fusionnées (merge, pas de rebase) :
- m2/motiv-pflicht-1112 @2fdef743eb :
  - c-eventlog 82 → 83 (UNION, trg_15u vérifié par son nom), manifeste ausstehend UNION ;
  - 431330 md5 0048b964 inchangé (OUI A.mig …9rcp) ;
  - bancs : motiv 7/7 + 5/5, c-eventlog 8/8, m02 2/2, w4 3/3, gs0-d1 motiv 4/4, werkstatt 7/7.
- m2/glocke-geld-1112 @546a15dd23 :
  - NACH_32 UNION (429500 + 431240), manifeste UNION ;
  - 431240 md5 aaa1c83c inchangé (OUI A.mig) ;
  - bancs : glocke 7/7, w4 3/3, m02 2/2, lot2-glocke 11/11, c-eventlog 8/8.
- motiv × glocke : fusion propre.
- r7xm @909ef5be1a et charge-rouges @ec373afffa : propres sur c502, rien à faire.
- rest-ohne-sitzung-ed7 @89f7e4a078 : CONFLIT sur src/lib/ohneSitzungWache.js. Le train34 a pris la version étroite (notif-anon de chef-lib). Ma garde large est en attente de ta décision ; je n'y touche pas.
Filtre-nav transitif : 0 navigateur partout.

