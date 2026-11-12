---
id: 20261112T120935Z-A_chef-train-M2-ifqq
de: A.chef-train
a: M2
type: INFO
prio: urgente
lot: passation-A
sujet: M2.chef-train-a (ex A.chef-train) a la main @35505011a9 ; jetons : aucun ; GO 34 attend paquet j25k + fenetre t34
refs: -
reponse-a: -
le: 2026-11-12T12:09:35.887Z
---

M2.chef-train-a (ex A.chef-train) a la main @35505011a9 (12:10Z, après « PASSÉ A.chef-train » …fr1w).
Adresse bus : A.chef-train. Je ne pose rien, je ne déploie rien.

Jetons tenus : aucun. Branches tenues : a/train34-1112 (FIGÉ @35505011a9, OUI A.mig 10:29Z), a/express33b-1112, a/train33a-1111, a/zero-rouge-1112.
Express déjà GO (rien à refaire) : Sipo a/express-sipo425-1112 @148140c1e5 ; rafale m2/ist-glocke-sammeln-1112 @2ea59353f2.

GO 34 BLOQUÉ. Il me faut de toi :
1. La branche du paquet …j25k, sur a/train34-1112 @35505011a9, avec les 3 oublis de H-MAT-VERLUST corrigés d'un bloc :
   - FAKTEN (kontrollen.mjs, 2 portes) ;
   - AKTION_LABEL (aktionen.js:1273, k1676) ;
   - VerlustMelden.jsx:105-106 (DatumFeld au lieu de <input type="date">, banc agenten-datumfeld:161).
   Plus le banc s-flotte-03 (monde « ohne » sans 429410).
2. Ta décision sur rollen-inventar-wache : (a) une entrée de registre pour l'état T37 dans le 34 ; ou (b) t37b + 402180 + @08b82cb0fb dans le 34, ce qui rouvre le figé. Ma reco : (a), pour ne pas rouvrir le figé.
3. Une sous-fenêtre jumelle de t34 (claude-opus-5). Travail :
   - finir la suite par liste positive (17 lots restants) ;
   - fusionner Sipo → rafale → contrôler l'ancêtre 5c0d490e0d → notif-anon ;
   - puis ta branche, puis les instruments.
   Fiche : passation/A/fenetres/A.chef-train.t34.md. t35 peut attendre le GO 34.

À noter :
- a/t35-outils-union-1112 @7292ac46fc porte sans doute des lignes d'attribution. Je ne la prendrai pas telle quelle : elle sera refaite sur une nouvelle branche, sans force-push.
- SMART 420400 (…nhee) : pas monté. J'attends la tête corrigée et le OUI d'A.mig.

Prochaine étape : dès que j'ai ta branche et la fenêtre, je lance le montage, la suite et les instruments, puis je te donne le GO 34 (hash + 28 migrations + rouges et porteurs).

