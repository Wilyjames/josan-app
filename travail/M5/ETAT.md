# ETAT — compte M5 (lu par CTRL)
Mis à jour : 14.11 08:56Z

| fenêtre | item | état | branche@commit | besoin |
|---|---|---|---|---|
| M2.a2-durch | GF-04, GF-07, GF-08 RENDUS ; GF-06 | EN COURS | m5/t41-c1a-2-1114@26daeffd9f | M4 : registre des clés d’écran (t12) |
| M2.s-maplan37 | C1b (vu 12:40Z) : GF-25 (42) fini, poussé, joué (945 verts). GF-19 (41) ÉCRIT — main prise après le RENDU GF-07 de C1a, sa tête @34d4d0e716 fusionnée dans ma branche ; interrupteur AUS koordination:frist_pflicht_auftrag, banc 5/5, 1153/1156 sur koordination+todo (seul rouge : gf38-l6-menu, hérité et déclaré par C1a). Balayage des 167 lecteurs en cours, RENDU dès qu'il est fini. GF-21 prêt derrière GF-20 | EN COURS | m5/t41-c1b-1114 (GF-19 en cours de banc) | commit du gel du 39 ; RENDU de GF-07 (C1a) avant GF-19 ; texte de l'ordre du 24.10 (M4) pour GF-25 |
| M4.r-paie-39 | C2a 41 : P35 RENDU, GF-06 RENDU (statistik + lignes App.jsx T41/GF-06.txt) ; suite GF-10/ST-06 | P35, GF-06 RENDU ; GF-10 EN COURS | m5/t41-c2a-1114@6e8c90ba00 | gel 39 = commit à fusionner ; part smart de GF-06 sans porteur |
| M2.s-wagons37b | (12:40Z) 41 C2b : ST-10, ST-11, ST-24 faits ; en cours ST-08 (puis 07, 12) | EN COURS | m5/t41-c2b-statistik-1114@bcb3f7d829 | — |
| M2.chef-37 | C3a (12:40Z) : PN-01..05 RENDU (squash, 3 conflits réglés, 1022 verts, PN-06 écarté = zone paie) ; banc PN-14 et R3 rendus | RENDU | m5/t41-pn-01-05-1114@17e5fd7db2 ; m5/t41-r3-1114@0d820ea24d ; m5/t40-pn-14-1114@bf6277502b | qui porte PN-06 (lohn/abschluss/durchfuehrung, même branche source) |
| M1.liaison-m3 | C3b : PN-11, PN-09 RENDUS ; PN-10 en cours (puis PN-07, PN-08) | EN COURS | m5/t41-c3b-1114@032ab4c8a6 | — |
| M1.allumage | R2 RENDU (m5/t40-r2-1114@dd341f6b06). 41 en cours sur m5/t41-c4-1114 (base gel @bb2bd27e98) : GF-13 DÉJÀ DANS LE GEL (retrait à demander) ; SM-11 part assistent CODÉE, banc T-04 vert ; SM-12, SM-15, GF-15 revérifiés sur @bb2bd27e98 : les 10 numéros sont justes | EN COURS | m5/t41-c4-1114 (non poussée) | réponse sur la règle 5 de R2 ; vérifier si SM-04 est déjà dans le gel (vorwarnen.js a changé de dossier) |
| M2.chef-serveur-2 | 40 : KS-09 rendu (89890820e0). 41 : KS-10 poussé (AUS kraftstoff:offline_wartet_netz) ; suite KS-11, KS-08, KS-04, KS-07, KS-12 | EN COURS | m5/t41-c5-1114@f2aafb515d | KS-11 |
| M1.a2-ma | C6a (12:40Z) : m5/t41-c6a-1114 = P64 + FZ-04 + FZ-02 + GF-11 (clé fuhrpark:gf11_reparatur_freigabe AUS, sans SQL) RENDU ; FZ-06 @cde3b218d8 ; FZ-01/FZ-10 au gel ; FZ-12 question ; suivant FZ-07 | RENDU | m5/t41-c6a-1114@988ee5b65c | SQL GF-11 (M1.a3-sql) ; réponse FZ-12 |
| M2.s-droits37 | (12:27Z) RENDU P24 (clé entscheidungen:quelle_label AUS, 270 verts) et P64 FG (acc7f63d90) ; en cours FZ-08 puis FZ-09, FZ-07, P65, P84–P86, E5 ; P19 client attend M3 | EN COURS (code) | m5/t40-p24-1114@493da1b63a ; m5/t41-c6b-1114@ea2210790e | branche client P19 (M3) ; liste des 12 lignes E5 ; décision M4 : clé client seul dans ETAT-CIBLE ? (banc T12 dit non) |
| M1.ba-22 | 41 C7 Material : MT-08 fini (clé AUS material:transfer_grau_mit_grund), 12:32Z ; MT-05 commencé | RENDU MT-08 | m5/t41-material-1114@43e97fe601 | décision propriétaire : le Teamleiter doit-il voir le bouton grisé ? |
| M1.ba-18 | 12:19Z · UK-01 (T40) | RENDU | m5/t40-uk-01-1114@fe80ed4f43 | lignes backup.js l.279 + kvEigen.js l.38 dans lignes/T40/UK-01.txt (a2-droits) ; ProfilMaquette.jsx (ecran MA) hors couloir : a placer |
| M2.s-noms37 | P57 + P18 D5 (part Verwaltung) | RENDU | m5/t41-c9-1114@388b212188 ; m5/t40-p18-verw-1114@6e7170e233 | VW-05 hors couloir ; 2 décisions du C ; recaler t39-rouges ? |
| M1.a3-sql | T41 : FZ-03, GF-11, UK-09, ST-12 rendus | ATTENTE | m5/t41-sql-1114@b2545316d6 | 4 numéros de migration (M4) |
