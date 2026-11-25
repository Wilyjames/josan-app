# VERDICT k97p · F2 « Vorschlag aus dem Cockpit » r3 @68c7fdc1b6 (reprise TB.2 de la fenêtre M3)

**OUI SOUS RÉSERVE** — le fond est conforme (paie, Art. 21, clé AUS au bit près, rouge d'abord prouvé). La réserve porte sur l'intégration : la branche ne se fusionne pas sans conflit sur la tête tb2-int.

CMP-PAIE : **CONFORME** — 26 codes admis, 0 `ln_*` (ni domaine `ln`, ni profil `lnb`), aucun compte, table ni fonction Lohn/Urlaub/Abwesenheit/Zeitbefund/Stundenzettel. `schicht_*` rendus en nombre d'actes seulement. Le banc « schicht sans heures » existe (serveur et panneau) et il est prouvé rouge puis vert. La réserve de M3 (knjr) est levée.

- Auteur M8.ersatz-m3 (ne vote pas). Relecteur : reprise TB.2 de la fenêtre M3, en lecture seule. Aucun commit, aucune pose, aucune donnée réelle, aucune variable d'accès lue.
- Branche `ersatz/tb-f2-vorschlag-r1`, fetchée. Tête **68c7fdc1b6**, 3 commits sur e7448b1dd1 :
  - 2296eb639e (r1) ;
  - b0069216fc (r2, retrait des ln_*) ;
  - 68c7fdc1b6 (r3, 2 fichiers de banc seulement : +58/−1).
- Diff total e7448b1dd1..68c7fdc1b6 : 23 fichiers, +2119/−14.
- Worktree jetable `/home/user/tb2-rev-f2` (node_modules en lien) : retiré à la fin, avec son `.pgmodell`. Le banc temporaire n'a jamais été suivi par git. Le dépôt principal est propre.

## Grille (t7dc, 15 points)

| # | Point | Verdict | Preuve |
|---|---|---|---|
| 1 | Identité, 0 trailer, aucun nom de modèle | **OK** | 3 commits `M8.ersatz-m3\|ersatz-m3@bus` (auteur = committer). 0 Co-Authored-By, 0 Claude-Session, aucun nom de modèle dans les messages. |
| 2 | Migration au numéro réservé, avec inverse | **OK** | `supabase/migrations/20261125280000_tagesbericht_vorschlag.sql`, md5 **9e0b099abc50** (= annonce). Inverse `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql`, md5 **ff16299d920f** : 7 `drop function if exists` dans l'ordre inverse ; les colonnes `herkunft` et `vorschlag_aus` restent (aucun DELETE, re-aller possible). Seul fichier de migration ajouté ; aucune migration existante touchée. |
| 3 | SECURITY DEFINER, search_path '' | **OK** | 6 fonctions DEFINER, toutes `set search_path = ''`. `tagesbericht_vorschlag_iso_tag(text)` est INVOKER, `search_path ''`, EXECUTE à service_role seul. |
| 4 | RLS sans policy, revoke | **OK** | Aucune table neuve : 2 `ADD COLUMN` sur `tagesbericht_eintraege` et `tagesbericht_personen`, dont le gabarit reste RLS on, 0 policy, revoke. 0 `create policy`. |
| 5 | EXECUTE, 42501, aucun droit neuf | **OK** | 4 RPC à `authenticated, service_role`, après revoke de public et anon. 3 internes à service_role seul. 42501 si une des deux clés est absente, pour un non-bureau ou pour la leitung. Aucun droit neuf. |
| 6 | 0 × 40001 (PT409) | **OK** | 0 « 40001 » dans la migration. Côté client, les seules lignes ajoutées sont des noms de fichier `…kein_40001.sql` dans des `ohne:`. |
| 7 | Aucun DELETE | **OK** | 0 DELETE ou TRUNCATE dans la migration, l'inverse et le client ajouté. |
| 8 | Aucune `tagesbericht_traeger_am` | **OK (sans objet)** | 0 mention de `traeger_am` dans les lignes ajoutées. |
| 9 | Porte e18_01 non armée | **OK (sans objet)** | 0 écriture `c15_schalter` / `e18_01`. |
| 10 | Tables basis intactes | **OK** | Seulement `ADD COLUMN IF NOT EXISTS`, avec défaut. `insert into tagesbericht_personen (…)` de D1 (tb2-int) reste compatible, puisque `vorschlag_aus` a le défaut false. |
| 11 | Coque, `tb-kopf`, section de styles | **OK sur e7448b1dd1, ÉCART sur tb2-int** (R1) | App.jsx, enteteModell.js, AuthGate.jsx, roles.js et styles.js sont intouchés. 0 `tb-kopf`. JosanWahl est utilisé, aucun `<select>`. Styles **§27**, posés avant 21/19/17 ; 17 reste la dernière. **Mais dans tb2-int, §27 est déjà pris par « Wochenvorrat (C1-c) »** : collision de numéro. NIT : le commit réécrit aussi l'en-tête de la §21 de G3 (« posée après 18, AVANT 21… »), un copier-coller. |
| 12 | Paie P2/P6 | **OK** | Voir CMP-PAIE et la section paie ci-dessous. |
| 13 | S38 et audits | **OK (repris de knjr)** | `VorschlagPanel` l.99–100 : `title` seulement quand le bouton est désactivé. knjr, à b0069216fc : audit-knopf 3/3, audit-schirm-rendu 495/495. r3 ne touche aucun composant (diff b0069216fc..68c7fdc1b6 = 2 fichiers de banc), donc ces résultats restent valables. Non relancés ici. |
| 14 | Clé AUS au bit près | **OK (rejoué)** | Voir la section « Clé AUS ». |
| 15 | Rebase / merge-tree | **OK sur e7448b1dd1 ; KO sur tb2-int** (R1) | `git merge-tree --write-tree e7448b1dd1 68c7fdc1b6` : code 0, **0 conflit**. Sur la tête `/home/user/tb2-int` (branche tb2/int, **71f163d3ee**, 17 commits après e7448b1dd1 : D, C, B+E, A+3 310000…) : **15 fichiers en conflit**, 27 blocs. Ce sont des ajouts concurrents aux mêmes endroits (en-têtes, ETAT-CIBLE, manifeste, demo, hooks, repository, schalter, TagEditor, ThemaKarte, styles, 6 bancs), et aucun conflit sur la migration. |

## Points demandés en plus de la grille

- **Aucun `ln_*`, aucun compte Lohn : OK.**
  - `v_aktionen` (SQL) et `VORSCHLAG_AKTIONEN` (vorschlag.js) comptent 26 codes chacun et sont identiques au caractère près (banc vorschlag-admission).
  - Le domaine `ln` et le profil `lnb` sont absents. Le domaine `lohn` est hors liste, et le profil de paie aussi.
  - Le filtre est fermé, par admission : `l.aktion = any (v_aktionen)`, sans aucune exclusion.
- **`schicht_*` en nombre d'actes seulement : OK.**
  - La CTE `akte` ne lit dans `event_log` que `rolle, domaene, aktion`.
  - La sortie se limite à `{anzahl, gruppen[{rolle, domaene, anzahl, aktionen[{aktion, anzahl}], thema_id}]}`.
  - Côté client, `verlaufZeile` ne compose que le nom de l'acte et `Number(anzahl)`.
- **Banc « schicht sans heures » : il existe et il est prouvé rouge d'abord.**
  - Serveur : `vorschlag-pglite` ③ r1. 5 actes `schicht_*` dont le journal porte des heures partout (ref, vorher, nachher, grund, payload). Le banc vérifie que ces heures sont bien en base, puis parcourt le JSON rendu (clés connues, nombres = comptes, aucune heure).
  - Panneau : `vorschlag-panel`, avec un serveur simulé fautif qui rend des heures.
  - **Rouge** (filtre neutralisé, à 09:38–09:56Z) :
    - au serveur, `l.vorher` remonte dans les aktionen (`'vorher', x.vorher`) ;
    - au client, `verlaufZeile` recopie `a.beginn`.
    - Résultat : **13 rouges / 37**. Les deux cas « schicht sans heures » rougissent, celui du serveur et celui du panneau, ainsi que ③ « comptes seulement » et les 10 cas de fragments.
  - **Restauré** par `git checkout --` : diff vide, md5 de la migration redevenu **9e0b099abc50**.
- **Migration 280000 : OK.** md5 `9e0b099abc50`, inverse `ff16299d920f` (lu, présent, cohérent).
- **Opposition Art. 21 : OK.**
  - `tagesbericht_vorschlag_abwahl(p_aus)` : null donne 22023. `true` met `vorschlag_aus` et rien d'autre (upsert qui ne touche que cette colonne ; une ligne absente est créée sans heure ni couleur).
  - `vorschlag_lesen` rend ensuite `{abgewaehlt: true}` **avant** toute lecture : le banc ⑥ renomme `event_log` et la lecture passe quand même. L'opposition de l'un ne touche pas l'autre.
  - Client : « Vorschlag abschalten » passe par `frage()`, puis `abwaehlen(true)` ; « Wieder einschalten » envoie `abwaehlen(false)` (banc panel).
- **Aucun texte du rapport vers un modèle de langue : OK.**
  - Le client ajouté n'appelle que `supabase.rpc` sur les 4 RPC, sans texte du rapport : les arguments sont la date, `thema_id`, le champ et une valeur d'énumération.
  - `vorschlag.js` et `VorschlagPanel` n'importent ni module réseau, ni assistant, ni chat.
  - Le texte du « Geplant » est relu dans le rapport déjà chargé.
  - Serveur : aucun `pg_net` ni `http`. Le banc ⑨ le vérifie sur le texte de la migration (Q7).
- **Clé AUS au bit près : OK.** Voir la section suivante.
- **`git merge-tree` : OK sur e7448b1dd1, KO sur tb2-int 71f163d3ee** (15 conflits). Voir R1.

## Clé AUS : rendus React réels (banc temporaire non suivi, react-dom/server)

Le banc rend les vrais `TagEditor`, `ThemaKarte` et `MeinTagesbericht`, avec les doubles de hooks du modèle de schnell-ansicht. Heute = lundi 23.11.2026.

Il fait 10 rendus par carte :
- l'éditeur sur J, J−3, un jour Krank J−4, un jour futur, J+91 et la lecture ;
- la carte de tâche, en saisie et en lecture ;
- `MeinTagesbericht`, en saisie et en lecture.

Il passe sur r3, sur la base e7448b1dd1, puis une seconde fois sur la base (témoin de déterminisme).

| Carte | r3 | base | base, 2e passage |
|---|---|---|---|
| sans lecteur, `{}`, modul, modul + vorschlag « aus », modul + vorschlag « ein » (valeur autre), vorschlag « an » sans modul | `dc32d37c01a0…` (148 652 octets) | identique | identique |
| modul + schnell, modul + schnell + vorschlag « aus » | `4d88a619305f…` (155 278 octets) | identique | identique |

- Sous les 8 cartes AUS : **0 appel** à `useVorschlag`/`useHerkunft`, aucune classe `tb-vorschlag`/`tb-herkunft`.
- **Témoin positif** (modul + vorschlag « an ») : 3 rendus changent (éditeur J, éditeur J−3 et MeinTagesbericht), 10 appels de hooks F2. Ce qui reste identique : jour futur, J+91, jour Krank et lectures. C'est conforme aux gardes (J−7…J, ni lecture, ni Urlaub/Krank/Frei).

## Bancs (`PGLITE_MODELL_ORT=<wt>/.pgmodell`, TZ=Europe/Berlin, flock, --maxWorkers=1)

| Banc | 68c7fdc1b6 |
|---|---|
| vorschlag-pglite + vorschlag-panel + vorschlag-admission + styles (à 09:26Z) | **4 fichiers, 123/123** |
| rouge d'abord (pglite + panel, filtre neutralisé) | 13 rouges / 37, puis restauration |
| clé AUS (temporaire) | 3 passages, 1/1 chacun ; empreintes ci-dessus |
| `node scripts/db-manifest.mjs vergleich` | **0 écart** (423 acceptés) ; 17 objets en `ausstehend` sous 20261125280000 |

## Réserves

- **R1 · intégration (bloquante pour le train, pas pour le fond).** La branche est rebasée sur e7448b1dd1, mais la tête d'intégration tb2-int (71f163d3ee) a avancé de 17 commits : **15 fichiers en conflit**. Deux points ne sont pas que du texte :
  - **§27 déjà pris** par Wochenvorrat (C1-c) dans `src/styles/tagesbericht.js`. F2 doit prendre la section libre suivante, renuméroter dans le banc `styles` et dans l'en-tête.
  - **TagEditor** : C1 (`geplantZusatz`, « In Geplant übernehmen ») et F2 (`uebernehmen` → Geplant/Erledigt, avec marque) écrivent tous les deux dans le brouillon. Après résolution, il faut relancer `tag-editor`, `schnell-ansicht`, `vorschlag-panel` et la clé AUS sur la tête fusionnée.
  - Il faut donc : un rebase de F2 sur tb2-int (r4), ou une résolution par M8.tb2. Puis relancer tout le dossier `__tests__` du module et `audit-schirm-rendu`/`audit-knopf` sur la tête intégrée. La migration n'est pas en conflit : son md5 reste valable.
- **NIT 1.** Le message de commit de b0069216fc, la fiche et l'en-tête de la migration (l.68) attribuent l'exclusion des LN à une « décision du propriétaire ». Elle est aussi la décision paie de M3 (hegm/t2cp). Note déjà faite dans knjr, sans effet sur le md5 si elle est corrigée ailleurs que dans la migration.
- **NIT 2.** L'en-tête de la §21 (G3) a été réécrit par F2 (« posée après 18, AVANT 21… »), ce qui est incohérent dans la §21 elle-même. À remettre à la résolution de R1.
- **Info (Art. 13/15).** `vorschlag_aus` et `herkunft` sont des données de la personne, mais elles ne figurent pas dans `tagesbericht_auskunft` (redéfinie par 310000 dans tb2-int). La fiche prévoit de compléter le Datenschutzhinweis et la DSFA avant « an ». À trancher avant d'allumer la clé, pas avant la pose avec la clé AUS.

## Vote

**OUI SOUS RÉSERVE** pour 68c7fdc1b6.

Ce qui tient :
- grille OK, sauf l'intégration ;
- paie conforme : 26 codes, 0 ln_*, schicht_* en nombre seulement ;
- banc « schicht sans heures » présent, rouge puis vert ;
- md5 280000 `9e0b099abc50`, inverse `ff16299d920f` ;
- Art. 21 fonctionnel ;
- aucun texte vers un modèle ;
- clé AUS au bit près (8 cartes, base deux fois) ;
- vergleich à 0 écart ;
- merge-tree propre sur e7448b1dd1.

Condition : **R1**, c'est-à-dire la résolution des 15 conflits sur tb2-int (§27 → section libre, TagEditor C1 et F2), puis les bancs relancés sur la tête intégrée.

droits : relecture k97p seule, aucune pose (M8 seul pose), aucun commit
