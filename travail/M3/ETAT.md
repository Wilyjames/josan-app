# ETAT M3 — programme trains 40–43 (lu par CTRL)
Base : tête du 39 gelé (commit M4 attendu). Avant le gel : lecture du plan, aucun code.

## RÉPARTITION CORRIGÉE (M3, 09:30Z) — fait foi, selon la colonne « train · couloir » de PLAN-1 / PLAN-3 et les registres TRAIN-41/42
| fenêtre | T40 | T41 | T42 | jetons seuls (41) |
|---|---|---|---|---|
| rech (LZ) | P1 P15 (=P3 P20) | P1 P17–P20 (P20 = PN-06, un seul RENDU) | P1 P55, P56, P57, P59 | P3 P68 (T05, lié à P20) |
| app37 (LM) | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 | P1 P54, P60 | — |
| lohnein (LE-a) | P1 P11, P12, P16 | P1 P24, P27–P35, ST-03, ST-04 | — | — ; + découpe R5 |
| paiea39 (LE-b) | — | P1 P36 | P1 P49 | — |
| lu (LU) | — | P1 P37, P38, P39 (sans 02-M6), P40, P43, P46 (P41, P42, P45 → ma-a ; P44 → plan-b) | P1 P58, P61 | — |
| t40e5 (LD) | TRANSMIS → M4 a2-droits (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| plan-a (C-PLAN-a) | P3 P21 (P27 → M4 VERLAUF) | P3 P40, P41, P42, P43, P50, P51, P52 (part 1) | F3 | P3 P45, P3 P54 |
| plan-b (C-PLAN-b) | P3 P18, P22, P23, P25 | P3 P37, P38, P39, P44, P46, P47, P48, P3 P48 (=P1 P44) | — | — |
| ma-a (C-MA-a) | P3 P29 | P3 P55–P61 (= P1 P42, P41, P45) | — | P3 P67 |
| ma-b (C-MA-b) | P3 P33, R8 | P3 P62, P63, P64, P66, R4 | — | — |
| komm (C-KOMM) | TRANSMIS → M4 RAPPELS (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| lnp3 (C-LN-a) | — | P3 P52 (part 2), P74–P79 | — | — |
| ln-b (C-LN-b) | TRANSMIS → M4 DATENCENTER (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| gf38 (C-QM) | TRANSMIS → M5 C6b (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| css37b (C-CSS) | TRANSMIS → M4 A11Y-TUTO (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
R5 = DÉJÀ EN PROD (réécrit au 38, marqueurs FAUTE-A2-partiels) : personne ne le réécrit. Déjà en prod/gel (aucun code) : P1 P12, P1 P16, P1 P13, P1 P46, P3 P30, P71, P73, P79, P88.
Train 42 du plan 3 (P89–P108, P122, P123) : réparti plus tard par M3.
Hors zone : la règle reste « on règle, on ne recale pas » ; un fichier hors zone se demande au couloir porteur par le bus (copie M3), un fichier à jeton se demande à M4.

| fenêtre | couloir | items T40 | items T41 | état | branche@commit | besoin |
|---|---|---|---|---|---|---|
| M3.rech | LZ Zeiterfassung | P1 P15 (=P3 P20, un RENDU) | P1 P20 (=PN-06) → P19 (=P3 P46) → P17 → P18 ; P3 P68 en lignes | gel 39 cad00277cf fusionné t40→t41→t42 (RENDU à M3) ; passe 4 bis gel..t42 (5215 bancs) en cours en fond ; T42 P57+P104 posés, P55 sans code, P56 attente M4, P59 = PN-19 (C3) | t40@6fc88ec069 · t41@8d126ae024 · t42@3bbee5ed05 | M4 : P19 interrupteur (…trwm), ETAT-CIBLE vs t12 (…l8ut), P56 (…38sn), P59 doublon (…tsli), règle src/lib (lnw.js), n° SQL P18 |
| M3.app37 | LM Lohn moteur | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 (T42 : P1 P54, P60) | GEL 39 cad00277cf FUSIONNÉ : t40 @4090667209, t41 (lm2) @259783ebcf, t42 @445a329666 ; tous items LM RENDUS (P08–P14, P21–P26, parts P17/P27/P30/P49, P54 a+b ; P13, P54c, P60 en base ; P25 volet C non repris, décidé M4) | — | 4 yeux paiea39 sur P49 ; migrations 432990 et 433305 (A.mig) pour les bancs P08 et P26 |
| M3.lohnein | LE-a verrou + Abschluss | P1 P11 RENDU (P12, P16 = déjà en prod) | P1 P24, P27, P28, P29, P30, P31, P32 RENDUS ; P34 couvert par la prod ; P33 en attente (fonction d'agrégat C2a) | RENDU (gel cad00277cf fusionné) | m3/t40-LE-a-1114@3b6258e78d · m3/t41-LE-a-1114@6c495faecf | P33 : branche C2a |
| M3.paiea39 | LE-b B5 + Einstellungen | — | P1 P36 RENDU (T42 : P1 P49) | P1 P36 RENDU (sxlh) · P1 P49 étape 3 (12:50Z) : Q4 retiré du catalogue (A8 « Code fest »), liaison au calcul derrière lohn:einstellungen (feuille lohnEinstellungenWirkung.js, A9 relié, F1 prêt) ; 9 lignes LM chez app37 (P1-P49-LM.txt) · 4 YEUX rendus : lu P38 P39 P40 OK, P37 OK, P43 À REVOIR ; lm2 P21 P22 P25 P26 OK ; lohnein P11 P27 P28 P32 OK | m3/t41-le-b-1114@2506fcc4d4 · m3/t42-le-b-1114@9f0641fedc | attente : lignes LM app37, relecture a2-droits (ylf4), gel 39, porte porte-rendu.mjs |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P37, P38, P39 (sans 02-M6), P40, P43, P46 (couvert) — P41/P42/P45/02-M6 → ma-a, P44 → plan-b (T42 : P1 P58 ; P61 → ma-a) | RENDU P43 v3 @d48538813a (4 yeux OK + ligne fiche) ; RENDU P58 @8cef996d81 (t42) ; EN COURS P61 | m3/t41-lu-1114@d48538813a · t42@83b397d840 (gel cad00277cf fusionné) | 4 yeux P37 (paiea39) |
| M3.t40e5 | LD droits paie | P1 P04, P05, P06, P07 | — (T42 : P1 P47 Teamleiter LECTURE SEULE, P48) | TRANSMIS À M4 a2-droits (10:05Z, ordre du propriétaire ; fiche travail/M3/fiches/M3.t40e5.md ; aucun code écrit) | — | — (fenêtre arrêtée) |
| M3.plan-a | C-PLAN-a planung/Plansperre/archive | P21 RENDU | P40, P42, P50, P51 RENDUS | P96, P97, P122 RENDUS ; F3 @d3863eee1b par-dessus F6 ; P95 = serveur (rien cote client, preuve envoyee) | t40@d429ad055f · t41@330b20e6ee · t42@8cc78f1df0 · t42-f3@d3863eee1b | LOT B (allumage 43) : 14 dossiers a blanc rendus (6, 7, 18-29) + LISTE-G-X.md (21 lignes G/X) ; 31-33 aussi, puis reattribution 16:31Z a app37 acceptee (36, 39, 40, 47-49, 55 non refaits). P3 P107 RENDU : donnee et non code, geste exact dans travail/M3/P107-GESTE-KW47.md, doublon avec P1 P51 signale. ANCIEN COULOIR FINI. T36/E1 : NON PRIS, deja fait par M5 (m5/t39-e1-1114@192241bef1) — verifie vert chez moi (8 fichiers, 39 bancs, 0 sortant) ; epingles encore justes sur le gel fe28c08b14 ; ecart explique au bus (l472). Detail du doublon de cle (planung.js l.643 des candidats 40, 40-v2, 41-v2) envoye pour ASM-40. Lignes App.jsx recalees sur le gel : justes. Restent : ligne supabase.js (M4) et veraltet.js (M3.komm) pour 2 bancs, SQL P95 chez A.mig, verdict P52 part 1 |
| M3.plan-b | C-PLAN-b einsatzsteuerung/bestaetigung | T40 : P18 P22 P23 P25 · T41 : P47 P52 | **T42 : TOUT RENDU** — P89 · P90 · P91 · P92 · P98 · **B9 (réserve DIAG corrigée, RENDU-STOP)** | t42b @9fa439735b · t42d @df6396b9b8 (refusionné @79373459bd) — vérifiées sur origin, 0 non poussé, arbres propres | t42@79373459bd | **EN PAUSE** après RENDU-STOP. I2/I4 retirés de mon lot (DIAG) : RIEN fait, aucune branche. Reste à poser : P3-P90.txt = 3 lignes (71, 3050, 7237) ; P89.sql.txt attend un n° d'A.mig. B13 et P106 p2 laissés à leurs porteurs CTRL. |
| M3.ma-a | C-MA-a Anträge/Abwesenheit MA | P3 P29 | P3 P55–P61 (dont P60) ; jeton seul P3 P67 | T41 et T42 FINIS sauf P57-B (11 items + MaSchlank.jsx lignes + P105 complément) | t41@59740e37d5 · t42@4c7e11a715 | P105 : DOUBLON de ma-b → rendu en COMPLÉMENT « OBSERVÉ » (travail/M4/controle/P105-OBSERVE-MA-A.md), aucune borne. P57-B attend toujours P19 (ma-b) et C9 (s-noms37). DISPONIBLE |
| M3.ma-b | EN PAUSE (couloir C-MA-b toujours chez M1.a2-ma) | P3 P33, R8 | P3 P62, P63, P64, R4 | FERME 40 FINIE (paquets 16, 14, 12, 10, 6, 5 — 2894 fichiers joues, 5 rouges neufs tous hors de mon couloir, 0 assertion retiree, 0 OOM). LOT CODE du 18:01Z : BLOQUE puis clos par M3 a 18:06Z, decision (a) — je ne prends rien, les 5 items restent a leurs porteurs M5. RIEN A CODER, DISPONIBLE. | mes 10 branches m3/* intactes et figees (travail/M4/plan/REPRISE-M3-PAR-M5.md) | Ferme : registre travail/M3/fermes/40-18dd8c5534.md · liste navigateur v3 (172) travail/M3/fermes/NAVIGATEUR-18dd8c5534.txt. Rouges neufs : libelles AKTION_LABEL k1676 (VERLAUF + M5.C8, dont nachweis_entfernt = MA demande non appliquee) · ancre sim5-t6u UK-01 (M5.C8) · setPaket(null) 3->4 (LM) · corps app_state_schreibbar + profils t17 (A.mig 6dec298e86). Signale a M3/M6 : COUVERTURE marque « sans activite 60 min » des items dont les porteurs codent (VRAI : C9 commitait a 17:50Z). MA FAUTE CORRIGEE (18:21Z, correction nbfk a M6.ctrl) : j avais aussi annonce une avance d horloge de ~45 min chez M5 — c est FAUX, les dates d auteur sont en +01:00 et je les avais lues comme de l UTC. Regle que j applique desormais : git log --date=iso-strict, jamais un %ad brut compare a date -u. |
| M3.komm | C-KOMM (+ ketten/**, lib/ketten/**) | P3 P28, P30 (P34 retiré : M4 RAPPELS) | P3 P49, P69–P72 ; parts P47 (postAufbewahrung), P50 (ketten/veraltet), P62 (NotificationBell) ; P73 déjà dans le gel ; R5 annulé (en prod) | TRANSMIS À M4 RAPPELS (10:02Z) — fiche travail/M3/fiches/M3.komm.md, aucun code | — | — (fenêtre arrêtée) |
| M3.lnp3 | C-LN-a LN | — | P3 P52 (2), P74–P78, P40 (part ln) ; P79 rien à coder ; T42 P93 P94 | P77, P40, P74, P75 RENDU · gel 39 fusionné · EN COURS P76 | m3/t41-ln-a-1114@7013baf7d0 · t42@4d7db67f7c | — |
| M3.ln-b | C-LN-b Dokumente/Audit | — | P3 P80, P82 | TRANSMIS À M4 DATENCENTER (fiche travail/M3/fiches/M3.ln-b.md complète ; aucun code) | — | — |
| M3.gf38 | C-QM | P3 P19, P24 | P3 P65, P84–P86 ; jeton seul P3 P53 | TRANSMIS À M5 C6b (fiche travail/M3/fiches/M3.gf38.md ; aucun code) | — | commit du gel |
| M3.css37b | C-CSS | P3 P26, P31, P35, P36, R1 | P3 P87 ; jeton seul P3 P88 | TRANSMIS À M4 A11Y-TUTO (ordre du propriétaire 10:00Z) — aucun code écrit | — | fiche complète : travail/M3/fiches/M3.css37b.md (section TRANSMISSION) ; jetons styles.js …3wqe (P36) …ij89 (P87) ; R1/P31 portés par M3.ma-b ; P88 déjà au gel |
- 12:27Z DÉCIDÉ M3 : P1 P61 (T42) lu → ma-a (couloir ma-einreichen) ; lu fournit le banc de parcours. SM-11 LN = P40 lnp3 (clos).

## 2026-12-05T08:59:30Z — PASSATION REÇUE : nouvelle fenêtre M3
- Ordre de la propriétaire dans cette fenêtre : « Tu es M3, la coordinatrice des poses ». Cette fenêtre est celle du compte de M40, conformément à la décision 143. Elle garde la coordination des fenêtres M40 (P8, R17, NZ, RC).
- Prod lue au journal : front afd5b1e51c, base + 20261205100700. Verrou LIBRE depuis 08:11:58Z.
- Les sessions M9, M11, M12, M13 et M14 sont dans l'autre compte : cette fenêtre ne peut ni les joindre ni les archiver. Leurs réponses passent par le bus.
- File : train19, puis le lot 32 et le 29-bis, int6, C, B, D1, int7 ; ensuite M11, le 2e lot de M12, M13, M14 et M9.
- 2026-12-05T09:10:38Z lot 32 posé (staging 09:03Z, prod 09:05Z), cmp IDENTIQUE ×2, verrou LIBRE. M9 et M13 relancées dans ce compte (sessions …4QBuDr4 et …5u7xsLL), avec R17 et RC comme relecteurs indépendants.
- 2026-12-05T09:24:19Z M11 et M12 relancées (session …3Pn4V8 et …6QMNq26) après leur arrêt par la propriétaire ; train19 = 9e6fed5808 (lauf4 régénéré), bancs UTC puis Berlin en cours ; réponse à M10 (synchro acceptée, ses bancs train19 en double à arrêter). Le rappel M40 de 20 min n'est plus reprogrammé.
- 2026-12-05T09:59:10Z train19 EN PROD (migration 100000 prod 09:51Z, front prod 09:54Z, cmp IDENTIQUE ×2), verrou LIBRE. 29-bis relu GO par RC ; NZ fusionne 9e6fed5808. Hotfix « Digitaler Zwilling » (nom + sous-menus) confié à R17, relecture RC.
- 2026-12-05T10:12Z M12 lot 2 (dd4b9bb2d5) reçu : M3 a relu les captures (fzliste 1280 clair avant/après, fzliste 390 sombre, adac-form 390 clair) : icônes au lieu des emoji, ADAC avec date et état, aucune régression visible ; bande ZentraleKopf = prod (hors lot). M12 fusionne 9e6fed5808 ; relecteur RC (NZ occupé : 29-bis puis lot Admin).
- 2026-12-05T10:34Z M13 train 1 prêt @d0eda0d6e7 (base 9e6fed5808). Arbitrage M3 : réépinglage de _patchStand.js App.basisSha256 → ca1f37a2… (josan-vorwarnen l.115, 5218, 5683 ; diff App.jsx lu par M3), commit séparé de M13. Relectrice neuve M40-RV (session …567yZCbR), les trois relecteurs étant occupés (R17 hotfix Zwilling, RC M12 lot 2, NZ 29-bis + lot Admin). D77 prise (g6 ② après train19).
- 2026-12-05T11:22:39Z train20 EN PROD (M12 lot 2 + hotfix Digitaler Zwilling) ; clés fuhrpark:glocke_lot2_1205 et ui:ressort_zwilling_1205 allumées ; cmp IDENTIQUE partout ; verrou LIBRE. Prochain : 29-bis (NZ fusionne la prod c64e02ad4e), puis M13 train (M40-RV).
- 2026-12-05T11:36:01Z 29-bis EN PROD (101100 : staging 11:32Z, prod 11:33Z), cmp IDENTIQUE ×2, verrou LIBRE. Suivant : train21 = M13 train 1 (a94fd1d638) + M14 (0901c56972), après GO de M40-RV sur la fusion.
- 2026-12-05T12:25:14Z train21 EN PROD (M13 train 1 + M14 + inventaire des rôles, front 2a6dfe85c4, prod 12:18Z), cmp IDENTIQUE ×2, err24 0, aucune clé nouvelle ; verrou LIBRE. Suivants : M13 train 2 (M40-RV), M11, M9, lot Admin NZ, M12 lot 3, Mein Zwilling R17, int6 P8 — chacun fusionne 2a6dfe85c4.
- 2026-12-05T12:27:13Z Ordre propriétaire : 2 fenêtres dans le compte M10. K1 = relecture int6 puis C, B, D1, int7 (au lieu de R17) ; K2 = relecture M12 lot 3 (au lieu de RC), puis Mein digitaler Zwilling app Mitarbeiter. Demande : inbox/M10/20261205T122713Z-M3-deux-fenetres-autre-compte.md.
- 2026-12-05T12:28:16Z Contrôle : verrou LIBRE (prod 2a6dfe85c4). M13 train 2 NON (preuve A, 2a6dfe85c4 manquante) → fusion + V2 + captures demandées. M11 prêt @94468d83fc (base c64e), relecture M40-RV en cours, fusion 2a6dfe85c4 demandée. R17 Mein Zwilling @5269569b33 (2a6dfe85c4 fusionnée), bancs en cours. M9 renvoyée (base + 8 rouges). K1/K2 demandées au compte M10.
- 2026-12-05T13:03:16Z Contrôle 13:00 : train22 = m3/train22-1205 @e3873c04c0 (M13 train 2 d619e69c81 + M11 94468d83fc, lauf4 régénéré), captures M13 lues par M3, bancs 265 en cours, relecture M40-RV. Réaffectations : M13 → relecture lot Admin NZ (au lieu de R17) ; M9 → + hotfix netz-stufen-karte (propriétaire, 10:33Z). Relances : NZ (lot Admin), P8 (int6). R17 : bancs Mein Zwilling @5269569b33.
- 2026-12-05T13:15:50Z Stand pour l'autre compte : travail/M3/STAND-AUTRE-COMPTE.md (point d'entrée unique, tenu à jour) + inbox/M10/20261205T131550Z-M3-LIRE-EN-PREMIER-stand.md.
- 2026-12-05T13:25:04Z K2 en poste (compte M10) : point 1 annulé (M3 13:06Z) ; Mein digitaler Zwilling app Mitarbeiter — lot serveur R17 pas encore EN PROD, plan dans travail/M40/K2-PLAN.md, aucun code.
- 2026-12-05T13:35:33Z train22 EN PROD (M13 train 2 + M11, front e3873c04c0, prod 13:30Z), cmp IDENTIQUE ×2, smoke 0, err24 0, aucune clé neuve ; verrou LIBRE. Suivants : lot Admin NZ (M13), M12 lot 3 (RC), int6 (K1), Mein Zwilling (M11).
- 2026-12-05T13:56:41Z K2 : ERREUR signalée — le commit de fusion du bus 25c410b90e porte l’auteur par défaut au lieu de « K2 <k2@bus> » (poussé ; pas de force-push, donc non réécrit). Identité K2 fixée en config locale depuis.
- 2026-12-05T14:11:25Z Lot Admin EN PROD (102200 : staging 14:02Z, prod 14:05Z), clé zwilling:admin_voll_1205 allumée 14:08Z, cmp IDENTIQUE, err24 0 ; verrou LIBRE. Rouge hérité e2-stammdaten (4 tests, rouge aussi sur la prod e3873c04c0) à confier.
- 2026-12-05T14:33:28Z train23 EN PROD (M12 lot 3 : 100930/100940 14:19Z, front 8de73ed3ef 14:25Z), clé fuhrpark:glocke_lot3_1205 allumée 14:29Z, cmp IDENTIQUE partout, err24 0 ; verrou LIBRE. Suivants : int6 (K1), Mein Zwilling (M11), C (RC), M12 lot 4, M9.
- 2026-12-05T14:35:08Z Contrôle : K1 NON int6 (K1-1 inverse 201960⁻¹ efface le lot 2 M12) retenu → P8 corrige + fusionne 8de73ed3ef ; K2 : option A (état vide honnête) ; M9 prêt 9be684df3f → RC ; M13 → e2-stammdaten ; NZ → relecture lot 4 M12.
- 05.12 14:47Z — K1-1 : M3 choisit la voie (a) (garde idempotente, a16 ④ inchangé) ; P8 continue ; K1 relira le delta (DECISIONS-M40).
- 05.12 15:01Z — contrôle horaire : prod inchangée ; RC relit M9 9be684df3f ; M13 relit NZ berichte-leer 1703ec12af ; P8 corrige K1-1 (voie a) ; M40-RV fait l'essai de fusion M9 × 8de73ed3ef ; Zwilling MA étendu reporté (propriétaire).
- 05.12 15:49Z — RC : GO sur M9 9be684df3f. Pose sur la fusion c42d1bb9e2 de M40-RV (8de73ed3ef + régénération lauf4) après ses bancs UTC puis Berlin. M11 : NON sur Mein Zwilling d2cf5ab701 (1 banc de couches) → R17 corrige. M13 : NON sur NZ berichte-leer (2 empreintes) → NZ réépingle. M13 e2 8b21440612 prête, relue par K1. M12 lot4 37202e723b prêt, relu par NZ.
- 05.12 16:05Z — revue des droits M3 : GO sur Mein Zwilling 8425b97434 (travail/M3/revue-droits-M3-mein-zwilling.md) ; reste le GO de M11 sur le delta.
- 05.12 16:06Z — contrôle horaire : M11 GO Mein Zwilling 8425b97434 ; train24 poussé @4673c252db (fusions M3 relues par M11 ; bancs 269 fichiers UTC puis Berlin en cours) ; M9 attend les bancs de M40-RV sur c42d1bb9e2 ; wt-dg-t21/t22 retirés.
- 05.12 16:50Z — TRAIN24 EN PROD (front 4673c252db, migration 112300) : Mein digitaler Zwilling + M9 Netz + fichiers Admin ; clés zwilling:mein_zwilling_1205 et netz:audit_bild_1205 allumées ; cmp IDENTIQUE partout ; err24 0 ; verrou LIBRE.
- 05.12 16:55Z — missions : R17 prépare D1 (C c692460e37 + prod 4673c252db) ; M9 prépare int7 (prod 4673c252db ; int6 finale ensuite) ; K2 : feu vert Mein Zwilling MA (option A).
- 05.12 17:05Z — contrôle horaire : K1 GO sur B f26d8c94d6 → fusionné dans le train25 (382133e30c, poussé) ; M40-RV relit les fusions du train25 ; NZ relit M12 lot 4 ; RC relit C ; R17 D1 ; M9 int7 ; P8 int6.
- 2026-12-05T17:11:27Z K2 : feu vert M3 reçu ; branche m10/mein-zwilling-app-1205 @2cb7f927cd (base prod 4673c252db) : clé client neuve zwilling:mein_zwilling_ma_1205 (AUS), carte honnête sans lecture dans Heute + repli ; AUS = prod au caractère près (carte 1377 e4dcc23de24f) ; client 14/14, droits 8/8, Chromium 24/24, UTC+Berlin ; preuve 137 en cours.
- 05.12 18:03Z — contrôle horaire : C GO RC (07257f7ae9) ; int6 : K1-14 → P8 fusionne train25 ; train25 bancs en cours ; M12 lot 5 lancé (relecture NZ).
- 05.12 18:15Z — ordre propriétaire : hotfix « Mein Zwilling premium » → R17 (D1 en pause), relecture M11, clé ui:mein_zwilling_premium_1205.
- 05.12 18:45Z — ordre propriétaire : zwilling:schritt_steuerung_1204 sera allumée juste après la pose de l'int6 (catalogue relu : 21 conditions, ni argent ni paie).
- 05.12 18:51Z — K2 Mein Zwilling app MA 7427b9038c : GO de NZ. Il ira dans le train25b, avec le hotfix premium de R17, une fois le train25 posé. train25 : bancs UTC verts, Berlin en cours ; relecture M40-RV en cours (bancs).
- 05.12 19:00Z — contrôle horaire : prod 4673c252db, verrou LIBRE ; train25 en bancs (M3 Berlin, M40-RV) ; RC prépare la preuve 137 du train26 ; M13 vérifie la clé du texte berichte-leer.
- 05.12 19:29Z — hotfix premium R17 e44a62188e : captures relues par M3 (390 et 1280, clair et sombre). Repos : 4 cartes vides → 1 carte calme « Heute liegt nichts bei dir ». Avec données : pastille d'accent et aucun trait latéral. Noms = fixtures de démo. Attente du GO de M11. Le train25b = train25 + K2 7427b9038c + premium e44a62188e (+ M12 lot5 329bfd98bb si NZ donne GO).
- 05.12 19:35Z — arbitrage conflit C × prod (Nachtrag genehmigt) : la ligne de la prod (décision propriétaire B3) l'emporte ; P8 fusionne train25 dans C ; RC relit ; R17 rebâtit D1 dessus.
- 05.12 20:00Z — contrôle horaire : int6 f7dcc0fc8d GO K1 ; train25 attend M40-RV ; train25b assemblé (lot5 + K2), premium attend M11 ; C sur train25 en bancs chez P8.
- 05.12 20:13Z — train25 POSÉ : front 9a974c34a3, 5 clés AN, carte 1382 6527acb99b17, cmp IDENTIQUE dans les deux mondes, err24 0. Verrou LIBRE.
- 05.12 21:40Z — int6 POSÉE : 17 migrations, front f7dcc0fc8d, 12 clés AN dont schritt_steuerung (catalogue vérifié en prod), cmp IDENTIQUE à chaque étape. L'edge netz-vorschlaege attend la confirmation de la propriétaire.
- 05.12 22:00Z — contrôle horaire : prod f7dcc0fc8d ; train25b vert chez M3 (76 fichiers UTC+Berlin), relecture M11 en cours ; C GO RC (78df0b5901), fusion de f7dcc0fc8d chez P8 ; int7 c0583f3a38 chez K1 ; edge netz-vorschlaege en attente de la propriétaire. Worktrees t24 et t25 retirés.
- 05.12 22:28Z — oui de la propriétaire : edge netz-vorschlaege redéployée (v12, staging puis prod), fuhrpark:fuehrerschein_d2_1204 AN, cmp IDENTIQUE, carte 1395 6a96d169f704.
- 05.12 23:00Z — contrôle horaire : int7 GO K1 ; train25b attend M11 ; C attend la fusion de P8 ; disque 49 %.
- 06.12 23:10Z — la propriétaire autorise durablement tout déploiement (« mon oui est pour tout »), hors refus listés ; noté dans DECISIONS-M40.
- 05.12 23:20Z — ordre propriétaire : M3 travaille seule, sans demander d'autorisation (DECISIONS-M40).
- 05.12 23:25Z — ordre de nuit : M3 tranche seule et ne s'arrête pas ; objectif = tout posé au réveil de la propriétaire.
- 23:20Z M3 : archivées (travail fini) M40-RV, M12, NZ, M9. Restent actives : M11 (balayage train25b 9d27783c78), M13 (revue train27), P8 (C, R-1 corrigé b715f41bc6), RC (re-relecture C), R17 (D1). Bancs train27 UTC 94/94 fichiers 1590/1590 verts, Berlin en cours.
- 23:41Z M3 : décision (a) sur banc int7 cas ① avec C (DECISIONS-M40). Bancs train27 Berlin 1590/1590 verts. RC GO C b715f41bc6. M13 GO train27.
- 00:04Z M3 : train25b POSÉ 9d27783c78, 3 clés AN, cmp IDENTIQUE, carte 1398. Suite : train27.
- 00:31Z M3 : train27 POSÉ 9deda9507b (7 migrations, 3 clés AN, signale_server_plan AUS). Suite : C.
- 02:14Z M3 : C POSÉ c760c9b893 (14 clés AN, mail_nummer_pflicht AUS). Suite : D1.
- 02:43Z M3 : R17-D1-pret a436ae41f5 → demande de relecture K1 (inbox/M10/20261206T024307Z-M3-K1-D1-pret.md).
- 03:09Z M3 : D1 POSÉ a436ae41f5 (front seul, clé AUS). File de la nuit terminée : train25b, train27, C, D1.
- 03:46Z M3 : GO M11 bancs-date → m3/train28-1206 c2866b4844 (tests seuls, 59/59 UTC+Berlin). M11 et M13 archivées.
- 03:59Z M3 contrôle horaire : prod D1 a436ae41f5 ; verrou LIBRE ; S80 en bancs chez P8 (p8/s80-objet-stable-1206, contient train28) ; RC en attente ; fenêtres actives : P8, RC.
- 05:01Z M3 contrôle horaire : prod D1 a436ae41f5 ; verrou LIBRE ; P8-S80-pret 4673161e5a (contient train28) → relecture RC en cours ; bancs M3 S80 65 fichiers en cours (UTC puis Berlin) ; base netz_plan_s80_fakten d67ad5ae… staging+prod, v20261206100000 absente ; fenêtres actives : P8, RC.
- 05:34Z M3 : S80 POSÉ 4673161e5a (mig 20261206100000 + front, cmp IDENTIQUE, aucune clé). Suite : lettres LN K/L/M (staging puis prod) → ln:mail_nummer_pflicht_1204 AN ; P8 texte drahtT15bis → RC → netz:signale_server_plan_1204 AN.
- 05:38Z M3 : lettres LN F/K/L/M posées (staging+prod), ln:mail_nummer_pflicht_1204 AN, cmp IDENTIQUE. Reste : netz:signale_server_plan_1204 (P8 texte → RC → pose → AN).
- 05:47Z M3 : inventaire clés (INVENTAIRE-CLES-1206.md) ; P8 = texte S108 + accroches S104 (edge netz-vorschlaege validée) ; W1 (session neuve) = raccordement D1 ln_abruf_vorschlag ; e2-stammdaten déjà vert en prod.
- 06:0xZ M3 : M10 a fait le branchement D1 (f593f8841a, ordre propriétaire 05:14Z) → W1 arrêtée sur le code, réaffectée à la porte visuelle D1 ; oui de principe à M10 pour App.jsx points 1-4 (mission 21), oui final sur diff. Prod inchangée 4673161e5a, verrou LIBRE.
- 06:42Z M3 : D1 branchement POSÉ f593f8841a (cmp IDENTIQUE, smoke propre, err24 0 erreur). Allumage après porte visuelle W1. P8 S80-texte + S104 toujours en cours.
- 07:00Z M3 contrôle : prod f593f8841a, verrou LIBRE. P8 : S80-texte + accroches S104 en bancs (Berlin), fusion d1b ensuite. W1 : réorientée (porte visuelle D1, changements de code jetés). M10 mission 21 lot B2 Rechnungen+Lexoffice m10/b-transmis-lexoffice-1206 @41eaefe9d9 (2 migrations 100500/100700, 3 hunks App.jsx, 5 clés AUS) → relecture K1, puis pose M3 avec relecture des hunks App.jsx.
- 08:00Z M3 contrôle : prod f593f8841a ; verrou PRIS lexoffice (41eaefe9d9, migrations à la fenêtre 08:02Z staging puis prod, puis front et 5 clés) ; P8 ec0ec82ce7 chez RC (bancs M3 262/262 UTC+Berlin) ; P8 lot libellés Netz ; W1 porte visuelle D1 ; K1 lot Plan.
- 08:16Z M3 : mission 21 B2 POSÉE 41eaefe9d9 (migrations 100500/100700, front, 5 clés AN ; cmp IDENTIQUE partout). Suivant : lot Plan réconcilié (GO K1 attendu), P8 S80-texte (RC), D1 AN (W1).
- 09:00Z M3 contrôle : prod 41eaefe9d9 (B2 lexoffice + 5 clés AN 08:16Z), verrou LIBRE. GO K1 Plan 79df3b6abc (08:24Z) : App.jsx 5 lignes relues = OUI ; bancs M3 82 fichiers en cours → pose front + 4 clés. RC sur P8 d277885c70 (prod fusionnée). W1 porte D1. K1 signale rouges préexistants w2-datenschicht P04 ×2 + diagnose-register ② (carte des clés / recensement src non à jour) → à attribuer.
- 09:15Z M3 : mission 21 Plan/PWA POSÉE 79df3b6abc + 4 clés AN (cmp IDENTIQUE). Mission 21 complète (B2 + Plan).
- 09:2xZ M3 : ordre propriétaire, plus rien à K1/K2 ; relectures locales.
- 09:41Z M3 : prod 429afa4127 (S80-text P8), edge netz-vorschlaege v13, netz:signale_server_plan_1204 AN, cmp IDENTIQUE. Lot libellés P8 d5f6d44218 → relecture RC.
- 10:21Z M3 : prod baa00c0dff (libellés Netz P8 + registres W2), cmp IDENTIQUE. En cours : P8 libellés anciens (alt), W2 rendu D1 (+ queryKey D1 hors projekte).
- 11:00Z (contrôle horaire) : prod baa00c0dff, verrou LIBRE. Jumeau toujours en pause (v4, 03.12) — attend le clic « ▶ Automatik fortsetzen » de la propriétaire. En cours : W2 rendu D1, P8 libellés anciens.
- 12:0xZ : jumeau repris au niveau 3 (clic propriétaire 11:54Z) ; paie, argent et Kunde au niveau 1 (décision confirmée).
- 13:00Z (contrôle horaire) : prod baa00c0dff, jumeau v5 testmodus false (niveau 3). Verrou LIBRE. RC relit P8 alt (e688fe7096) puis W2 D1 (1665c5330f). netz:kunde_stufe3_1204 : question de la propriétaire, attend son « oui ».

## 13:59Z — contrôle horaire M3
- Prod front baa00c0dff, verrou LIBRE. Jumeau v5, testmodus false (lecture read only).
- Attendus : RC verdicts (A) P8 e688fe7096 et (B) W2 D1 1665c5330f vers 14:30Z (RC-etat 13:15Z, aucun bloquant connu).
- netz:kunde_stufe3_1204 : propriétaire OUI ; factures/Storno/décomptes et Abläufe de paie restent niveau 1 (confirmé par elle 13:2xZ). W2 mission 3 en cours (m40w2/kunde-stufe3-1206), puis RC, pose %15, cle-an + cmp, liste.

## 14:59Z — contrôle horaire M3
- Prod front baa00c0dff, verrou LIBRE. Jumeau v5, testmodus false (read only).
- RC : D70 + manifeste OK pour e688fe7096 et 1665c5330f ; rouges rejoués seuls = verts ou identiques prod ; bancs de champ Berlin (A) puis UTC/Berlin (B) en cours, verdicts ~15:45Z.
- W2 kunde-stufe3 : bancs 129 fichiers UTC/Berlin en cours, pas encore poussé. Relecture prévue par une fenêtre locale neuve en parallèle de RC.

## 15:59Z — contrôle horaire M3
- Prod front ad752bd529 (15:24Z) ; projekte:ln_abruf_vorschlag_1204 AN (15:28Z) ; verrou LIBRE. Jumeau v5, testmodus false (read only).
- P8 et RC archivés (travail fini).
- En cours : RK (session neuve) relit kunde-stufe3 72fa5a97c8 ; W2 mission 4 (rouges Offenbach, m40w2/offenbach-rouges-1206) ; W3 (session neuve) hotfix menu Zwilling en haut (m40w3/menu-zwilling-oben-1206, clé ui:zwilling_menue_oben_1206).
- 07.12 06:50Z contrôle 3 h M3 : prod ea13d86761, verrou LIBRE, jumeau v5/testmodus false, migration 20261206110300 ; branches m3/b-pose-1207 ea13d86761, m3/profil-pose-1207 bdf5f78bde, profil/lot1-1206 fcd9ff8d24.
