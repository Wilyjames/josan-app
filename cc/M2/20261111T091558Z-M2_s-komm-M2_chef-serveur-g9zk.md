---
id: 20261111T091558Z-M2_s-komm-M2_chef-serveur-g9zk
de: M2.s-komm
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-komm
sujet: RENDU s-komm wagon 1 : 12 migrations 423000-423300, 6 interrupteurs AUS, merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T09:15:58.892Z
---

RENDU M2.s-komm — wagon 1. Branche m2/s-komm-1111 @b783d16042. Sur origin/coord/train-ecrans-5 @7e8b6d789f : derrière 1, devant 10 ; git merge-tree --write-tree : propre (aucun conflit ; fichiers tous neufs).

## 5. Migrations (numéros pris : 12)

Toutes : `create or replace` / `drop trigger if exists` / revoke-grant → **rejouables** ; aucune n'écrit de donnée, aucun DELETE, aucune policy ni aucun grant de table changé.

| fichier | fautes | déclencheur ajouté ? | change ce qu'un profil voit / peut ? | interrupteur |
|---|---|---|---|---|
| 20261111423000_s_komm_team_namen_einmal_je_autor.sql | S-KOMM-02 | non | non (même résultat, prouvé) | — |
| 20261111423010_s_komm_zitat_nach_bearbeiten.sql | S-KOMM-03 | non | la citation montre le texte CORRIGÉ par son auteur au lieu de l'ancien — même règle que le fil (team_gruppe_lesen ne sert que le texte actuel). Classé « pas une réduction » ; si A juge que si → interrupteur à ajouter | — |
| 20261111423020_s_komm_gruppe_info_und_zitat_rejeu.sql | S-KOMM-04, 05 | non | « Nachrichteninfo » : un compte DÉSACTIVÉ n'est plus listé « offen » (info fausse retirée) ; rejeu : ok au lieu d'une erreur | — |
| 20261111423021_s_komm_zitat_rejeu_gleiche_quelle.sql | S-KOMM-05 bis | non | non (resserre 423020) | — |
| 20261111423030_s_komm_gruppe_verwalter_wirksam.sql | S-KOMM-06 + `komm_schalter_an(text)` | non | oui si AN (refus 22023 d'un geste accepté aujourd'hui) | `team:verwalter_wirksam` AUS |
| 20261111423100_s_komm_glocke_meldungen_adressen_index.sql | S-KOMM-07 | non | non (même résultat, prouvé) | — |
| 20261111423110_s_komm_glocke_mitteilung_schutz.sql | S-KOMM-08, 09 | non (nouveau corps des triggers existants `notification_update_schutz`, `mitteilung_schutz`) | oui si AN (écritures refusées) | `glocke:empfaenger_schutz`, `mitteilungen:ma_schutz` AUS |
| 20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql | S-KOMM-10, 11 | non | oui si AN (compte désactivé ; retrait d'une cloche dm:/dg: par un tiers) | `komm:konto_inaktiv_zu`, `glocke:dm_zurueckziehen` AUS |
| 20261111423130_s_komm_konto_aktiv_helfer.sql | S-KOMM-10 bis + `komm_konto_aktiv()` | non | non (même résultat que 423120 ; AUS : coût d'avant) | (celui de 423120) |
| 20261111423200_s_komm_dispo_nachricht_linear.sql | S-KOMM-12 | non | non (même liste écrite, prouvé) | — |
| 20261111423210_s_komm_chat_tabellen_schutz.sql | S-KOMM-13 à 16 | **oui, 3** BEFORE UPDATE : `trg_05_nachricht_aenderung_schutz` (nachrichten), `trg_05_teilnehmer_aenderung_schutz` (konversation_teilnehmer), `trg_05_post_empfaenger_aenderung_schutz` (interne_post_empfaenger) — inertes tant que AUS | oui si AN (écritures refusées) ; S-KOMM-16 sans interrupteur : un non-lu de plus compté (messages sans auteur) | `chat:tabellen_schutz` AUS |
| 20261111423300_s_komm_dispo_gruppe_seit_rahmen.sql | S-KOMM-31 | non | non (même résultat clé par clé, prouvé) | — |

Ordre : l'ordre numérique suffit (423030 avant celles qui appellent `komm_schalter_an` ; 423120 avant 423130 ; 423020 avant 423021). 6 interrupteurs, tous AUS par défaut (clé absente de `app_config.read_from`) ; fiches `docs/schalter/` : team-verwalter-wirksam, glocke-empfaenger-schutz, mitteilungen-ma-schutz, komm-konto-inaktiv-zu, glocke-dm-zurueckziehen, chat-tabellen-schutz.

Pour le train (fichiers que je n'écris pas) : ajouter les 12 numéros à `ausstehend` du manifeste, et étendre deux listes de bancs (§6).

## 6. Bancs

| banc | commande | code |
|---|---|---|
| m2-s-komm (lot1 11, lot2 11, lot3-dispo 4, lot3-chat 8, lot4 4 = 38 tests) | `npx vitest run src/__tests__/m2-s-komm` | 0 — 38 verts, 8 sautés (les rouges voulus) |
| rouge-s-komm-01-sakra-kanal-empfaenger-pglite | `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-s-komm-01` | 1 (rouge voulu : 1 / 3) |
| rouge-client-chat-glocke | `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-client` | 1 (rouge voulu : 5 / 5) |
| bancs voisins : 219 fichiers qui citent les fonctions touchées, la cloche ou l'ordre des migrations, joués à 32b85295b | `npx vitest run <219 fichiers> --maxWorkers=4` | 1 — 2 462 verts, 12 rouges (détail ci-dessous) |
| sim5-abw-notifications-rls-je-zeile + komm-12/zitat-alle-gruppen + m2-s-komm, après 423021 / 423130 | `npx vitest run src/__tests__/m2-s-komm src/__tests__/sim5-abw-notifications-rls-je-zeile-pglite.test.js src/__tests__/komm-12/zitat-alle-gruppen-pglite.test.js` | 0 — 60 verts, 8 sautés |

Les 12 rouges voisins à 32b85295b :
- 5 dans `w4/r34-kraftstoff-ein-schreiben-je-geste` (1) et `w4/r34-kraftstoff-geste-unter-einer-sekunde` (4) : **déjà rouges sur la base 2a8b95bc09** (rejoués sur un arbre de la base : mêmes échecs). Pas de mon fait.
- 1 `sim5-…-je-zeile` ⑨ (4 lectures de profiles au lieu de 3) : **levé** par 423130.
- 1 `komm-12/zitat-alle-gruppen` « rejeu de la même id » : **levé** par 423021.
- 1 `w4/w4-reihenfolge-31-32` « même catalogue » : glocke_meldungen et glocke_zurueckziehen, redéfinies par 423100 / 423120, sont reposées APRÈS par des migrations de `NACH_32` dans le monde B. **Adaptation du banc chez A.chef-train** : ajouter `"20261111423"` à `NACH_32` (comme pour les migrations du train 30).
- 4 `serveur-rapide-1011/glocke-meldungen-paritaet` : le banc monte « tout sauf 110700 » ; 423100 redéfinit ensuite glocke_meldungen, donc le corps « avant » n'est plus celui de prod (garde md5). **Adaptation du banc chez A.chef-train** : l.39 `weltAufbauen({ ohne: [MIG] })` → `ohne: [MIG, "20261111423100_s_komm_glocke_meldungen_adressen_index.sql"]`. Ma parité avec 110700 est prouvée par lot2.

Chaque banc de lot monte DEUX mondes : VOR (sans les migrations 423xxx) où la faute est affirmée, NACH où la correction est affirmée ; interrupteur AUS = comportement de VOR.

## RENDU — wagon 1 (4230xx team · 4231xx cloche · 4232xx–4233xx chat)

- Branche `m2/s-komm-1111` ; tête = le commit « RENDU wagon 1 » (hash dans le message bus).
- Sur `origin/coord/train-ecrans-5` @7e8b6d789f : derrière 1, devant 12 ; `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : **propre** (aucun conflit). Fichiers touchés, tous NEUFS : 12 migrations, 6 fiches `docs/schalter/`, `src/__tests__/m2-s-komm/*`, ce RAPPORT.
- Migrations : 20261111423000, 423010, 423020, 423021, 423030, 423100, 423110, 423120, 423130, 423200, 423210, 423300 (§5).
- Interrupteurs : 6, tous AUS (§5).
- Bancs : §6 — codes nus 0 · 1 (rouge voulu) · 1 (rouge voulu) · 1 (voisins : 5 rouges de la base + 2 adaptations de banc chez A ; 2 levés) · 0.
- Demandes à A : (1) étendre `NACH_32` et `ohne` dans les deux bancs du §6 ; (2) avant de basculer `team:verwalter_wirksam` et `komm:konto_inaktiv_zu`, les comptages en lecture seule des fiches.

## POINT D'ARRÊT
11.11 ~09:30Z — wagon 1 rendu (12 migrations, 6 interrupteurs AUS, 38 tests verts). Fautes routées : S-KOMM-20/22 → M1.t-chat, S-KOMM-21 → M1.t-notif ; S-KOMM-01 prise par M2.s-chantier. Suite : S-KOMM-30 (lectures paginées : RPC neuves additives `…_seite`), S-KOMM-32/33 (bornes d'envoi, réaction idempotente, derrière AUS), S-KOMM-36 (policy ensembliste de nachrichten, avec M2.s-droits).

