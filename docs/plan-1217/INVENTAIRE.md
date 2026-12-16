# INVENTAIRE COMPLET — 17.12.2026, 00:15 Berlin

Base de vérité : les branches GitHub (comparées par contenu à la pose `reprise/pose-1216-e` = 14128992a7),
la prod lue en lecture seule (migrations appliquées, clés `app_config.read_from`), et les 4 états
poussés avant fermeture (`docs/stand-1216/*.md` sur chaque branche).

**Toutes les fenêtres sont fermées.** Aucune n'avait de travail non poussé : vérifié par `git ls-remote` et
`unpushed_work=false` avant chaque fermeture.

---

## 0. État de la prod en ce moment

| | État |
|---|---|
| Front (l'app) | **52ce3acb12**. Rien n'a été posé le 16.12, malgré « mets en prod dès que c'est vert ». |
| Base | migrations jusqu'à `20261216100200`, plus `20261214120800–121100` (en prod mais absentes de la pose) |
| Clés | 1 137 clés : 1 124 AN, 13 AUS |
| Soll | glied:2 = 1,00 et glied:3 = 0,97 posés (ordre de la Chefin) ; les autres maillons ne sont pas encore mesurables |

---

## 1. FAIT et prêt, mais PAS EN PROD (dans la pose `reprise/pose-1216-e`)

- Planspiel :
  - design nuit premium ;
  - contenu lots 1–6 ;
  - place à 92 % et carte repeinte ;
  - jusqu'à fe363e3110.
- ABL lot 1.
- FIX-SERVEUR lots 1–4.
- FIX-CHIFFRES lots 1–10 (G1–G21, source unique).
- ADAPT-JUMEAU 1–3 et ADAPT-JUMEAU-2 lots 4–6 (Netz, Was wäre, App MA).
- SIGNALE lots 1–4.
- Correction des 15 anciens tests rouges.
- Build : 139 assets, aucun hôte prod dans le build.

## 2. FAIT, VERT, pas encore dans la pose

- **Planspiel 05e4f300d8 : VERT.** Planspiel 54/54 en UTC et à Berlin, sécurité 8/8 dans les deux fuseaux. Contient :
  - plus de « Baustelle A/B/C » fictif ;
  - « Einstellen » réparé ;
  - la garde d'écran.

## 3. FAIT, poussé, mais PAS ENTIÈREMENT TESTÉ

| Quoi | SHA | Manque |
|---|---|---|
| Planspiel FIDÉLITÉ : aucune boucle, mouvement seulement sur un fait réel daté | e484b33258 | banc sécurité complet |
| Planspiel EINSTELLEN lot 1 : autonomie 1–5 par ligne du catalogue, avec le vrai setter | f718fbcc24 | banc sécurité |
| V2 T-D vague 2, reconstruite (mémoire L6 + autonomie lecture L7) | bf52b2becb | intégration (voir §5) |

## 4. FAIT EN PARTIE

| Chantier | Ce qui est fait | Ce qui manque |
|---|---|---|
| **Dissection D1** (2 branches) | livrée (reprise/ablaeufe-dissection-1-1216 9b87ac0319) | rien |
| **Dissection D3** | livrée (reprise/ablaeufe-dissection-3-1216 915b1ab33c) | rien |
| **Dissection D4** bureau/transverses | **finie** : 707 fichiers, lecture prouvée, 172 Abläufe, 237 trous, 1 558 « Regler ohne Wirkung » (ea146178c4) | rien |
| **Dissection D5** jumeau/autopilot/crons | **finie** : 621 fichiers prouvés, 127 Abläufe, 70 isolés, 122 Schutz (dea533f84f) | rien |
| **Dissection D2** projets/LN | lecture prouvée de 687 fichiers, 14/14 lots conformes, D2.json assemblé : 112 Abläufe, 139 trous (3e0fdcfe03) | ① 1 banc rouge (`fristUmziehen` à rattacher à `fristenPflegen`) ; ② `d2-alt-zuordnung.json` (anciens ids) ; ③ `stufen_befunde` dans la référence ; ④ D2.md à régénérer |
| **D-LOHN** (paie, exception de la Chefin) | lecture prouvée de 268 fichiers / 54 145 lignes, 7 lots de constats, 96 Abläufe bruts (9408934cd1, posé par erreur sur la branche D5) | ① fusion (`lohn/zusammenfuehren.mjs`) ; ② contrôle « ligne contre contenu » des lots 01, 03, 05, 06 ; ③ enchaînement avec D5 ; ④ banc ; ⑤ divergence `vorschuss` (périmé ou non) |
| **Catalogue complet D1–D5 + LOHN** | rien | assemblage, liste des anciens Abläufe périmés à effacer |
| **Planspiel Einstellen** | autonomie par ligne du catalogue | Soll (bestätigen / ersetzen / zurück, « Alle abgeleiteten bestätigen »), autopilot par domaine, Netz 0–3, banc « N faits → N animations », O11 « tournée » à rejouer |
| **FIX-PROFILS** | lot 1 partiel, clé `fix:profile_sicht_1216` AUS (2dbb830839) | migration à renuméroter, lots 2–6 |
| **FIX-SERVEUR** | lots 1–5 poussés (ef3277b74f) | ① fusion de pose-1216-a dans la branche ; ② précalcul par tic de autonomie_stufe ×1535 et de la matrix ; lot 5 (dédoublonnage `file:*`) = décision de la Chefin |
| **FIX-CHIFFRES** | lots 1–10 | lot 11 (TempoKarte, C3–C12) ; G22 et Bedarfsprognose G19 (touchent la paie) |
| **ADAPT-JUMEAU-2** | lots 4–6 | 34 filtres serveur `[1-8]`, 8 ids trop longs |
| **V2** (nouveau moteur) | vague 1 de T-A, T-B, T-C, T-D ; R-A, R-B, R-C, R-D ; socle ; T-D vague 2 | **rien n'est intégré** ; vagues 2 de T-A et T-B perdues ; 4 rouges « keine Lohn » (dossier/lesen, resilienz/lesen) |
| **AUDIT 1–4** (lecture intégrale) | AUDIT-3 et AUDIT-4 : rapports livrés ; AUDIT-1 : début de lecture ; AUDIT-2 : découpage seul | preuve de lecture des 4 |

## 5. PERDU (jamais poussé), À REFAIRE ou à RECONSTRUIRE depuis l'historique

L'historique des fenêtres fermées est conservé. Il contient les fichiers qu'elles ont écrits : vérifié sur V2 T-A.

| Chantier | Perdu | Peut-on le reconstruire ? |
|---|---|---|
| FIX-VITESSE lots 1–4 | xlsx/pdf-lib à la demande, Mein Zwilling rapide, WirkungVorab, Dokumente, migration dokumente_work_mem | oui, depuis l'historique de la fenêtre FIX-VITESSE ; sinon à refaire |
| FIX-COHÉRENCE lot 1 | « mots vrais » 5.1–5.4, clé hotfix:wahre_worte_1216 | oui, depuis l'historique ; sinon à refaire |
| V2 T-A vague 2 | L7 ausfuehrung, registre, rapport | historique à extraire |
| V2 T-B vague 2 | fusions R-A/R-B/R-C, suche/varianten, rbPruefer, realZustand, wocheEntpacken, pruefen, strategie, tests | historique à extraire |

Les 3 extractions que j'avais lancées ont été coupées par la limite d'usage. Rien n'a été poussé.

## 6. OUBLIÉ (trouvé en comparant GitHub à la pose)

1. **Aucune mise en prod du front depuis 52ce3acb12**, alors que tout le §1 et le §2 attendent.
2. **4 migrations en prod sans leur fichier dans le dépôt** : `20261214120800` regler_schnell, `120900` netz_wortliste_schnell, `121000` netz_schutz_einmal, `121100` netz_woerter_schnell. Elles sont sur `reprise/l-1215`, 9 commits jamais fusionnés.
3. **Migration `20261116100000_projektierung_kv_rechte`** : dans le dépôt, jamais appliquée en prod (à examiner : périmée ou oubliée).
4. **TEL-PREMIUM** : 2 petites retouches CSS jamais fusionnées :
   - T1 604bcad792 : jeton `--tp-linie-stark` dans basis.css ;
   - T2 40bd708c1d : règle locale `.mx-sh-h small` retirée.
5. **Migrations écrites, pas appliquées** : `20261216110000` kette_historie, `110100` automatik_alle, `110200` frist_eine_quelle, `300000` signale_v2, `400000` jumeau_katalog, `400100` jumeau_nr_grenze, `400200` jumeau_meine_ablaeufe.
6. **Clés à allumer après la pose**, toutes AUS aujourd'hui :
   - hotfix:kette_historie_1216, hotfix:chiffres_1216, hotfix:eine_quelle_1216, hotfix:automatik_alle_1216, hotfix:frist_eine_1216 ;
   - hotfix:heute_fenster_1216, hotfix:fenster_soll_1216, hotfix:ma_mindestens_1216, hotfix:prognose_klar_1216 ;
   - zwilling:freigabe_vorab_1216 ;
   - concept:signale_v2_1216 (+ `signale_v2_cron_anwenden()`) ;
   - concept:ablaeufe_v2_1216, concept:jumeau_ablaeufe_1216.
7. **Soll** : après la migration 110000, reposer les Soll des maillons devenus mesurables.
8. **Mesures promises jamais faites** : regler/autonomie_lesen, echo_still en usage réel.
9. **Branche D-LOHN** : posée sur la branche D5 au lieu d'une branche à elle (à séparer).
10. **Rapports jamais remontés** : O7, O11 (12 rouges avec leur cause), contrat Planspiel. Ce sont des docs, à verser dans la pose.

## 7. CONSTATS DE FOND des dissections (ce que VERNETZUNG doit corriger)

- **Les niveaux d'autonomie n'agissent presque nulle part.**
  - D4 : sur 1 558 Regler, un seul agit vraiment (`autopilotDarf('verw',4)` dans dokumentAnfordernAuto.js:27).
  - D2 : les niveaux « ln » et « projekte » sont lus mais jamais appliqués. Un seul exécuteur réel : bandHandeln → LN/Unterschrift anfordern, dès le niveau 3, sous la clé `zwilling:band_handeln_1213` AUS.
  - D5 : sur 241 pas, seuls 32 lisent un niveau.
  - Paie : aucun code ne lit un niveau.
- **Le niveau vit à 4 endroits qui ne se parlent pas** :
  - la Katalogzeile ;
  - les domaines de l'autopilot ;
  - la Netz-Steuerung 0–3 ;
  - `katalog.js NIVEAU_MAX=3`.
- **Les Abläufe ne s'enchaînent pas** :
  - D4 : 237 trous ;
  - D2 : 139 trous ;
  - D5 : 70 Abläufe isolés.
  - Chaque trou a son branchement proposé.
- **Schutz** : D5 en relève 122, D2 137, LOHN 69. Chacun doit devenir un Regler dont la valeur par défaut est celle d'aujourd'hui (paie 0, garde-fou 1).
- **Paie** :
  - le niveau 4 de la règle AZK est câblé en dur, sans Regler (`azkMonatsentscheidRegel.js:145`) ;
  - les verrous de mois laissent passer `service_role` et les écritures sans JWT ;
  - `offeneFaelleLesen` rend une liste vide quand le magasin est illisible, et la Freigabe n'est alors plus bloquée.
- **Anciens Abläufe** :
  - périmés sûrs : `auslagen` (D4) ; `ausschreibung_angebot`, `altfall_klaerung`, `projekt_wochenstatus`, `fall_dossier` (D2) ;
  - **PAS** périmés : `monatsabschluss_lohn` et `vorschuss` (D-LOHN réfute D5).

## 8. DÉCISIONS qui restent à la Chefin (je ne les tranche pas seul : elles touchent l'argent, des droits ou des données)

- Lexoffice automatique (`autopilot:geld_1214` AUS).
- Purge des notifications lues de plus de 90 jours (efface des données).
- Dédoublonnage `file:*` (20,4 Mo).
- ArbZG strict (`planung:arbzg_streng`, `josan.arbzg_tor`).
- Treffpunkt nur UK/Kraft.
- Les 2 décisions Notation : Schuldfrage du 08.08, ponctualité n° 20.
