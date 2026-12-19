# BESOIN COMPTE 1 — I107 ④ (C2-ROUGES-C2-SEULS, 19.12.2026) : clés V2 du compte 1 au plan du pilote, fiches -1219 du compte 1

Branche du compte 2 : `reprise/c2-seul-pilot-fiches-1219`, sur la pose n essai @5b7489ad20.
Le banc `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` (« liste exacte ») veut : chaque fiche `docs/schalter/concept-v2-*.md`
= une clé de `src/modules/v2/pilot/plan.js`, et inversement. Sur la pose n : 108 fiches, 49 clés → 59 fiches sans clé.
Le compte 2 a rangé les 57 clés V2 (59 − 2 clés Projekte/Auftrag) dans `plan.js`, par la ligne **Profil** de leur fiche.
Base : la liste unifiée de BANCS-UNIQUES (d6e8e83f61, I72 « C2-ROUGES-POSE-N »), sans les 12 clés dont la fiche n'est pas sur n,
plus 4 clés rangées ici (audit54, buero_listen, glossar, entscheidung_anlegen). Rien n'est écrit dans une zone du compte 1.

## 1. Clés du compte 1 rangées au plan — À CONFIRMER (phase et population)

Phases : referenz = moteur sans écran (MOTOR = personne) ; vergleich / pilot = écrans de la direction (LEITUNG = chefin, master) ;
vorbereitung = profils du Wochenplan (PLAN = 15 profils) ou population nommée ; l'Einsatzleitung n'entre qu'à « vorbereitung » (banc).
Une autre phase ou population → dites-la, le compte 2 change la ligne (une ligne par clé, aucune ligne de l'app).

| clé | fiche créée par | phase proposée | sieht |
|---|---|---|---|
| `concept:v2_audit_10_4_1219` | 1fcd6827a7 V2-MZ audit 10.4 (rapport compte 2, f66f78b5fa) : les écart | vorbereitung | PLAN |
| `concept:v2_audit_19_1218` | 0b824e078d AUDIT §19 : rapport docs/plan-1217/audit/AUDIT-19.md (19.1  | vorbereitung | Object.freeze(["chefin", "einsatzleiter"]) |
| `concept:v2_audit_terrain_1218` | 8439ff7f92 AUDIT §10.5 + §12 : rapport + corrections simples A1-A3 sou | referenz | MOTOR |
| `concept:v2_audit_zwilling_1218` | 67287c9a67 Audit §09/§10 (fenêtre P) : AUDIT-09-10.md ; clé AUS concep | vorbereitung | PLAN |
| `concept:v2_audit16_1218` | 9ffa4fd3f6 A36 : fiche concept:v2_audit16_1218 — Empfehlung: aus (aucu | referenz | MOTOR |
| `concept:v2_ausfuehrung_1218` | 3ed11ec067 LOT E : écran d'exécution des dossiers de décision (états l | vorbereitung | Object.freeze(["chefin", "einsatzleiter"]) |
| `concept:v2_bedingungen_libell_1218` | 85aa3b5a67 QUELLEN L4 monté (arbitrage COORD 21:55) : Leitstand.jsx l. | pilot | LEITUNG |
| `concept:v2_befund_l2_1218` | cf1de4405f L2 : fiche, banc catalogue, index et manifeste régénérés | referenz | MOTOR |
| `concept:v2_bestaetigung_verantwortlich_1219` | 1a2fe5e05a P · F37 (compte 2) intégré : responsable par confirmation + | vergleich | LEITUNG |
| `concept:v2_buero_listen_1219` | a96ee906bb A52 (b) n°25 (V2-RACCORD) : quatre listes Büro sur la lectu | referenz | MOTOR |
| `concept:v2_dossier_1218` | 2a77158da2 R6 : dossier de décision stocké (diagnostic, options, choix | vorbereitung | Object.freeze(["chefin", "einsatzleiter"]) |
| `concept:v2_ecran_modi_1218` | c325737d2b P lot D-2 (WIP) : Steuerung 4 choix, Szenarien entrée uniqu | vorbereitung | PLAN |
| `concept:v2_ecran_steuerung_1218` | c325737d2b P lot D-2 (WIP) : Steuerung 4 choix, Szenarien entrée uniqu | vergleich | LEITUNG |
| `concept:v2_ecran_szenarien_1218` | c325737d2b P lot D-2 (WIP) : Steuerung 4 choix, Szenarien entrée uniqu | vorbereitung | PLAN |
| `concept:v2_entscheidung_anlegen_1219` | 0bc4298ac0 A2 : écran Entscheidung anlegen — créer, pré-vérifier, déci | vorbereitung | LEITUNG |
| `concept:v2_ereignisse_r10_1218` | c82c936648 R10 : catalogue §12.1 reconnaît material_defekt / schicht_o | referenz | MOTOR |
| `concept:v2_erinnerung_sofort_1218` | 020b710c95 L3 : fiche, limite « Version der Bestätigung: nicht gelesen | vorbereitung | Object.freeze(["einsatzleiter"]) |
| `concept:v2_glossar_1219` | 9855818ce0 A30 : glossaire 19.2 — Projektierung et Netz pointent le bo | pilot | LEITUNG |
| `concept:v2_krise_finition_1218` | fdd0b7c3a4 P-B finitions crise (fenêtre P) : clé AUS concept:v2_krise_ | vergleich | LEITUNG |
| `concept:v2_lage_gesten_1218` | d4908109b2 QUELLEN L2 : gestes « Ursache prüfen » / « Optionen verglei | pilot | LEITUNG |
| `concept:v2_lage_kopf_details_1218` | 8cb263ddd4 QUELLEN L1 : en-tête de la Lage (concept 10.2) — « KW 51 ·  | pilot | LEITUNG |
| `concept:v2_lage_umfang_1218` | 1b718d10dc QUELLEN H (vue) : Umfang alle/diese Baustellen dans la Lage | pilot | LEITUNG |
| `concept:v2_parallel_1218` | 5b38f54e1f V2 G3 (AUDIT-16, 16.7) : consommateurs V1 lus en parallèle  | referenz | MOTOR |
| `concept:v2_pilot_1218` | a7d90436ed AUDIT §17 (B) : concept:v2_pilot_1218 (AUS) — fiche d'une d | referenz | LEITUNG |
| `concept:v2_projekte_deckel_1219` | b6ba18d476 A14 : clé concept:v2_projekte_deckel_1219 (AUS) — zulaessig | MANUELL | — |
| `concept:v2_quellen_1218` | 7541c90954 QUELLEN R3+E4 : tampon « Stand hh:mm · Quelle » + 6 états p | vorbereitung | PLAN |
| `concept:v2_signale_alle_1218` | 9593aed09e SIGNALE ALLE : les types adressés à un rôle apparaissent au | vorbereitung | Object.freeze(PROFILE.filter((p) => p !== "lohn")) |
| `concept:v2_terrain_l1_1218` | 0e3902c180 L1 : faits du serveur, « schon getan » et critère de fin da | vorbereitung | PLAN |
| `concept:v2_vergleich_tranche_1218` | 9b206245ab QUELLEN K4 (audit B, 17.2 ⑤) : la première tranche dans le  | vergleich | LEITUNG |
| `concept:v2_vertraege_echt_1218` | 348a317bf7 V2 G5 (AUDIT-16) : contrats 16.3 sur leurs vrais appelants  | referenz | MOTOR |
| `concept:v2_ziel_echt_1218` | 9908463a8e QUELLEN P-F (audit P, concept 10.6 l.814) : « Gleiches Ziel | vorbereitung | PLAN |
| `concept:v2_zwilling_echt_1218` | d07f096c67 P Büro/Strategie B2+B3 : Büro (Wer fehlt? quatre listes, le | vorbereitung | PLAN |
| `concept:v2_zwilling_suite_1218` | 501ac3d18b P lot D suite (WIP) : clé concept:v2_zwilling_suite_1218 AU | vorbereitung | PLAN |

## 2. « Lohn / Projekte : manuell » — hors plan (liste nommée `MANUELL` de plan.js)

`concept:v2_projekte_deckel_1219` (compte 1, A14) et `concept:v2_auftrag_ein_fakt_1219` (compte 2, A17) touchent Projekte / Auftrag :
le plan du pilote n'a aucune clé de paie ni de projet (banc : « aucune clé de paie ni de projet »). Elles gardent leur fiche ; le banc
vérifie qu'elles sont dans `MANUELL`, absentes du plan, et que leur nom porte un mot de projet. Rien à faire, sauf désaccord.

## 3. Fiches « -1219 » du compte 1 : manques au format §2bis (PROMPT-COMPTE-2 §2/§2bis)

`scripts/c2-fichen/pruefen.mjs` contrôle toutes les fiches en -1219 comme compte 2. Ces 10 fiches sont du compte 1 : elles sont
maintenant LISTÉES seulement (liste nommée `KONTO1_1219`, comme les fiches _1213 à _1218), plus jamais rouges au compte 2.
Leurs manques, pour le compte 1 (le compte 2 n'y touche pas) :

```
concept-v2-buero-listen-1219.md — Empfehlung: an · Rückweg: App identisch · Lohn/Projekte : manuell · Standardwerte
fix-planspiel-namen-recht-1219.md — Empfehlung: an · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Standardwerte
fix-quellen-widerspruch-1219.md — Empfehlung: an · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Lohn/Projekte : manuell · Standardwerte
fix-schluss-veraltet-1219.md — Empfehlung: an · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Lohn/Projekte : manuell · Standardwerte
fix-v2-dossier-garde-1219.md — Rückweg: App identisch
fix-v2-eskalation-katalog-1219.md — Profil · Empfehlung: an · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Lohn/Projekte : manuell · Standardwerte
fix-v2-leitung-kennung-1219.md — Profil · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Standardwerte
fix-v2-signal-domaenen-1219.md — Profil · Empfehlung: an · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Lohn/Projekte : manuell · Standardwerte
fix-v2-signal-was-text-1219.md — Profil · Empfehlung: an · Rückweg: App identisch · Rückweg: was in der Datenbank bleibt · Lohn/Projekte : manuell · Standardwerte
perf-planspiel-vorladen-1219.md — Profil · Empfehlung: an · **Rückweg** · Standardwerte
```

Format attendu (une ligne chacune) : `**Profil** : …` en allemand ; `Empfehlung: an` (ou aus, motivé) ; `**Rückweg** : …` qui dit
« App identisch » ET ce qui reste en base ; `Lohn/Projekte : manuell, auf Wunsch des Chefs` si la fiche parle de paie ou de projets ;
« Valeurs par défaut … » ou « aucune valeur à poser » avec la source.
