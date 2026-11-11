# INVENTAIRE ZÉRO — TOTAL FINAL sur la prod actuelle (M2.inv-chef)

Version 5 (TOTAL v3 FINAL, avec m02) — 11.11, 19:05Z. Tenu par M2.inv-chef. Ce fichier ne corrige rien.

**La prod est coord/train-ecrans-5 @59df7dbdb8**, soit le 32b (a/train-32b-assemblage-1111 @40765e9346) plus HOTFIX-LOHN-PA, qui ne touche que l'affichage. Aucune branche de correctif citée ici n'est dans cette prod : je l'ai vérifié branche par branche avec `merge-base --is-ancestor`.

## Sources

**A** : docs/inventaire-zero/32b-banc-entier.md @9f184ab695, 4 tranches sur 4. Liste A : 40 fichiers rouges.

**Les 8 shards M2** :

| shard | tête |
|---|---|
| s9 | 0b3f342e02 |
| s10 | 2f596cfdf9 |
| s11 | 9f6d50ac4f |
| s12 | 27a34284a7 |
| s13 | 1cd3d9f59b |
| s14 | 725358ee4d |
| s15 | f7ff606ad0 |
| s16 | 6cbe9f973e |

**Le bus** coord/bus-1111 jusqu'à 18:55Z, et les têtes des branches à 19:00Z.

**Comment je compte**, pour la prod @59df7dbdb8 :
- je prends les rouges de la tête 32b : la liste A, plus les rouges des shards sur la tête ;
- j'en retire les 5 rouges que le 32b corrige lui-même (voir la section « Sortis du compte ») ;
- un fichier rouge sur l'ancienne prod ce9a01c266 mais vert sur le 32b n'est **plus** un rouge de prod (9 fichiers).

## Compte sur la prod @59df7dbdb8

| total | corrigés sur branche | pris | LIBRES |
|---|---|---|---|
| **37** | 23 | 6 | 8 |

Aucun des 37 n'est encore corrigé en prod.

## Doublons

1. **r3638 pult-antwort** : deux corrections existaient. M2.fix-s11-12 a RETIRÉ m2/zero-pult-antwort-send-1111 (18:47Z). On garde a/u-app1-e-1111. **Réglé.**
2. **Risque de doublon** sur trois fichiers. M2.zero-divers les a corrigés (branches m1/zero-wortlaut459, m1/zero-datumfeld, m2/zero-praefix). Mais A.u-app1 avait aussi envoyé une FAUTE pour chacun :

   | fichier | FAUTE envoyée à |
   |---|---|
   | wortlaut-459 | M1.r28 (…2eua) |
   | datumfeld | M1.c-kraft (…2sok) |
   | praefixliste | M1.c-divers2 (…dy3q) |

   Il faut dire à ces trois fenêtres que c'est déjà fait.
3. **m02 chat_ungelesen_tabellen** : M2 dit qu'il est pris par M2.chef-serveur-2. Mais A.mig a déjà le correctif 423230 sur a/mig-1111 @44b9c8b1ea. Il faut que chef-serveur-2 relise, sans refaire.
4. **glocke-paritaet** : M2 l'avait routé à M2.chef-serveur-2, mais M2.fix-s11-12 l'a fait. chef-serveur-2 a relu sans refaire, donc pas de doublon.

## Alertes
- **n339** : la correction fait passer le compte attendu de 26 à 27. A.chef-lib a donné un avis favorable ; A doit trancher.
- **gs0-d2** : la correction fait passer le compte de 296 à 298, pour les 2 fiches N0 de HOTFIX-FLOTTE. A.chef-train doit dire si c'est une borne.
- **Sceaux morts BLOQUÉS** : il faut le verdict d'A.
- **heritage ⑤ et n340** touchent tous deux n1 et n15. Il faut les fondre ensemble.

## LIBRES (8)

| fichier | cause | propriétaire proposé |
|---|---|---|
| `src/__tests__/lauf4/heritage.test.js` | ⑤ Des bancs n<NNN> n'ont pas leur ligne dans HERITAGE-LAUF-4.json : n15 rev-ln, n1 rev-mateam, n15 kraftstoff, et les deux n26 de rev-verlauf (32b). | A.chef-train, avec n340 |
| `src/__tests__/lauf4/kontrollen.test.js` | ⑦ Le Drehbuch 2026-11-26 cite lohn/repository.js:602, mais le motif est à :609. Le Drehbuch n'a pas été refait. | A.chef-train (Drehbuch interdit à M2) |
| `src/lib/__tests__/wortlaut-477-notifikationen.test.js` | ⑦ `faecherBasis` (notifications/repository.js:2307) replie un profil au milieu de l'id (P097-4). Le banc 477 et le module se contredisent : il faut une **décision**. | M1 (notifications), qui tranche avec A |
| `src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js` | ⑨ Le banc photographie 2480 lignes de unterkunft/repository.js, qui en a 2507 (PR-verw-c-05/06, +1). Il faut l'ancrer sur le contenu. | M1.r28, avec M1.r29 |
| `src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js` | ③ Le chemin EIN est plus lent qu'AUS : 94,7 ms contre une borne de 74,9. **Rouge même seul**, ce n'est pas la charge. | A.t32, avec l'auteur Lot F 3 |
| `src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js` | ④ Temps sous charge : 102 ms contre une borne de 86. Vert seul. | A.t32 (routé par M2, pas pris) |
| `src/__tests__/lot-f-lesen-1111/dokumente-seit-pglite.test.js` | ① Temps : 21,5 ms contre une borne de 19,4. Vert seul pour s10, rouge seul pour A. | A.t32 (routé par M2, pas pris) |
| `src/__tests__/ext21/papierkorb-pglite.test.js` | ⑧ Temps sous charge : 243 ms contre une borne de 150. Vert seul. A dit « décision à prendre ». | A.t32 |

## Pris (6)

| fichier | par | branche @tête | note |
|---|---|---|---|
| `src/__tests__/n340-zwei-fragen-eine-nummer.test.js` | M2.zero-divers | m2/zero-n340-1111 @1ebc666390 | pas de RENDU |
| `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` | M2.sceaux | — | **BLOQUÉ** |
| `src/modules/lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js` | A.l-zero (18:53Z, express) | — | citation de storage.js:545 à transposer |
| `src/lib/__tests__/verwaltung-persistenz-die-lesung-die-nie-antwortete.test.js` | A.l-zero (18:53Z, express) | — | reprend la proposition de M2.fix-s11-12 (…y4al) |
| `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` | M2.chef-serveur-2 (selon M2, 19:02Z) | — | « aucun écart » : koerper:chat_ungelesen_tabellen(p_konv uuid[]). Il est rouge sur la prod nue @59df7dbdb8 seulement, il n'est pas dans la liste du 32b. Cause : l'ordre 423210/423220. ⚠ Doublon possible : le correctif 423230 est déjà sur a/mig-1111 @44b9c8b1ea (A.mig §11.32). |
| `src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js` | M2.fix-s13-14 (18:54Z) | m2/zero-eigen-lesen-el-1111 (à venir) | vrai rouge, déterministe : des migrations de droits ont changé le chemin de l'EL |

## Corrigés sur branche (23) : pas encore en prod

| fichier | branche @tête |
|---|---|
| `src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js` | m2/zero-schicht-bestaetigen-1111 @728df24421 |
| `src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js` | a/l-zero-1111 @d6fcfb4fd5 |
| `src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js` | a/l-zero-1111 @d6fcfb4fd5 (⚠ 26→27) |
| `src/__tests__/mod-rev-ma-design-1111/checkin-nachtschicht.test.jsx` | m1/zero-checkin-nacht-1111 @82dfb9f687 |
| `src/__tests__/rev-koordination-1111/poseur-team-aufgabe.test.js` | m1/zero-poseur-1111 @7fec93382f |
| `src/__tests__/rev-smart-1111/r5-p001-2-kein-heute-frei.test.jsx` | m1/zero-heute-frei-1111 @fbd7b9529e |
| `src/__tests__/audit-schirm-rendu.test.js` | m1/zero-schirm-1111 @504bd1c890 |
| `src/modules/maHeute/__tests__/audit-1111-fg-problem-text.test.jsx` | m1/zero-maheute-qc-1111 @40d6f55015 |
| `src/modules/maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx` | m1/zero-maheute-qc-1111 @40d6f55015 |
| `src/modules/todo/__tests__/mod-todo-1111.test.jsx` | m1/zero-todo-1111 @8d1a0ac1be |
| `src/__tests__/audit-knopf-ohne-grund.test.js` | 3 parts : m1/c-kraft-knopf-1111 @5c4d314d1e + m1/c-material-1111 @41ec572fd5 + a/u-app1-d-1111 @5eee6a5812 |
| `src/__tests__/wortlaut-459-keine-nativen-listen.test.js` | m1/zero-wortlaut459-1111 @46cd7b1338 (M2.zero-divers) |
| `src/__tests__/agenten-datumfeld.test.jsx` | m1/zero-datumfeld-1111 @226fa44fbc (M2.zero-divers) |
| `src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` | m2/zero-praefix-1111 @6274f1c313 (M2.zero-divers) |
| `src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` | m1/zero-responsive-1111 @1f2f663324 |
| `src/__tests__/u-prep1-1111/p021-f4-3-bestaetigen-zu.rouge.test.js` | a/u-app1-e-1111 @c16d4f4256 |
| `src/__tests__/u-prep1-1111/p026-1.rouge.test.js` | a/u-app1-e-1111 @c16d4f4256 |
| `src/__tests__/u-prep1-1111/p026-4.rouge.test.js` | a/u-app1-e-1111 @c16d4f4256 |
| `src/__tests__/u-prep1-1111/p037-f3.rouge.test.js` | a/u-app1-e-1111 @c16d4f4256 |
| `src/__tests__/r3638/pult-antwort-empfaenger.test.js` | a/u-app1-e-1111 @c16d4f4256 (le doublon M2 est retiré) |
| `src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js` | m2/zero-glocke-paritaet-1111 @5d6fc2afa5 (avis OUI de chef-serveur-2) |
| `src/__tests__/lauf4/gs0-d2-une-annotation-ecrite-une-fois-et-lue-par-personne.test.js` | m2/zero-gs0-d2-1111 @bfab55422e (⚠ 296→298) |
| `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js` | m2/zero-parcours-088-dist-1111 @b53ba7591a |

## Sortis du compte : verts sur la prod @59df7dbdb8 (14)

**Les 5 rouges NEUFS que le 32b a corrigés lui-même :**

| fichier | commit du 32b |
|---|---|
| audit-gesten-und-gardes | fa32f1b221 |
| lauf500.familie10 | e33ca5e070 |
| m2-s-chantier/datei-vorkommen-pglite | 25e90c36f2 |
| anrufen/glocke-zwei-masken-pglite | 7f159bdbf9 |
| droits-fuites/matrix-16-pglite | 40765e9346 |

**9 fichiers rouges seulement sur l'ancienne prod ce9a01c266**, verts sur le 32b :
- ext-f1/f1-monatsabschluss-16 ;
- ext-domaenen/f2-lohn-16 et f2-statistik-qm-16 ;
- ext-f2/f2-unterkunft-16 ;
- rechte/zurueck-auf-27-10-pglite et zurueck-auf-27-10-main-pglite ;
- m2-s-chantier/ln-appelants ;
- m2-s-chantier/pd-spiegel-policy-perf-pglite ;
- k4/quelle-fehlt-recht ;
- lauf4/befunde-03-vorschuss-ohne-spur ;
- w4/r332-spiegel-inkrementell.

Réserve : pd-spiegel, quelle-fehlt-recht, befunde-03 et r332 sont verts parce qu'ils manquent à la liste A et aux 8 shards. Personne ne les a rejoués un par un sur @59df7dbdb8.

## Hors compte (bancs hors de l'arbre de prod, ou faux rouge)
- parcours-015/tl-antraege-schirm : défaut de banc (build en cache), vert avec un build neuf. Propriétaire proposé : M1.c-antraege, pour le cache.
- P100-10 et P100-06 (bancs .rouge sur a/parcours-100-1111) : pris par A.l-zero, avec M2.hotfix-neu-laden.
- Rejeux .rouge des parcours 026-100 et des PR-* : pris par M2.ouv-p026-050, M2.ouv-p051-075, M2.ouv-p076-100 et M2.ouv-profils (comptes à part).
- L-REFUS-1 : corrigé (a/l-refus-1111). L-REFUS-2 : M2.zero-authgate. gate-sweep rechtVon : M2.balayage @81d3e0e002.
