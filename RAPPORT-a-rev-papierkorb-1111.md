# RAPPORT — REVUE 35 « papierkorb » (branche a/rev-papierkorb-1111)

## État : FINI — aucun travail en cours
Tête de code : d4059319278f74293d276e8739694ea70970b9b2 (ce fichier est poussé par-dessus, sans changer le code).
Audit fusionné : a/mod-papierkorb-1111 @ b38d4d219b857100088f4230ac9ce928f6faf297 (inchangé depuis).

## Reste à faire (hors de cette fenêtre)
1. Fondre a/rev-papierkorb-1111 (un wagon à elle seule).
2. Mettre le code en service — il marche AVANT et APRÈS la migration.
3. Poser `supabase/migrations/20261111302000_papierkorb_endgueltig_archiviert.sql` : staging, puis production ;
   ensuite retirer l'entrée `ausstehend` « 20261111302000 » de supabase/baseline/manifest-abweichungen.json et réécrire le manifeste.
4. PK-10 (hors périmètre) : la fenêtre qui tient src/lib/roles.js ajoute l'onglet `papierkorb` de la Personalakte (voir plus bas).

## Corrections (chaque banc rouge avant, vert après)
| id | gravité | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| R1 | moyenne | src/modules/papierkorb/components/PapierkorbAnsicht.jsx:71-78 | boîte de confirmation qui échoue → ligne verrouillée pour toujours → ligne libérée | 8b16be786b |
| R2 | faible | PapierkorbAnsicht.jsx:34 | « Ältere Einträge laden » → l'indication disparaissait pendant le chargement → elle reste, bouton grisé | 54aa9badcd |
| R3 | moyenne | PapierkorbAnsicht.jsx:50, logic.js:129-140 | Projekt/LN/Akte restauré → sa liste restait périmée → elle se recharge tout de suite | 3dfd992c75 |
| PK-8 | moyenne | src/styles/modulPremium.js:184 (1+/1−, autorisé), PapierkorbAnsicht.jsx:109-118 | téléphone 360 px → tableau de 609 px dans un cadre de 315 px → une carte étiquetée par entrée (motif tbl-karten) | a53999bf60 |
| PK-7 | majeure | migration 20261111302000, repository.js, PapierkorbAnsicht.jsx | « Endgültig löschen » → ligne perdue sans archive ni journal → ligne ENTIÈRE dans papierkorb_verfallen (art 'endgueltig', verfallen_von) + event_log | 1b643a6743 |
| 050-F3 | majeure | PapierkorbAnsicht.jsx:33-34 | réseau coupé → « Failed to fetch » + « leer » → phrase allemande seule | CORRIGÉE eec8f0b3ae (audit), banc repris cf0b849d35 |
| P100-04 | majeure | idem | lecture en échec → « leer » avec l'erreur → l'erreur seule | CORRIGÉE eec8f0b3ae (audit), banc repris fdce1b4e16 |

## Migration 20261111302000 (numéro donné par le coordinateur) — NON POSÉE
- `papierkorb_leeren(uuid)` redéfinie : même signature, même garde (administrator seul, 42501), SECURITY DEFINER, search_path, grants ; archive la ligne entière (to_jsonb) dans `papierkorb_verfallen` PUIS la retire du Papierkorb (même modèle que la purge des 30 jours). Les PWA en cache archivent donc aussi.
- Fonction NEUVE `papierkorb_endgueltig_archivieren(uuid)` : même garde, même archivage + ligne event_log ; répond { ok, gefunden, archiviert, protokolliert }.
- `papierkorb_verfallen` + colonnes `art` ('frist'|'endgueltig', défaut 'frist') et `verfallen_von`.
- Client : porte neuve d'abord, repli sur papierkorb_leeren si PGRST202/42883/404 ; ligne du Verlauf posée par le poste seulement si le serveur ne l'a pas écrite (jamais deux lignes).
- Risque faible (protège des données, aucun droit retiré ni élargi, RLS de l'archive inchangée) → pas d'interrupteur. Verrou : `for update` ; si l'archive n'est pas écrite, rien n'est retiré.
- Retour arrière écrit en tête de la migration. Manifeste : `ausstehend`, `db-manifest vergleich` → 0 écart.
- Banc existant réécrit AUSSI strict : src/__tests__/ext21/qcm-k12-8b-papierkorb-purge-und-endgueltig.test.jsx ④ (l'ancien Entscheid « ce geste n'archive pas » est remplacé par la décision n° 23).

## Commits de l'audit
| commit | verdict |
|---|---|
| eec8f0b3ae (1) | BON ; un cas restant complété par 8b16be786b |
| 8b24ab648a (2) | BON ; un défaut d'affichage complété par 54aa9badcd |
| 18d19836b5 (3) | BON |
| f9b7d07e21 (4) | BON |
| b38d4d219b (5) | BON |

## Décisions tranchées
- PK-9 (9d8f0d5a0b) : le bouton « Wiederherstellen » reste lié à sonder.vollzugriff ET schreiben.dateien. Écarté : un bouton par domaine calé sur la porte serveur.
- PK-11 (9d8f0d5a0b) : pas de « tout restaurer » pour les Kästen d'une Baustelle ; l'écran dit combien d'entrées attendent. Écarté : restauration en bloc.
- PK-7 (1b643a6743) : archivage, décision n° 23.
- PK-10 (d405931927) : appliqué dans la limite de mes fichiers (voir plus bas).
- Aucune décision ouverte.

## Fautes hors périmètre (détail : src/__tests__/rev-papierkorb-1111/HORS-PERIMETRE.md)
- PK-10 — src/lib/roles.js:222-223,339 (listes d'onglets, fichier à invariant) + src/legacy/App.jsx:5603 (entrée de la loupe, lot C) : la vue n'existe que sous Personalakte › Dokumente (src/modules/verwaltung/components/VerwaltungBereich.jsx:3111). À faire : un onglet `papierkorb`, garde darfPapierkorbLesen, rendu `<PapierkorbAnsicht drole={rolle} toast={toast} />` dans le switch de VerwaltungBereich.jsx:3100-3111 (ligne remplacée, pas insérée).
- PK-9 — supabase/migrations/20261030300000_ext21_papierkorb_stufe2.sql:215 : hors « dokumente », la porte papierkorb_wiederherstellen n'exige que sonder.vollzugriff ; l'écran exige aussi schreiben.dateien (logic.js:33-34). Pour aligner : resserrer la porte par une migration, pas ouvrir l'écran.

## Bancs joués (codes de sortie nus)
- Domaine (rev-papierkorb-1111, mod-papierkorb-1111, ext21/, beiseite/rollenlisten-auf-rechte, lib/k4-eventlog-nur-insert, w2/m02-manifest-rekonstruktion-pglite) : 21 fichiers, 284 tests → 0
- Bancs-gardes qui balaient supabase/migrations + ext21 : 29 fichiers, 498 tests → 0
- Bancs qui lisent modulPremium.js / tbl-karten : 24 fichiers, 357 tests → 0
- lauf4/liens, lauf4/bilan, lauf4/deckung-plan : 43 tests → 0
- node scripts/db-manifest.mjs vergleich → 0 écart
- npx eslint (fichiers touchés) → 0
- git diff --numstat : src/legacy/App.jsx, src/styles.js, src/lib/roles.js vides ; src/styles/modulPremium.js 1/1 (PK-8, autorisé)
