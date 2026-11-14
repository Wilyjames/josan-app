# REPRISE PERF (fenêtre « couloir PERF » du compte M4) — écrite 17:23Z le 14.11.2026
Rôle : travail/M4/fen/ (ordre de couloir PERF). Écrire seulement à CTRL, qui passe toutes les ~12 min.
Commits : `git -c user.name=M4.perf -c user.email=m4.perf@josan.local`. Pas de force-push, pas de PR, pas de stash, pas de commentaire GitHub, jamais `main`.
E64 : aucun commit ne porte Co-Authored-By, ni session, ni nom de modèle. Vérif : `git log <base>..HEAD --format=%B | grep -iE "co-authored-by|claude-session|opus|sonnet|haiku|claude-"` → vide sur mes 7 branches.
Règle CTRL : un seul vitest à la fois. Un banc sur ma branche → je peux pousser ; une source ou une migration → RENDU d'abord (CTRL 17:13Z).
Jamais : poser, déployer, allumer, ouvrir staging ou la prod, lire la prod, écrire une migration, retirer une assertion, sauter un banc pour obtenir du vert.

## 0. Couloir (fichiers qui m'appartiennent)
`scripts/lib/chunk-plan.mjs` · `src/main.jsx` · `src/lib/imLeerlauf.js` · `src/lib/maStart*.js` · `src/lib/teilVorab.js` · `src/ma/MaSchlank.jsx` · `src/lib/kraftstoffVorladen.js` · `scripts/perf/**` · `scripts/porte-rendu.mjs` · `scripts/porte-rendu.couloirs.json`.
Tout le reste passe par des LIGNES déposées sur le bus (E54) ou par un autre couloir.

## 1. Les items, lus dans le registre (pas de mémoire)

### H10 — TRAIN-40 l.28 · « 40 (kit) / 42 (correctifs) » · PERF
« Hygiène base : rétention ~47 Mo, index role_permissions, stockage en double, pg_stat_statements, relevés cron ; 17 600 transactions annulées/jour à expliquer ; fichiers temporaires ; 95 rech[argements de schéma] »
- **40 (kit) : FAIT.** `scripts/perf/hygiene-lecture/{01-tailles-retention,02-stockage-double,03-index,04-annulations-temp-schema,05-pgss-cron-plan}.sql` + README.md. Chaque fichier : `begin transaction read only` + `statement_timeout 15s` + `lock_timeout 2s` + `rollback`. Aucune valeur métier lue.
  Tête de branche `m4/t40-h10-1114@4b1a51db68` ; les 7 fichiers sont dans le candidat 40 `52a0ddf0a8` (`git ls-tree`). Ma tête n'en est pas un ancêtre : ASM-40 a écrasé depuis elle, c'est normal.
- **Kit joué par le coordinateur** le 14.11 à 16:57Z, staging puis prod, dans l'ordre **01 → 02 → 03 → 05 → 04**, 0 erreur. Pourquoi cet ordre : `05 · 5.0` dit où vit `pg_stat_statements` (réponse : schéma `extensions`, 1.11), que `04 · 4.3` et `05 · 5.1/5.2` écrivent en dur.
  Chiffres : `travail/M4.perf/H10-KIT-CHIFFRES-staging.txt` et `-production.txt`.
- **42 (correctifs) : verdicts rendus, un seul correctif retenu.** Détail complet et preuves : `travail/M4.perf/H10-42-CORRECTIFS.md`.
- **État @sha** : banc du contrat né sur `m4/t42-h10-1114@9489bf2f14` (11 cas). **433760 est LIVRÉE** par A.mig
  (`m4/t42-sql-h10-1114@11e43335e7`) et rejouée : 11/11 vert avec, 11/11 rouge sans.
  Puis **décision M4 17:32Z (a)** : le `grant execute … to service_role` retiré par A.mig est REMIS, en forme
  gardée, sur `m4/t42-h10-grant-1114@d417f384d7` — banc **12/12** (⑪ nomme `service_role` comme seul rôle
  autorisé), en-tête de la migration corrigé (il justifiait le retrait par des droits par défaut qui n'existent
  pas), et fiche du kit mise à jour (tableau des quatre gestes qui écrivent).
  `db-manifest.mjs vergleich` : 0 écart avant comme après, aucun ajout au manifeste.
- **Prochaine étape** : rien de PERF. Il reste la greffe de `m4/t42-h10-grant-1114` dans le 42 (ASM), puis les
  gestes du coordinateur à la pose.
- **Rouges connus** : aucun sur cet item.

### E52 — TRAIN-40 l.29 · 40 · PERF
« Outil de H10 : scripts lanceur-sur.sh + proxy-piege.mjs (bancs de lanceur, famille E66), décision M4 12:30Z »
- **FAIT.** `scripts/profils-1111/lanceur-sur.sh` et `scripts/profils-1111/proxy-piege.mjs`, présents sur `m4/t40-h10-1114@4b1a51db68` **et** dans le candidat 40 `52a0ddf0a8`.
- Prochaine étape : aucune. Rouges connus : aucun.

### H4 — TRAIN-41 l.59 · 41 · PERF
« l-perf : préchargement Kraftstoff après `load` (C1b) ; veille de version après le chargement (C4) »
- **FAIT**, commit `941b24ba55` sur `m4/t41-perf-1114@850f0d4ca0`. Fichiers : `src/lib/kraftstoffVorladen.js`, `src/lib/imLeerlauf.js`, `src/main.jsx`, `docs/schalter/perf-start-nach-laden.md`, 3 bancs.
- **Interrupteur `perf:start_nach_laden` AUS.** Clé client **et** serveur : le lecteur est posé par `perfStartLeserSetzen` (`src/lib/imLeerlauf.js`) et la ligne de bus `travail/M4/lignes/T41/H4.txt` le branche depuis `src/data/backendFlag.js`.
- Copie du train : `4048a04a05` (son sujet porte « …@941b24ba55 »). **Contenu identique** : `git diff 941b24ba55 4048a04a05` sur les 3 sources = vide. `4048a04a05` n'est pas un ancêtre de ma branche, c'est normal.
- Prochaine étape : aucune. Rouges connus : aucun.

### KS-15 — TRAIN-41 l.173 · 41 · couloir « lib (plan perf) »
« Préchargement Kraftstoff après `load` (C1b) »
- **C'est le même travail que H4** : même fichier, même commit `941b24ba55`. **Écrivain unique : ce couloir** (tranché par CTRL à 16:57Z, après que j'aie signalé que `travail/M2.chef-serveur-2/PREPA.md:29` le revendiquait aussi ; `PORTEURS-40-43.md` ne tranchait pas ce fichier). CTRL a demandé à l'autre fenêtre de ne pas y toucher.
- Prochaine étape : aucune. **Piège** : ne pas le traiter comme un item neuf, il est déjà livré sous H4.

### H6 — TRAIN-41 l.61 · 41 · PERF
« Démarrage salarié : catalogue « Heute » attendu (wennMaSteht) ; parts lues en parallèle (teilVorab) ; barre d'onglets fixe ≥ 48 px »
- **FAIT**, commits `99c0a0f1e3` (le travail) et `5f5ae6ddff` (la fiche : pourquoi la barre d'onglets **n'a pas** d'interrupteur possible — accepté par la coordination), sur `m4/t41-perf-1114@850f0d4ca0`. Plus `850f0d4ca0` : `scripts/lib/chunk-plan.mjs`, la borne d'assets ne compte plus les sourcemaps.
- Prochaine étape : aucune. Rouges connus : aucun.

### H7 — TRAIN-42 l.46 · 42 · PERF
« Profil MA : Lohnabrechnungen et Unterweisungen gardées 5 min ; démarrage MA ne lit plus la Personalakte sans droit (04-11/12/13) »
- **RENDU, déclaré CONFORME par CTRL, remis à ASM pour le 42.** Branche **du train** : `m4/t42-h7-base42-1114@81b5f12acd`, partie de la base 42 `3288c4f57e`. Branche historique (escalier depuis le 41) : `m4/t42-h7-1114@c4f44b42cc`.
- Trois pièces : la coque ne se vide plus au tap (`src/ma/MaSchlank.jsx`) ; le Profil garde ses deux lectures 5 min (`src/lib/eigene-unterweisungen.js`, `src/modules/lohn/meineAbrechnungen.js`, via `geteiltLesen`) ; le démarrage ne demande plus la Personalakte sans droit (`src/modules/verwaltung/akteNoetig.js`, neuf, 44 lignes).
- Interrupteurs **AUS** : `perf:profil_merken_5min`, `perf:akte_nur_mit_recht` (fiches dans `docs/schalter/`).
- **Lignes déposées, pas écrites par moi (E54)** : `travail/M4/lignes/T42/H7.txt` — 2 lignes de `src/modules/verwaltung/repository.js` (l.23 import, l.531 `akteNoetig() ? akteLesen() : null`). L'écrivain de ce fichier au 41 est **P43** (TRAIN-41 l.73, couloir C-PLAN).
- Bancs : `src/__tests__/perf-h7-1114/` — 4 fichiers, 38 cas, verts **avec et sans** les lignes de bus appliquées.
- Prochaine étape : rien ; CTRL me sollicite si ASM trouve un rouge.
- **Rouges connus, et ce ne sont pas les miens** : 4 voisins (`beiseite/rollenlisten-auf-rechte ⑥`, `daten/fileindex-loeschwege`, `fix-tank/demo-welt-netz`, `lauf4/banc-spielen`) échouent **à l'identique sur la base nue `3288c4f57e` sans H7** → préexistants, rejoués pour le prouver.

### H9 — TRAIN-42 l.47 · « 42 (correctifs) / 43 (mesure finale) » · PERF
« Mesures jamais faites : Verlauf 10–25 s (AUD-D19-G1-001, re-mesure après H1), Diagnose 7,6–21 s (G1-002), démarrage Dispo 6,5–19,6 s (G1-011), crash Chromium (G1-013), Dokumente & Befähigung »
- **RENDU** sur `m4/t42-h9-1114@4c3647bf27` : banc de mesure `scripts/perf/h9-mesure/mesure-ecrans.mjs`, résultats `PERF.csv` + `PERF-salarie.csv`, rapport `RAPPORT-H9.md` (il dit aussi ce que la mesure **ne** prouve pas), et le chiffre demandé sur `maSteht` (commit `4c3647bf27`).
- Porte du 42 : 9 PASSE + ⑦ répondu, OUI de M4.
- **Prochaine étape : AUCUNE sans décision.** Les six correctifs nommés **H9-C1…C6 ne sont PAS codés** tant que M4 ne les met pas dans un train ou dans TROUS.
- **La « mesure finale » du 43 n'a PAS de ligne dans TRAIN-43.txt** (vérifié : aucune ligne PERF, aucun H9/H10 dans ce fichier). Elle n'existe que dans la ligne du 42. À faire inscrire avant de la commencer.
- Rouges connus : aucun. Le monde du banc doit être bâti par l'API vite avec `VITE_SUPABASE_URL_STAGING` **faux** (`https://bank.supabase.co`), jamais par `npm run build` (qui cuit la vraie URL).

### Porte du rendu (outil de couloir, hors registre)
- `scripts/porte-rendu.mjs` + `scripts/porte-rendu.couloirs.json`, règle v2 (`--gel` + `marques`), sur `m4/t42-porte-escalier-1114@1667b3d8b4`. **ACCEPTÉE par a2-droits** (40/40, contre-épreuve 4 rouges) ; train à fixer par M4 (ECARTS.md:338).
- v2 bouche 3 trous trouvés par a2-droits : `--gel` introuvable (→ `rev-parse --verify` + doit être ancêtre de BASE, sinon exit 2) ; un banc marqué né après le gel puis **supprimé** (→ `stand === "M"` seulement) ; marque en sous-chaîne (→ ancrage `(^|/)`, marque `/perf/` écrite `perf/`).
- Prochaine étape : **ne pas toucher ce fichier hors de cette branche** (consigne CTRL).

## 2. H10 au 42, en détail — les verdicts et ce qui reste
Lire d'abord `travail/M4.perf/H10-42-CORRECTIFS.md`. Résumé :
- **C-1 index role_permissions : CLOS, et la demande de réécriture a été RETIRÉE.** L'index est posé (20261103120000 ①) et utilisé (83 173 parcours). Les 2 693 769 balayages viennent d'une autre forme : `exists (… where rolle::text = any (…))` **sans prédicat `permission`**. Sonde PGlite (table reconstruite à 1 910 lignes, `explain (analyze, buffers)`) : la forme de prod → Seq Scan ; la même sur l'enum → Seq Scan ; + un index `(rolle)` → Seq Scan ; avec `permission = $1` → Bitmap Index Scan. **Ni l'enum ni un index ne retirent ce balayage** : le planificateur le choisit exprès (un `exists` sort au premier trouvé, 1 910 lignes tiennent dans ~19 buffers). La prod confirme : 1 285 658 355 / 2 693 769 = **477 lignes par balayage**.
- **C-2 familles de clés app_state : LE SEUL correctif, et il est petit.** `app_state` = 71 Mo pour 459 lignes dont **216 Ko de données** → tout est du TOAST. 41 Mo sont la famille `state:eventlog` (déjà couverte par 150310). Sans règle : `state:dokumente` 7,1 Mo en 1 clé, `backup:woche-ersetzen` 8 clés, 73 `file:` + 14 `foto:` (50 Mo). `state:msgs` : 925 244 octets, **746 messages dans une ligne**, version 261.
- **Table à part, et c'est mesuré** : `aufbewahrung_inventar()` (150300) finit par `update … set vorhanden = false where vorhanden and not (objekt = any (v_gesehen))`. Contre-épreuve jouée : une ligne `art='kv_familie'` posée dans `archiv.aufbewahrung_register` **est** basculée à `vorhanden = false` par cette fonction → des lignes H10 y seraient sorties du radar au premier passage du cron (le 3 du mois, 04:17). D'où `archiv.kv_familien_befunde`, comme 150320 s'était donné `speicher_befunde`. Le cas ⑦ du banc garde cette régression.
- **C-3 index jamais utilisés : CLOS et SORTI de la migration.** 20 index, le plus gros 768 Ko, les autres ≤ 112 Ko : ~1,3 Mo sur 469, et `stats_reset` est null. Les inscrire au registre demanderait d'ajouter `'index'` à la contrainte `art` de la table de 150300 : toucher une table qui tourne pour 1,3 Mo. Ils restent dans la fiche.
- **C-4 le plan relit la semaine : CLOS.** 10 221 appels à 3,4 ms ≈ 35 s cumulées.
- **C-5 fichiers temporaires : correctif réel, hors de ce couloir.** 224 Go en 35 249 fichiers ; premier écrivain l'UPDATE d'`app_state` : 94 577 appels / 13 Go = **144 Ko par appel**, la taille moyenne d'une ligne. L'écriture ne demande déjà que `version` en retour (`src/supabase.js:399-402`) : rien à retirer de ce côté. Même cause que C-2. Remèdes déjà existants : les miroirs kv4 (`chat_kv_nachrichten`, `src/data/kvSpiegelKv4.js`) et l'archivage 150310. **`src/supabase.js` n'est pas dans ce couloir : on nomme, on ne touche pas.**
- **Fiches, aucun code** : annulations 6,56 % (494 198 / 7 041 973) mais `stats_reset` **null** → aucun taux par jour démontrable, et le « 17 600/jour » du registre ne l'est pas sur ces compteurs ; `pg_stat_reset()` **refusé** par M4 (écriture en prod, perd l'historique). 95 rechargements de schéma : le compteur dit **4** → ne se reproduit pas (réserve : `pg_stat_statements` évince des entrées). `cron.job_run_details` : 11 854 lignes, 2,4 Mo, ~3 jours → **ne grossit pas sans fin**, aucune rétention à écrire.
- **Stockage en double** : 16 Mo de doublons exacts dans le KV ; 50 Mo de `file:`/`foto:` à la fois dans le KV et dans le bucket (88 objets, 50 Mo). Tout est couvert par 150320.
- **433760 est chez A.mig**, avec le feu de CTRL (17:11Z) et l'accord de M4 (17:12Z) : `archiv.kv_familien_befunde` + `public.kv_familien_befund_markieren(p_anwenden boolean default false)`, `security definer`, service_role/postgres, à blanc par défaut. Jamais delete/truncate/drop, aucune policy, aucun GRANT à anon ni authenticated, aucune écriture dans `app_state` ni `storage.objects`. Modèle **prouvé vert** contre le banc : `travail/M4.perf/433760-MODELE-pour-A.mig.sql` (ce n'est **pas** une migration : numéro, en-tête, nom, ROLLBACK et ordre appartiennent à A.mig ; ce corps n'a été posé nulle part).
- **Gestes du coordinateur à la pose du 42** (ce sont des ÉCRITURES, jamais un lot) : `select public.speicher_befund_markieren(true)` (150320) ; `select public.eventlog_kv_tage_archivieren(true)` (150310) ; `scripts/v10/hygiene-base/pose/pose-hygiene.mjs`, dont l'en-tête l.5 dit « le coordinateur seulement, jamais un lot ». Staging d'abord. **Toute purge est une décision du propriétaire.** Les 4 migrations `hygiene_*` 20261106150300…150330 sont déjà au dépôt et déjà en prod.

## 3. Mes branches, telles qu'elles sont sur origin (git ls-remote, 17:2xZ)
| branche | sha | contenu |
|---|---|---|
| m4/t40-h10-1114 | 4b1a51db68 | H10 kit + E52 (dans le candidat 40 `52a0ddf0a8`) |
| m4/t41-perf-1114 | 850f0d4ca0 | H4/KS-15 `941b24ba55`, H6 `99c0a0f1e3` + `5f5ae6ddff`, chunk-plan C2 |
| m4/t42-h7-base42-1114 | 81b5f12acd | **H7 pour le train 42** (base `3288c4f57e`) — c'est celle-là qu'ASM prend |
| m4/t42-h7-1114 | c4f44b42cc | H7, branche historique en escalier depuis le 41 |
| m4/t42-h9-1114 | 4c3647bf27 | H9 : banc de mesure, PERF.csv, RAPPORT-H9.md, chiffre maSteht |
| m4/t42-h10-1114 | 9489bf2f14 | banc du contrat de 433760 (1 fichier neuf) |
| m4/t42-porte-escalier-1114 | 1667b3d8b4 | porte du rendu v2, acceptée par a2-droits |

Dépôts sur le bus : `travail/M4/lignes/T41/H4.txt`, `travail/M4/lignes/T42/H7.txt`, `travail/M4.perf/{H10-42-CORRECTIFS.md, H10-KIT-CHIFFRES-staging.txt, H10-KIT-CHIFFRES-production.txt, 433760-MODELE-pour-A.mig.sql}`.

## 4. Les pièges
1. **Des lignes du registre parlent de « perf » sans être ce couloir.** H2 (TRAIN-40 l.26, VERLAUF), P27 (l.43), **H5 (TRAIN-41 l.60, couloir « jeton », L-PERF-C2)**, P43 (TRAIN-41 l.73, C-PLAN), ST-23 (TRAIN-42 l.100, C2). Ne pas les prendre. Ce couloir = H4, H6, H7, H9, H10, E52, KS-15.
2. **Le lecteur d'interrupteur doit être posé EN DERNIER dans un banc**, après tous les imports. Au train 42, `src/data/backendFlag.js` repose le **vrai** lecteur au chargement du module ; un banc qui pose le sien avant d'importer les modules sous essai se fait écraser et la clé reste AUS. C'est ce qui a fait renvoyer H7 par ASM-41-42 — **le banc était faux, pas le code**. Chaque banc de `perf-h7-1114` a un garde ⓪ pour ça.
3. **Un banc d'un autre lot peut citer un littéral de mon écran.** Au H7, un banc voisin assertait `{tt("Wird geladen …")}` : j'ai changé **mon** code (un ternaire entre deux `<p>` complets) plutôt que d'affaiblir leur assertion. Ne jamais retirer l'assertion d'un autre.
4. **`hatRecht(nom)` sans profil juge `AKTUELL`, que rien dans `src/` ne pose → toujours FAUX.** a2-droits a refusé (à raison) un `rechteProfil()` ajouté à `src/lib/rechte.js` : l'interrupteur allumé aurait fermé la Personalakte à **tout le monde**, Disposition et paie comprises. La bonne porte hors React est `src/lib/akteurKarte.js` + l'UNION des `droles` du compte. **`src/lib/rechte.js` n'est pas touché.**
5. **Un `Map` à la main ne remplace pas `geteiltLesen`** : il n'oublie pas au changement de compte ni à la cloche, donc il montrerait les listes du salarié précédent. Utiliser `geteiltLesen`/`geteiltVergessen` (`src/data/leseGeteilt.js`), et **oublier** la clé si la réponse n'est pas bonne (`ok:false`, non-tableau).
6. **`q6-app-1112` est rouge sur la base comme sur la t41** (« 2 lignes dans App.jsx, attendu 1 ») : préexistant, pas à moi, et `App.jsx` est un fichier à jeton — ne pas « réparer » en passant.
7. **Fichiers à JETON** (`src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js`, `src/lib/backup.js`) : jamais sans le jeton ; on **remplace** des lignes, on n'en **insère** jamais. `src/lib/echtzeitKarte.js` n'entre **jamais** dans un lot (régénéré par son générateur).
8. **Refusés par le propriétaire, à ne jamais coder** : la vidéo, Urlaub au prorata automatique, migration 030100, T45, R1 ancien, `kvs:lohnsaetze`, Q4. ArbZG reste éteint.
9. **Tout nouveau comportement derrière un interrupteur AUS.** Clé client seule = fiche ; clé serveur = fiche **+** `docs/schalter/ETAT-CIBLE.json` (décision M4 11:46Z).
10. **Les chiffres du kit ont corrigé deux de mes hypothèses** (C-1, et les annulations attribuées au rejeu après collision d'`App.jsx` : impossible, `state:msgs` est à la version 261). Mesurer avant de demander une réécriture, surtout quand elle toucherait les fonctions d'un autre lot.
11. **Un signal levé, pour ne pas le rouvrir** : `sicherung-taeglich` n'avait aucun passage dans `cron.job_run_details`. Ce n'est pas un défaut — le cron est créé par `20261113432690_t18_sicherung_taeglich_und_aussen.sql`, posé le 14.11 vers 04:03Z, premier passage le **15.11 à 01:17Z**. À vérifier après cette heure (c'est déjà dans le LISEZMOI du transfert).
12. **La sortie du kit est tronquée à 1 508 caractères par ligne** dans les deux fichiers de chiffres (c'est l'outil d'enregistrement). Trois tâches cron sont coupées ; M4 a lu le reste lui-même : 0 échec partout. Ne pas conclure « 0 échec » depuis le fichier seul.

## FINAL 18:06Z — passation sans perte (protocole M4, LISEZMOI §12)

**Rien de neuf n'a été commencé après le GEL.** Les deux gestes en cours au moment du gel sont
TERMINÉS et RENDUS, pas mis en pause :
- **⑦ correction 1** (porte-rendu, train 41) : `m4/t41-porte7-1114@03fecf884b`, contrôlé CONFORME
  par CTRL, **déjà posé au 41 @3807f82b82**. Vérifié après la greffe : `scripts/porte-rendu.mjs` et
  `src/__tests__/perf-porte-1114/porte-rendu.test.js` sont **identiques** à ma branche sur le
  candidat, et les deux marqueurs (`schluessel.size === 0`, le cas ⑦quater) y sont. Rien n'a été perdu.
- **H10 kit README** (train 42) : `m4/t42-h10-grant-1114@3da009a60e`, contrôlé CONFORME, donné à
  ASM-41-42 pour la repose au 42.

### Branches, lues sur origin au gel (`git ls-remote`)
| branche | sha | état |
|---|---|---|
| m4/t40-h10-1114 | 4b1a51db68 | H10 kit + E52 ; déjà dans le candidat 40 `52a0ddf0a8` |
| m4/t41-perf-1114 | 850f0d4ca0 | H4/KS-15 `941b24ba55`, H6 `99c0a0f1e3` + `5f5ae6ddff`, chunk-plan C2 |
| m4/t41-porte7-1114 | 03fecf884b | ⑦ corr.1 — **posée au 41 @3807f82b82** |
| m4/t42-h7-base42-1114 | 81b5f12acd | **H7 pour le 42** : c'est celle-là qu'ASM prend |
| m4/t42-h7-1114 | c4f44b42cc | H7, branche historique en escalier depuis le 41 |
| m4/t42-h9-1114 | 4c3647bf27 | H9 : banc de mesure, PERF.csv, RAPPORT-H9.md, chiffre maSteht |
| m4/t42-h10-1114 | 9489bf2f14 | banc du contrat de 433760 (11 cas, avant ⑪) |
| m4/t42-h10-grant-1114 | 3da009a60e | 433760 (a) : grant remis + ⑪ + README du kit — **à reposer au 42** |
| m4/t42-porte-escalier-1114 | 1667b3d8b4 | porte v2, acceptée par a2-droits ; train à fixer par M4 |
| *(A.mig, pas à moi)* m4/t42-sql-h10-1114 | 11e43335e7 | 433760 écrite par A.mig |

### Point d'arrêt
Aucun travail à moitié fait : aucun fichier modifié non commité, aucune branche non poussée (sha
local = sha origin pour les neuf branches ci-dessus). Les arbres de travail restants
(`/root/t42`, `/root/gel`, `/root/t41p7`, `/root/t42g2`, le clone du bus) ne portent **rien** qui ne
soit sur origin — la session avait saturé son disque à 17:3xZ et j'ai supprimé six arbres après avoir
vérifié que tout était poussé.

### H10 à la pose prod du 42 — ce qui reste, et qui le fait
Le code et le SQL sont finis. Restent **trois gestes d'écriture, coordinateur seulement**, staging
d'abord, jamais un lot :
1. `select public.speicher_befund_markieren(true)` (150320) — marque les doublons `file:`/`foto:`
   (mesuré : 16 Mo de doublons exacts, et 50 Mo présents à la fois dans le KV et dans le bucket) ;
2. `select public.eventlog_kv_tage_archivieren(true)` (150310) — sort les 147 clés
   `state:eventlog*` (41 Mo des 71 Mo d'app_state) ;
3. `select public.kv_familien_befund_markieren(true)` (433760) — relève les familles de clés.
Les quatre fonctions de la famille hygiène sont réservées au rôle de service ou à `postgres`.
**0 DELETE partout : on marque, on ne purge pas. Toute purge est une décision du propriétaire**,
en particulier la bascule `read_from.dateien` de 'dual' vers 'bucket' et la purge des `file:` du KV.

### Prochaine étape pour le repreneur
Rien à lancer. Dans l'ordre où les choses peuvent revenir :
1. repose de `m4/t42-h10-grant-1114@3da009a60e` au 42 (ASM) ;
2. si un banc tombe, jouer le **DOSSIER** `src/__tests__/perf-h10-1114/` (**21 cas**, 2 fichiers),
   jamais un seul fichier — c'est la faute qui m'a valu un rouge au 42 ;
3. les trois gestes ci-dessus à la pose prod du 42, par le coordinateur ;
4. H9-C1…C6 : **ne pas coder** tant que M4 ne les met pas dans un train ou dans TROUS ;
5. la « mesure finale » de H9 au 43 **n'a aucune ligne dans TRAIN-43.txt** : la faire inscrire avant
   de la commencer.

### Messages non traités
**Aucun.** Toutes les notifications reçues ont été lues et répondues ; la file est à zéro au gel.

### Attentes (rien ne m'est dû pour avancer)
- ASM : repose du 42 avec `3da009a60e` ; cascade déjà faite pour ⑦ au 41.
- M4 : train à fixer pour `m4/t42-porte-escalier-1114@1667b3d8b4` (acceptée par a2-droits, 40/40).
- M4 : correction 2 de ⑦ est aux TROUS, pas à moi.
- Propriétaire : les purges et la bascule `read_from.dateien`.

### Outils poussés
`travail/M4/outils-PERF/` : deux sondes qui portent chacune une **preuve** (pourquoi C-1 est clos ;
pourquoi 433760 a besoin d'un `grant execute` explicite), avec leur LISEZMOI. Elles ne lisent jamais
la prod. Ce qui est au dépôt plutôt que là : le kit `scripts/perf/hygiene-lecture/`, le banc de
mesure `scripts/perf/h9-mesure/`.
