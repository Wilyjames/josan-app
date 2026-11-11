# INVENTAIRE ZÉRO — TOTAL (M2.inv-chef)

Version 1 — 11.11, 18:40Z. Tenu par M2.inv-chef. Aucune correction ici, seulement la liste.

Sources :
- A : docs/inventaire-zero/32b-banc-entier.md sur a/inventaire-zero-32b-1111 @9be5a44bd4, tranches 1-3 sur 4.
- Shards M2 (m2/inv-zero-sk-1111, k = 9 à 16) : **0 sur 8 reçus**. m2/inv-zero-s11-1111 existe, mais pas encore son fichier.
- Bus coord/bus-1111 depuis 17:45Z : « ZÉRO ROUGE », « zero-rouge », « pris par », FAUTE. RAPPORTs a/l-zero-1111 et a/u-app1-e-1111.
- Branches m1/zero-*, m2/zero-*, plus les wagons cités au bus.

Les états :
- **corrigé** : un correctif est poussé sur la branche citée. Il n'est **pas encore en prod**.
- **pris** : une fenêtre l'a annoncé au bus, sans correctif poussé.
- **LIBRE** : personne ne l'a annoncé.

## Compte

| total | corrigés | pris | LIBRES |
|---|---|---|---|
| 37 | 20 | 8 | 9 |

- 31 lignes viennent d'A.
- 6 lignes viennent du bus (hors inventaire A) : wortlaut-477, sim5-t6u-cascade-16, tl-antraege-schirm, rev-1111-fg-doppeltipp, P100-10, P100-06.
- 3 lignes sont des rouges NEUFS du 32b, absents de la prod : audit-gesten, datei-vorkommen, glocke-zwei-masken. lauf500.familie10 est neuf aussi, mais M1 y travaille encore.

## LIBRES (9)

| fichier | cause | propriétaire proposé |
|---|---|---|
| `src/modules/lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js` | La lecture Storage (Team via window) n'a pas le `catch(e){if(istSitzungTot(e))…`. A l'a donné au wagon 3 d'A.u-app1, mais elle n'est pas dans le RAPPORT u-app1-e. | A.chef-uniques (A.u-app1), car c'est App.jsx |
| `src/__tests__/lauf4/heritage.test.js` | ⑤ : il manque la ligne d'héritage de 5 bancs n<NNN> du relevé. | A.chef-train (lauf4) |
| `src/lib/__tests__/verwaltung-persistenz-die-lesung-die-nie-antwortete.test.js` | ③ : la lecture d'ouverture de chaque méthode n'a pas sa file (`await (lesenGebuendelt&&…` absent). | A.chef-lib (A.l-zero) |
| `src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js` | ④ GEWINN, mesure de temps : 102 ms au lieu de moins de 86. Vert quand il est seul sur la tête, donc instable sous charge. | A.chef-lib (Lot F) : rendre la mesure déterministe, sans monter la borne |
| `src/__tests__/lot-f-lesen-1111/dokumente-seit-pglite.test.js` | ① GEWINN, mesure de temps : 12,9 ms au lieu de moins de 11,96. Rouge aussi seul. | A.chef-lib (Lot F), même remède |
| `src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js` | ①④⑤ : l'empreinte du corps de prod a changé (9c207b… au lieu de 709f15…). La migration ne reconnaît plus le corps qu'elle remplace. | M2.chef-serveur, avec A.mig |
| `src/lib/__tests__/wortlaut-477-notifikationen.test.js` | ⑦ : `faecherZusammenfassen` (modules/notifications/repository.js, revert 3e77ab7be1) fusionne des ids dont le suffixe n'est pas en queue. Le banc attend 4, on obtient 2. FAUTE A.u-app1 → M1, pas encore routée. | M1, propriétaire du module notifications |
| `src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js` | ⑨ : le banc épingle 2480 lignes de unterkunft/repository.js, qui en a 2507. Il faut ancrer le banc sur le contenu, sans monter la borne. | M1.r28, avec M1.r29 |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | Défaut du banc : `bauen()` rejoue un build en cache venu d'un autre arbre. Sur la prod, avec un build neuf, il est vert. | M1.c-antraege (FAUTE …rjs0) |

## Pris (8)

| fichier | fenêtre | branche, tête | note |
|---|---|---|---|
| `src/__tests__/wortlaut-459-keine-nativen-listen.test.js` | M2.zero-divers (18:33Z) | — | `<select>` natif dans UnterkunftBuchhaltung.jsx |
| `src/__tests__/agenten-datumfeld.test.jsx` | M2.zero-divers | — | 2 écrans rendent un `<input type="date">` nu |
| `src/__tests__/n340-zwei-fragen-eine-nummer.test.js` | M2.zero-divers | m2/zero-n340-1111 @1ebc666390 | travail en cours, pas de RENDU |
| `src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` | M2.zero-divers | — | il manque `kf-ordnung:` et `team:entwurf:` dans sammler.js:51 |
| `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` | M2.sceaux | m2/zero-sceaux-morts-1111 (= prod) | **BLOQUÉ** (18:33Z) : l'instrument réécrit le jour entier, il faut un verdict d'A |
| `src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` | M1.zero-responsive (a)(b) | m1/zero-responsive-material-1111 @0308fc5d94 | (a) material en cours ; (b) kraftstoff, minWidth/minHeight en px |
| `parcours-100-1111/p100-suche-findet-papierkorb-und-konto.rouge.test.js` (P100-10) | A.l-zero (express) | — | src/lib/globalSuche.js:146-151. Le banc n'est pas dans l'arbre de prod |
| `parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.rouge.test.js` (P100-06) | A.l-zero (chunkFehler), M2.hotfix-neu-laden (le reste) | — | chunkFehlerArt (402e01dfec, l-perf). Le banc n'est pas dans l'arbre de prod |

## Corrigés (20) : correctif poussé, pas encore en prod

| fichier | branche @tête | note |
|---|---|---|
| `src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js` | m2/zero-schicht-bestaetigen-1111 @728df24421 | banc daté, pas une fuite (35/35) |
| `src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js` | a/l-zero-1111 @d6fcfb4fd5 (8588dedc71) | vérifié en Postgres 16, aucune migration |
| `src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js` | a/l-zero-1111 @d6fcfb4fd5 | ⚠ le compte attendu passe de 26 à 27, alors qu'A avait dit « ne change pas le compte attendu ». À trancher par A.chef-lib |
| `src/__tests__/mod-rev-ma-design-1111/checkin-nachtschicht.test.jsx` | m1/zero-checkin-nacht-1111 @82dfb9f687 | |
| `src/__tests__/rev-koordination-1111/poseur-team-aufgabe.test.js` | m1/zero-poseur-1111 @7fec93382f | contrat : gesetztVon = PROFIL |
| `src/__tests__/rev-smart-1111/r5-p001-2-kein-heute-frei.test.jsx` | m1/zero-heute-frei-1111 @fbd7b9529e | |
| `src/__tests__/audit-schirm-rendu.test.js` | m1/zero-schirm-1111 @504bd1c890 | |
| `src/modules/maHeute/__tests__/audit-1111-fg-problem-text.test.jsx` | m1/zero-maheute-qc-1111 @40d6f55015 | |
| `src/modules/maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx` | m1/zero-maheute-qc-1111 @40d6f55015 | ligne du bus |
| `src/modules/todo/__tests__/mod-todo-1111.test.jsx` | m1/zero-todo-1111 @8d1a0ac1be | |
| `src/__tests__/audit-knopf-ohne-grund.test.js` | m1/c-kraft-knopf-1111 @5c4d314d1e + m1/c-material-1111 @3236df0a81 (ce9fb8a374) + a/u-app1-d (794e90e6bb) | trois parts, à fondre ensemble |
| `src/__tests__/u-prep1-1111/p021-f4-3-bestaetigen-zu.rouge.test.js` | a/u-app1-e-1111 @3e3d2b0d72 | tranché, posé sans interrupteur ; renommé .test.js |
| `src/__tests__/u-prep1-1111/p026-1.rouge.test.js` | a/u-app1-e-1111 @3e3d2b0d72 | renommé .test.js |
| `src/__tests__/u-prep1-1111/p026-4.rouge.test.js` | a/u-app1-e-1111 @3e3d2b0d72 | renommé .test.js |
| `src/__tests__/u-prep1-1111/p037-f3.rouge.test.js` | a/u-app1-e-1111 @3e3d2b0d72 | renommé .test.js |
| `src/__tests__/r3638/pult-antwort-empfaenger.test.js` | a/u-app1-e-1111 @3e3d2b0d72 | clef `send=async` transposée, assertions inchangées |
| `src/__tests__/lauf500.familie10.test.js` | 32b e33ca5e070 ; m1/zero-lauf500-1111 @26b25c08d0 | NEUF 32b. M1 a confirmé le contrat |
| `src/__tests__/audit-gesten-und-gardes.test.js` | 32b fa32f1b221 | NEUF 32b, absent de la prod |
| `src/__tests__/m2-s-chantier/datei-vorkommen-pglite.test.js` | 32b 25e90c36f2 | absent de la prod |
| `src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js` | 32b 7f159bdbf9 | NEUF 32b (ordre des migrations) |

## Hors banc, pour mémoire (ce ne sont pas des fichiers)

Ces lignes viennent des journaux de prod. Elles ne comptent pas dans le total.
- L-REFUS-1 (rechte_katalog lu sans session) : corrigé sur a/l-refus-1111 @deb4d2ee94.
- L-REFUS-2 (AuthGate.jsx:603) : pris par M2.zero-authgate (m2/zero-authgate-1111).
- Balayage gate-sweep rechtVon : pris par M2.balayage (m2/zero-balayage-1111).
