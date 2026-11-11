# Schalter `verlauf:lohnsatz_maske` — Runbook

Stand 11.11.2026, rev-verlauf-1111, Entscheidung n° 26 (Koordinator, auf Anweisung von Wilfrid).
**Nur der Deploy-Agent schaltet.** Erst Staging `S`, dann Prod `P`. Standard: **AUS** (Schlüssel fehlt).

## Was der Schalter schließt

Für jedes Profil **ohne** `lohn.betraege_lesen` / `sonder.verdienst_je_person` (also nicht Administrator, Geschäftsführung, Lohn):

| | Vorher (AUS) | Mit `an` |
|---|---|---|
| n° 26 — Stundensätze je Person im Verlauf (`grundlohn_geaendert`, `fester_stundensatz_geaendert`, `funktions_zusatz_geaendert`, `verwaister_stundenlohn_entfernt`, `lohn_kondition_gesetzt/_zurueckgenommen`, auch die Formen mit Leerzeichen) | Betrag lesbar (Bildschirm, Suche, CSV, Server) | vorher/nachher „—“, `details.wert/std/feste/zusaetze` „—“; Zeile, Person, Zeit, Akt bleiben |
| H1 — Richtigstellung einer Fixgehalt- oder Stundensatz-Zeile (Server) | `nachher` und `details.richtig` im Klartext über das Netz | „—“; `vorher` wie die Originalzeile maskiert |
| H2 — Richtigstellung einer `dokument_*`/`medizinisch*`-Zeile ohne Kategorie-Marke | nie geprüft | folgt der Sichtbarkeit der Originalzeile |
| H5 — direkte Lesung `event_log` (Policy `event_log_select`, Recht `verlauf.select`: Teamleiter, QM) | rohe vorher/nachher, auch Fixgehalt: die Masken der RPC sind umgehbar | diese Zeilen (Fixgehalt, Stundensatz, ihre Korrekturen) nicht mehr direkt lesbar; die RPC liefern sie maskiert |

Regeln ohne Person (Zuschläge, Funktions-Zusatz-Ausgangswert, Vertragsvolumen) bleiben lesbar. Kein Recht wird geändert (`role_permissions` unberührt), keine Daten werden geschrieben.

## Reihenfolge

1. **Code** (Zweig `a/rev-verlauf-1111`) geht in den Train. Der Schalter fehlt → keine Änderung.
2. **Migrationen** (Nummern vom Koordinator): `20261111304000` (H1 + n° 26, Masken), `20261111304100` (H2), `20261111304200` (H5, direkte Lesung; der H4 des Koordinators — `current_date` sante-prod, n° 32 — liegt beim Lot H), `20261111304300` (Pfropfung in `verlauf_seite` / `verlauf_richtigstellungen` / `verlauf_zu_refs`). Alle unter `ausstehend` im Manifest; `node scripts/db-manifest.mjs vergleich` → 0. Bank: `src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js` (spielt die Kette ohne die vier, nimmt das Bild, dann die vier). In dieser Reihenfolge einspielen.
3. **Staging**: Migration einspielen. Ohne Schalter ist jede Lesung byte-gleich (Bank ①).
4. **Staging, Schalter an**:
   ```sql
   update public.app_config set value = value || '{"verlauf:lohnsatz_maske":"an"}'::jsonb where key = 'read_from';
   ```
   Prüfen: als Teamleiter Verlauf öffnen, eine `grundlohn_geaendert`-Zeile zeigt „— → —“; als Lohn den Betrag. Direkte Lesung als Teamleiter: `select count(*) from event_log where aktion = 'buero_kondition'` → 0.
5. **Prod**: Schritt 3 (Migration), dann mit dem OK des Inhabers Schritt 4.

## Zurück

```sql
update public.app_config set value = value - 'verlauf:lohnsatz_maske' where key = 'read_from';
```
Die Clients lesen `read_from` alle 5 Minuten neu, der Server sofort. Die Migrationen selbst müssen dafür nicht zurückgenommen werden (ohne Schalter = vorher).

## Hinweise

- **Der Server zuerst.** Die Bildschirmmaske allein schützt nichts, solange der Server die Werte liefert (H1/H5). Den Schalter nie vor der Migration setzen.
- **H2-Kosten**: nur Zeilen `eintrag_richtiggestellt` einer `dokument_*`/`medizinisch*`-Zeile suchen ihre Originalzeile (über `event_log_aktion_idx` + `payload->>'id'`). Bei sehr vielen solchen Korrekturen: Ausdrucksindex auf `(payload->>'id')` erwägen (nicht Teil dieses Entwurfs).

## Dossier de bascule (A.inter, 11.11.2026) — RIEN N'EST BASCULÉ, AUS partout

Texte ci-dessus repris mot pour mot de `docs/schalter/verlauf-lohnsatz-maske.md` @b6022734b5 (tête de `origin/a/rev-verlauf-1111`). Tout ce qui suit vient du code lu à @b6022734b5 et @2af3435417 et des bancs joués le 11.11 ; aucune base n'a été lue.

### 1. But

Faire taire, pour tout profil qui n'a pas le droit de lire les montants de paie par personne, les **taux horaires d'une personne nommée** dans le Verlauf (Grundlohn, fester Stundensatz, Funktions-Zusatz, Stundenlohn d'une fiche orpheline, Lohn-Kondition) — à l'écran, dans la recherche, dans le CSV et au serveur. La ligne reste (qui, quand, sur qui, quel acte) ; seul le montant devient « — ». Le même interrupteur arme trois fermetures serveur trouvées par la revue : H1 (la Richtigstellung d'une ligne de Fixgehalt ou de taux recopiait le montant), H2 (la Richtigstellung d'une pièce `dokument_*`/`medizinisch*` suit la visibilité de sa ligne d'origine), H5 (la lecture directe de `event_log` contournait les masques des RPC).

### 2. Décision qui le porte

Décision **n° 26** de DECISIONS-1111 : « verlauf : taux horaires par personne lisibles par le Teamleiter — À FERMER derrière AUS (migrations H1/H2/H4, staging). `verlauf_seite` : même voie. » Le « H4 » de la décision est devenu **H5** sur la branche (en-tête de `supabase/migrations/20261111304200_rev_verlauf_h5_direkt_lesen.sql:2` @b6022734b5 : le H4 du coordinateur, `current_date` sante-prod, est la décision n° 32, lot H). Aucun numéro de faute Pxxx n'est cité dans le code de l'interrupteur.

### 3. Où il est lu, où il est stocké, valeur par défaut

- **Nom exact de la clé** : `verlauf:lohnsatz_maske`, dans la carte jsonb de `public.app_config`, ligne `key = 'read_from'`. **Valeur qui vaut AN** : la chaîne `"an"`, exactement. Toute autre valeur (y compris `"ein"`, `true`) ou l'absence = AUS.
- **Client** (identique à @2af3435417 et @b6022734b5 sauf mention) :
  - `src/modules/verlauf/lohnMaske.js:98` — `LOHNSATZ_SCHALTER = "verlauf:lohnsatz_maske"` ;
  - `src/modules/verlauf/lohnMaske.js:110-112` — `lohnsatzMaskeAn()` = `schalterAn(LOHNSATZ_SCHALTER)`, `false` si la lecture lève ;
  - `src/modules/verlauf/lohnMaske.js:35-43` — `gehaltMaskieren(e, drole, lohnsatz)` : la branche des taux (l. 39-42) ne s'exécute que si `lohnsatz` est vrai ;
  - `src/modules/verlauf/components/VerlaufView.jsx:293-295` @b6022734b5 — l'écran lit l'interrupteur à chaque rendu et refait le masque (dépendance du `useMemo`) ;
  - `src/modules/verlauf/repository.js:270` — `heikleZeile` : la porte de Richtigstellung ne traite une ligne de taux comme « heikel » que sous AN.
  - `src/data/backendFlag.js:169-172` — `schalterAn(domain)` = `!!konfig && konfig[domain] === "an"` : **égalité stricte**, carte absente ou clé absente → `false`. La carte vient de `app_config` (`backendFlag.js:62-63`, `:71`), relue toutes les 5 minutes (`backendFlag.js:76`, `ms: 5 * 60 * 1000`). Si la lecture tombe, `konfigSetzen(null)` (`:69`) → AUS.
  - Surcharge locale `localStorage v2:read_from` : le commentaire de `backendFlag.js:168` dit qu'elle « vaut ici comme partout », mais dans ce fichier le code ne fait que l'**effacer** (`:90-100`, `purgeRezeptFlag`) ; `schalterAn` ne lit que la carte d'`app_config`. Je n'ai trouvé aucune lecture de `v2:read_from` qui alimente `schalterAn` (non vérifié ailleurs que dans `backendFlag.js`).
- **Serveur** (fichiers présents **seulement** à @b6022734b5 ; à @2af3435417 le même SQL est un brouillon unique `supabase/entwuerfe/NUMERO-A-VENIR_rev_verlauf_lohnsatz_maske.sql`) :
  - `supabase/migrations/20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql:12-20` — `public.verlauf_lohnsatz_maske_an()` : `coalesce((select value ->> 'verlauf:lohnsatz_maske' from app_config where key = 'read_from'), '') = 'an'`. Ligne ou clé absente → `'' = 'an'` → `false`. Lue à chaque appel (pas de cache) : effet immédiat côté serveur.
  - Elle est appelée à : `304000:85` (`verlauf_wert_maske`), `304000:107` (`verlauf_details_maske`), `304100:45` (`verlauf_med_verdeckt`), `304200:20` (`verlauf_direkt_verdeckt`).
- **Preuve que l'absence = AUS** : par le code ci-dessus, et par les bancs (§ 6) : unité « absent → éteint », « toute autre valeur que “an” reste éteinte » ; PGlite ① « interrupteur absent » et « toute autre valeur que “an” : inchangé ».

### 4. Ce que AN change exactement

Profils concernés : tout profil qui lit le Verlauf **sans** le droit de lire les montants par personne. Côté écran le test est `siehtLohnJePerson(drole)` (`lohnMaske.js:36`, commenté « `hatRecht('sonder.verdienst_je_person')` ») ; côté serveur c'est `app_state_lese_recht('lohn.betraege_lesen')` (`v_euro` de `verlauf_seite` ; `304200:21`). Les bancs ne jouent que trois profils : Teamleiter (masqué), Lohn et Administrator (inchangés) ; le banc d'unité ajoute Geschäftsführung (inchangée) et « profil inconnu » (masqué). Que les deux droits désignent exactement les mêmes profils pour tous les autres rôles (QM, etc.) : **non vérifié**.

| Ce que le profil sans droit lit | AUS (aujourd'hui) | AN |
|---|---|---|
| Ligne de taux par personne (10 codes de `lohnMaske.js:99-105` = `304000:31-36`), par l'écran / les RPC `verlauf_seite`, `verlauf_richtigstellungen`, `verlauf_zu_refs` | montant en clair | **la ligne reste** ; `vorher`/`nachher` = « — » (un `null` reste `null`) ; dans `details`, les clés `wert`, `std`, `feste`, `zusaetze`, `richtig` = « — » |
| Richtigstellung d'une ligne de taux, et le renvoi « später korrigiert » | en clair | « — » de la même façon |
| Richtigstellung d'une ligne de Fixgehalt, au serveur (H1) | `nachher` et `details.richtig` en clair sur le réseau (l'écran les masque déjà, `lohnMaske.js:38`, sans interrupteur) | `vorher` masqué comme la ligne d'origine, `nachher` et `details.richtig` = « — » |
| Richtigstellung d'une pièce `dokument_*`/`medizinisch*` sans marque de catégorie (H2) | jamais cachée | **ligne entière cachée** si la ligne d'origine l'est pour ce lecteur ; ligne d'origine introuvable → visible, comme aujourd'hui |
| Lecture **directe** de la table `event_log` (policy `event_log_select`, droit `verlauf.select`) (H5) | lignes brutes, Fixgehalt compris | les lignes de Fixgehalt, de taux et leurs corrections sont **retirées entièrement** de la lecture directe ; les RPC les rendent masquées |
| Nouvelle Richtigstellung d'une ligne de taux (écriture, tous profils) | `vorher` recopie le taux ; la cloche le cite | `vorher` écrit passe par `betragVerdeckt` et la cloche ne cite plus la valeur (`repository.js:205`, `:229`, `:270`) |

Donc : à l'écran et par les RPC, **seul le montant** se tait, la ligne reste. Seule la lecture directe d'`event_log` perd des lignes entières ; je n'ai trouvé dans `src` (hors bancs) aucun `from("event_log")` : l'app lit par les RPC (`src/lib/verlaufTabelle.js:123`, `:131`, `:178`). Les taux d'une règle sans personne (Zuschläge, Funktions-Zusatz Ausgangswert, Vertragsvolumen) restent lisibles (banc PGlite ②, `n26-regel`, `n26-plan`). `role_permissions` n'est pas touché (banc ④).

**Écran et serveur sont derrière la même clé**, mais ce sont deux lectures distinctes : le serveur la relit à chaque appel, le navigateur toutes les 5 minutes.
- **AN posé, migrations absentes** : seul l'écran masque (affichage, recherche, CSV, cloche). Le serveur continue d'envoyer les taux en clair dans la réponse des RPC et la lecture directe reste ouverte : la fermeture est d'apparence seulement. C'est l'ordre que la fiche interdit (« Der Server zuerst »).
- **Migrations posées, interrupteur AUS** : rien ne change pour personne (voir § 5 et banc ①).
- **Migrations posées, AN, mais train sans le code client** : le serveur masque déjà ; l'écran affiche les « — » reçus. La porte de Richtigstellung (ancien client) recopierait encore le taux dans `vorher` à l'écriture, masqué ensuite à la lecture par le serveur.

RÉDUIT ce qu'un profil voit ou peut faire : **OUI** — Teamleiter (et tout profil lecteur du Verlauf sans droit sur les montants par personne) ne lit plus les taux horaires par personne, ni les montants recopiés par une Richtigstellung ; en lecture directe d'`event_log` il perd ces lignes entières ; H2 lui cache des corrections de pièces médicales.

CHANGE un calcul de paie : **NON** — aucun fichier de calcul n'est touché ; `lohnMaske.js` ne transforme que la copie affichée d'une entrée de journal, les migrations ne redéfinissent que des fonctions de lecture du journal et la policy de lecture d'`event_log`.

### 5. Train et migrations

- **Code client** : `origin/a/rev-verlauf-1111`. Présent dès le wagon vert @2af3435417 (`lohnMaske.js`, `repository.js:270`, `VerlaufView.jsx`, banc d'unité, banc PGlite sur le brouillon, première version de cette fiche). **Absent** du train 29 (@ac82d59cc9) et de la candidate du train 30 (@2a8b95bc09) : `LOHNSATZ_SCHALTER` n'y existe pas. Wagon du train 31-32.
- **Migrations** : les quatre fichiers numérotés n'existent **qu'à la tête @b6022734b5** (commits 0f08d36861 et d139afbb75, marqués WIP, parmi les 7 commits non rejoués par le coordinateur). Au wagon vert @2af3435417 il n'y a que le brouillon `supabase/entwuerfe/…`, non numéroté. Fondre le hash vert n'emporte donc **aucune** migration ; il faut la tête (ou au moins d139afbb75) pour les avoir. Entre les deux hashes, `git diff --stat` sur les fichiers de l'interrupteur : la fiche (4 lignes), le banc PGlite (repointé sur les 4 fichiers), `repository.js` (F-080-1, sans rapport avec l'interrupteur), `VerlaufView.jsx`, `bereiche.js`, et les 4 migrations (+262 lignes).
- **État des migrations** : posées **nulle part** (ni staging ni prod). Inscrites sous `ausstehend` de `supabase/baseline/manifest-abweichungen.json` @b6022734b5.
- **Ordre de pose** (les suivantes dépendent des fonctions de la première) :
  1. `20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql` — crée 6 fonctions (`verlauf_lohnsatz_maske_an`, `verlauf_stundensatz_aktion`, `verlauf_korrigierte_aktion`, `verlauf_lohnsatz_zeile`, `verlauf_wert_maske`, `verlauf_details_maske`). Rien d'existant n'est modifié.
  2. `20261111304100_rev_verlauf_h2_korrektur_medizin.sql` — crée `verlauf_korrektur_med_verdeckt`, redéfinit `verlauf_med_verdeckt(text, text, jsonb)` (dernière définition : `20261106120500:762-772`) en ajoutant une branche gardée par l'interrupteur.
  3. `20261111304200_rev_verlauf_h5_direkt_lesen.sql` — crée `verlauf_direkt_verdeckt`, **supprime et recrée** la policy `event_log_select` sur la table et chaque partition, et réécrit `event_log_partition_anlegen(date)` pour les partitions à venir. Lève si la fonction ou le motif attendu est introuvable.
  4. `20261111304300_rev_verlauf_seite_maske.sql` — réécrit par expression régulière toute fonction de `public` qui porte le masque d'aujourd'hui (`verlauf_seite`, `verlauf_richtigstellungen`, `verlauf_zu_refs`) pour appeler `verlauf_wert_maske` / `verlauf_details_maske`. Lève si le motif n'est reconnu qu'en partie ou si aucune RPC n'est trouvée.
- **Neutralité sous AUS, par le code** : `verlauf_wert_maske` (`304000:80-90`) rend, tant que `verlauf_lohnsatz_maske_an()` est faux, exactement l'ancien `case` (droit € → valeur ; `buero_kondition*` → `verlauf_ohne_fixgehalt` ; sinon valeur) ; `verlauf_details_maske` (`304000:103-115`) retombe sur les deux dernières branches, qui sont l'ancien `case` ; `verlauf_med_verdeckt` (`304100:42-46`) : la branche neuve exige `verlauf_lohnsatz_maske_an()`, sinon `else false` comme avant ; `verlauf_direkt_verdeckt` (`304200:19-21`) est faux sous AUS, donc la policy rend les mêmes lignes. **Par le banc** : PGlite ① compare, pour Teamleiter, Lohn et Administrator, `verlauf_seite`, `verlauf_richtigstellungen` et la lecture directe avant et après les quatre fichiers (`toEqual`), interrupteur absent puis à `"ein"`.
- **Ce que les migrations changent tout de même sous AUS** (structure, pas résultat) : la policy `event_log_select` appelle une fonction de plus par ligne lue en direct, et les trois RPC passent par deux fonctions intermédiaires. Coût en temps de lecture : **non mesuré**. La note « H2-Kosten » de la fiche ne vaut que sous AN.
- **Données** : aucune colonne ajoutée, aucune table, aucun `insert`/`update`/backfill dans les quatre fichiers ; uniquement des fonctions, des `grant`/`revoke` et une policy.

### 6. Preuve à réunir avant AN

Bancs locaux :
- `src/modules/verlauf/__tests__/n26-lohnsatz-maske.test.js` — **AUS** : absent → éteint, le Teamleiter lit comme aujourd'hui ; autre valeur que « an » → éteint. **AN** : le taux se tait (vorher, nachher, details), la Richtigstellung et le renvoi aussi, la recherche ne retrouve plus le montant, Master / Geschäftsführung / Lohn lisent tout, profil inconnu masqué, la porte de correction ne recopie pas le taux, la liste couvre chaque code émis.
- `src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js` — chaîne complète des migrations en PGlite. **AUS** ① parité avant/après ; **AN** ② Teamleiter masqué (RPC) et lignes retirées (lecture directe), Lohn et Administrator identiques à avant ; ③ H2 ; ④ rejouable, `verlauf_seite` reste SECURITY DEFINER, masques non exécutables par `authenticated`, `role_permissions` intact, plus aucune RPC avec l'ancien masque. À @2af3435417 ce banc lit le **brouillon** ; à @b6022734b5 il lit les **quatre migrations**.
- `src/__tests__/mod-verlauf-1111/` (`sicht.test.js`, `richtigstellung-erbt-die-vertraulichkeit.test.js`, `csv-keine-formel.test.js`) et `src/modules/verlauf/__tests__/rev-verlauf-1111.test.js` — le Verlauf d'aujourd'hui (AUS).

Joués le 11.11 (worktrees détachés, `node_modules` lié) :

| Hash | Commande | Code | Résultat |
|---|---|---|---|
| b6022734b5 | `TZ=Europe/Berlin npx vitest run src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js` | 0 | 1 fichier, 8 passés / 0 échoué |
| b6022734b5 | `TZ=Europe/Berlin npx vitest run src/modules/verlauf/__tests__/n26-lohnsatz-maske.test.js src/__tests__/mod-verlauf-1111 src/modules/verlauf/__tests__/rev-verlauf-1111.test.js` | 0 | 5 fichiers, 76 passés / 0 échoué |
| 2af3435417 | `TZ=Europe/Berlin npx vitest run src/modules/verlauf/__tests__/n26-lohnsatz-maske.test.js src/__tests__/mod-verlauf-1111` | 0 | 4 fichiers, 66 passés / 0 échoué |
| 2af3435417 | `TZ=Europe/Berlin npx vitest run src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js` (sur le brouillon) | 0 | 1 fichier, 8 passés / 0 échoué |

Reste à prouver (par A, hors de cette instruction) :
- la tête @b6022734b5 n'a pas été rejouée en entier (seuls les bancs ci-dessus) ; elle n'a pas fusionné le train 29 final (@ac82d59cc9 n'est pas son ancêtre) : les migrations doivent être rejouées sur la chaîne du train qui les portera (la greffe 304300 dépend du texte exact des RPC, 304200 du texte exact de `event_log_partition_anlegen`) ;
- en staging : pose des quatre fichiers sans erreur (les deux blocs `do` lèvent si le texte de prod diffère de la chaîne locale), puis parité AUS relue sur des lignes réelles ;
- comptages en lecture seule : nombre de lignes concernées par code (les 10 codes de taux, `buero_kondition*`, `eintrag_richtiggestellt`) ; nombre de corrections `dokument_*`/`medizinisch*` (coût H2) ;
- le journal vit aussi dans le KV (`state:eventlog`) quand `read_from.verlauf = "dual"` (la fiche `verlauf-nur-insert.md` dit « Prod heute ») : les quatre migrations ne masquent que `event_log` et ses RPC. Ce que le serveur rend d'un taux à un Teamleiter par la copie KV du journal sous AN : **non vérifié** ; à mesurer en staging avant de dire la fermeture complète côté serveur ;
- l'équivalence, profil par profil, de `sonder.verdienst_je_person` (écran) et `lohn.betraege_lesen` (serveur) : non vérifiée ;
- temps de lecture du Verlauf après la pose (policy plus lourde) : non mesuré.

### 7. Geste de bascule (NON exécuté)

Préconditions : le train qui porte le code client est déployé ; les quatre migrations sont posées dans l'ordre 304000 → 304100 → 304200 → 304300 sur la base visée ; parité AUS constatée. Staging d'abord ; en prod, pose de chaque migration sur la phrase du propriétaire, puis bascule sur son accord.

```sql
update public.app_config set value = value || '{"verlauf:lohnsatz_maske":"an"}'::jsonb where key = 'read_from';
```

### 8. Contrôle après bascule

Lecture seule :
```sql
select value ->> 'verlauf:lohnsatz_maske' from public.app_config where key = 'read_from';   -- 'an'
select public.verlauf_lohnsatz_maske_an();                                                   -- true
```
Sous une session Teamleiter (staging) : `select count(*) from public.event_log where aktion = 'buero_kondition'` → 0 ; `verlauf_seite(p_domaene => 'lohn')` rend les lignes `grundlohn_geaendert` avec `vorher`/`nachher` = « — ». Sous une session Lohn : montants en clair.
À l'écran, en local seulement (personne n'ouvre l'app de staging ni de prod) : `_readFromFuerBank` / banc d'unité — une ligne `grundlohn_geaendert` montre « — → — » au Teamleiter, le montant à Lohn ; la recherche d'un montant ne trouve plus la ligne ; le CSV porte « — ».
Délai : serveur immédiat ; chaque navigateur ouvert au plus tard 5 minutes après (relecture d'`app_config`). Dans cet intervalle un écran peut encore tenir en mémoire des lignes lues avant la bascule.

### 9. Retour arrière

```sql
update public.app_config set value = value - 'verlauf:lohnsatz_maske' where key = 'read_from';
```
Effet : serveur immédiat, navigateurs sous 5 minutes. Les migrations n'ont pas à être retirées (sans la clé, lecture identique à avant).

Ce qui reste après un AN puis AUS :
- **en base, par les migrations** : 8 fonctions neuves, `verlauf_med_verdeckt(text, text, jsonb)` redéfinie, la policy `event_log_select` recréée sur chaque partition, `event_log_partition_anlegen` et les trois RPC réécrites. Neutres sous AUS. Aucune ligne, aucune colonne.
- **en base, par l'usage sous AN** : chaque Richtigstellung d'une ligne de **taux** faite pendant que l'interrupteur était AN a écrit dans le journal (append-only) un `vorher` passé par `betragVerdeckt` au lieu du taux recopié, et sa cloche ne cite pas la valeur (`repository.js:205`, `:229`). Ces entrées restent ainsi pour toujours, pour tous les profils, Lohn compris. Le taux lui-même reste sur la ligne d'origine, que la correction désigne. Gênant : peu — mais ce n'est pas réversible, et après retour à AUS `details.richtig` de ces corrections redevient lisible en clair alors que leur `vorher` reste « — ».
- **dans les navigateurs** : rien n'est stocké.

### 10. Classement

**Il manque :**
- code client pas encore en prod (ni train 29, ni candidate train 30 ; wagon rev-verlauf @2af3435417) ;
- les quatre migrations ne sont posées nulle part et n'existent qu'à la tête @b6022734b5, dans des commits WIP non rejoués par le coordinateur — le wagon vert ne les contient pas ;
- la tête n'a pas fusionné le train 29 final : chaîne des migrations à rejouer sur le train porteur ;
- la copie KV du journal (`read_from.verlauf = "dual"`) sous AN : non vérifiée ;
- équivalence des deux droits (écran / serveur) : non vérifiée.

Bancs AUS et AN : présents et verts aux deux hashes.

Écart fiche / code :
- la fiche dit « keine Daten werden geschrieben » : vrai des migrations, mais sous AN la porte de Richtigstellung écrit un `vorher` masqué qui reste (§ 9) ;
- la fiche dit « Zeile, Person, Zeit, Akt bleiben » : vrai par l'écran et les RPC ; en lecture directe d'`event_log` (H5) la ligne entière disparaît — la fiche le dit dans sa ligne H5, les deux se lisent ensemble ;
- `lohnMaske.js:94` parle encore du « brouillon SQL “NUMÉRO À VENIR” » alors qu'à la tête ce sont les migrations 304000–304300.
