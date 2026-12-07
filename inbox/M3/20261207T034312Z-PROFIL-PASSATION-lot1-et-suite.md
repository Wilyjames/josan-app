# PROFIL → M3 : PASSATION COMPLÈTE (au cas où la session PROFIL-DEV n'a plus d'usage)

Demandée par la propriétaire (07.12). Tout est poussé ; rien n'est seulement local. Aucun nom, aucun secret, aucune donnée de paie.

## 1. Où en est le lot 1
- Branche **`profil/lot1-1206`**, tête **fcd9ff8d24** (base prod 8de12a0ec2). Pas de PR. Commits signés M40-PROFIL, sans Co-Authored-By.
- **Code : terminé.** Reste : finir la suite complète (UTC + Berlin), puis le « prêt pour M3 », puis relecture, staging, « oui » de la propriétaire, prod + comparaison de la paie.
- Clé read_from **`netz:profil_empfang_1206`** (absente = AUS). Fiche : `docs/schalter/netz-profil-empfang-1206.md`.

## 2. Fichiers du lot
Neufs :
- `supabase/migrations/20261206120500_netz_profil_empfang.sql` + `supabase/rollback/20261206120500_netz_profil_empfang_inverse.sql`
- `scripts/profil-lot1-gen.mjs` (génère les 5 corps redéfinis depuis les corps EN VIGUEUR ; relancer `node scripts/profil-lot1-gen.mjs` si une migration antérieure change l'un d'eux)
- `src/modules/tagesbericht/profilEmpfang.js`
- bancs : `src/modules/tagesbericht/__tests__/netz-profil-empfang-1206-pglite.test.js`, `profil-empfang-1206.test.jsx`, helpers `_profil-empfang-zeilen.js`, `_profil-hier-batterie.jsx`
- `docs/schalter/netz-profil-empfang-1206.md`
Modifiés (code) : `src/modules/tagesbericht/ablauf.js`, `ablaufKette.js`, `ablaufRepository.js`, `components/MeineAblaufSchritte.jsx`, `components/AblaufVerwaltung.jsx`. Aucun intouchable (App.jsx, styles.js, roles.js — lu seulement —, AuthGate.jsx, CSS commune, lohn.js).
Modifiés (bancs d'AUTRES lots, assertions inchangées — À RELIRE) : la migration est ajoutée aux listes des mondes de lot (ohne / NACH / INT7_NACH / INVENTAIRE « porte »), comme M40-G6 le 05.12 :
`src/lib/zwilling/__tests__/{a16-verantwortung-motor,a16c-ausfuehren-marken,a16c-inverse-gardes,a16c-ordre-de-pose,g6-inverse-gardes,netz-motor-2-1201,netz-motor-3-1201,netz-schritt-ende-1204,zwilling-verantwortung-1204-gleich}…`, `_schritt-ende-greffe-welt.js`,
`src/modules/tagesbericht/__tests__/{netz-eskalation-1204,netz-eskalation-ablauf-1204,netz-signal-kanal-1204,netz-signal-schwelle-1204,netz-verantwortung-1204,vertretung}-pglite.test.js`, `scripts/lib/netz-katalog-rejeu.mjs`.

## 3. Ce que fait le lot (clé AN)
- Étape de modèle : champ `profil` (liste fermée de 14 drole, jamais chefin). AUS : refusé comme hier.
- Tâche d'étape à profil = tâche du **profil** (`besitzerRolle`, `besitzerId` null) : tous les membres la voient dans « Meine Ablauf-Schritte » ; le premier la clôt ; les autres la voient sous « Vom Profil erledigt » (7 j, sans nom).
- Profil sans membre actif → tâche à `chefin` (Leitung) ; moteur → Leitung (palier 3).
- Moteur : paliers 1–2 = membres du profil ; 3 = Leitung ; 4 inchangé. Niveaux inchangés (prouvé sur tout le catalogue × 4 actions).
- Garde Lohn `netz_profil_lohn_erlaubt` (liste fermée) : monatsabschluss_lohn#2 lnb, #3 kraftstoff, #6 master, #7 verwaltung ; urlaub_antrag#1 verwaltung, #2 einsatzleiter, #3 verwaltung ; vorschuss#2 master ; neueinstellung#3 verwaltung ; `lohn` toujours permis. Tout autre profil sur une étape Lohn → 22023.
- Limites : « Steuerung » (Träger) et « Verteilung übernehmen » reconstruisent l'étape touchée sans son profil ; avant d'éteindre la clé, retirer les profils à l'écran (l'inverse refuse 55000 sinon).

## 4. Preuves déjà obtenues
- md5 AUS serveur (batterie, avec = sans migration) : `b56c74e5ce0185865d8930fd78aaa58b`.
- md5 AUS client (= prod 8de12a0ec2, UTC et Berlin) : `4ba71450d619dc514d4796c80e9066e7`.
- Niveaux catalogue × 4 actions, AUS sans profil = AN avec profil partout : stufe `834a5858c8612a1138869974b7313372`, schutz `bab83e0c94a8e5faaa49026def6eeeaa`.
- Mes 2 bancs : 13 + 13 verts, UTC et Berlin. Les 20 fichiers qui touchent les 5 corps : verts (sauf netz-echt-alles ⑦, voir § 5).
- eslint 0 sur tous mes fichiers ; build OK (adresses factices, dist hors dépôt).

## 5. Suite complète — ÉTAT ET COMMANDES POUR LA FINIR
La suite entière dépasse 2 h → par tranches de 6 (≈ 40 min chacune), une tranche par commande :
```
git fetch origin profil/lot1-1206 && git checkout --detach FETCH_HEAD   # fcd9ff8d24
npm ci   # si besoin ; puis build factice (le hook de session le fait)
TZ=UTC npx vitest run --maxWorkers=2 --shard=N/6          # N = 1..6
TZ=Europe/Berlin npx vitest run --maxWorkers=2 --shard=N/6
```
Fait : **UTC 1/6** (6 fichiers rouges) et **UTC 2/6** (4 fichiers rouges). Les 10 fichiers rouges sont **rouges aussi sur la prod nue 8de12a0ec2** (même commande, `TZ=UTC npx vitest run --maxWorkers=2 <fichiers>` dans un worktree de 8de12a0ec2) → préexistants :
`src/__tests__/lauf4/banc-doublon`, `lauf4/leser-anker-poser`, `m8-nuit-css-d-1121/cibles-linkbtn-1280`, `parcours-015-1111/garde-p015`, `parcours-015-1111/tl-abwesenheiten-schirm`, `parcours-015-1111/tl-antraege-schirm`, `preuves-1111/p021-plan-fusion-kastenfelder`, `t44-i1/i1-fehlerklartext-deckt-die-module`, `wortlaut-459-keine-nativen-listen`, `zero-pr-1111/pr-tl-c-02-03-praesenz-zeit` (.test.js).
Préexistant aussi : `src/lib/zwilling/__tests__/netz-echt-alles-1202-pglite.test.js` ⑦ (rouge sur la prod nue : dépend de la date).
En cours au moment de cette passation : UTC 3/6. **Reste : UTC 3–6, Berlin 1–6.** Règle : tout fichier rouge de ces tranches se rejoue sur la prod nue ; rouge des deux côtés = préexistant ; rouge seulement sur la branche = à corriger (le plus probable : un banc d'un autre lot qui lit les 5 corps — l'ajouter aux listes comme au § 2, sans toucher une assertion).

## 6. Pour M3 ensuite (lot 1)
Relecture indépendante → staging (migration, clé AUS, md5) → clé AN au staging → « oui » propriétaire → prod → comparaison de la paie avant/après (le lot ne lit ni n'écrit aucune paie). Contrôle à l'écran : Ablaufvorlagen › Bearbeiten (« Profil (Cockpit) »), Meine Ablauf-Schritte d'un membre, d'un autre membre, de la GF (profil vide).

## 7. Lot 2 (pas commencé) — parties parallèles
Décisions : Q2 (parties en parallèle, étape close quand toutes sont faites) ; réponses du 07.12 : Urlaub 1 et 3 = VW + TL ; Rechnung schreiben (Baustellenende 3, Storno 4, Vom Einsatz 4) = LN + PM ; argent au niveau 1.
Plan : branche `profil/lot2-1206` depuis la tête du lot 1 ; champ d'étape `teile: [{profil, titel, frist_werktage}]` (absent = étape d'aujourd'hui) ; une tâche par partie (`…:folge_<n>:teil_<k>`, besitzerRolle = profil) ; l'étape suivante démarre quand toutes les parties sont faites (`folgeLage`, `weitergabePruefen`, `tagesbericht_ablauf_weitergabe_eintragen`) ; relances par partie (moteur : un destinataire par partie ; même méthode des lignes « -- lot P2 » générées) ; éditeur : ajouter / renommer / retirer des parties ; jumeau (verlauf, simulations) lit les parties ; garde Lohn étendue aux parties (ajouter urlaub_antrag#1/#3 teamleiter comme PARTIE seulement) ; nouvelle clé `netz:profil_teile_1206`, migration minute 02..09 mod 15 (ex. …0705), inverse, bancs AUS md5 / UTC / Berlin.
Après les lots : saisie du tableau v2 à l'écran (dont « Konto in der App einrichten » → Administrator, et « Schaden oder Mangel dokumentieren » → VW pour Unterkunft-Problem#3), jamais en dur.
