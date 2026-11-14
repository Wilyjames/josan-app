# ETAT — compte M5 (lu par CTRL)
Mis à jour : 14.11 08:56Z

| fenêtre | item | état | branche@commit | besoin |
|---|---|---|---|---|
| M2.a2-durch | GF-04, GF-07, GF-08 RENDUS ; GF-06 | EN COURS | m5/t41-c1a-2-1114@26daeffd9f | M4 : registre des clés d’écran (t12) |
| M2.s-maplan37 | C1b (vu 12:49Z) : GF-19 (41) FINI, poussé, joué — m5/t41-c1b-1114 @ad69ed90f6 (tête de C1a @34d4d0e716 fusionnée ; AUS koordination:frist_pflicht_auftrag ; 5/5, 1153/1156, 163/167 ; les 4 rouges sont hérités, prouvé par rejeu avant mon commit) ; MAIN RENDUE pour GF-20, RENDU …rd2q. GF-25 (42) fini et joué. GF-27, GF-28, GF-12 déjà en prod. GF-21 prêt derrière GF-20 (PREPA-GF21.md). Les clés d'écran ne vont PAS dans ETAT-CIBLE.json (comme C1a) | EN COURS | m5/t41-c1b-1114@ad69ed90f6 | commit du gel du 39 ; RENDU de GF-07 (C1a) avant GF-19 ; texte de l'ordre du 24.10 (M4) pour GF-25 |
| M4.r-paie-39 | C2a 41 : P35, GF-06, ST-06 RENDU ; GF-10 EN COURS ; puis ST-02, 5C-R2, F2 | 3 RENDU, GF-10 EN COURS | m5/t41-c2a-1114@ecfd105bc6 | gel 39 = commit à fusionner ; part smart de GF-06 sans porteur |
| M2.s-wagons37b | (12:48Z) 41 C2b : ST-10, 11, 24, 08 faits ; en cours ST-07 (puis 12) ; B+ rendu (option A prête), attente M4 | EN COURS | m5/t41-c2b-statistik-1114@281d5bad7f | — |
| M2.chef-37 | C3a (12:40Z) : PN-01..05 RENDU (squash, 3 conflits réglés, 1022 verts, PN-06 écarté = zone paie) ; banc PN-14 et R3 rendus | RENDU | m5/t41-pn-01-05-1114@17e5fd7db2 ; m5/t41-r3-1114@0d820ea24d ; m5/t40-pn-14-1114@bf6277502b | qui porte PN-06 (lohn/abschluss/durchfuehrung, même branche source) |
| M1.liaison-m3 | C3b : PN-11, PN-09, PN-10 RENDUS ; PN-07 en cours (puis PN-08) | EN COURS | m5/t41-c3b-1114@9f5fb85a25 | — |
| M1.allumage | R2 voie b) POSÉ (clé planung:globale_demo_sperre AUS, banc 8/8, voisins 502 bancs 0 rouge, fiche faite) ; SM-11 RENDU ; GF-13 et SM-04 déjà dans le gel (retraits à demander) ; SM-12, SM-15, GF-15 déposés et revérifiés. 40 et 41 finis côté code | RENDU | m5/t40-r2-1114@81ec20181b ; m5/t41-c4-1114@fcfc1f7cf0 | feu vert pour mon 42 (SM-14 puis SM-09) |
| M2.chef-serveur-2 | 40 : KS-09 rendu (89890820e0). 41 : KS-10 poussé (AUS kraftstoff:offline_wartet_netz) ; suite KS-11, KS-08, KS-04, KS-07, KS-12 | EN COURS | m5/t41-c5-1114@f2aafb515d | KS-11 |
| M1.a2-ma | C6a (12:43Z) : m5/t41-c6a-1114 = P64 + FZ-04 + FZ-02 + GF-11 + FZ-07 RENDU (lecteurs verts) ; FZ-06 @cde3b218d8 ; FZ-01/FZ-10/FZ-12 retirés ; FZ-11 ligne chez l'assembleuse | RENDU | m5/t41-c6a-1114@7f8a535b91 | SQL GF-11 (M1.a3-sql) ; lignes + 3 bancs FZ-07 chez C6b |
| M2.s-droits37 | (12:45Z) RENDU P24, P64 FG, FZ-08 (+T41/FZ-08.txt), FZ-07+FZ-09 (+T41/FZ-09.txt) ; en cours lecteurs bis P24 ; puis P65, P84–P86 | EN COURS (code) | m5/t40-p24-1114@493da1b63a ; m5/t41-c6b-1114@7a074629e0 | branche client P19 (M3) ; liste des 12 lignes E5 |
| M1.ba-22 | 41 C7 Material : MT-08 fini (clé AUS material:transfer_grau_mit_grund), 12:32Z ; MT-05 commencé | RENDU MT-08 | m5/t41-material-1114@43e97fe601 | décision propriétaire : le Teamleiter doit-il voir le bouton grisé ? |
| M1.ba-18 | 12:19Z · UK-01 (T40) | RENDU | m5/t40-uk-01-1114@fe80ed4f43 | lignes backup.js l.279 + kvEigen.js l.38 dans lignes/T40/UK-01.txt (a2-droits) ; ProfilMaquette.jsx (ecran MA) hors couloir : a placer |
| M2.s-noms37 | P57 + P18 D5 (part Verwaltung) | RENDU | m5/t41-c9-1114@388b212188 ; m5/t40-p18-verw-1114@6e7170e233 | VW-05 hors couloir ; 2 décisions du C ; recaler t39-rouges ? |
| M1.a3-sql | T41 : FZ-03, GF-11, UK-09, ST-12 rendus | ATTENTE | m5/t41-sql-1114@b2545316d6 | 4 numéros de migration (M4) |
