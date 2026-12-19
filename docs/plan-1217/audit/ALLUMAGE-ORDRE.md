# Contrôle de l'ordre d'allumage — pose m et reste de la pose l (C2-ALLUMAGE-ORDRE, lot F47, 19.12.2026)

Fenêtre C2-ALLUMAGE-ORDRE du compte 2. **Lecture seule** : aucun fichier existant n'est modifié, rien n'est allumé.
Documents contrôlés (branche `reprise/plan-1217` @086a975942) :
- `docs/plan-1217/allumage-pose-m.md` (12 lignes) ;
- `docs/plan-1217/allumage-pose-l-reste.md` (28 clés).

Code et fiches lus sur `reprise/pose-1218-m` @cea0b203ea. État de prod utilisé (je ne lis pas la prod) :
`docs/plan-1217/einstellung/ist-prod.json` (relevé 20:30Z), plus les 8 allumages de la COORDINATION 1 cités dans
`REPONSES.md` et dans l'en-tête de `allumage-pose-l-reste.md` (`scripts/c2-allumage/allumages-coord.json`).

Outil : `scripts/c2-allumage/pruefen.mjs`. Il est relancé ainsi :

```
git show origin/reprise/plan-1217:docs/plan-1217/allumage-pose-l-reste.md > /tmp/l.md
git show origin/reprise/plan-1217:docs/plan-1217/allumage-pose-m.md > /tmp/m.md
node scripts/c2-allumage/pruefen.mjs --check /tmp/l.md --check /tmp/m.md      # les deux, à la suite
node scripts/c2-allumage/pruefen.mjs --check docs/plan-1217/audit/ALLUMAGE-ORDRE.md   # la liste corrigée ci-dessous
```

Le script lit la table « Ordre conseillé » (colonnes « Clé » et « Prérequis »). Pour chaque clé, il cherche les dépendances
dans trois sources : la table, l'en-tête de la fiche (« avec », « après », « nach », « erst wenn », « Effet seulement si »…)
et la garde du code (`… && …` dans le fichier qui pose la clé). Il vérifie ensuite les points (a) à (g) de l'ordre F47.

**Clés contrôlées : 40 lignes, 39 clés distinctes** (`vernetzung:pont_1218` est dans les deux documents).

---

## 1. Écarts

### Bloquants (à régler avant d'allumer)

| # | Point | Clé(s) | Écart | Preuve |
|---|-------|--------|-------|--------|
| E1 | (d) | `vernetzung:pont_1218` | **`vernetzung:wirkung_projekte_1217` vaut « an » en prod.** Le pont lance aussi les suites Projekte (« dont le pont projekte », pose m § 12). L'allumer maintenant automatiserait les projets. C'est contraire à l'ordre du Chef (« Lohn/Projekte : manuell »). | `ist-prod.json` (20:30Z) : `"vernetzung:wirkung_projekte_1217": "an"` ; aucun retour connu depuis. `allumage-pose-m.md` l.34 exige pourtant « `wirkung_projekte` **AUS** ». |
| E2 | (d) | `vernetzung:pont_1218` (pose l reste, D.1) | Le document « reste » ne cite **pas** `wirkung_projekte_1217`. Son contrôle « avant » ne vérifie que `wirkung_lohn`. Ses prérequis oublient aussi `vernetzung:ausfuehrer_1217` et `vernetzung:leser_1217`. Ces deux-là sont « an » en prod : ce dernier oubli ne bloque pas. | `allumage-pose-l-reste.md` l.61 et § D |
| E3 | (e) | `vernetzung:pont_1218` | **Doublon** : la clé est dans les deux documents (pose m n° 12, pose l reste D.1), avec des prérequis différents. | les deux tables |
| E4 | (f) | `concept:v2_modell_1218` (B.18) | La fiche dit **« ⚠ Ne PAS allumer »** tant que les lecteurs réels du projet et des LV n'existent pas. Sinon, le domaine `projekt` est « zu bestätigen » partout et plus aucune Schicht n'est « bereit ». La clé touche aussi les **projets** (c). | `docs/schalter/concept-v2-modell-1218.md` l.9–10 |
| E5 | (f) | `concept:v2_ergebnis_1218` (B.13) | La fiche dit **« ⚠ Ne PAS allumer »** avant qu'une lecture réelle (dossier, chaîne, leçons) n'alimente l'écran : aujourd'hui, c'est la copie seule. | `docs/schalter/concept-v2-ergebnis-1218.md` l.19 |
| E6 | (c) | `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217` (C.2) | Les gestes « Alles auf Maximum (**außer Lohn**) » et « Alle Ketten auf Maximum » montent aussi le Bereich **Projekte** à 4. La paie est exclue, **les projets ne le sont pas** : la clé touche les projets. | fiches `planspiel-pupitre-regeln-1217.md` l.13, `planspiel-pupitre-motor-1217.md` l.12 |

### Ordre et dépendances

| # | Point | Clé(s) | Écart |
|---|-------|--------|-------|
| E7 | (b) | `concept:v2_lage_kopf_details_1218`, `concept:v2_lage_gesten_1218`, `concept:v2_vergleich_tranche_1218` (pose m n° 4, 5, 6) | Ces clés dépendent de `concept:v2_ecran_lage_voll_1218`, `concept:v2_ecran_dossier_1217` et `concept:v2_ecran_vergleich_1217`. Aucune des trois n'est « an » en prod : elles sont dans le **reste de la pose l** (B.3, B.5, B.7). **La pose m n° 4 à 6 doit donc passer APRÈS la pose l reste B.** Lue seule, la pose m allume ces trois clés sans effet. |
| E8 | (b) | `concept:v2_echte_daten_1217` (B.1) ↔ `concept:v2_krise_voll_1218` (B.8 b) et `concept:v2_vergleich_tranche_1218` (pose m n° 6) | **Les deux côtés ne peuvent pas marcher ensemble.** La crise complète et la tranche du Vergleich ne s'affichent que sur la copie, donc avec B.1 AUS. Allumer les trois, c'est allumer deux clés sans effet. |
| E9 | ordre | pose l reste, B.1 | La table met B.1 (données réelles) **en tête** de B. Le texte « Ordre conseillé » la met **après** B.2–B.14. J'ai suivi le texte. |
| E10 | ordre | pose m, n° 7 et 8 | La table numérote le dossier (7) avant `v2audit:g6_wohnort_1218` (8). Le texte dit « 8 précède 7 » (aucun dossier stocké sans la règle « pas de lieu de vie »). La fiche de g6 dit « avec » le dossier, donc l'ordre est libre : j'ai suivi le texte, **g6 d'abord**. |

### Forme des fiches (non bloquant)

| # | Point | Clé(s) | Écart |
|---|-------|--------|-------|
| E11 | (f) | les **28** clés du reste de la pose l | La fiche ne porte pas **« Empfehlung: an »**. Le document le dit lui-même : ce sont des « fonctions nouvelles, à allumer sur décision ». Parmi elles, `vernetzung:pont_1218` est aussi dans la pose m. Or la pose m dit ne retenir que des fiches « Empfehlung: an » : le pont y est entré sans elle (§ 12, ajouté par B). |
| E12 | (f) | `stammdaten:ma_anlage_1218`, `fix:abwesenheit_fremd_maid_1218`, `planspiel:pupitre_1217`, `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217`, `planspiel:pupitre_stopp_1217`, `vernetzung:pont_1218` | Pas de ligne **`**Rückweg**`**. Le retour est écrit, mais sous une autre forme : « Retour : … » ou « Retour en arrière ». |
| E13 | (a) | 21 clés : `stammdaten:ma_anlage_1218`, `fix:v2_geld_sicht_1218` et 19 clés `concept:v2_*` du reste de la pose l (écrans, signale, quellen_zeit, assistent, modell) | **Absentes du manifeste** `schalterManifest.json`. Pourtant le manifeste est à jour (`--pruefen` : « aktuell »), et la fiche et un lecteur existent pour chacune. La cause est la méthode du collecteur (`scripts/messung-schalter-manifest.mjs`). Il ne voit que `schalterAn("…")` en clair et les constantes nommées `…SCHALTER…`. Ces clés passent par `V2_KRISE_VOLL`, `V2_ECHTE_DATEN`, `V2_SIGNALE`… L'écran Admin les sous-compte. |

### Ce qui est conforme

- (c) Relu à la main ce que le script signale « à relire » : `concept:v2_ecran_selbst_1217`, `concept:v2_selbst_faelle_1217`,
  `concept:v2_echte_daten_1217` et `planspiel:pupitre_1217` nomment Projekte, mais seulement **pour lire ou montrer**. Le Stopp par
  domaine ne fait que freiner. Aucune de ces clés n'automatise les projets.
- (a) **Les 39 clés ont leur fiche** `docs/schalter/<clé>.md` et au moins un lecteur hors bancs (client ou `read_from ->>` au serveur).
- (c) Aucun **nom** de clé ne relève de la paie ou des projets. `vernetzung:wirkung_lohn_1217` n'est dans aucune liste et reste absente en prod.
- (g) Aucune clé n'est rallumée par erreur : les deux clés déjà « an » (`fix:v2_geld_sicht_1218`, `fix:abwesenheit_fremd_maid_1218`) sont marquées **FAIT**.
- Les prérequis hors liste sont tous « an » en prod : `hotfix:stunden_einmal_1215`, `zwilling:mein_zwilling_1205`, `concept:planspiel_1215`, `concept:signale_v2_1216`, `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `vernetzung:ereignis_1217`, `vernetzung:leser_1217`.

### À savoir (hors du périmètre des clés)

- `concept:v2_signal_zustaende_1218` est déjà « an » (21:59Z), mais reste **sans effet** tant que `concept:v2_signale_1218` et `concept:v2_echte_daten_1217` sont AUS. La liste corrigée les allume (n° 26 et 27).
- En prod, `vernetzung:wirkung_geld_1217` et `vernetzung:wirkung_ln_1217` valent aussi « an ». La fiche `vernetzung-wirkung-1217.md` dit que leurs gestes restent à 1 (humains). Je le signale seulement : ce n'est pas une clé des deux documents.

---

## 2. LISTE CORRIGÉE PROPOSÉE (ordre complet, prêt à copier)

Ce que la liste corrigée change :
- les deux clés déjà faites sont retirées ;
- les clés « Ne PAS allumer » (E4, E5) et celles qui touchent les projets (E1, E6) sont écartées ;
- un seul côté du conflit E8 est gardé : les **données réelles**. L'ordre du Chef veut que tout marche tout seul, et la crise complète ne montre que des prix d'exemple (« Testdaten ») ;
- la pose m passe après les écrans de la pose l (E7) ;
- `v2audit:g6_wohnort_1218` passe avant le dossier (E10).

Le script relit cette table : `node scripts/c2-allumage/pruefen.mjs --check docs/plan-1217/audit/ALLUMAGE-ORDRE.md` ne doit trouver
**aucun écart (b), (c), (d), (e) ni (g)**. Il reste seulement E11 à E13, qui portent sur la forme des fiches (banc ⑫).

| # | Clé | Côté | Prérequis |
|---|-----|------|-----------|
| 1 | `stammdaten:ma_anlage_1218` | client | — · correctif PRIORITÄT 1 ; seulement après la recette MA au staging (COORD 22:36) |
| 2 | `concept:v2_ecran_lage_1217` | client | — |
| 3 | `concept:v2_ecran_lage_voll_1218` | client | `concept:v2_ecran_lage_1217` |
| 4 | `concept:v2_ecran_wochenplan_1217` | client | — |
| 5 | `concept:v2_ecran_dossier_1217` | client | `concept:v2_ecran_lage_1217` ou `concept:v2_ecran_wochenplan_1217` (hôtes) |
| 6 | `concept:v2_warum_1218` | client | `concept:v2_ecran_lage_1217` |
| 7 | `concept:v2_ecran_vergleich_1217` | client | — |
| 8 | `concept:v2_ecran_krise_1217` | client | — (onglet Szenarien ; la crise COMPLÈTE n'est pas allumée, voir plus bas) |
| 9 | `concept:v2_ecran_mz_1217` | client | `zwilling:mein_zwilling_1205` |
| 10 | `concept:v2_ecran_selbst_1217` | client | — |
| 11 | `concept:v2_selbst_faelle_1217` | client | `concept:v2_ecran_selbst_1217` |
| 12 | `concept:v2_ecran_stadt_1217` | client | `concept:planspiel_1215` |
| 13 | `concept:v2_ecran_terrain_1217` | client | — (aussi Heute de l'app Mitarbeiter) |
| 14 | `concept:v2_libellen_1218` | client | — |
| 15 | `concept:v2_quellen_1218` | client | — |
| 16 | `concept:v2_bedingungen_libell_1218` | client | `concept:v2_ecran_lage_1217` ; `hotfix:stunden_einmal_1215` |
| 17 | `concept:v2_lage_kopf_details_1218` | client | `concept:v2_ecran_lage_voll_1218` |
| 18 | `concept:v2_lage_gesten_1218` | client | `concept:v2_ecran_lage_voll_1218` ; `concept:v2_ecran_dossier_1217` |
| 19 | `v2audit:g6_wohnort_1218` | serveur + client | migration 20261218540000 ; avant le dossier (règle présente au premier dossier) |
| 20 | `concept:v2_dossier_1218` | serveur + client | migration 20261218490000 ; `concept:vernetzung_1217` ; `vernetzung:ausfuehrer_1217` ; `v2audit:g6_wohnort_1218` |
| 21 | `concept:v2_ausfuehrung_1218` | client | `concept:v2_dossier_1218` |
| 22 | `concept:v2_audit_19_1218` | client | `concept:v2_ausfuehrung_1218` |
| 23 | `v2audit:g3_messung_1218` | serveur + client | migration 20261218540100 ; `concept:v2_dossier_1218` ; `concept:v2_audit_19_1218` |
| 24 | `concept:v2_echte_daten_1217` | client | après tous les écrans (2 à 18) : les écrans passent de la copie aux données réelles |
| 25 | `concept:v2_quellen_zeit_1218` | client | `concept:v2_echte_daten_1217` |
| 26 | `concept:v2_signale_1218` | client | `concept:signale_v2_1216` ; `concept:v2_echte_daten_1217` (rend effective `concept:v2_signal_zustaende_1218`, déjà « an ») |
| 27 | `concept:v2_assistent_1218` | client | `concept:v2_echte_daten_1217` |
| 28 | `planspiel:pupitre_1217` | client | `concept:planspiel_1215` (Steuerpult : aucune écriture par la clé) |
| 29 | `planspiel:pupitre_stopp_1217` | serveur + client | migration 20261218450000 (posée) ; `planspiel:pupitre_1217` (le Stopp ne fait que freiner) |
| 30 | `planspiel:jumeau_live_1218` | client | `concept:planspiel_1215` |

Copie brute, une clé par ligne, dans l'ordre :

```
stammdaten:ma_anlage_1218
concept:v2_ecran_lage_1217
concept:v2_ecran_lage_voll_1218
concept:v2_ecran_wochenplan_1217
concept:v2_ecran_dossier_1217
concept:v2_warum_1218
concept:v2_ecran_vergleich_1217
concept:v2_ecran_krise_1217
concept:v2_ecran_mz_1217
concept:v2_ecran_selbst_1217
concept:v2_selbst_faelle_1217
concept:v2_ecran_stadt_1217
concept:v2_ecran_terrain_1217
concept:v2_libellen_1218
concept:v2_quellen_1218
concept:v2_bedingungen_libell_1218
concept:v2_lage_kopf_details_1218
concept:v2_lage_gesten_1218
v2audit:g6_wohnort_1218
concept:v2_dossier_1218
concept:v2_ausfuehrung_1218
concept:v2_audit_19_1218
v2audit:g3_messung_1218
concept:v2_echte_daten_1217
concept:v2_quellen_zeit_1218
concept:v2_signale_1218
concept:v2_assistent_1218
planspiel:pupitre_1217
planspiel:pupitre_stopp_1217
planspiel:jumeau_live_1218
```

## 3. Hors de la liste corrigée (et pourquoi)

| Clé | Décision | Pourquoi |
|-----|----------|----------|
| `fix:v2_geld_sicht_1218` | déjà faite | allumée 22:19:22Z (staging + prod) : ne pas la rallumer (g) |
| `fix:abwesenheit_fremd_maid_1218` | déjà faite | allumée 22:26:03Z : ne pas la rallumer (g) |
| `vernetzung:pont_1218` | **bloquée** | E1 : `vernetzung:wirkung_projekte_1217` est « an » en prod. Elle ne pourra entrer qu'une fois cette clé **AUS** en prod (vérifiée par le contrôle SQL ci-dessous), et seulement sur décision de la Geschäftsführung. Elle passe alors en dernier, après `vernetzung:ausfuehrer_1217`, `vernetzung:leser_1217` et `vernetzung:ereignis_1217`. |
| `concept:v2_modell_1218` | écartée | E4 : la fiche dit « Ne PAS allumer » (domaine projekt) |
| `concept:v2_ergebnis_1218` | écartée | E5 : la fiche dit « Ne PAS allumer » (copie seule) |
| `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217` | écartées, **décision du Chef** | E6 : « auf Maximum » monte aussi le Bereich Projekte. Lohn/Projekte : manuell, auf Wunsch des Chefs |
| `concept:v2_krise_voll_1218`, `concept:v2_vergleich_tranche_1218` | non allumées | E8 : sans effet une fois `concept:v2_echte_daten_1217` allumée. Si la Geschäftsführung préfère la copie, on fait l'inverse : on les allume et on retire n° 24 à 27. |
| `vernetzung:wirkung_lohn_1217`, `vernetzung:wirkung_projekte_1217` | AUS | paie et projets : jamais dans une liste d'allumage |

Contrôle en lecture seule, à faire par la COORDINATION 1 avant tout allumage du pont :

```sql
select coalesce((select value ->> 'vernetzung:wirkung_projekte_1217' from public.app_config where key = 'read_from'), 'AUS') as projekte,
       coalesce((select value ->> 'vernetzung:wirkung_lohn_1217'     from public.app_config where key = 'read_from'), 'AUS') as lohn;
-- attendu avant le pont : projekte <> 'an' ET lohn <> 'an'
```

## 4. BESOIN COMPTE 1

1. **E1** : décider de `vernetzung:wirkung_projekte_1217`, qui vaut « an » en prod selon le relevé de 20:30Z. Tant qu'elle reste « an », **ne pas allumer `vernetzung:pont_1218`**. Corriger aussi `allumage-pose-l-reste.md` § D (E2).
2. **E7** : allumer la pose m n° 4 à 6 seulement après la pose l reste B.3, B.5 et B.7.
3. **E13** : élargir `scripts/messung-schalter-manifest.mjs` aux constantes `V2_…` / `…_AN` (21 clés non comptées), puis regénérer le manifeste par son script. Ce n'est pas une zone du compte 2.
