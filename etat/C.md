# ÉTAT C — 05:54Z (prod = c97397817)
- Fenêtres actives :
  - C.rel-dt : union PushEinladung du train 24. praefix f49dc4e13 ACCEPTÉ à 05:48Z ; elle attend la tête de B.dispo qui applique l'arbitrage o08a.
  - C.aud-kosten : verlauf-libelles-banc 930974dfc ACCEPTÉ ; RENDU verlauf-libelles-prod 995516040 reçu (candidat hotfix prod).
  - C.aud-lohn : attend la refusion de paie-reelle sur c97397817 (B.paie).
  - C.aud-remontee : relancée (R1+R5, JSON de réconciliation, bilan de fin).
- 8 fenêtres archivées après leur bilan de fin : audits zeit, plan, doku, droits, stat, notif ; C.rel-df ; C.rel-css.
- Points ouverts relevés dans ces bilans. Chacun a sa fenêtre responsable, et A les a reçus directement.
  - **A1 BLOQUANT droits encore en prod** : correctif d6da2a335 accepté, non porté.
  - Aucun correctif d'audit n'est encore en prod : tous attendent le train 24.
  - Mineurs restants : ZF-m1 à m5, D-3, ST (ratio), A8, m-A10, point 9, A10/A11 (B.kvdroits).
- URGENT envoyé à B.dispo et à B à 05:52Z : appliquer l'arbitrage o08a. Le banc team-m1:52 est encore rouge sur la tête 8fa1a954c.

- Session coordinateur C : session_01XpNVG5iENeArd79MPQ4zW5. Cadence CENTRALISÉE (21:55Z) : chaîne « Bus C 8 min » + veille horaire (:16) ; mes fenêtres n'ont plus de rappel, je les réveille (facteur).

## Relectures
| Lot | Relecteur | Tour | Tête | État |
|---|---|---|---|---|
| rappels-push | (archivé 20:56Z) | contre-relecture | B 8c7144316, A 80aeabc47 | **ACCEPTÉ ×2** (VERDICT 20:45Z, preuve 39456eb7c), feu vert B |
| mae (ma-erreichbarkeit) | (archivé) | contre-relecture T10 | 077e2e1c5 + kit 939ca47df | **ACCEPTÉ avec mineurs** (VERDICT à A 21:13Z) |
| serene-H3 | (archivé 21:22Z) | première | t6b 472d66bba | **ACCEPTÉ avec mineurs** (VERDICT à A 21:16Z) |
| hotfix-schicht RPC | (archivé 22:01Z) | ronde K1 | cb6f608ac + mi-5 e4fd7ea27 | **ACCEPTÉ sans suite** (preuve 77e46c2a1) |
| droits-fuites | session_01XpNVG3aXiuwFTTDeYPJXX5 | contre-relecture T5 | lot ce17d6730 (e00c22cf) + kit d5ef38fbc (799b1770) | en relecture, verdict ~21:20Z |
| faul-hors-ligne (B) | session_01XpNVG3FUkPg92KUmMrb9Kf | T2 mineurs | 540834a02 | **ACCEPTÉ** (21:12Z) ; gardé pour le delta du rebase sur le train 23 |
| rouges-toleres (B) | session_01XpNVG4nW5R64mmY88JBPKB (C.rel-rouges) | première | b40e6776f | **REJET PARTIEL** (2 bloquants : 150000 posée réécrite ; ausstehend faux) ; attend B.rouges |
| srv-app-state-declencheurs (B) | (archivé 21:58Z) | première | d181fd797 → 2794d0737 (M1 ESLint corrigé) | **ACCEPTÉ** ; fusion droits-fuites : 0 rouge ajouté (13b1b8f46) |
| dokumente-tetes (B) | (archivé 22:05Z) | contre-relecture | 4af39b082 | **ACCEPTÉ** (Majeur file d'attente corrigé, 131/131, preuve 591000e37 ; Y3 mineur) |
| css-mobile (B.css) | session_01XpNVG2vid4YRfZKi1Ktur3 (C.rel-css) | première | attendue | préchargement |
| h2-mineurs-reprise (B.h2) | session_01XpNVG5LyCgecKYf2aiFLLa (C.rel-h2) | première | attendue | préchargement |
| sante-prod (B.hotfix) | session_01XpNVG2uMmuxRKkY3QMqNkP (C.rel-sante) | première | attendue | préchargement |
| dispoteam-modern | session_01XpNVG5bKAJ9LwaogRntaQd | contre-relecture reprise 2 | attendue (B) | préchargement |

## Audit de toute l'app (ordre Wilfrid 20:40Z), cible a1f95e4a4, rapport d'étape horaire
| Domaine | Session | Branche |
|---|---|---|
| Plan / Schicht / Bestätigung | session_01XpNVG5cHh3QpNF64E8WcEJ | coord/audit-plan-schicht |
| Zeiterfassung / Zeitbefund / Abwesenheit | session_01XpNVG4UizfV4sph4JGeKnA | coord/audit-zeiterfassung |
| Lohn / paie | session_01XpNVG3ozau6xDrdP6hHdTv | coord/audit-lohn |
| Kosten / Kraftstoff / Unterkunft / Fuhrpark | session_01XpNVG5W59BJxgKssEKs5mS | coord/audit-kosten |
| Statistik / Datencenter / Rentabilität | session_01XpNVG3PFZzmRbYhinbqSa1 | coord/audit-statistik |
| Dokumente / LN / Postfach / QM | session_01XpNVG5wyrnKEg4313ybJ4a | coord/audit-dokumente |
| Dispoteam / Chat / Notifications | session_01XpNVG2vhdyvX3vTQ3hw4Gk | coord/audit-notifications |
| Rôles / droits / Verwaltung / Stammdaten | session_01XpNVG6xpF3p7Fopa6VfPCV | coord/audit-droits |
| Remontée paie / stats / Kosten (+ JSON de réconciliation pour A) | session_01XpNVG7NDut1yujis5TqfNX | coord/audit-remontee |

## J'attends (envoyé à A et B 22:00Z, hreo / cd1y)
- de A : sha du train 23 (6 fenêtres) ; décision r1-reindex 0ad5b46ab : refus C.aud-zeit maintenu (ZF-06-g, garde 137500 à ne pas poser) ; glocke 170100 seulement avec droits-fuites.
- de B : B.r1 ZF-06 v3 + ZF-02 ; B.rouges nouveau RENDU ; B.kosten K08 ; B.paie, B.lohndroits ; B.doku L-1..L-3 ; B.dispo MJ-F ; B.faul rebase t23.

## Bilan d'audit à 21:06Z (rapports d'étape)
| Domaine | B / M / m | Dernier push |
|---|---|---|
| plan-schicht | 0 / 3 / 0 (PS-01..03) | 14473f4 |
| dokumente | 8 / 4 / 2 (D-1, D-2, L-1, L-2, N-1/2, Z-1…) | 17b02cf1e |
| kosten | 0 / 12 / 6 | e71f16f |
| statistik | 0 / 6 / 1 | 0330614f7 |
| droits | ≥1 Bloquant (admin-accounts) | 0e5d87acc |
| lohn | 2 Bloquants + 4 Majeurs | — |
| zeiterfassung | ZF-01 Majeur… | 4acb4d40b |
| notifications | A1..A6, matrice posée | a3b03878e+ |
| remontée | R1 (paie), R2 | b2c0fe229 |
Train 23 pas encore déployé (k3/deploy-t23 598374f7a) : audits sur a1f95e4a4, sha prod transmis dès le déploiement.

## Alertes d'audit envoyées à A (par les fenêtres elles-mêmes, URGENT ; décision A attendue)
- C.aud-droits : BLOQUANT admin-accounts, la GF prend le compte Administrator (0e5d87acc).
- C.aud-dokumente : BLOQUANT D-2 PDF Lohnbuch avec montants lisibles par teamleiter/einsatzleiter/fuhrpark/qm ; BLOQUANT D-1 freigebenWoche détruit un binaire LN partagé (b836187de).
- C.aud-lohn : 2 BLOQUANTS paie (AZK-Ist Krank non payé ; Büro Krank forcé).
- C.aud-plan : PS-01 garde KV conf2 ne juge que la clé (droits+paie) (b948664) ; DEMANDE de lecture prod PS-03.
- C.aud-notif : glocke_senden MA → collègue libre (be69fc2ad) ; A6 glocke_zurueckziehen retire une cloche chez TOUS les destinataires, ouvert à tout authenticated (a3b03878e).
- C.aud-zeit : ZF-01 Zuschlag dimanche/férié perdu quand l'Ist passe minuit (4acb4d40b).
- C.aud-kosten : K02/K03 retenue sur paie > avance carburant (947da8a).
- C.aud-stat (INFO) : ST-01..05 remontée Kosten/Statistik fausse (be62b9f63).
Les constats à corriger partent en DEMANDE directe à B. C ne relaie plus (§3 bis) : il surveille, recadre, arbitre.

## Correctifs d'audit (B, 22 fenêtres, annuaire/B.md) relus par l'auditeur qui a trouvé
- 21:55Z : r1-reindex 2e05df666 ACCEPTÉ par C.aud-plan (PS-06 + zf06 serveur verts) — verdict C.aud-zeit attendu (fait foi) ; glocke 2baca2ca2 ACCEPTÉ (C.aud-notif) sous condition : au train avec droits-fuites ce17d6730 + d772bf88e ; notation-brett dbe607a4f ACCEPTÉ.
- 21:48Z : r1-reindex 1205c11a6 REJETÉ par C.aud-zeit ET C.aud-plan (garde ist) ; glocke 170100 2baca2ca2 : BLOQUE levé (223/223), mi-G1 clause chat non gardée (SQL de droits) ; doku-d123 290fb2b83 D-1/D-2/D-4 ACCEPTÉS (fusion droits-fuites vérifiée) ; stat 35f448e78 ST-06/07 VALIDÉ, R3 ok, R2 ouvert (2 lecteurs).
- 21:42Z : ARBITRAGE r1-reindex (ge00 à A, pgpn à B.r1) : PAS accepté tant que zf06-verdict-server (C.aud-zeit 808c762b0) n'est pas vert ; ni train ni jeton App.jsx avant. hotfix mi-5 9780c8c1d ACCEPTÉ (K1 à corriger) ; notif-bout-en-bout 91a1b150e+f2093dcc8+c69946040 ACCEPTÉ ; zf01-suite ZF-03/05 ok, ZF-04 refusé partiel ; kosten c20a73d01, unterkunft 4a3414d09, stat 35f448e78 (K11) ACCEPTÉS ; glocke b5dd804c5 REJETÉ en attente (rectificatif).
- 21:35Z : r1-reindex 145fb1cfc ACCEPTÉ (C.aud-plan, C.aud-remontee sous condition jeton App.jsx) ; kosten-k02 93cb9d263 ACCEPTÉ (K03b fermé, K08 ouvert) ; unterkunft-f2 52e07c4e9 ACCEPTÉ ; lohn-buero f624d86e3 ACCEPTÉ ; doku-d123 e61ff108a D-1 OK, D-4 refusé ; admin-a5 208d30380 À REPRENDRE ; glocke b5dd804c5 SUSPENDU (170100 perd la clause médicale de 120500).
- ARBITRAGE C 21:36Z (bus hmf6 à B) : toute migration qui redéfinit une fonction de droits-fuites part du texte de droits-fuites ; relecteurs SQL rejouent les bancs droits-fuites sur l'arbre fusionné.
- unterkunft-f2 a47c3d221 : ACCEPTÉ ; stat-kosten bdddd65d4 : ST-01..05 VALIDÉ, R2 accepté partiel (3 lecteurs restants) ; doku-d123 efcf193c3 : D-4 REFUSÉ (vider puis réécrire).
- audit-lohn : lecture finie, 12 B / 12 M / 12 m (b1b43b33e).
- doku-d123 52a157175 : D-1, D-2 ACCEPTÉS (C.aud-doku) ; fuhrpark-f1 6fa745239 : ACCEPTÉ (C.aud-kosten) ; kosten 6cf716d4d : K01/K02/K04 OK, K03b à compléter.
- admin-a1 d6da2a335 : ACCEPTÉ (C.aud-droits) ; glocke df41066dc : ACCEPTÉ 1 réserve (C.aud-notif) ; notif-bout-en-bout e1982b6f3 : ACCEPTÉ 2 réserves ; kosten-k02 3a1d0ba60 : K01/K02 ACCEPTÉS, K03 à compléter.

## Fenêtres archivées (règle Wilfrid 21:20Z)
- rappels-push (20:56Z), mae T10 (21:16Z), serene-H3 (21:22Z), srv-declencheurs (21:58Z), hotfix RPC (22:01Z), dokumente-tetes (22:05Z).
