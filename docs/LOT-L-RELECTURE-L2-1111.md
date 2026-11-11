# LOT L — relecture de la seconde moitié (M1.lot-l2), 11.11.2026

Migrations relues : `20261111111800`, `…1900`, `…1910`, `…1920`, `…1930`, `…1940`, `…1950`, `…1960`, `…1970`,
leurs bancs `src/__tests__/lot-l-sicherheit/` (l9 … l15, edge-notify) et, en lecture, les fonctions edge `notify` et
`admin-accounts`. Branche `m1/lot-l2-1111` (partie de `99a730dd77`, `origin/a/lot-l-sicherheit-1111` @`639dcda01` fusionnée).
Aucune des neuf n'est posée (`registre/jetons.md` du bus) : la correction s'est faite en place.

## POINT D'ARRÊT (sauvegarde §8, 11.11 ~08:50Z)

Relecture des neuf migrations FAITE ; un défaut corrigé (1950), tout est vert. Rendu à lot-l1 PAS ENCORE fusionné par lui.
Reste, dans l'ordre :

1. lot-l1 fusionne `m1/lot-l2-1111` dans `a/lot-l-sicherheit-1111` et reporte dans SES fichiers les quatre changements
   de la section « À reporter par lot-l1 » ci-dessous.
2. Décision ouverte F-L2-2 (ci-dessous) : à porter au chef — fichier NEUF, plage `20261111410000–419999`, si on la corrige.
3. Rien d'autre n'est en cours. Aucune faute reçue non traitée. Aucun geste prod.

## Méthode

Base PGlite reconstruite deux fois (avec / sans les neuf fichiers) et catalogues comparés : fonctions (corps, attributs,
droits), déclencheurs, politiques, index, contraintes. Chaque « repris mot pour mot » a été vérifié par ce diff : seules
les lignes annoncées changent ; aucun attribut ni aucun droit d'une fonction existante ne bouge. Puis sondes sous les
droits de production (`supabase/baseline/rollenrechte-produktion.json`) avec TOUS les profils Dispo du serveur (15).

## Verdict par migration

| Migration | Verdict | Interrupteur (AUS = absent) | Ce que j'ai vérifié |
|---|---|---|---|
| `…1800` cloche + débit notify | relue, rien | `glocke_fremde_fest` | Déclencheur `trg_01_fremder_absender_fest` sur `notifications` (pas sur `app_state`), borné par WHEN ; AUS rend `new`. Le nom `edge_drossel_bereich_check` est bien celui de la contrainte d'origine (20261104031000:28). `edge_drossel_zaehlen` : service_role seul. Edge `notify` : même règle que le déclencheur (`role !== "disposition"` = Mitarbeiter, seules deux valeurs existent), même coupe de clé (160), tolère la migration absente. Le débit (200 appels / 10 min, hors Disposition) n'est PAS derrière interrupteur : c'est un plafond de débit, pas un droit — écrit ici pour que ce soit su. |
| `…1900` Personalakte, fichier suit la ligne | relue, rien (banc l10 ⑤ ajouté) | `personalakte_datei_folgt` | EIN n'OUVRE rien : un autre Mitarbeiter, un compte désactivé ne lisent jamais le contrat ; le salarié lit le sien (AUS comme EIN). Branche médicale inchangée. |
| `…1910` jour de Berlin | relue, rien | aucun (pas un droit) | Seule l'expression `v_tage` change. Aucune alerte perdue ni doublée à la pose (clé d'idempotence `dokument_warnung:<id>:<palier>`). Constat hors périmètre : `dokument_status_wert` compte encore depuis `current_date` (UTC) — le statut d'un document est en retard d'au plus 1–2 h la nuit, rattrapé au tick suivant de l'horloge ; non touché (fonction partagée, hors du lot). |
| `…1920` Stammdaten sans notes ni taux d'autrui | relue, rien | `stammdaten_ma_fremd_ohne` | Clés de `noten` / `loehne` = id de fiche (App.jsx, einsatzsteuerung). Aide non appelable par le client. |
| `…1930` Richtigstellung | relue, rien | `verlauf_richtigstellung_recht` | Déclencheur sur `event_log` (table partitionnée : hérité par chaque partition, y compris les futures). `verlauf_anhaengen` est le seul écrivain de cette action avec `akteur = auth.uid()` ; l'action est comparée à l'identique côté serveur et côté client (pas de contournement par la casse). En production `verlauf.alle_lesen` est porté par tous les profils de bureau : à EIN, seul le Mitarbeiter perd le geste. |
| `…1940` repli par nom seulement si unique | relue, rien corrigé ; 2 limites écrites (banc l13 ⑥ ajouté), 1 constat voisin (F-L2-2) | `datei_name_eindeutig` | Voir « Limites de 1940 ». L'index `mitarbeiter_namens_schluessel_idx` (partiel, `deleted_at is null`) sert le compte ; il n'est évalué qu'à EIN et seulement quand un repli par nom a déjà apparié. |
| `…1950` heures sans plan.write seul | **corrigée** (F-L2-1) | `stunden_ohne_plan_write` | Voir ci-dessous. |
| `…1960` le LN-Manager garde state:wa | relue ; en-tête et un commentaire alignés sur 1950 | le même | Pose la même fonction que 1950, octet pour octet. |
| `…1970` Anträge entiers seulement avec la vue | relue, rien | `antraege_daten_nur_ansicht` | `app_state_eigen_lesen_ohne` et `app_state_eigen_ohne` sont les DEUX seuls lecteurs de la clé `recht` des specs (les trois portes du client passent par eux). Lecture directe de la ligne : fermée à ces profils, AUS comme EIN. Écriture : les neuf profils sans la vue n'écrivent pas `state:antraege` aujourd'hui (UPDATE directe refusée AUS comme EIN) — EIN ne retire aucune écriture. |

## F-L2-1 — corrigé : 1950 sans 1960 retirait `state:wa` au LN-Manager

- Obtenu (mesuré, droits de production, 15 profils) : avec `…1950` posée SANS `…1960`, ou `…1950` rejouée APRÈS `…1960`,
  interrupteur EIN → le LN-Manager perd l'écriture de `state:wa`. Attendu (décision n°18) : rien ne lui est retiré.
- Banc : `l14b-stunden-1950-ohne-1960-pglite.test.js` — rouge avant (3 échecs sur 5, code 1), vert après.
- Correction en place : `…1950` porte la même condition que `…1960`
  (`and not (v_gk = 'state:wa' and public.authorize('schreiben.ln'))`). Les deux fichiers posent la même fonction.
- Pertes à EIN, comptées sur les 15 profils : les six clés pour Materialwirtschaft, Kraftstoff, Fuhrpark — personne d'autre ; aucun gain.

## Limites de 1940 (décidées, écrites)

1. Une fiche à la corbeille (`deleted_at`) ne compte pas comme homonyme — même règle que `ma_von_name` (n°159, « un seul
   homme vivant porte ce nom »). Pourquoi : le cas courant est le doublon supprimé d'une MÊME personne ; le compter lui
   fermerait ses propres pièces. Conséquence acceptée : le nouvel homonyme d'une fiche supprimée lit encore, par le nom,
   les pièces sans `maId` de l'ancienne. La requête « avant EIN » du runbook devrait aussi compter les fiches supprimées.
2. L'unicité se compte sur la table `mitarbeiter` ; le nom de l'appelant vient de `app:stammdaten` (`app_state_ma_akte`).
   Si les deux divergent, la table décide.

## F-L2-2 — constat voisin, NON corrigé (hors de 1940, à décider)

`app_state_eigen_lesen('state:antraege')` rend à un Mitarbeiter les demandes « à son nom » ENTIÈRES (règle `eigen.namen`
de la spec, projecteur `antraege`). Mesuré : avec deux fiches du même nom, l'homonyme reçoit le `detail` des demandes de
l'autre, AU (`typ: krank`) comprise — interrupteur `datei_name_eindeutig` AUS comme EIN. `…1940` ferme le FICHIER, pas la
ligne. Corriger demande de reprendre le projecteur et `app_state_pfad_ohne` / `app_state_eigen_lesen_pfade` : fichier neuf
(plage 410000), derrière le même interrupteur. Par analogie avec la décision n°5 (repli par nom) : à faire.

## Ordre de pose

Ordre numérique strict, les neuf dans la même pose : `1800 → 1900 → 1910 → 1920 → 1930 → 1940 → 1950 → 1960 → 1970`.

- `1900` AVANT `1940` : toutes deux posent `app_state_datei_gesundheit` ; `1940` = `1900` + la condition « nom unique ».
  Rejouer `1900` seule après `1940` défait cette condition : toujours rejouer `1940` derrière (banc rejeu ④).
- `1950` et `1960` : ensemble ; depuis la correction, n'importe quel ordre donne le même état (banc rejeu ⑤, l14b).
- Aucune ne dépend de la première moitié (111000–111700) ni des trois migrations venues du train
  (`20261110112000`, `…120000`, `…121000` : aucune fonction commune).
- Rejouables : les neuf rejouées deux fois laissent la base identique, octet pour octet (banc rejeu ②).
- Aucune n'écrit `app_config` : après la pose, les sept interrupteurs sont absents = AUS (banc rejeu ①). Aucun DELETE de données.

## Déclencheurs (banc hygiene-base / c-eventlog ⑤)

Aucune des neuf ne pose ni ne retire de déclencheur sur `app_state` : le compte reste à 73. Posés ailleurs :
`trg_01_fremder_absender_fest` sur `notifications` (1800), `trg_05_richtigstellung_recht` sur `event_log` et ses
partitions (1930).

## À reporter par lot-l1 (ses fichiers, je n'y écris pas)

1. `docs/schalter/lot-l-sicherheit.md`, ligne `…1950` et section `stunden_ohne_plan_write` : « `…1950` porte déjà la
   décision n°18 ; `…1960` la réaffirme ; l'ordre entre elles n'a plus d'effet ».
2. Même fichier, tableau : Rückweg de `…1900` — « après un rejeu de `…1900`, rejouer `…1940` ».
3. Même fichier, section `datei_name_eindeutig`, requête « avant EIN » : compter aussi les fiches supprimées (limite 1).
4. `docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md` : ajouter F-L2-2 ; ligne 48 (« à EIN le LN-Manager perd… ») est dépassée.

## Bancs (codes nus), sur la tête fusionnée

- `npx vitest run --maxWorkers=3` sur l9, l10, l11, l12, l13, l14, l14b, l15, rejeu, edge-notify → 10 fichiers, 89 tests, code 0.
- `npx eslint src/__tests__/lot-l-sicherheit` → 0.
- `node scripts/db-manifest.mjs vergleich` → 0 écart.
- Non rejoués par moi : la première moitié (l1 … l8), `hygiene-base`, `rechte`, `s1-rls-fermer`, le banc entier.

## Écart §7 signalé

Mon premier commit de cette branche (`05232fd5d`) ne porte pas de ligne Co-Authored-By. Les commits antérieurs de la
branche du lot qui en portent une sont ceux déjà signalés par lot-l1 (`639dcda01`) : laissés tels quels.
