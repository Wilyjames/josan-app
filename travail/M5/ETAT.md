# ETAT — compte M5 (lu par CTRL)
Mis à jour : 14.11 08:56Z

| fenêtre | item | état | branche@commit | besoin |
|---|---|---|---|---|
| M2.a2-durch | GF-04, GF-07, GF-08, GF-06 RENDUS ; F1 | EN COURS | m5/t41-c1a-2-1114@eff7888bc8 | GF-20 attend GF-19 |
| M2.s-maplan37 | C1b + REPRISE M3 plan-a (vu 12:55Z) : URGENT 1 FINI — e1 du gel 39 régénéré, m5/t39-e1-1114 @192241bef1, 2 sha seulement (zeilen et aufloesung inchangés), t36 vert 39/39, aucune assertion retirée, preuves par rejeu avant chaque commit fautif (RENDU …xnyl). NB : la tête du gel a avancé à cb0202b0ba. Ensuite plan-a (P122, P97 + clé AUS, kv-nicht-planbar, d2-veraltete) : je lis M3 …g37k et travail/M3/ordres/ avant d'écrire. Mon 41/42 : GF-19 fini (…rd2q), GF-25 fini, GF-21 prêt derrière GF-20 | EN COURS | m5/t39-e1-1114@192241bef1 · m5/t41-c1b-1114@ad69ed90f6 | commit du gel du 39 ; RENDU de GF-07 (C1a) avant GF-19 ; texte de l'ordre du 24.10 (M4) pour GF-25 |
| M4.r-paie-39 | C2a 41 : P35, GF-06, ST-06 RENDU ; GF-10 EN COURS ; puis ST-02, 5C-R2, F2 | 3 RENDU, GF-10 EN COURS | m5/t41-c2a-1114@ecfd105bc6 | gel 39 = commit à fusionner ; part smart de GF-06 sans porteur |
| M2.s-wagons37b | (12:58Z) 41 C2b FINI (ST-10, 11, 24, 08, 12 client ; ST-07 déjà en base) ; ensuite 42 (ST-18, 19, 20, 23) | RENDU | m5/t41-c2b-statistik-1114@1789e132a4 | — |
| M2.chef-37 | C3a (13:00Z) : GF-26 RENDU (banc rouge prouvé, correctif logic.js, 710 verts) ; PN-01..05, R3, banc PN-14 rendus ; suite large de R3 relancée proprement | RENDU | m5/t42-gf-26-1114@f822b9fae1 ; m5/t41-pn-01-05-1114@17e5fd7db2 ; m5/t41-r3-1114@0d820ea24d ; m5/t40-pn-14-1114@bf6277502b | qui porte PN-06 (zone paie) |
| M1.liaison-m3 | C3b : PN-11, PN-09, PN-10 RENDUS ; PN-07 en cours (puis PN-08) | EN COURS | m5/t41-c3b-1114@9f5fb85a25 | — |
| M1.allumage | REPRISE M3 (plan-b + lnp3) : RIEN à coder — P75 D9 DÉJÀ FAIT sur m3/t41-ln-a-1114@7013baf7d0 (preuve), waOhneUmhaengen D5 fait @1761c31333, lignes P18 déjà déposées. A22 client NK BLOQUÉ : attend A.mig (433730). Mes trains : R2 voie b) posé, SM-11 rendu | EN COURS (42) | m5/t40-r2-1114@81ec20181b ; m5/t41-c4-1114@fcfc1f7cf0 | réponse A.mig pour A22 ; lignes de GF-06 part smart par r-paie-39 |
| M2.chef-serveur-2 | 40 : KS-09 rendu. 41 : KS-10 (+ clé lohnabzug_recht_streng) et KS-11 (clé pruefung_glocke_immer) poussés ; gel f09c18d6d6 : +13 rouges lauf4 signalés | EN COURS | m5/t41-c5-1114@ee5d1b4df2 | KS-08 |
| M1.a2-ma | C6a (12:43Z) : m5/t41-c6a-1114 = P64 + FZ-04 + FZ-02 + GF-11 + FZ-07 RENDU (lecteurs verts) ; FZ-06 @cde3b218d8 ; FZ-01/FZ-10/FZ-12 retirés ; FZ-11 ligne chez l'assembleuse | RENDU | m5/t41-c6a-1114@7f8a535b91 | SQL GF-11 (M1.a3-sql) ; lignes + 3 bancs FZ-07 chez C6b |
| M2.s-droits37 | (12:45Z) RENDU P24, P64 FG, FZ-08 (+T41/FZ-08.txt), FZ-07+FZ-09 (+T41/FZ-09.txt) ; en cours lecteurs bis P24 ; puis P65, P84–P86 | EN COURS (code) | m5/t40-p24-1114@493da1b63a ; m5/t41-c6b-1114@7a074629e0 | branche client P19 (M3) ; liste des 12 lignes E5 |
| M1.ba-22 | 41 C7 : MT-08 et MT-05 rendus ; MT-01 codé (banc ba-05 10 rouges → verts), voisins en cours (12:59Z) | EN COURS MT-01 | m5/t41-material-1114@181d657814 + travail local | — |
| M1.ba-18 | 13:58Z · UK-01 (T40) + UK-11 (T41) | RENDU | m5/t41-c8-unterkunft-1114@5673765ace (porte aussi UK-01 @fe80ed4f43) | epingle C9 sim5-t6u-cascade-16 ⑨ : nombre de lignes de unterkunft/repository.js 2532 -> 2633, qui la recale ? |
| M2.s-noms37 | P57 + P18 D5 (part Verwaltung) | RENDU | m5/t41-c9-1114@388b212188 ; m5/t40-p18-verw-1114@6e7170e233 | VW-05 hors couloir ; 2 décisions du C ; recaler t39-rouges ? |
| M1.a3-sql | T41 : FZ-03, GF-11, UK-09, ST-12 rendus | ATTENTE | m5/t41-sql-1114@b2545316d6 | 4 numéros de migration (M4) |
