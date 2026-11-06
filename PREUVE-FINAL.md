# PREUVE-FINAL — relecture adverse COMPLÈTE de coord/dispoteam-modern, de 2cf3a1ca2 à cf745b585

Relue le 06.11.2026. Tout s'est fait en local, dans des worktrees jetables, avec `node_modules` en lien :
- `wt`, détaché sur cf745b585 : bancs, sondes et mutants ;
- `nu`, sur cf745b585 et intact : portes et build ;
- `base`, sur 073e02c4c : les rouges.

Aucune connexion à la prod ni au staging. Aucune branche de lot n'a été modifiée. Ni stash, ni force-push, ni PR, ni commentaire GitHub. vitest a joué un fichier à la fois.

## VERDICT : REJETÉ (tête cf745b585)

- Aucun bloquant.
- Deux majeurs : un e-mail peut partir dans le push du groupe (MJ-A), et les signaux « schreibt… » et « gruppe » sont refusés par les policies Realtime de la prod (MJ-B).
- Les constats P2C et P4 sont fermés, à trois réserves près : mn4 n'est fermé qu'à moitié, M1 (groupe) n'est pas banqué, et un banc est faussement vert.

## 0. Identité

| annoncé | mesuré |
|---|---|
| tête cf745b585, parent réel 073e02c4c | exact. 28 commits au-dessus de 073e02c4c, dont 3 fusions. |
| patch-id du dernier commit `b63fb1e6a6ed` | exact (`b63fb1e6a6ed1708e5c09d5328c0b941a0f01ca8`) |
| patch-id de la plage `git diff 073e02c4c cf745b585` | `c7998663a92f940f9f06f027da6275b17b46201f` (90 fichiers, +5237/−168) |
| audio 7f46fd4a0 fusionné | exact. `git diff 7f46fd4a0 cf745b585 -- src/modules/dispoteam/audio/` ne donne qu'UNE ligne : « Sprachnachricht von Tom » → « Tom Leiter », la ligne autorisée. |
| App.jsx : jeton 5577 seulement | exact : 1 ligne, en remplacement pur (`setDispoProfiles={props.setDispoProfiles}`) |
| invariants | App.jsx 22520, roles.js 1901 (+10/−10 à nombre de lignes égal), styles.js 21440 |
| artefacts fabriqués du LAUF 4 | aucun (ni LIENS-*, ni gate-sweep, ni *.kontrolle.json, ni ANKER-*) |
| ahead/behind face à la prod 0da52d588 | 36 en avance, 53 en retard |

Patch-ids `--stable` (12 caractères), commit par commit, hors fusions :
- 2cf3a1ca2 `37e1125a1b07`
- bc55ec545 `9f6e2954269d`
- d8731a556 `310d18b1c032`
- e4b6ac099 `0699eda34eba`
- adec798f7 `903ab7c4b47a`
- 628c58eef `adff14e48832`
- c0c1337e9 `d7290412a726` (identique au RENDU précédent)
- b7f5e90fb `172819014fec`
- cf0db92d6 `bcaa119df0eb`
- 336e506b3 `b9b4117b7087`
- af202151a `015da78fb082`
- 3dc5fba12 `b8447ac6c0e3`
- 50b3d25bd `38ccbda6348e`
- 61f605bdd `18f3338cab2c`
- 858002532 `4e3a758ba51e`
- cdc506cee `014f1d72a7cd`
- ba5ed8abe `52514f9af9a9`
- bdadb5e5a `2cc70a2dff8b`
- cf745b585 `b63fb1e6a6ed`

## 1. Bancs, portes, build

| quoi | tête cf745b585 | base 073e02c4c |
|---|---|---|
| dispoteam + dispoteam/audio + notifications + audit-schirm-rendu, un fichier à la fois | **81 fichiers verts, 1053 tests**. Un fichier a été rejoué : `sondes/regression-tete.log`, et la note en bas. | — |
| pglite : erinnerung-sichtbar-ab / gruppe / status-setzen | 11/11, 9/9, 4/4 | **rouges** : 3 échecs sur 11, puis migration absente pour les deux autres (9 et 4 sautés) |
| p4-korrektur, gruppe, testkonten, modern (bancs de la tête rejoués sur la base) | verts | **rouges** (import absent) |
| p2c-korrektur | 18/18 | **rouge** : 16 échecs sur 18 |
| p2c-glocke-vor-der-zeit | 3/3 | **rouge** : 1 échec sur 3 |
| banc navigateur `dispoteam-modern-browser` | 7 verts, 1 sauté. Frappe : p90 2,4 ms, max 2,9 ms (1000 msgs, 40 profils). | — |
| `liens.mjs --plan --controle` | **0** (7487 gestes, 4681 liens) | |
| `refus-motif-leer.mjs` | **0** (0 violation) | |
| `npm run build` | **0** | |
| ESLint sur les 49 fichiers .js/.jsx/.mjs ajoutés ou modifiés depuis 073e02c4c | **0 erreur** | 11 erreurs sur les mêmes fichiers |

Note : pendant la régression en fond, j'ai basculé à tort le worktree sur la base. Les 14 fichiers joués pendant ce créneau ont été rejoués sur la tête, tous verts. `dispoteam-p2c-glocke-vor-der-zeit` donne 3/3.

## 2. Migrations (pglite, `sondes/rv-final-pglite.test.js`)

- **Rejeu ×2** des 4 migrations (140000, 140100, 150050, 150100), sur une base qui a déjà toutes les migrations du dépôt et des données : aucune erreur, mêmes lignes ensuite (R1).
- **SECURITY DEFINER** : toutes les fonctions `dispo_gruppe_*`, `dispo_status_setzen` et `dispo_team_konten` ont `search_path=""`. `ist_testkonto` et le trigger `sichtbar_ab` ne sont pas DEFINER, et leur `search_path` est fixé quand même (R2).
- **RLS et droits** : les quatre tables `dispo_gruppe_*` ont la RLS, aucune policy, et `revoke all` (permission denied, même pour un membre). `dispo_gruppe_mitglied` n'est pas exécutable par `authenticated`. Mitarbeiter, compte inactif et compte test ont tous les cas suivants refusés : lesen → null ; senden, vermerken, reagieren, stumm et zurueckziehen → « Keine Berechtigung » ; `dispo_status_setzen` → refus ; `dispo_team_konten()` → 0 ligne ; 0 cloche `dg:` (R5).
- **Aucun DELETE** : pas de droit DELETE sur les tables, et un message retiré est marqué, jamais supprimé. Seule nuance : `dispo_gruppe_reagieren` (150100:181) fait un DELETE de SA propre réaction pour la basculer. C'est voulu, et cela se passe dans la fonction DEFINER, appelant = auth.uid().
- **Aufgabe contournable par appel direct ?** Non, dans le groupe. `art` = `Aufgabe`, ` aufgabe` ou `["aufgabe"]` → « In der Gruppe nicht möglich ». Le serveur accepte des clés libres (`aufgabe:{…}`, `typ:"aufgabe"`, `sichtbarAb`), mais le client n'en fait rien : la Blase prend l'art seulement dans `GRUPPE_ARTEN`. Taille : 16 KB par contenu, id ≤ 80, emoji ≤ 16. L'audio passe par la chaîne fichier, seule la référence est dans le contenu.
- **MJ3 (P2C)** : un MA qui programme `sichtbarAb` → `sichtbar_ab` null. La Disposition → gardé (R8).
- **Statut (M4)** : 500 caractères → 80 (R6), et seule l'entrée de l'appelant change.

## 3. Mutants (les miens, 24 ; `sondes/mut.py`, `sondes/mut.log`)

**20 tués, 4 survivants.**

| # | mutant | résultat |
|---|---|---|
| S1 | membre sans exclusion des comptes test | tué |
| S2 | `aufgabe` admise dans le groupe | tué |
| S3 | un `vermerken(…, false)` tardif efface `gelesen_am` | **SURVIT** |
| S4 | retrait du message d'autrui | tué |
| S5 | push à un membre en sourdine | tué |
| S6 | push à l'auteur | tué |
| S7 | `from`/`fromId` du contenu gardés | tué |
| S8 | `reagieren` sans garde de membre | **SURVIT** |
| S9 | statut admis pour un compte test | tué |
| S10 | statut sans troncature à 80 | tué |
| S11 | statut admis pour un MA | tué |
| S12 | MJ3 : tout expéditeur programme | tué |
| S13 | `dispo_team_konten` liste les comptes test | tué |
| S14 | mn3 : `ohne_abo` clôt la programmée avant l'heure | tué (rejoué avec un motif précis) |
| C1 | `gruppeInhalt` sans liste d'arts | tué |
| C2 | composer du groupe qui propose Aufgabe | tué |
| C3 | membres test admis (client) | tué |
| C4 | nom brut, e-mail compris, dans les membres | tué |
| C5 | **groupe lu onglet caché** (M1 côté groupe) | **SURVIT** (banc gruppe et banc navigateur) |
| C6 | fil 1:1 lu onglet caché | tué (navigateur ④) |
| C7 | statut qui réécrit tout l'annuaire au lieu du rpc | tué |
| C8 | `schreibt` sans clé de présence | tué |
| C9 | colonne `sichtbar_ab` ignorée | tué |
| C10 | Blase du groupe avec l'art brute | **SURVIT**. Quasi équivalent en prod : le serveur refuse ces arts. |

## 4. Constats

### Bloquant
Aucun.

### Majeur

**MJ-A — Le push du groupe porte le `profiles.name` brut : un e-mail peut partir sur tous les téléphones de la Disposition.**
- Où : `supabase/migrations/20261106150100_dispoteam_gruppe.sql:133-140`.
- Ce que fait le code : `v_vorname := split_part(btrim(p.name), ' ', 1)`, puis le titre « Dispo · » || v_vorname.
- Sonde R3 :
  - un compte Dispo actif dont `name` vaut `eva.x@example.test` → titre **« Dispo · eva.x@example.test »**, livré à chaque membre ;
  - un compte sans nom (`dispo@…`, ou `anna.meier@…` sans `name`) → « Dispo · Kollege ». Le client, lui, dit « Gemeinsames Konto » ou « Anna ».
- Pourquoi c'est réel : le client écarte ce cas exprès (`nameSauber` : « un nom qui contient @ est VIDE », B1/M5). La règle de Wilfrid, « prénom et nom, JAMAIS d'e-mail », n'est donc pas tenue sur le chemin serveur du push.
- Ce qu'il faut : la même règle côté SQL (nom avec « @ » → vide → prénom tiré de l'adresse, adresse de fonction → « Gemeinsames Konto », sinon « Kollege »), plus un banc pglite. La migration n'est pas posée : on la corrige sur place.

**MJ-B — « schreibt… » et le signal « gruppe » partent en Broadcast sur le canal PRIVÉ `dispo-praesenz`, qu'aucune policy n'ouvre au Broadcast.**
- Où :
  - `src/modules/dispoteam/hooks.js:111` (`private: true`) et :119-124 (`kanal.send({type:"broadcast", event:"schreibt"|"gruppe"})`) ;
  - `supabase/migrations/20261103140000_dispo_praesenz_kanal.sql:61-67` (policies SELECT et INSERT limitées à `extension = 'presence'`) ;
  - `20261030040000_ext04_realtime_kanaele.sql:45-74` (la seule policy Broadcast lit `realtime_thema_lesbar`, qui rend `false` pour `dispo-praesenz` ; et AUCUNE policy INSERT Broadcast : « Aucun client n'émet »).
- Ce que cela donne : avec l'autorisation Realtime des canaux privés, il faut une policy `extension='broadcast'` pour émettre (INSERT) et pour recevoir (SELECT). En prod, les deux signaux sont donc refusés en silence. Conséquences :
  - (a) un message du groupe écrit par un autre n'apparaît pas tant qu'on n'agit pas soi-même (envoi, réaction, retour d'onglet), car il n'y a aucun sondage (`gruppeLaden` n'a que 5 appelants) ;
  - (b) les coches de l'auteur n'avancent pas : les autres ne vermerken qu'à leur propre chargement ;
  - (c) « X schreibt… » n'existe jamais, ni en 1:1 ni en groupe.
- Pourquoi les bancs ne le voient pas : ils tournent en démo, sans Realtime.
- Certitude : lecture des policies et règle documentée de Supabase Realtime. Ce n'est pas mesurable ici, faute de Realtime réel.
- Ce qu'il faut : une migration qui ouvre `dispo-praesenz` au Broadcast (SELECT et INSERT, `extension='broadcast'` et `dispo_praesenz_kanal_darf()`, comptes test exclus), ou bien un sondage de repli pour le groupe. Et le dire au RENDU.

### Mineur

- **m1 — mn4 (P2C) n'est fermé qu'à moitié, et son banc est faussement vert.**
  - `src/modules/notifications/repository.js:1238` : la lecture COMPLÈTE (`_zeilenLesen`) ne sélectionne pas `sichtbar_ab`. Seule la lecture incrémentale (`glockeZeilen.js:25`) la lit. Une ligne du chemin notify (`daten` vide, colonne seule) est donc visible avant l'heure à la 1re lecture, toutes les 10 min, et à chaque ouverture de la cloche.
  - Sonde `sondes/rv-mn4-lecture-complete.test.js` : c'est le banc du lot, avec un mock qui respecte les colonnes du select et un curseur remis à zéro. Elle échoue : `dm:p3` est visible.
  - Le banc d'origine passe pour deux raisons : son mock rend toutes les colonnes, et le test mn4 hérite du curseur du test précédent, donc il passe par l'incrémental.
- **m2 — Trous de banc (survivants).**
  - C5 : M1 côté groupe est annoncé « fil ET groupe », mais aucun banc ne tient le groupe. Le code est juste (`DispoGruppe.jsx:50-52`).
  - S3 : aucun banc ne rejoue un « zugestellt » après « gelesen ».
  - S8 : aucun banc ne fait réagir un non-membre.
  - C10 : redondant avec le serveur.
- **m3 — Le risque concret de la limite déclarée `state:dispomsgs` (sonde R9).**
  - Un compte test actif de rôle disposition a `app_state_lesbar('state:dispomsgs') = true` et `app_state_schreibbar(...) = true`. Il passe aussi `dispo_praesenz_kanal_darf() = true`. Un MA a `false` partout.
  - Les 16 comptes test de la prod peuvent donc, hors de l'interface : lire TOUTE la messagerie 1:1 de la Disposition ; voir la présence ; y écrire.
  - N'importe quel compte Dispo, test compris, peut aussi forger une Aufgabe « du GF » : il suffit de poser `fromId` = l'id du GF, puisque `aufgabeGueltig` apparie par `fromId` (logic.js:491). Il peut aussi forger `zugestellt`, `gelesenAm` ou des réactions au nom d'autrui.
  - Le groupe, le statut et la liste sont gardés côté serveur. La 1:1 et la présence ne le sont pas.
  - Coût d'une fermeture partielle : une ligne dans `dispo_praesenz_kanal_darf` (`and not ist_testkonto(email)`) ; la garde `dispomsgs` reste hors lot.
- **m4 — Doublon possible dans le groupe** (`DispoGruppe.jsx:69` et :78). L'id est tiré à neuf à chaque tentative (`neueId()`). Scénario : le RPC aboutit mais la réponse se perd, l'utilisateur voit « Nicht gesendet », appuie de nouveau, et le message part deux fois. Il n'y a pas de perte : le texte reste dans le champ tant que l'envoi n'a pas réussi.
- **m5 — Le contenu du groupe accepte des clés libres** (`150100:125`, `gruppe.js:59` : `...i` étalé d'abord). Un membre peut y mettre des `reaktionen` factices : elles s'affichent tant qu'aucune réaction réelle n'existe. `zugestellt` et `gelesenAm` sont toujours écrasés, puisque l'auteur a son propre vermerk. La portée se limite aux membres.
- **m6 — La passation se trompe sur « client avant 140000 ».** Elle annonce une « erreur de la cloche ». En réalité, `glockeZeilen` voit 42703, retombe sur la lecture complète (qui ne demande pas `sichtbar_ab`), puis lit en complet à chaque cycle : c'est un **repli** (coût de lecture), pas une panne.
  - 150050 absente → statut refusé, avec un toast.
  - 150100 absente → le groupe est invisible (`lesen` → null).
  - 140100 ancienne → les comptes test sont filtrés par le client.
  - L'ordre 140000 → 140100 → 150050 → 150100 tient (150050 et 150100 appellent `ist_testkonto` de 140000).
- **m7 — Le statut ne se met pas à jour localement après le RPC** (`DispoTeamPanel.jsx:560`). Le toast dit « Status gesetzt », mais le statut n'apparaît qu'au prochain cycle de `state:dispoprofiles`. Je ne l'ai pas mesuré.
- **m8 — Info.** `dispo_gruppe_lesen` rend l'e-mail des membres (150100:96). Ce n'est pas une nouvelle exposition : `dispo_team_konten` les donnait déjà aux mêmes comptes. Aucun écran ne l'affiche (C4 tué).

## 5. Les demandes de Wilfrid

| demande | état |
|---|---|
| tout le monde visible (pas seulement en ligne) | oui (`dispo_team_konten`, plus les hors-ligne ; bancs testkonten, p2c) |
| prénom et nom, jamais d'e-mail | oui dans le client (personName, C4 tué). **Non** dans le push du groupe (MJ-A). |
| Aufgabe réservée à GF, Teamleiter et Admin | oui à l'écran (`composerArten`, `anzeigeArt`) et dans le groupe (serveur, S2/C2). Contournable en 1:1 via `state:dispomsgs` (m3, limite déclarée). |
| coches 1 / 2 grises / 2 bleues | oui en 1:1 (M1 tué, C6). Groupe : logique juste, mais non vivante en prod (MJ-B), et M1 du groupe non banqué (C5). |
| actif/inactif, statut texte | oui (useAktivitaet ; statut au serveur, S9–S11 tués) |
| audios, emojis, cloche des réactions | oui (audio 7f46fd4a0 intact, banc 8/8 ; réactions : une cloche par (message, réacteur), jamais vers soi) |
| groupe Dispo pour tous | oui pour lire et écrire. MA, test et inactif sont refusés au serveur. Pas de temps réel en prod (MJ-B). |
| aucun compte test dans la messagerie | oui à l'écran, et au serveur pour le groupe, le statut et la liste. **Non** au serveur pour `state:dispomsgs` et pour la présence (m3). |

## 6. Constats précédents (P2C, P4)

- **P2C.**
  - B1-bis : fermé (`personName`, fonction unique).
  - MJ1 : fermé.
  - MJ2 : fermé (Aufgabe à l'envoi).
  - MJ3 : fermé (S12 tué, R8).
  - MJ4 : fermé.
  - mn1 : fermé (`konten` par `fromId`).
  - mn2 : fermé (diff `uebernehmen`).
  - mn3 : fermé (S14 tué).
  - mn4 : **à moitié** (m1).
  - mn6 et mn10 : déclarés faits.
  - mn11 : en partie (« chef » ajouté).
- **P4.**
  - M1 : fermé en 1:1, non banqué pour le groupe (C5).
  - M2 : fermé (navigateur ⑤).
  - M3 : fermé (ESLint 0).
  - M4 : fermé (rpc, C7 tué).
  - Mineurs m2, m3, m5, m6, m9 : faits.
  - Mutants M4, M9, M14 et M16 de la P4 : déclarés tués, non rejoués ici.

## 7. merge-tree (`git merge-tree --write-tree`)

| contre | résultat |
|---|---|
| prod 0da52d588 | propre |
| 78c7a3e0d | propre |
| origin/coord/anrufen-glocke 935734250 | propre |
| origin/coord/droits-fuites be5a085fb | propre |
| origin/coord/ma-erreichbarkeit 3a39fc7cd | **CONFLIT** : `src/modules/notifications/components/PushEinladung.jsx`. Hérité : le fichier n'est pas touché dans 073e02c4c..cf745b585. Le conflit existe déjà avec 073e02c4c, et vient de 66817c1c6 (dispoteam-alle). |

## 8. Pour lever le rejet

1. MJ-A : le prénom du push du groupe suit la règle des noms côté SQL, avec un banc pglite (nom = e-mail, nom vide, adresse de fonction).
2. MJ-B : une policy Broadcast pour `dispo-praesenz` (SELECT et INSERT), ou un repli par sondage pour le groupe, à déclarer.
3. m1 : `sichtbar_ab` dans `_zeilenLesen`, et un banc dont le mock respecte le select.
4. m2 : bancs pour C5, S3 et S8.
5. Conseillé : `dispo_praesenz_kanal_darf` exclut les comptes test (m3).
