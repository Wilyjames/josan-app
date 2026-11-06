# PREUVE-T2 — relecture adverse du lot droits-fuites (tour 2)

- Objet : `origin/coord/droits-fuites`, tête **8f4fa7e04** (avance rapide depuis db8795799 ; lot entier = d61b5c158..8f4fa7e04).
- Date : 2026-11-06. Worktree jetable sous scratchpad. Aucune connexion à la prod ni au staging, tout en pglite. Aucune branche de lot modifiée.
- Preuves d'un tour précédent (`origin/coord/preuves-df*`) : **aucune** branche de ce nom n'existe.

## VERDICT : **REJETÉ** (tête 8f4fa7e04)

Le lot ferme bien ce qu'il teste : B1, planbar à 7 rôles, la fenêtre, la garde d'écriture, les cloches `dokument_ablauf` d'une pièce connue et les lignes du journal qui ont `details`. Mais le type médical et l'échéance passent encore par trois autres chemins. Ces chemins sont dans le périmètre que le lot dit avoir fermé : « journal (verlauf_*, event_log) fermé à la lecture » et « cloches médicales masquées ».

## Identité du lot

| commit | patch-id --stable (court) | annoncé |
|---|---|---|
| de2078b49 | cb9a6195 | ✓ |
| 5dd408bf6 | dc1da0d8 | ✓ |
| 2f596b5c1 | 16c2c720 | ✓ |
| 33f3138f6 | 87b94812 | ✓ |
| 8f4fa7e04 | 435cb205 | ✓ |

Migrations du lot (corrigées sur place, numéros inchangés) :
- `supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql`
- `supabase/migrations/20261106120100_droits_fuites_glocke_zurueckziehen.sql`
- `supabase/migrations/20261106120200_droits_fuites_dokumente_vor_ganzer_geste.sql`
- `supabase/migrations/20261106120300_droits_fuites_ma_dokumente_meta.sql`
- `supabase/migrations/20261106120400_droits_fuites_team_kontakte.sql`
- `supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql`

## Constats

### BLOQUANT

**B-1 — event_log en lecture directe : l'audit générique de `ma_dokumente` livre le type médical et l'échéance au TL et au QM.**
- `20261106120500:700-707` (`verlauf_med_verdeckt`) et `:844` (policy `event_log_select`) ne masquent que les lignes `aktion` `dokument_*` / `medizinisch*`.
- Les lignes du trigger `trg_99_audit` sur `ma_dokumente` (20260718400000:793) ont `aktion` NULL et `typ` `ma_dokumente.insert|update`. Elles passent.
- Mesuré en pglite (`sondes/madok.mjs`) : TL et QM lisent `payload` avec `mitarbeiter_id`, `typ_id` et `ablauf_am` d'une pièce médicale. `typ_id` se résout par `dokument_typen` (lisible par les 16 rôles) en « G25-Untersuchung / medizinisch ». Lohn et Verwaltung : 0 ligne, faute de `verlauf.select`.
- En prod, le miroir `verwaltung_dokumente` est allumé : chaque pièce de `state:verwaltung` produit ces lignes d'audit.
- C'est exactement ce que `20261106120300` retire de `ma_dokumente_meta` pour EL et TL.
- Scénario : un TL lance `select payload from event_log where typ like 'ma_dokumente.%'` et obtient chaque G25 avec sa date.

**B-2 — journal : les lignes de contrôle d'une pièce ne sont pas masquées.**
- Lignes concernées : `dokument_geprueft`, `dokument_unklar`, `dokument_ungueltig`.
- `src/modules/verwaltung/repository.js:1312-1315` les écrit avec `ref: { dokumentId, typId, mitarbeiterId }` et sans `details`.
- `verlauf_anhaengen` range `ref` en texte : `ref_text` est alors le JSON de l'objet.
- `verlauf_med_verdeckt_pruefen` (`20261106120500:675-697`) compare `ref_text` à une id et ne lit `typId` / `dokumentId` que dans `details`. Rien ne correspond, la ligne reste visible.
- Mesuré (`sondes/zz-rv-t2-sondes.test.js`, S4) : TL, QM, Lohn (`verlauf_seite`) et TL, QM (`event_log` direct) lisent la pièce médicale de Bert (`med-bert-g25`, `t-g25`, `bert-b`) et la note de contrôle (« Attest unleserlich (Diabetes) »).
- Même trou pour `dokument_endgueltig_geloescht` d'une pièce purgée dont le type a disparu du catalogue. `details.kategorie = "medizinisch"` n'est pas lu (seul `details.medizinisch` l'est). Mesuré : « med-purged » visible.
- Le mutant **MU12** (on retire le test `typId` du masque) **survit** au banc B2 : le banc ne couvre pas ce chemin.

**B-3 — cloches : `glocke_meldungen` rend à tous les lecteurs de `state:notifv2` (15 profils Dispo et chaque MA) les cloches médicales d'un autre MA qui ne sont pas de type `dokument_ablauf`.**
- Le masque ne vise que `n.typ = 'dokument_ablauf'` (`20261106120500:801`).
- `dokument_geloescht` (`repository.js:931-936`), adressée `ma:<MA>` et censée « à LUI seul », porte le nom du type (« G25-Untersuchung · durch … · grund »).
- `dokument_unklar` et `dokument_ungueltig` (`repository.js:1305-1310`) portent la note de contrôle.
- Mesuré (S3) : la MA anna, fuhrpark, kraftstoff, fahrgemeinschaft, ln_manager, materialwirtschaft, projektmanager, statistiker et unterkunft lisent les cloches de Bert.
- Le chemin existait avant le lot, qui ne l'a pas fermé. Il contredit « cloches médicales masquées » et le contexte (« ne fuient vers personne »).

### MAJEUR

**M-1 — `glocke_med_verdeckt` est fail-open (`20261106120500:729-730`).**
- Une cloche `dok-ablauf:<id>` dont la pièce n'est plus dans `state:verwaltung` est rendue à tous. C'est le cas d'une purge par `dokumentEndgueltigLoeschen`, `repository.js:968-990`, qui ne retire pas les cloches.
- De même, une `quelle_id` qui ne suit pas le motif attendu est rendue.
- Mesuré (S3) : « Bert Brandt · G25-Untersuchung — seit 2026-10-01 abgelaufen » lu par les 16 rôles.
- Le commentaire ⑩ dit « si la pièce est connue et non cachée ». Le code dit « si elle n'est pas connue comme cachée ».

**M-2 — `state:notifv2`, la copie KV des cloches, contourne ⑩.**
- Mesuré (`sondes/notifv2.mjs`) : la ligne est lue en entier (GET `app_state`) par les 15 profils Dispo et par le MA. Elle contient le texte des cloches `dok-ablauf` : nom, type médical et date.
- L'inventaire ne la cite que pour le MA (tour 3), pas pour les 8 rôles retirés.
- En prod, son contenu dépend de `read_from["notifications:kv"]` (non vérifiable sans prod). L'historique reste de toute façon.

**M-3 — greffes silencieuses (fail-open au déploiement).**
- ⑪ `verlauf_*` (`:823`), `event_log_partition_anlegen` (`:852`), ④ `app_state_eigen_schreiben` (`:271`) et le projecteur B2 (`:154`) font `raise notice … rien de change` si le motif n'est pas trouvé. Le masque du journal peut donc manquer en prod sans erreur.
- B1 lève une exception dans le même cas (`20261106120000:116, 342, 378`).
- Les grandes lignes concordent avec le manifeste (`db-manifest vergleich` à 0 écart selon le lot), mais le rejeu ne le garantit pas.

### MINEUR

- **m-1 — search_path.**
  - Aucune fonction SECURITY DEFINER du lot ne porte `search_path=''`. Toutes ont `search_path=public, pg_temp`, fixé (S6 : 0 fonction definer sans search_path).
  - C'est la convention du dépôt : 378 fichiers contre 9 pour `''`.
  - Les aides INVOKER sans search_path (`app_state_js_wahr`, `app_state_js_tag`, `app_state_fn_*`, `planbar_medizinisch_fenster`, `verlauf_med_verdeckt`, `app_state_ma_woche_im_fenster`, `app_state_ma_leer_typ`) sont sans risque d'élévation.
- **m-2 — bancs : bords de la fenêtre non couverts.**
  - MU02 (J−46) et MU16 (fenêtre sans « 1er du mois précédent ») survivent.
  - Le 06.11, J−45 (22.09) est plus loin que le 1er du mois précédent (01.10). Le terme « 1er du mois précédent » n'agit qu'à partir du ~15 du mois, et le banc ne le voit jamais aujourd'hui.
- **m-3 — oracle.**
  - Interrogé jour par jour, `planbar_medizinisch` donne aux 7 rôles la date exacte d'échéance dans la fenêtre : la bascule « abgelaufen » se fait le lendemain.
  - `regel: 'auch_fehlend'` est choisi par le client, pas par la maison. Il révèle l'existence d'une pièce Pflicht même en régime `nur_abgelaufen`.
  - C'est inhérent à l'option 3 ; à acter.
- **m-4 — MA sans maId.**
  - `app_state_eigene_ids()` résout par `ma_von_name(profiles.name)` quand ni `mitarbeiter_uuid` ni `mitarbeiter_id` ne désignent une fiche.
  - Mesuré : une MA sans maId dont le nom de profil est celui de l'unique fiche « Bert Brandt » reçoit `state:verf` et `state:qualis` de bert-b. Elle est aussi « porteuse » des cloches et du journal de bert-b dans `med_maske`.
  - La résolution existait avant le lot. Elle dépend du paramétrage : le MA ne peut pas modifier son `profiles.name`, il n'y a pas de policy update.
- **m-5 — effet de bord « ist sans maId hors fenêtre », mesuré.**
  - Bert reçoit ses semaines 02.11 et 24.08 (J−74). Il perd ses entrées `bestaetigt` sans maId des semaines 17.08 (J−81), 10.08 et 13.07, posées dans SA cellule (maId bert-b) mais saisies par la Dispo ou le Sakra sans maId. Il perd aussi la semaine du 11.01.27 (J+66).
  - Scénario : début novembre, un MA conteste son salaire d'août et ouvre sa semaine du 17.08. Ses heures confirmées n'y sont plus, et il risque de les ressaisir.
  - Les entrées qu'il a écrites lui-même portent sa maId (`App.jsx:20612`) et restent.
- **m-6 — db-test.** `scripts/db-test.mjs` (attente `erwMitarbeiterM1`) n'applique pas les filtres du tour 2 (`storniert`, `abgelehnt`) que `team_kollege` applique : l'attente diverge si le décor en contient.
- **m-7 — limites déclarées, confirmées.** Les homonymes partagent conf, conf2, wa et durchfuehrung (`<tag>_<nom>`), ainsi que les cellules sans maId (repli par le nom).

### Ce qui tient (mesuré)

- **planbar_medizinisch** (S1) :
  - ok pour master, chefin, einsatzleiter, teamleiter, lohn, qm et verwaltung ;
  - 42501 pour unterkunft, fahrgemeinschaft, statistiker, projektmanager, kraftstoff, fuhrpark, material et lnb (les 8 rôles retirés), ainsi que pour le MA.
- **Fenêtre** (S2, aujourd'hui 2026-11-06) :
  - 2026-09-22 ok, 2026-09-21 → 22023 ;
  - 2027-01-07 ok, 2027-01-08 → 22023.
  - Changement d'année (expression) :
    - t=2026-12-31 → [2026-11-01, 2027-03-03] ;
    - t=2027-01-01 → [2026-11-17, 2027-03-04] ;
    - t=2027-01-15 → [2026-12-01, 2027-03-18] ;
    - t=2027-03-31 → [2027-02-01, 2027-06-01].
- **Balayage** (S5) de toutes les relations lisibles et de toutes les parts `app_state_eigen_lesen`, pour les 16 rôles : hors journal et cloches, aucune pièce médicale ni échéance. `dokument_typen` et le catalogue `dokumentTypen` (noms de types, non personnels) restent lisibles par tous.
- **Écriture directe** (S7) : `update app_state` de `state:verwaltung` par lohn, qm, EL, TL, fuhrpark et le MA → 0 ligne ; les pièces médicales restent.
- **Rejeu** : 6 migrations jouées deux fois de plus, sans erreur. Fonctions et policies identiques, comparées clé par clé (`sondes/rejeu.mjs`). Aucun DELETE de données, aucun DROP de table : seulement `drop function if exists planbar_medizinisch(jsonb,jsonb)`, l'ancienne signature jamais posée, et drop/create de la policy `event_log_select`.

## Chiffres

| Mesure | Résultat |
|---|---|
| Bancs du lot, tête | 8 fichiers, **113/113** verts (dont b2-verwaltung-medizin **47/47**) |
| DF_ROT=1 (sans les migrations du lot) | 71 rouges sur 113 ; **b2 : 38 rouges** sur 47 (= annonce) |
| Tests du tour 2 sur le code de db8795799 | 34 rouges sur 96 (b2 21, b1-tour2 9, ajouts 3, appelants 1) |
| Mutants propres | **13/16 tués** — survivants : MU02 (J−46), MU12 (masque journal sans typId), MU16 (fenêtre sans 1er du mois préc.) |
| `npm run test:db` | **826/826** verts |
| `liens.mjs --plan --controle` | **0** |
| `refus-motif-leer.mjs` | **0** (0 violation sur 7487 gestes) |
| `npm run build` | **0** |
| eigen_viele (MA, 392 Ko, pglite, médiane de 9) | tour 2 : **85,0 ms** et **91,5 ms** ; tour 1 (B1 de db8795799, même banc) : 389,6 ms (rouge) |
| `git merge-tree --write-tree 78c7a3e0d origin/coord/droits-fuites` | sortie **0**, **aucun conflit** (arbre 1529b9709) |

Détail des mutants (banc visé, rouges / total) :
- MU01 fenêtre +63 : 1/47
- MU02 −46 : **0/47**
- MU03 berechtigt + mitarbeiter.select : 1/47
- MU04 deletedAt : 6/47
- MU05 medizinischZugriffe gardé : 12/47
- MU06 masque « V » : 5/47
- MU07 team sans storniert : 2/12
- MU08 homonymes (OR nom) : 3/35
- MU09 ist fail-open : 1/35
- MU10 ungeprüft → planbar : 6/47
- MU11 sans catégorie = frei : 13/47
- MU12 journal sans typId : **0/47**
- MU13 garde kategorie : 1/47
- MU14 glocke_meldungen sans masque : 2/47
- MU15 schreibbar sauté : 1/47
- MU16 fenêtre sans 1er du mois : **0/47**

## Invariants

- `src/legacy/App.jsx` : **22520** lignes. Diff contre la base de fusion d61b5c158 : 6/6 lignes (446, 4036, 16451, 16468, 16472-16473), remplacements purs. À noter : `toggleAb` devient `async` et attend le serveur.
- `src/lib/roles.js` : **1901** lignes, non touché.
- `src/styles.js` : **21440** lignes, non touché.
- Aucun artefact du LAUF 4 posé : aucun fichier sous `docs/AUTOPILOT/…/LAUF-4` ni `scripts/v10/lauf4` dans le lot.

## Ce qu'il faut pour accepter

1. Masquer, pour qui n'a pas `dokumente.medizinisch.select`, les lignes d'audit `ma_dokumente.*` (et `personalakte_dokumente.*` si elles portent un type) dans la policy `event_log_select`.
2. Faire lire au masque du journal `ref_text` quand c'est un objet JSON (`dokumentId` / `typId` / `mitarbeiterId`) et `details.kategorie = 'medizinisch'`. Ajouter au banc une ligne `dokument_unklar` à ref objet.
3. Étendre le masque de `glocke_meldungen` à `dokument_geloescht`, `dokument_unklar` et `dokument_ungueltig` (même règle : profil médical ou porteuse), et le rendre fail-closed pour une pièce inconnue.
4. Décider de `state:notifv2` pour les profils Dispo non médicaux.
5. Remplacer les `raise notice` des greffes B2 par des exceptions, comme B1.
6. Ajouter des bancs pour J−45/J−46 et pour le 1er du mois précédent, avec une horloge fixée.

## Sondes (jointes, données inventées)

- `sondes/zz-rv-t2-sondes.test.js` → `sondes/sondes.json` : planbar, fenêtre, cloches, journal, balayage, rejeu, écriture.
- `sondes/zz-rv-t2-b1.test.js` → `sondes/sondes-b1.json` : MA sans maId, fenêtre ist.
- `sondes/madok.mjs` (B-1), `sondes/notifv2.mjs` (M-2), `sondes/rejeu.mjs` (idempotence), `sondes/mutants.sh` (16 mutants).
