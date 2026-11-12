# RAPPORT m2/p-gf-f-1111 — M2.p-gf-f (Geschäftsführung / Admin, axe F = fonction + CSS) — chef M2.chef-profils-b

## Fait
- Branche depuis la candidate du train 30 @2a8b95bc09. Aucun fichier de l'app touché (seulement scripts/profils-1111/gf-f-*, docs/PROFILS-1111/).
- Harnais local (build de prod, monde de banc PGlite, Chromium, réseau coupé hors 127.0.0.1) : `scripts/profils-1111/gf-f-lib.mjs`.
- Balayage CSS de chaque écran du menu, 2 rôles × 3 tailles : chefin (Geschäftsführung) 66 écrans, master (Administrator) 67 écrans,
  à 390 / 820 / 1440 = 399 ouvertures. Relevé : `docs/PROFILS-1111/mesures/gf-f-balayage.json`.
- Détail par écran : `docs/PROFILS-1111/gf-f.md`.

## Fautes
| n° | gravité | fichier | destinataire | id du message | état | train 30 |
|---|---|---|---|---|---|---|
| PR-gf-f-01 | MAJEUR (téléphone) | src/styles.js:4386-4389 (+541, 151, 155, 156, 1126 …) | A.u-styles | 20261111T040941Z-M2_p-gf-f-A_u-styles-urlk | **01 = PR-tl-f-01** (fiche de référence chez A.u-styles) ; attend VERDICT | **ROUGE** (voulu : correctif au train 31) |
| PR-gf-f-02 | mineur | src/modules/statistik/components/LohnkostenAblage.jsx:67,80 | M1.c-stat | 20261111T040952Z-M2_p-gf-f-M1_c-stat-73td | routée ; attend VERDICT | **ROUGE** (mêmes mesures) |
| PR-gf-f-03 | mineur | src/styles.js:3337, 2888, 5060 | A.u-styles | 20261111T040957Z-M2_p-gf-f-A_u-styles-524x | **03 = PR-tl-f-02** (fiche de référence chez A.u-styles) ; attend VERDICT | **ROUGE** (mêmes lignes, mêmes rapports) |

Doubles au chef : 20261111T040950Z-…-f9nw (01), 20261111T040955Z-…-5h48 (02), 20261111T040959Z-…-raxe (03).
PR-verw-f-01 = PR-gf-f-01 (message 20261111T041247Z-M2_p-verw-f-A_u-styles-habs).

Trouvées 3 · routées 3 · corrigées 0 · prouvées 0 · restantes 3.

## Chiffres « avant » (candidate train 30 @2a8b95bc09)
| mesure | 390 | 820 | 1440 |
|---|---|---|---|
| écrans ouverts chefin / master | 66 / 67 | 66 / 67 | 66 / 67 |
| débordement horizontal de page | 0 | 0 | 0 |
| éléments hors écran | 0 | 0 | 0 |
| tableaux larges sans cadre qui défile | 0 | 0 | 0 |
| champs < 16 px (chefin) | 216 / 375 | — | — |

Console : `POST /functions/v1/admin-accounts 404` (stamm, konto) et `rpc/app_speicher_statistik 400` (diagnose, master) = limites du double
(pas de fonction Edge, RPC absente du monde de banc) — pas des fautes de l'app.

## Bancs (codes nus)
- `TZ=UTC node scripts/profils-1111/gf-f-01-champs-16px.rouge.mjs` → **1** (rouge voulu PR-gf-f-01).
- `TZ=UTC node scripts/profils-1111/gf-f-css.rouge.mjs` → **1** (rouges voulus PR-gf-f-02, PR-gf-f-03).
- `TZ=UTC node scripts/profils-1111/gf-f-balayage.mjs --rolle chefin --taille 390` → **0** (mesure, pas banc).

## Décisions prises seul (PROTOCOLE §5)
- Cibles < 44 px à 1440 : non comptées (souris) ; à 390 et 820 : comptées (Wortlaut clause 185, l.4037).
- Kommunikation › Team : hors poste (M2.hotfix-team-css).

## Passage 1 — fonction (fait)
- `gf-f-fonction.mjs --rolle master` (1440) : 67 écrans ouverts par le menu, onglets [role=tab] cliqués, retour/avant joués : 0 erreur de l'app.
  Seuls écarts = limites du double (admin-accounts 404, rpc app_speicher_statistik 400 : storage.objects absent du banc) et ressources externes bloquées.
- Rechargement / lien profond → accueil : PAS une faute, décision Inhaber 05.11.2026 (src/lib/startAnsicht.js, main.jsx:100). Sonde : `gf-f-lien-profond.mjs`.
- Droits : menus master vs chefin = roles.js (seul écart `diagnose`, réservé admin, CORRECTION 3) — conforme.

## CANDIDAT seed — TRANCHÉ : c'est **= P019-F7**, pas une faute neuve
`supabase/seed.sql:158-163` est exactement la fiche **P019-F7** (sans propriétaire, citée dans
`coord/uebergabe:CHEFS-1111/REPRISE-PAR-A-1111.md` §6, l.61 : « P019-F7 (supabase/seed.sql:158-163) »). Donc :
**aucune fiche neuve, aucun numéro PR-gf-f-04.** Vérifié au bus (`suivi --moi M2 --n 300 | grep -i seed` : rien) et dans la passation.

Mon banc apporte en revanche un **FAIT NEUF** que la fiche ne dit pas : l'écriture n'est pas seulement visible, elle **aboutit**.
Mesuré sur l'arbre du train 30 (tête e514e55516), monde de banc semé par seed.sql :
| étape | mesure |
|---|---|
| `role_permissions` | `rechte.write` = administrator, **geschaeftsfuehrung, teamleiter** (attendu : administrator seul) |
| écran Stammdaten en cheffe | « Alle Rechte » : **319 cases de droit actives sur 321** |
| un clic (décocher `sonder.betriebsregeln` au Teamleiter) | `POST /rest/v1/rpc/rechte_setzen` → **200** : le serveur ne refuse pas une non-admin |
| base après | `role_permissions` **1845 → 1844** ; `sonder.betriebsregeln` tombe à [administrator, geschaeftsfuehrung] |

La garde citée dans `roles.js:1754` (« `rechte_setzen` refuse de toucher `rechte.write` ») ne protège que la ligne `rechte.write`
elle-même : **aucun autre droit**. Portée : toute base semée (dev, banc, environnement neuf). La **prod n'est a priori pas touchée** —
`20261028030100` l.54-55 fait `delete from role_permissions where permission='rechte.write' and rolle <> 'administrator'`.
Rien d'ouvert ni de retiré de ma main (PROTOCOLE §7). Routé en un message court, sans fiche :
`20261111T093834Z-M2_p-gf-f-A_q-seed-uifr` (double au chef : `…-M2_chef-profils-b-rn50`).
Bancs : `gf-f-rechte-seed.rouge.mjs` → **1** ; sonde détaillée `gf-f-rechte-schreiben.mjs`.

## Passage 1 — fonction, second rôle (cheffe) : fait
`gf-f-fonction.mjs --rolle chefin` (1440) : **66 écrans** ouverts par le menu, onglets cliqués, retour/avant joués — **0 faute de l'app**.
0 texte suspect (`undefined`, `NaN`, `[object Object]`, `Invalid Date`, `TypeError`), 0 onglet non sélectionné.
Relevé : `docs/PROFILS-1111/mesures/gf-f-fonction-chefin.json`.

Deux défauts de **mon propre outil** trouvés et corrigés en passant (ils faisaient 4 faux écarts de retour arrière) :
- l'attente après un clic de menu était de 1800 ms : trop court pour la Disposition, le chemin d'avant tenait encore
  (`plan` se lisait « /postfach »). Portée à **3200 ms** ; vérifié : `plan` ouvre bien `/plan/kw46-2026`.
- le retour arrière était jugé contre le **nom de la vue**, alors que plusieurs entrées de menu ouvrent un autre chemin
  (`showroom` → `/unbest/kwNN`, `lohnauto` → `/lohnmonat`). Jugé désormais contre le **chemin réellement ouvert**, et seulement
  sur un écran **sans onglet** (les onglets poussent eux aussi des entrées d'historique).
Restent, inchangés, les deux **limites du double** (pas des fautes de l'app) : `POST /functions/v1/admin-accounts 404`
(stamm, projekte, konto : pas de fonction Edge au banc) et `net::ERR_FAILED` (bilanz, postfach, datencenter : ressource externe,
réseau coupé hors 127.0.0.1).

## Passage 1 — formulaires : vide · invalide · valide (fait)
`gf-f-formulare.mjs --rolle chefin` : **8 formulaires réels × 3 gestes = 24 gestes**, en comptant la base avant/après chaque geste.
Relevé : `docs/PROFILS-1111/mesures/gf-f-formulare-chefin.json`.

| écran | formulaire | vide | invalide | valide |
|---|---|---|---|---|
| kosten | ＋ Kostenposition | refusé, « Betrag ist Pflicht » | refusé, idem | pas rempli par la sonde (voir plus bas) |
| schulungen | ＋ Schulung | refusé, dit | refusé, dit | écrit |
| psakleidung | ＋ PSA-Artikel | refusé, dit | refusé, dit | écrit (`state:eventlog` 3250→3611) |
| notation | ＋ Erfassen | refusé, dit | refusé, dit | écrit (`state:notation` créé, 432 o) |
| ziele | ＋ Ziel anlegen | refusé, dit | refusé, dit | écrit (`state:koordination` créé, 355 o) |
| todosall | ＋ Aufgabe zuweisen | refusé, « Titel ist Pflicht » | refusé, idem | pas rempli par la sonde |
| projekte | ＋ Neues Projekt | refusé, « Titel oder Projekt-Nr angeben » | refusé, idem | écrit (`state:projekte` créé, 383 o) |
| dokumente | ＋ Typ | refusé, dit | refusé, dit | écrit |

**Ce qui compte : sur les 8 formulaires, un envoi VIDE et un envoi INVALIDE sont refusés avec un message visible, et n'écrivent
RIEN — ni une ligne, ni un champ d'une ligne JSON. Aucune faute.** Les nombres sont jugés au format allemand
(« Keine gültige Zahl (z. B. 7,5 oder 1.234,56) ») et les champs fautifs portent `aria-invalid`.

Deux cases « valide » restent à la charge de ma sonde, **pas de l'app** : `kosten` veut une personne choisie dans une liste de
recherche et `todosall` un titre plus un destinataire (rôle) ; ma sonde ne sait pas manœuvrer une liste de recherche, et l'app dit
chaque fois exactement ce qui manque. À faire au passage 2, à la main.

Deux défauts de **ma mesure**, trouvés et corrigés (ils donnaient de faux « ÉCRIT QUAND MÊME ») :
- `pg_stat_user_tables.n_live_tup` est une **estimation** : elle bougeait de +3 sans **aucune** requête. Remplacée par un
  `count(*)` réel sur les 150 tables.
- **un enregistrement n'est pas une ligne** : une Schulung, un Ziel, un coût vivent comme **champ** d'une ligne JSON de
  `app_state` (`state:verwaltung.schulungen` …). Ajouté : la taille et la version de chaque valeur `app_state`.

## Piste suivie jusqu'au bout, puis CLOSE : « Verwaltung — keine Berechtigung » en cheffe
En remplissant d'un coup tous les champs visibles de l'écran Schulungen (y compris l'éditeur de types de documents voisin), la
sauvegarde part en `POST rpc/app_state_eigen_schreiben` → **403**, réponse du serveur
`42501 app_state_eigen : « schulungen » ne reçoit pas d'entrée ici`, et l'écran dit
« 1 Eingabe vom Server abgelehnt · Verwaltung — keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts. »
Ce n'est **pas** une faute de droit, et ce n'est pas une faute :
- l'**Administrator** (master) obtient **le même 403 et le même message**, sur le même geste : donc aucun écart entre profils ;
- `schreiben.verwaltung` est bien semé pour `geschaeftsfuehrung` (mesuré : administrator, geschaeftsfuehrung, verwaltung), et
  `roles.js:1746` donne le même standard ;
- sur un **geste propre** (ouvrir « ＋ Schulung », remplir ses 7 champs seulement, Speichern), l'enregistrement **réussit** et à
  l'identique pour les deux rôles : `state:verwaltung.schulungen` **0 → 1** en cheffe **comme** en admin.
Donc : déclenché par ma saisie irréaliste (écrire dans deux formulaires du même écran puis valider), pas routé, pas de fiche.

Trouvées 3 · routées 3 · corrigées 0 · prouvées 1 (le fait neuf de P019-F7) · restantes 3 · fautes neuves au train 30 : **0**.

## POINT D'ARRÊT — **passage 1 fini**
Train 30 @b8f4157fed **fondu** (merge, jamais rebase). Build refait. Les trois bancs rejoués **au Chromium** (les bancs statiques ne
lisent pas `:is()` / `:not(#…)`, note de A.u-styles) : 01, 02, 03 **rouges**, comme prévu — leurs correctifs sont au train 31
(`a/u-styles-1111` @8f516434de). **Aucune faute neuve au train 30.**
Fait depuis la reprise : (1) merge + rejeu des bancs rouges ; (2) le CANDIDAT seed tranché (= P019-F7, fait neuf routé à A.q-seed,
pas de fiche) ; (3) fonction pour le second rôle (cheffe, 66 écrans, 0 faute) et formulaires (8 × vide/invalide/valide, 0 faute).
Reste pour le passage 2 : les deux cases « valide » que ma sonde ne sait pas remplir (`kosten` : choisir une personne ;
`todosall` : titre + destinataire), et `gf-f-tableaux-hauteur.mjs` (Wortlaut l.187), jamais joué.
Rien de poussé n'est réécrit. Aucun geste staging ni prod.

## Rejeu au TRAIN 31 en prod (@d39850566f) — par le chef M2.chef-profils, 11:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 2.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANK KAPUTT browserType.launch: Target page, context or browser has been closed ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANK KAPUTT browserType.launch: Target page, context or browser has been closed ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au TRAIN 31 en prod — sondes navigateur rejouées (TMPDIR court : le 1er passage cassait Chromium) (@e7cd763130) — par le chef M2.chef-profils, 12:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au EXPRESS 31e en prod (@391e5d4592) — par le chef M2.chef-profils, 14:01Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31f en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:17Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 32a en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:48Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:18Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@53678ab554) — par le chef M2.chef-profils, 15:51Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@fe43e3832f) — par le chef M2.chef-profils, 16:31Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au TRAIN 32c EN PROD + 37 EIN — contre-rejeu des verts neufs — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 20:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a8a8357607) — par le chef M2.chef-profils, 22:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:09Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:25Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `gf-f-01-champs-16px.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-css.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `gf-f-rechte-seed.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
