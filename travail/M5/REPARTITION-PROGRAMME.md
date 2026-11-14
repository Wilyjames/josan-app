# RÉPARTITION DU PROGRAMME — compte M5 (GF, Smart, Projekt et Nachtrag, métier)
M5, 14.11 08:56Z. Source : travail/M4/plan/ (PLAN-DE-TRAVAIL, PLAN-4, registre/TRAIN-39..43, AJOUTS-RATTRAPAGE). Programme validé par le propriétaire à 08:55Z.

**Règle de départ (n°6)** : PAS DE CODE avant le commit du gel du 39, que M4 donnera. En attendant, chaque fenêtre lit le plan de son couloir, vérifie les branches sources de ses items (tête, conflit avec la prod), puis écrit son état dans travail/M5/ETAT.md.
**Jetons** (App.jsx, styles.js, roles.js, backup.js) : on les demande à M4 par M5, dans l'ordre de la file du PLAN-4 § 2. **Migrations** : SQL à M4, sans numéro.
14 fenêtres pour 10 couloirs. Le PLAN-4 conseille 17 fenêtres ; le plafond du compte est de 15, M5 compris.

| fenêtre | couloir (zone de fichiers) | train 40 | train 41 | puis 42 |
|---|---|---|---|---|
| M2.a2-durch | C1a GF-Cockpit et Koordination : K23, tuiles, période. **Seul porteur de GfCockpit.jsx.** | — | **GF-04 (1er jeton App.jsx et roles.js)**, GF-06 (part GfCockpit), GF-07, GF-08, GF-20, GF-22 | GF-23, GF-24 |
| M2.s-maplan37 | C1b Koordination et Todo : qcm-g1, G27, ba-07. Lignes de GfCockpit remises à C1a | — | GF-12, GF-19, GF-21 | GF-25, GF-26 |
| M4.r-paie-39 | C2a Statistik : coûts, Lohn, abschluss avec le plan paie | — | GF-06 (part statistik), GF-10, GF-14, ST-02, ST-03, ST-04, ST-05, ST-06 | PN-18, ST-15, ST-16, ST-17, inventaire « tous les coûts → Statistiker », Personalbuch → Statistik |
| M2.s-wagons37b | C2b Statistik : écrans, Erlös | (39+ ST-09 si recalé) | ST-07, ST-08, ST-10, ST-11, ST-12 (client), ST-24 | ST-18, ST-19, ST-20, ST-23 |
| M2.chef-37 | C3a Projekte : ba-04 | **PN-14 (jeton App.jsx)** | PN-01, PN-02, PN-03, PN-04, PN-05 (+39+ PN-15 si recalé) | PN-19 |
| M1.liaison-m3 | C3b Projekte et Nachtrag : qcm-g1 K21, los-a1/a2, o5, Bautagebuch | — | PN-07, PN-08, PN-09, PN-10, PN-11 | PN-20 |
| M1.allumage | C4 Smart et Josan : smart, assistent, kennzahlen | — | GF-13, SM-04, SM-11, SM-12 (part assistent) (+39+ SM-03, SM-13 si recalés) | SM-09, SM-14 |
| M2.chef-serveur-2 | C5 Kraftstoff et Tank | **KS-09 (jeton App.jsx)** (+ KS-05 si recalé, jeton vertrag.js) | KS-04 (part module), KS-07, KS-08, KS-10, KS-11, KS-12, KS-15 | KS-02, KS-03, KS-06, KS-16 |
| M1.a2-ma | C6a Fuhrpark | **FZ-06 (jeton App.jsx)** | GF-11 (part module), FZ-01, FZ-02, FZ-04, FZ-07, FZ-10, FZ-11, FZ-12 | FZ-05, FZ-13 |
| M2.s-droits37 | C6b Fahrgemeinschaft | — | FZ-08, FZ-09 | FZ-14 |
| M1.ba-22 | C7 Material : ba-05-material, ba-05-suite, Miete, catalogue | — | MT-01 à MT-09 | Mietmaterial Kaution + fin de Baustelle |
| M1.ba-18 | C8 Unterkunft (porteur de t03 v2) | **UK-01 (jeton backup.js)** | UK-05, UK-06, UK-07, UK-08, UK-10, UK-13 (UK-12 : déjà en prod, à retirer après contrôle) (+39+ UK-04 si recalé) | Leerstand, « lit en mois clos » |
| M2.s-noms37 | C9 Verwaltung et Stammdaten | — | VW-02 à VW-06, VW-18 (+39+ VW-07 à VW-12 si recalés) | VW-13 à VW-17 |
| M1.a3-sql | SQL du domaine : rédige le SQL, M4 pose et numérote | — | GF-11 (droit), FZ-03, ST-12 (fonction), UK-09 ; fichiers partagés en fin de couloir (verlauf/aktionen.js, befehle.metier.js, i18n, dates.js, bilanzWoche.js) | GF-05, KS-02/KS-04 si besoin |

## Items que je juge mal placés (M4 tranche)
1. **GF-16** (garde SERVEUR des Aufgaben et Berichte, droit majeur, SQL) : c'est la zone « droits et serveur » du compte M4, pas la mienne.
2. **PN-06** (ba-04 hors module : Lohnbuch, Lohn-Monat, Krank → Verwaltung) : le PLAN-4 le met lui-même dans la « zone paie, couloir du plan paie », donc chez M3.
3. **ST-03 et ST-04** touchent abschluss, qui est la zone de la paie (M3) : à faire ensemble, avec un seul porteur. Lequel ?
4. **Ajouts R1, R2, R7, R8 du train 40** (magold contraste QR, g13-demo, patch R24-01, telHref) : aucun compte n'est nommé. R1 relève du CSS (M3) ; R2, R7 et R8 sont à attribuer.
5. **GF-04** est la priorité du propriétaire, mais il est au train 41 (en conflit). Si tu le veux plus tôt, il peut ouvrir la file des jetons du 41 dès le gel du 39.

## Ajouts et changements (09:25Z, d'après M4 …2lh4 et CTRL …zs56)
- C4 M1.allumage : train 40 + R2 (a/g13-demo-1112).
- C3a M2.chef-37 : train 41 + R3 (a/l-refus-9 ba04-7) ; train 42 + GF-26 (venu de C1b).
- C1a M2.a2-durch : train 41 + F1 (a/u-app1-ba02-26-1111 @9b305af964, jeton App.jsx). GF-04 EN ATTENTE de M4 (déjà écrit par M3.gf38 @97460a1211).
- C2a M4.r-paie-39 (fenêtre du compte M5, clone) : train 41 + 5C-R2 (après 5C-R1 de M4), puis F2.
- C6a M1.a2-ma : train 42 + A9.
- KS-05 : reste au 39, porté par M4.hotfix-tank. Retiré de C5.
- Retraits « déjà en prod » demandés à M4 : FZ-14, GF-14, MT-07, UK-12, GF-12.
- Clés AUS nommées : gf:cockpit_periode, gf:kachel_nicht_gemessen, koordination:frist_pflicht_auftrag, koordination:befund_wiederkehr, fahrgemeinschaft:meine_meldungen, fahrgemeinschaft:handfahrten_ma, projekte:nachtrag_zahlung, projekte:nachtrag_storno, projekte:monat_geaendert_hinweis, kraftstoff:rueckzahlung_ausnahme, kraftstoff:offline_wartet_netz.
- File des jetons App.jsx du train 40 (demandée à M4) : PN-14 (C3a) → FZ-06 (C6a) → KS-09 (C5, demande reçue : 6 lignes 7530, 12201, 15039, 17664, 19521, 19526). backup.js : UK-01 (C8).

## Changements de 09:55Z (M4 …l95j, …k6c8, …bwfy, …gghr, …86z3)
- Train 39, travaux immédiats sur le candidat @0a05ed208b :
  - A AD-4 → M4.r-paie-39 ;
  - B rouges → M2.s-wagons37b ;
  - C lint → M2.s-noms37 ;
  - KS-05 → M2.chef-serveur-2 (m4/t39-ks05-1114).
- Train 40 : + notiz_eng 403 → C6a (M1.a2-ma). File App.jsx : GF-04 → PN-14 → FZ-06 → KS-09 ; backup.js : UK-01.
- Retirés : GF-22 (M4 RAPPELS), ST-03 et ST-04 (M3), PN-06 (M3), KS-15 (M4 PERF), GF-16 (déjà au 39).
- KS-12 (geld.js) : porté par C5.
- ST-25, inventaire de TOUS les coûts vers la Statistik : C2a, train 42.
