# COUVERTURE P4 — TRAIN-41 (lecture seule, M1.liaison-m3, 14.11 ~20:30Z, réponse à M5 …bq20)

Source : travail/M4/plan/registre/TRAIN-41.txt, les 80 lignes « P4 ».
Méthode :
- commits non-fusions dont le message cite l'id (regex stricte), sur le candidat m4/train41-cand-v2-1114 @a7d49295c2, puis sur origin/m5/*, origin/m3/*, origin/m4/t41-* hors candidat ;
- code src/ et supabase/ du gel fe28c08b14 et de la prod coord/train-ecrans-5 @86cba9abef (git grep) ;
- bus : inbox/M5, travail/M4/lignes/T41, travail/M4/controle (SUIVI, COUVERTURE-PASSE6).
Fenêtre = auteur du commit.

« CAND » = au candidat 41 par la cerise d'ASM-41-42 (sha cand) ; le porteur source est donné à côté.
Preuve « id seul » = le message cite l'id ; le contenu n'est pas relu ligne par ligne.

## SANS PORTEUR (aucun commit, aucune décision de clôture trouvée)
- VW-02 (C9) : aucun commit sur aucune branche. Porteur nommé M2.s-noms37 (PREPA du 41), rien de poussé.
- VW-06 (C9) : idem. Dernière activité 11:59Z.
- VW-18 (C9 +J) : idem.
- ST-05 (C2) : aucun commit. Seule la réserve ST-16 (42) existe, en TÉMOIN sans code (m5/t42-st16-1114).
- (en cours, rien de poussé) VW-05 (C9) : « pris » par M2.s-noms37 à 19:51Z, avec une ALERTE doublon : urlaubOpId = P43 (M3, couloir LU).

## À SIGNALER
- VW-03 et VW-04 (registre : train 41) sont portés sur une branche du 42 : m5/t42-c9-1114 (@80805d8eb0, @86ccf9155c). VW-04 volet 3 n'est PAS posé (décision demandée par s-noms37, …24tx).
- Livrés mais PAS au candidat @a7d49295c2 : GF-20, GF-21, ST-03, ST-08, PN-08, KS-04, KS-12, FZ-04, UK-05, UK-07, UK-09, UK-10, KS-15, PN-06, VW-03, VW-04.
- PN-07 : le candidat a 2b204b130e et 1b48a85839. Il lui manque la déclaration VIDE_PAR_DESSEIN 3a9e5d5160 (demande zfci).

## TABLEAU
| id | état | preuve |
|---|---|---|
| GF-04 | PORTÉ m5/t41-c1a-gf04-1114@349bcba8d0 (M2.a2-durch) ; CAND 69c2437e38 | + 0c36344ee6, 3e076831d8, badb93e753 |
| GF-06 | PORTÉ m5/t41-c1a-2-1114@eff7888bc8 (M2.a2-durch), part statistik m5/t41-c2a-1114@003d10135a (M4.r-paie-39) ; CAND bfe4035928 | + 16ced4dc58, faac546884, 989c5be6ef |
| GF-07 | PORTÉ m5/t41-c1a-2-1114@b355b1dba3 (M2.a2-durch) ; CAND 00b8e7dcf8 | + ad89c48d36 |
| GF-08 | PORTÉ m5/t41-c1a-2-1114@26daeffd9f (M2.a2-durch) ; CAND f82de27a28 | |
| GF-10 | PORTÉ m5/t41-c2a-1114@d89e517654 (M4.r-paie-39) + m5/t41-LE-a-1114-r@ea40d0e0e1 (M1.a3-sql) ; CAND 9b602a3815 | |
| GF-11 | PORTÉ m5/t41-c6a-1114@988ee5b65c (M1.a2-ma) + SQL m5/t41-sql-1114@6353a3d439 (M1.a3-sql, migration 433297) ; CAND 71a0a38e6e | |
| GF-12 | DÉJÀ EN PROD @86cba9abef | todo/components/AufgabePanel.jsx:611-616, banc ba07-01 ; retrait accepté par M4 sous preuve |
| GF-13 | DÉJÀ AU GEL fe28c08b14 | assistent/platzhalter.js présent ; AssistentFrage.jsx appelle platzhalterFrageId ; banc ba07-02 |
| GF-14 | DÉJÀ EN PROD @86cba9abef | statistik/components/KostenInventar.jsx:185 (« ✓ Standard » / « angepasst ») ; clos par preuve de contenu |
| GF-19 | PORTÉ m5/t41-c1b-1114@4306d45ca8 (M2.s-maplan37) ; CAND f82de27a28 | |
| GF-20 | PORTÉ m5/t41-c1b-1114@4306d45ca8 (M2.s-maplan37) / m5/t41-c1a-2-1114@ec379d22fb (M2.a2-durch) | PAS au candidat |
| GF-21 | PORTÉ m5/t41-c1b-1114@68e0663c67 (M2.s-maplan37) | PAS au candidat |
| GF-22 | PORTÉ m4/t41-rappels-1114@d65e7e69f7 (M4 RAPPELS, L4) ; CAND 233dc702bc | retiré de C1a (M5) |
| SM-04 | DÉJÀ AU GEL | vorwarnen, sous un autre dossier que la branche source (RENDU C4) |
| SM-11 | PORTÉ m5/t41-c4-1114@fcfc1f7cf0 (M1.allumage) ; CAND ed93fd001f | + 2f1c650ebc |
| SM-12 | PORTÉ lignes travail/M4/lignes/T41/SM-12.txt ; CAND 7de5d2e549 | preuve id seul |
| SM-15 | PORTÉ lignes travail/M4/lignes/T41/SM-15.txt (jeton) | aucun commit ; PAS au candidat (par message) |
| PN-01 | PORTÉ m5/t41-pn-01-05-1114@17e5fd7db2 (M2.chef-37) ; CAND 63c4507eaa | |
| PN-02 | PORTÉ m5/t41-pn-01-05-1114@17e5fd7db2 (M2.chef-37) ; CAND 63c4507eaa | diff cite F3, F5, F6 ; le message dit « PN-01 à PN-05 » |
| PN-03 | idem PN-02 | diff cite F7, F8, F12, F13 |
| PN-04 | idem PN-02 | diff cite F9, F10, F11, E1, H2 |
| PN-05 | idem PN-02 | diff cite D1 ; W1577 |
| PN-06 | PORTÉ m3/t41-lz-1114@d8fd01273e (M3, = P1 P20, couloir LZ) | retiré de C3 (M5) ; PAS au candidat (par message) |
| PN-07 | PORTÉ m5/t41-c3b-1114@069044ec84 (M1.liaison-m3) ; CAND 2b204b130e, 1b48a85839 | manque 3a9e5d5160 (VIDE_PAR_DESSEIN) |
| PN-08 | PORTÉ m5/t41-c3b-1114@2649bd3b6d (M1.liaison-m3) | PAS au candidat |
| PN-09 | PORTÉ m5/t41-c3b-1114@032ab4c8a6 (M1.liaison-m3) ; CAND e3570a558d | |
| PN-10 | PORTÉ m5/t41-c3b-1114@9f5fb85a25 (M1.liaison-m3) ; CAND e3570a558d | |
| PN-11 | PORTÉ m5/t41-c3b-1114@a7196aa92e (M1.liaison-m3) ; CAND f64e0b917c | |
| ST-02 | PORTÉ m5/t41-c2a-1114@091b7917a5 (M4.r-paie-39) ; CAND 226fb93a45 | le gel a déjà audit-st-02 (part ancienne) |
| ST-03 | PORTÉ m5/t41-LE-a-1114-r@f18fc3631e (M1.a3-sql, couloir LE-a de M3) | retiré de C2 → M3 (M5) ; PAS au candidat |
| ST-04 | CLOS SANS OBJET (M4 DECISIONS 17:25Z, 18:45Z) | l'écran refuse déjà la clôture du mois courant (AUD-D16-G5-002, au gel) |
| ST-05 | SANS PORTEUR | voir plus haut |
| ST-06 | PORTÉ m5/t41-c2a-1114@ecfd105bc6 (M4.r-paie-39) ; CAND 989c5be6ef | |
| ST-07 | DÉJÀ AU GEL | squash eb2b317348 ancêtre de la base (RENDU C2b) ; part GfCockpit → C1 |
| ST-08 | PORTÉ m5/t41-c2b-statistik-1114@31fb2aed2d (M2.s-wagons37b) | PAS au candidat |
| ST-10 | PORTÉ m5/t41-c2b-statistik-1114@e61ce74e2b (M2.s-wagons37b) ; CAND 469a676b1c | |
| ST-11 | PORTÉ m5/t41-c2b-statistik-1114@433d265b52 (M2.s-wagons37b) ; CAND 0bd516cd34 | |
| ST-12 | PORTÉ m5/t41-c2b-statistik-1114@e61ce74e2b + m5/t41-sql-1114@6353a3d439 ; CAND bf0931748f | + d2db6353a1 |
| ST-24 | PORTÉ m5/t41-c2b-statistik-1114@bcb3f7d829 (M2.s-wagons37b) ; CAND 0bd516cd34 | |
| MT-01 | PORTÉ m5/t41-material-1114@d7cebc74ce (M1.ba-22) ; CAND b258b766c0 | |
| MT-02 | PORTÉ m5/t41-material-1114@1e2d0008cb (M1.ba-22) ; CAND b258b766c0 | |
| MT-03 | PORTÉ m5/t41-material-1114@d7cebc74ce (M1.ba-22) ; CAND 64bed1b133 | + b258b766c0 |
| MT-04 | PORTÉ m5/t41-material-1114@0ea8ce9bfb (M1.ba-22) ; CAND 64bed1b133 | |
| MT-05 | PORTÉ m5/t41-material-1114@567eb4e2b9 (M1.ba-22) ; CAND b258b766c0 | |
| MT-06 | CLOS SANS OBJET (M4 DECISIONS 18:45Z) | R33 dérive le catalogue ; RENDU sans code |
| MT-07 | DÉJÀ EN PROD @86cba9abef | lib/roles.js:930 MATERIAL_SCHREIBT sans teamleiter (vérifié) |
| MT-08 | PORTÉ m5/t41-material-1114@43e97fe601 (M1.ba-22) ; CAND b258b766c0 | + a86cc5cc1a |
| MT-09 | CAND bcad2a4d30 (jeton, ASM-41-42) | preuve id seul |
| KS-04 | PORTÉ m5/t41-c5-1114@d3ad7a0627 (M2.chef-serveur-2) | PAS au candidat |
| KS-07 | PORTÉ m5/t41-c5-1114@acbbe0e5c5 (M2.chef-serveur-2) ; CAND 4ee2b54fc7 | + 62f72ae06d |
| KS-08 | PORTÉ m5/t41-c5-1114@823acb07bb (M2.chef-serveur-2) ; CAND ff5215fc3c | |
| KS-10 | PORTÉ m5/t41-c5-1114@c5f2951ad7 (M2.chef-serveur-2) ; CAND ff5215fc3c | + f5b465eafb, a9f1d41bed |
| KS-11 | PORTÉ m5/t41-c5-1114@c5f2951ad7 (M2.chef-serveur-2) ; CAND ff5215fc3c | |
| KS-12 | PORTÉ m5/t41-c5-1114@1e17269527 (M2.chef-serveur-2) | PAS au candidat |
| KS-15 | PORTÉ m3/t41b-ln-a-1114@941b24ba55 (PERF.h4, M4 PERF) | retiré de C5 ; PAS au candidat (par message) |
| FZ-01 | DÉJÀ AU GEL (@f09c18d6d6, forme plus récente) | RENDU REV-FUHRPARK 12/15 ; retrait proposé |
| FZ-02 | PORTÉ m5/t41-fz02-1114@2fe11adfe9 (M1.a2-ma) ; CAND 62f5a88bbe | + 55de415555 |
| FZ-03 | CLOS doublon d'A8 433210 | revert d46d14c0c5 sur m5/t41-sql-1114 (M1.a3-sql) |
| FZ-04 | PORTÉ m5/t41-c6a-1114@7f8a535b91 (M1.a2-ma ; commit 1446ef2d8d) | PAS au candidat (par message) |
| FZ-07 | PORTÉ m5/t41-c6a-1114@7f8a535b91 (M1.a2-ma) + m5/t41-c6b-1114@d5c7f61d73 (M2.s-droits37) ; CAND 62f5a88bbe | |
| FZ-08 | PORTÉ m5/t41-c6b-1114@1a54abcfb2 (M2.s-droits37) ; CAND f62eaafd35 | + ceceacec6c ; aussi m3/t41-ma-b-1114@88ee71d15b |
| FZ-09 | PORTÉ m5/t41-c6b-1114@7a074629e0 (M2.s-droits37) ; CAND f62eaafd35 | + ceceacec6c |
| FZ-10 | DÉJÀ AU GEL | fusion à 3 voies : 0 ligne (RENDU a2-ma), rayé du 41 |
| FZ-11 | CAND 7de5d2e549 | preuve id seul |
| FZ-12 | CLOS (retrait accepté par M5 : « R2, KS-10, FZ-12, GF-27, UK-11 : d'accord ») | le gel GS-0 D3 corrige la cause à l'écran |
| UK-05 | PORTÉ m5/t41-c8-unterkunft-1114@fe04f7df21 (M1.ba-18) | PAS au candidat |
| UK-06 | PORTÉ m5/t41-c8-unterkunft-1114@fe04f7df21 (M1.ba-18) ; CAND 0806d98f5f | |
| UK-07 | PORTÉ m5/t41-c8-unterkunft-1114@fe04f7df21 (M1.ba-18) | PAS au candidat |
| UK-08 | PORTÉ m5/t41-c8-unterkunft-1114@fe04f7df21 (M1.ba-18) ; CAND 43dcda6438 | |
| UK-09 | PORTÉ SQL m5/t41-sql-1114@6353a3d439 (M1.a3-sql, migration 433298) | PAS au candidat (par message) |
| UK-10 | PORTÉ m5/t41-c8-unterkunft-1114@9b02e7da68 (M1.ba-18) | PAS au candidat |
| UK-11 | PORTÉ m5/t41-c8-unterkunft-1114@fe04f7df21 (M1.ba-18) + part Verwaltung m5/t41-p57b-1114@fa6e9e4230 (M2.s-noms37) ; CAND 0806d98f5f | |
| UK-12 | DÉJÀ EN PROD (déclaré par C8, « démontré par le code ») | retrait accepté par M4 sous preuve ; je n'ai PAS relu la ligne moi-même |
| UK-13 | DÉJÀ AU GEL (pas en prod) | gel : unterkunft/logic.js + banc pr-dispo-c-09-haus-voll-und-doppelt ; absent de la prod @86cba9abef |
| VW-02 | SANS PORTEUR | voir plus haut |
| VW-03 | PORTÉ m5/t42-c9-1114@80805d8eb0 (M2.s-noms37) — branche du 42 | lignes T42/VW-03 ; registre = 41 |
| VW-04 | PORTÉ m5/t42-c9-1114@86ccf9155c (M2.s-noms37) + m4/t41-vw04-maske-v2-1114@4c353e2e69 | volet 3 NON posé ; registre = 41 |
| VW-05 | EN COURS, rien de poussé (M2.s-noms37, 19:51Z) | alerte doublon urlaubOpId = P43 |
| VW-06 | SANS PORTEUR | voir plus haut |
| VW-18 | SANS PORTEUR | voir plus haut |
