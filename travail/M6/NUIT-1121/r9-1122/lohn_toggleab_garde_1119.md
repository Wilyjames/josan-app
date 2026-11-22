# R9 · lohn:toggleab_garde_1119 (n°451, PAIE) — staging seul, 22.11.2026 (rapport écrit à 19:36Z)

**Verdict : OUI avec réserve.** Mois ouvert, nom unique : sous AUS et sous AN, cocher puis décocher donne **la même écriture**, relue en base. Mois clos : sous AN, les cases sont **grisées avec le motif** (sous AUS, non). Réserves : le clic de refus en mois clos et le cas homonymes n'ont **pas pu être joués** sur une fiche R9 (voir Limites).

- Clé au staging : **absente** avant (relue 19:28Z), **"an"** de 19:33Z à 19:35Z, **absente** à la fin (relue 19:35Z, deux fois).
- Build servi : index-yqskQKpH.js / App-cRxSXdOw.js (contient bien la garde `lohn:toggleab_garde_1119`). Compte : r9-m6-1117, profil Administrator, 1280 px. Écran : Lohn & Gehalt › Lohn-Monat.
- Le premier essai (19:19–19:21Z) avait déjà joué AUS puis AN. Je l'ai repris : un AUS rejoué depuis le MÊME état de départ que l'AN, la sonde des mois sous AUS et sous AN, un AN rejoué avec relecture de la structure.

## AUS vs AN — (a) mois ouvert (Novembre 2026), nom unique (fiche R9, une seule fiche de ce nom en base)

| essai | état Lohn avant (version, empreinte) | cocher → écriture | état après cocher | décocher → écriture | état après décocher |
|---|---|---|---|---|---|
| AUS (1er essai) | v13, `99914b93…` (vide) | POST kv_zeilen_setzen (198 o) | v14, la ligne R9 porte une date | PATCH app_state (97 o) | v15, `a53a69e0…` |
| AN (1er essai) | v15, `a53a69e0…` | PATCH app_state (121 o) | v16, la ligne R9 porte une date | PATCH app_state (97 o) | v17, `a53a69e0…` |
| **AUS rejoué** | v17, `a53a69e0…` | **PATCH app_state (121 o)** | v18, même id R9, une date | **PATCH app_state (97 o)** | v19, `a53a69e0…` |
| **AN rejoué** | v19, `a53a69e0…` | **PATCH app_state (121 o)** | v20, même id R9, une date | **PATCH app_state (97 o)** | v21, `a53a69e0…` |

- Depuis le même état de départ, AUS et AN font **la même suite de requêtes, de la même taille**, et écrivent **la même clé** (l'id de la fiche R9, relu en base comme son `source_key`). Les empreintes après « cocher » diffèrent seulement par l'heure écrite.
- L'écart du 1er AUS (kv_zeilen_setzen au lieu de PATCH) vient de l'état de départ vide, pas de la clé : rejoué depuis l'état de l'AN, AUS écrit exactement comme AN.
- Sous AN, en mois ouvert : case ni grisée, ni titrée, aucun toast de refus (même DOM qu'AUS).
- Aucune cloche : la garde réseau n'a bloqué que des lectures `GET notifications`. Aucun POST de cloche ou de notification. Aucune erreur de page, aucune réponse HTTP ≥ 400.

## (b) mois clos — seulement observé
- Au staging, la Sperre centrale a **Septembre et Octobre 2026 clos** (état `state:monatsabschluss` v27, inchangé). Je n'ai clos aucun mois.
- Sous AUS : Octobre 16 cases, 0 grisée ; Septembre 15 cases, 0 grisée.
- Sous AN : Octobre **16/16 grisées**, motif « Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich. » ; Septembre **15/15 grisées**, motif « September 2026 — … ». Novembre (ouvert) : 0 grisée.
- Aucun clic dans ces mois : aucune ligne R9 n'y figure. Les cases visibles sont des fiches non-R9, que je n'ai pas touchées. Aucune écriture (version Lohn inchangée pendant les sondes : v19 → v19).

## (c) homonymes — non joué
Lecture SQL seule : les 8 fiches R9 actives portent chacune un nom différent. Il n'existe pas deux fiches R9 de même nom. Je n'en ai créé aucune.

## Remise en état (relue en base)
- La case R9 de Novembre est **décochée**, comme avant chaque essai. L'état Lohn final est v21, `a53a69e0…`, identique au départ de l'AN et de l'AUS rejoué.
- **Écart résiduel (depuis le 1er essai)** : avant le tout premier clic, l'état Lohn était vide (v13). Il garde maintenant une entrée Novembre pour la fiche R9 à `null`, ce qui veut dire « non abgerechnet ». C'est le comportement normal de l'application au décocher, sous AUS comme sous AN. Je ne l'ai pas effacé à la main : seule une écriture SQL directe dans un état de paie le ferait, et elle n'est pas autorisée. Aucune autre fiche n'a été touchée.

## Limites
- Le refus au clic en mois clos (toast « Monat abgeschlossen… ») n'a pas été vu à l'écran, faute de fiche R9 dans un mois clos. Seuls la case grisée, le motif et l'absence d'écriture sont prouvés. De toute façon, une case grisée ne déclenche pas de clic.
- Le chemin « Abschluss Lohn » (`lohnAb[mk].zu`) n'existe dans aucun mois du staging : seule la Sperre centrale a été observée.
- « Name nicht eindeutig » n'est pas joué (pas d'homonymes R9).
- Ce rapport ne contient aucun nom, aucun montant et aucune donnée de paie. Les id sont seulement comparés par empreinte.

## Fichiers
- Script : `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/lohn.cjs` (version précédente : `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/lohn-v1.cjs`)
- Sorties : `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lohn-AUS-toggle.json`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lohn-AN-toggle.json`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lohn-AUS2-toggle.json`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lohn-AN2-toggle.json`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lohn-AUS2-probe.json`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lohn-AN2-probe.json`
- Journaux : `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/log-lohn-*.txt`
- Captures : `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/shots/lohn-*.png`
