# INVENTAIRE ZÉRO — TOTAL (M2.inv-chef)

Version 3 — 11.11, 18:55Z. Tenu par M2.inv-chef. Ce fichier ne corrige rien : c'est la liste.

Sources :
- **A** : docs/inventaire-zero/32b-banc-entier.md sur a/inventaire-zero-32b-1111 @9f184ab695. Les **4 tranches sur 4** sont faites.
- **Shards M2** (docs/inventaire-zero/m2-shard-k-16.md) : **6 reçus sur 8**.

  | shard | branche @tête |
  |---|---|
  | s9 | m2/inv-zero-s9-1111 @0b3f342e02 |
  | s10 | m2/inv-zero-s10-1111 @2f596cfdf9 |
  | s11 | m2/inv-zero-s11-1111 @9f6d50ac4f |
  | s12 | m2/inv-zero-s12-1111 @27a34284a7 |
  | s14 | m2/inv-zero-s14-1111 @725358ee4d |
  | s16 | m2/inv-zero-s16-1111 @6cbe9f973e |

  Manquent : s13, s15.
- Règle : la liste d'A couvre toute la tête 32b (4/4). Un fichier rouge en prod mais absent de cette liste est donc **vert au 32b**.
- **Bus** coord/bus-1111 depuis 17:45Z, et les branches m1/zero-*, m2/zero-*, a/l-zero-1111, a/u-app1-e-1111.

Les états :
- **corrigé** : un correctif est poussé sur la branche citée. Il n'est **pas encore en prod**.
- **corrigé au 32b** : vert sur la tête 32b, mais rouge en prod tant que le 32b n'y est pas.
- **pris** : la fenêtre est nommée sur le bus, mais aucun correctif n'est encore rendu.
- **LIBRE** : personne n'a pris le rouge.

## Compte

| total | corrigés | pris | LIBRES |
|---|---|---|---|
| 55 | 37 | 5 | 13 |

Les 30 corrigés se répartissent ainsi :
- 24 sur une branche de correctif ;
- 11 rouges en prod seulement, verts au 32b : f1-monatsabschluss, f2-lohn, f2-statistik-qm, f2-unterkunft, zurueck-auf-27-10 ×2, ln-appelants, pd-spiegel-policy-perf, k4/quelle-fehlt-recht, lauf4/befunde-03 ; plus matrix-16 (neuf au 32b).
- Ils restent rouges en prod jusqu'à la pose du 32b.

## ⚠ Alertes
1. ~~Doublon pult-antwort~~ **réglé** : M2.fix-s11-12 a RETIRÉ m2/zero-pult-antwort-send-1111 (18:47Z). On garde a/u-app1-e-1111.
2. **n339** : a/l-zero a fait passer le compte attendu de 26 à 27. A avait dit « ne change pas le compte attendu ». A.chef-lib doit trancher.
3. **Sceaux morts BLOQUÉS** (M2.sceaux) : il faut le verdict d'A.
4. **heritage ⑤** touche n1 et n15, que n340 renumérote (m2/zero-n340-1111). Ces deux lignes sont à faire ensemble.
5. **gs0-d2** : m2/zero-gs0-d2 fait suivre le compte de 296 à 298, pour les 2 fiches N0 de HOTFIX-FLOTTE fe4df4ccd6. A.chef-train doit dire si c'est une borne montée.
6. **Bancs de temps** (6 LIBRES) : les mesures de temps échouent sous charge. Il faut les rendre déterministes. On ne monte jamais une borne.

## LIBRES (13)

| fichier | cause | propriétaire proposé |
|---|---|---|
| `src/modules/lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js` | Le banc épingle la ligne src/lib/storage.js:545. Elle a gagné `gesteZurueck(echt,fremde);` au train 32 (lot-d). C'est le lecteur qui est figé. FAUTE A.u-app1 → A.chef-lib (…wjrg). Rouge aussi sur le 32b. | A.chef-lib |
| `src/lib/__tests__/verwaltung-persistenz-die-lesung-die-nie-antwortete.test.js` | ③ Le banc découpe storage.js à `sGet(rohKey,fb){`. La signature est devenue `sGet(rohKey,fb,aus,intern)` : la tranche est vide. C'est le banc qu'il faut transposer ; il y a aussi `if(!fremdImGeste)` en l.187. M2.fix-s11-12 a une **correction prête, 10/10**, pas encore commitée (FAUTE …y4al). | A.chef-lib : l'accepter |
| `src/__tests__/lauf4/heritage.test.js` | ⑤ Ces bancs n<NNN> n'ont pas de ligne dans HERITAGE-LAUF-4.json : n15 rev-ln, n1 rev-mateam, n15 kraftstoff, et sur le 32b les deux n26 de rev-verlauf. | A.chef-train (avec n340) |
| `src/__tests__/lauf4/kontrollen.test.js` | ⑦ Le Drehbuch 2026-11-26 cite lohn/repository.js:602, mais le motif est à :609 depuis c-lohn1. Le Drehbuch n'a pas été refait. | A.chef-train (refaire le Drehbuch ; c'est interdit à M2) |
| `src/lib/__tests__/wortlaut-477-notifikationen.test.js` | ⑦ `faecherZusammenfassen` (notifications/repository.js, revert 3e77ab7be1) donne 2 au lieu de 4. | M1 (module notifications) |
| `src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js` | ⑨ Le banc épingle 2480 lignes ; unterkunft/repository.js en a 2507. Il faut ancrer le banc sur le contenu. | M1.r28, avec M1.r29 |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | `bauen()` rejoue un build en cache venu d'un autre arbre. Le banc est vert sur la prod avec un build neuf. | M1.c-antraege |
| `src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js` | Temps sous charge : 102 ms, la borne est 86. Vert quand il est joué seul. | A.t32 |
| `src/__tests__/lot-f-lesen-1111/dokumente-seit-pglite.test.js` | Temps sous charge : 21,5 ms, la borne est 19,4. Vert seul pour s10, rouge seul pour A. | A.t32 |
| `src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js` | Temps : 98 ms, la borne est 71. | A.t32 |
| `src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js` | Temps : 79,9, la borne est 48,5 (einsatzleiter). | A.t32 |
| `src/__tests__/ext21/papierkorb-pglite.test.js` | ⑧ Temps : dokument_setzen à 86,5 ms, la borne est +30 ms. Rouge NEUF sous charge, vert seul. A dit « décision à prendre ». | A.t32 |
| `src/__tests__/w4/r332-spiegel-inkrementell-pglite.test.js` | Temps sous charge : 170 ms, la borne est 168,9. Rouge en prod seulement. | A.t32 |

## Pris (5)

| fichier | fenêtre | branche @tête | note |
|---|---|---|---|
| `src/__tests__/n340-zwei-fragen-eine-nummer.test.js` | M2.zero-divers | m2/zero-n340-1111 @1ebc666390 | n1 et n15 renumérotés n488 et n489, pas de RENDU |
| `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` | M2.sceaux | — | **BLOQUÉ**, il faut le verdict d'A |
| `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js` | M2.fix-s15-16 | — | Neuf au 32b, absent de la prod. Course sous charge : il partage le même dossier de build que son jumeau. |
| `parcours-100-1111/p100-suche-findet-papierkorb-und-konto.rouge.test.js` (P100-10) | A.l-zero | — | globalSuche.js:146-151 |
| `parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.rouge.test.js` (P100-06) | A.l-zero (chunkFehler) + M2.hotfix-neu-laden | — | chunkFehlerArt (402e01dfec) |

## Corrigés (37) : pas encore en prod

| fichier | branche @tête | note |
|---|---|---|
| `src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js` | m2/zero-schicht-bestaetigen-1111 @728df24421 | banc daté, pas une fuite |
| `src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js` | m2/zero-glocke-paritaet-1111 @5d6fc2afa5 | banc réaligné sur 423100 (S-KOMM-07), aucune migration |
| `src/__tests__/lauf4/gs0-d2-une-annotation-ecrite-une-fois-et-lue-par-personne.test.js` | m2/zero-gs0-d2-1111 @bfab55422e | ⚠ alerte 5 |
| `src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js` | a/l-zero-1111 @d6fcfb4fd5 | vérifié en Postgres 16 |
| `src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js` | a/l-zero-1111 @d6fcfb4fd5 | ⚠ alerte 2 |
| `src/__tests__/mod-rev-ma-design-1111/checkin-nachtschicht.test.jsx` | m1/zero-checkin-nacht-1111 @82dfb9f687 | |
| `src/__tests__/rev-koordination-1111/poseur-team-aufgabe.test.js` | m1/zero-poseur-1111 @7fec93382f | |
| `src/__tests__/rev-smart-1111/r5-p001-2-kein-heute-frei.test.jsx` | m1/zero-heute-frei-1111 @fbd7b9529e | |
| `src/__tests__/audit-schirm-rendu.test.js` | m1/zero-schirm-1111 @504bd1c890 | |
| `src/modules/maHeute/__tests__/audit-1111-fg-problem-text.test.jsx` | m1/zero-maheute-qc-1111 @40d6f55015 | |
| `src/modules/maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx` | m1/zero-maheute-qc-1111 @40d6f55015 | |
| `src/modules/todo/__tests__/mod-todo-1111.test.jsx` | m1/zero-todo-1111 @8d1a0ac1be | |
| `src/__tests__/audit-knopf-ohne-grund.test.js` | m1/c-kraft-knopf-1111 @5c4d314d1e + m1/c-material-1111 @3236df0a81 + a/u-app1-d-1111 (794e90e6bb) | 3 parts, à fondre ensemble |
| `src/__tests__/wortlaut-459-keine-nativen-listen.test.js` | m1/zero-wortlaut459-1111 @46cd7b1338 | |
| `src/__tests__/agenten-datumfeld.test.jsx` | m1/zero-datumfeld-1111 @226fa44fbc | KraftstoffBuchhaltung Von/Bis. Il faut vérifier que les 2 écrans y passent |
| `src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` | m2/zero-praefix-1111 @6274f1c313 | |
| `src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` | m1/zero-responsive-1111 @1f2f663324 | fusion de (a) material et (b) kraft |
| `src/__tests__/u-prep1-1111/p021-f4-3-bestaetigen-zu.rouge.test.js` | a/u-app1-e-1111 @266ea098ea | renommé .test.js |
| `src/__tests__/u-prep1-1111/p026-1.rouge.test.js` | a/u-app1-e-1111 @266ea098ea | renommé .test.js |
| `src/__tests__/u-prep1-1111/p026-4.rouge.test.js` | a/u-app1-e-1111 @266ea098ea | renommé .test.js |
| `src/__tests__/u-prep1-1111/p037-f3.rouge.test.js` | a/u-app1-e-1111 @266ea098ea | renommé .test.js |
| `src/__tests__/r3638/pult-antwort-empfaenger.test.js` | a/u-app1-e-1111 @266ea098ea | le doublon M2 est retiré |
| `src/__tests__/lauf500.familie10.test.js` | m1/zero-lauf500-1111 @26b25c08d0 (RENDU 18:37Z) ; 32b e33ca5e070 | NEUF au 32b |
| `src/__tests__/audit-gesten-und-gardes.test.js` | 32b fa32f1b221 | NEUF au 32b, absent de la prod |
| `src/__tests__/m2-s-chantier/datei-vorkommen-pglite.test.js` | 32b 25e90c36f2 | absent de la prod |
| `src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js` | 32b 7f159bdbf9 | NEUF au 32b |
| `src/__tests__/droits-fuites/matrix-16-pglite.test.js` | 32b 40765e9346 | NEUF au 32b |
| `src/__tests__/ext-f1/f1-monatsabschluss-16-pglite.test.js` | 32b (424010, 50c185782c) | rouge en prod seulement : policy RESTRICTIVE konto_gueltig_sperre |
| `src/__tests__/ext-domaenen/f2-lohn-16-pglite.test.js` | 32b | rouge en prod seulement : une policy de plus que SELECT |
| `src/__tests__/ext-domaenen/f2-statistik-qm-16-pglite.test.js` | 32b | rouge en prod seulement, même cause |
| `src/__tests__/rechte/zurueck-auf-27-10-main-pglite.test.js` | 32b (66b7d49179, 9d8308326e) | rouge en prod seulement : Gegenprobe non vide |
| `src/__tests__/rechte/zurueck-auf-27-10-pglite.test.js` | 32b (66b7d49179, 9d8308326e) | rouge en prod seulement, même cause |
| `src/__tests__/ext-f2/f2-unterkunft-16-pglite.test.js` | 32b (absent de la liste A) | rouge en prod seulement : 2 policies sur unterkunft_kv_eintraege. Vraisemblablement 424010 |
| `src/__tests__/m2-s-chantier/ln-appelants.test.js` | 32b (vert sur la tête, s12) | rouge en prod seulement |
| `src/__tests__/m2-s-chantier/pd-spiegel-policy-perf-pglite.test.js` | 32b (absent de la liste A) | rouge en prod seulement, non analysé (s16) |
| `src/__tests__/k4/quelle-fehlt-recht.test.jsx` | 32b (absent de la liste A) | rouge en prod seulement, non analysé (s16) |
| `src/__tests__/lauf4/befunde-03-vorschuss-ohne-spur.test.js` | 32b (absent de la liste A) | rouge en prod seulement, non analysé (s16) |

## Hors banc, pour mémoire (pas compté)
- L-REFUS-1 : corrigé sur a/l-refus-1111 @deb4d2ee94.
- L-REFUS-2 : pris par M2.zero-authgate.
- gate-sweep rechtVon : M2.balayage, sur m2/zero-balayage-1111 @81d3e0e002.
- Parcours 026-050 et 076-100, PR-* profils : pris par M2.ouv-p026-050, M2.ouv-p076-100 et M2.ouv-profils. Ce sont des rejeux .rouge hors de l'arbre de prod.
