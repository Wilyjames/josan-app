# PREUVE B2 — relecture adverse du lot « anrufen-glocke », tour 2

Tête relue : `03af31c40` (origin/coord/anrufen-glocke). Deux commits au-dessus de `8aa6d3aea` (tour 1, REJETÉ dans PREUVE-B.md) : `7700228ac` (ESLint) et `03af31c40` (tour 2).

- Patch-id `git diff 8aa6d3aea 03af31c40 | git patch-id --stable` = `9dae76b85068707c…`. C'est celui annoncé.
- Patch-id `git diff a569f7168 03af31c40 | git patch-id --stable` = `f96b1305ea5120db…`. C'est celui annoncé.
- 13 fichiers, +443/−63 depuis 8aa6d3aea.
- Worktree jetable, node_modules en lien symbolique. PGlite seulement : aucune base réelle, ni prod ni staging.

## VERDICT : ACCEPTÉ

M1 est fermé. Le bouton survit maintenant dans la vraie requête de la cloche, dans les sept scénarios que j'ai joués. Sur 8aa6d3aea, il manque dans les sept.
m1 à m6 sont fermés. Les trois fonctions tournent sous `search_path ''` sur tous les chemins que j'ai pu atteindre, et la migration se rejoue deux fois sans écart. Les invariants, les deux portes, le build, ESLint et les deux merge-tree sont propres.

Il reste des mineurs. Le principal est un coût : `structuralSharing:false` fait re-rendre la coque Dispo à chaque relecture, même quand rien n'a changé.

## Bloquant : aucun. Majeur : aucun.

## MINEUR

### n1. Coût de `structuralSharing:false` (`src/modules/notifications/hooks.js:114`)
Sans partage structurel, chaque relecture rend un `data` neuf, même identique. `useNotifications` (l.198, `useMemo` sur `q.data`) rend alors une `list` neuve. Deux composants re-rendent :
- **la coque `Dispo` entière** (App.jsx:3983, `useSmartMeldungen` l.4473) ;
- **NotificationBell** : `list !== vorListe` (l.75) fait un `setState` pendant le rendu, soit deux passes.

Les relectures sont fréquentes : chaque invalidation de la racine `["notifications"]`, toutes les 20 s quand le canal temps réel est tombé, et chaque retour de focus.

Mesure sur 200 lignes : 50 relectures identiques, observateur réglé comme `useQuery` (props suivies `data`, `isLoading`, `error`).

| Option | Notifications aux abonnés | `data` même référence | Rendu du panneau (SSR) | Relecture |
|---|---|---|---|---|
| tête (`false`) | **50 / 50** | 0 / 50 | 1,81 ms par rendu (397 ms au total, panneau ouvert) | 0,81 ms |
| défaut (`true`) | 0 / 50 | 50 / 50 | — (aucun rendu) | 0,48 ms |

Aucune fausse « arrivée » : `neueAnkuenfte` compare l'id et `created_at`.
Le coût du rendu de `Dispo` n'est pas mesurable sans DOM. Il est payé à chaque relecture, alors qu'avant il ne l'était jamais pour une relecture identique.

Piste : une fonction `structuralSharing(alt, neu)` qui recopie aussi les clés Symbol, ou qui garde l'objet précédent quand ni ses clés ni son Symbol ne changent. On garde ainsi des références stables, et le Melder survit.

### n2. Le correctif tient aux options de la requête (`hooks.js:114`)
Sonde f : un deuxième lecteur de `["notifications", key]` avec les options par défaut (`useQuery`, `fetchQuery` ou `prefetchQuery`) relit la requête. TanStack applique alors SES options, et le Symbol retombe. Le bouton manque à l'arrivée, puis encore quand la Notfall est lue.

Aujourd'hui, aucun lecteur de ce genre n'existe. `git grep` ne trouve que `glockeAbfrage`, utilisée par la cloche et par la coque Dispo, et la sonde g est verte. Le risque est donc latent. Ni un commentaire ni un banc ne l'interdisent.

### n3. Le banc ne tient pas certains comportements (mes mutants survivants)
- **K3.** `glockeVorab` (`hooks.js:43`) clone en JSON : le Symbol tombe au « lu » optimiste. Aucun banc ne le voit. Le code actuel est juste (le spread garde le Symbol, sonde e).
- **S1 / S2 / S5.** `glocke_meldungen` (migration l.433-435) :
  - S1 : `and p.aktiv` retiré ;
  - S2 : un rôle null compté comme bureau ;
  - S5 : un profil inconnu compté comme bureau.

  Les trois mutants survivent. Le code est juste (mes sondes SQL, plus bas), mais le banc ne fixe que MA ≠ bureau.
- **S8.** Fusion de `glocke_uebernehmen` inversée (`t.daten || excluded.daten`) : le mutant survit. La copie KV ne remplacerait plus les clés anciennes.
- **K9.** Parenthèses imbriquées admises : le mutant survit. `"((0171) 1234567"` n'est pas dans le banc. Le code le refuse.

### n4. m5, cas limite (`src/lib/kontakt.js:59`)
`"()0171 1234567"` donne `tel:+491711234567`. La paire vide en tête, sans espace, est mangée par la regex de tête avant `klammernPaarig`. C'est contraire au mot « jamais vides » du commentaire, mais sans danger : ce sont les mêmes chiffres. Avec un espace, `"() 0171 1234567"` donne bien `""`.

### n5. Commentaire déplacé (`hooks.js:108` et `:114`)
Le commentaire « 03.11.2026 : compté à partir du 01.11.2026 (stichtag.js) — une règle pour badge… » documentait `select: alsGelesenVorStichtag` (l.108). Il se trouve maintenant au bout de la ligne `structuralSharing: false` (l.114). Cosmétique.

### n6. m6 et les comptes de test (seulement après fusion avec dispoteam-modern)
dispoteam-modern définit `public.ist_testkonto(email)` (`@josan-test.invalid`, migration 20261106140000). `glocke_meldungen` ne l'utilise pas. Un compte de test de la production en rôle `disposition` et actif reçoit donc `daten.anrufen_ma`, qui est une clé et non un numéro. C'est cohérent avec « bureau = disposition », mais différent de la règle « jamais dans la Dispo-Nachrichtenwelt » de dispoteam. À trancher par la coordination.

## Les vérifications demandées

### M1 : le bouton par la vraie requête (sonde client, `QueryObserver` + `glockeAbfrage`, `NotificationCenter` rendu avec les Stammdaten)

| Scénario | 03af31c40 | 8aa6d3aea (hooks.js du tour 1) |
|---|---|---|
| a. `refetchQueries` complet, deux fois après l'arrivée | bouton, bouton | aucun, aucun |
| b. `invalidateQueries(["notifications"])` : arrivée, puis `gelesen_am` change | bouton, bouton | aucun, aucun |
| c. retour de focus (`focusManager`, client monté) : arrivée, puis lu | bouton, bouton | aucun, aucun |
| d. 2ᵉ Notfall en tête (autre Melder) | « 📞 Zweiter Melder », « 📞 Erster Melder » | aucun |
| e. `glockeVorab` (lu optimiste), puis relecture | bouton, bouton | aucun, aucun |
| f. autre lecteur, même clé, options par défaut | **aucun, aucun** (n2) | aucun, aucun |
| g. 2ᵉ lecteur par `glockeAbfrage` (coque Dispo et cloche) | bouton, bouton (les deux) | aucun |

### m6 : qui reçoit `anrufen_ma` par `glocke_meldungen` (PGlite, `set role authenticated`)

| Profil | Reçoit `anrufen_ma` |
|---|---|
| disposition / einsatzleiter, actif | **oui** |
| administrator (pglite), actif | oui |
| disposition / drole « mitarbeiter », actif | oui |
| rôle `test` (impossible en prod) | oui |
| mitarbeiter (MA1, MA2) | non (`daten` sans la clé, ou null) |
| rôle null | non |
| disposition inactive | non |

En production, `profiles_role_check` vaut `role in ('disposition','mitarbeiter')` (`supabase/baseline/manifest-produktion.json:1406`). « role ≠ mitarbeiter » y vaut donc exactement `disposition`. La Dispo reçoit bien la clé.

### search_path `''`
- Les trois fonctions ont `proconfig = {search_path=""}`.
- Les références sont qualifiées : `public.*`, `auth.uid()`, `public.notification_prioritaet`, `pg_catalog.jsonb_*`.
- Le reste se résout dans `pg_catalog`, toujours cherché : `coalesce`, `btrim`, `left`, `lower`, `now()`, `jsonb_*`, `set_config`, et les opérateurs `- || -> ->> ? =` sur jsonb, text et enum.
- La table `glocke_soll` est créée en `pg_temp`, qui est cherché d'abord.
- Les fonctions appelées ont chacune leur propre `search_path` : `glocke_profile_des_kontos`, `eigene_mitarbeiter_id`, `glocke_empfaenger`, `ma_von_source`, `app_state_lesbar`, `glocke_zeit`, `jwt_rolle`.
- Les trois déclencheurs de `notifications` aussi : `trg_00_schutz`, `trg_80_lesestand_folgt`, `trg_90_updated_at`, et `trg_10_sichtbar_ab` après fusion avec dispoteam-modern.

Chemins joués sous `search_path ''`, tous OK :

| Chemin | Résultat |
|---|---|
| Insertion | OK |
| Upsert modifié (`on conflict … do update`) | OK |
| Réémission identique | `unveraendert: 1` |
| Sans `quelle_id` (idempotence de sens) | OK |
| `deadline` invalide | OK |
| Détour `ma:<sans compte>` → `dispo:verwaltung` | OK, Melder gardé |
| Notfall vers un collègue | OK |
| Refus `konto:` | 42501 |
| Dispo `ma:*` | OK |
| Dispo qui écrase la ligne d'un MA | `fremder_absender` |
| `glocke_uebernehmen(false/true, true)` | OK, `update … zurueckgezogen_am` compris |
| `glocke_meldungen` sous 8 profils | OK |

Les mêmes chemins sont rejoués sur l'arbre fusionné avec dispoteam-modern (`54dafb8f9`), où `20261106150100` est jouée après : même résultat, et le corps de `glocke_senden` est identique.

**Rejeu.** Migration posée deux fois : md5 de `prosrc` et ACL identiques pour les trois fonctions. Les ACL sont les mêmes qu'avant la migration (`glocke_uebernehmen` : `service_role` seul).

### m1 : `glocke_uebernehmen`, diff du corps
`pg_get_functiondef` avant et après la migration (20261010120000 → 20261106140200). Trois différences, rien d'autre :
1. `search_path` passe de `public, pg_temp` à `''` ;
2. `- 'anrufen' - 'anrufen_ma'` est ajouté au calcul de `daten` ;
3. `on conflict` : `daten = coalesce(excluded.daten, t.daten)` devient `case when excluded.daten is null then t.daten else excluded.daten || jsonb_strip_nulls({anrufen_ma: t.daten->'anrufen_ma'}) end`.

Sonde : une entrée KV forgée `anrufen_ma:"MA-A02"` sur une ligne posée par le serveur garde `MA-A01`, et `x:1` passe. Une entrée KV avec `anrufen:[{tel}]` donne `daten` null.

Même contrôle pour les deux autres fonctions :
- `glocke_senden` : seulement le Melder serveur et le retrait du payload ;
- `glocke_meldungen` : seulement `v_buero` et le filtre.

### istMaMeldung
- Même corps, octet pour octet (a569f7168 `NotificationCenter.jsx:156` → `maMeldung.js:39`).
- Appelants : `NotificationCenter.jsx:158` (import de `../maMeldung.js`) et le banc `anrufen-knoepfe`.
- Aucun appelant oublié dans `src` ni dans `scripts`. Aucun non plus sur origin/coord/dispoteam-modern et 78c7a3e0d.
- Les helpers retirés de notfall-sakra-tour4/5 (`gesendet`, `tore`, `finden`) n'avaient aucun usage. Aucune assertion n'est retirée.

## Invariants
- App.jsx : 22520 lignes.
  - `a569f7168..03af31c40` : un seul hunk, `@@ -5580 +5580 @@`, numstat `1 1`.
  - Depuis la base de fusion avec dispoteam-modern et avec 78c7a3e0d (`c8c924263`) : 408, 5580 et 13808.
  - `8aa6d3aea..03af31c40` ne touche ni App.jsx, ni roles.js, ni styles.js.
- roles.js : 1901 lignes. styles.js : 21440 lignes.
- Aucun artefact LAUF 4 (drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL, WELT-DUMP, gate-sweep, *.kontrolle.json, LIENS-*) dans `a569f7168..03af31c40`.

## Rouges et verts
| Composition (TZ=Europe/Berlin) | Résultat |
|---|---|
| `src/__tests__/anrufen` @03af31c40 | 4 fichiers, **110/110** |
| mêmes tests, sources de 8aa6d3aea (`src/modules`, `src/lib`, `supabase`) | **15 rouges** / 95 : abfrage ①②③, m3, S12, S12 bis, m6, forme, istMaMeldung, 6 cas m5 |
| anrufen + qcm-los-n2 + qcm-n1-notfall-sakra* + src/modules/notifications + 93 fichiers qui citent la cloche, glocke_*, anrufHref, zeileAlsMeldung ou maMeldung | **130 fichiers, 1682/1682** |
| arbre fusionné avec dispoteam-modern : anrufen + dispoteam-erinnerung-sichtbar-ab-pglite + dispoteam-gruppe-pglite + ma sonde SQL | anrufen **110/110** ; sonde SQL + dispoteam-erinnerung-sichtbar-ab-pglite + dispoteam-gruppe-pglite **20/20** (ma sonde supposait la migration en dernier : corrigée, puis rejouée) |

MS6 et MS7 sont tués par le banc du lot : S9 (fiche supprimée acceptée) tue MS6 ; S10 (clé lue dans `profiles.mitarbeiter_id`) tue MS6 et MS7.

## Mutants (les miens : 22, dont 14 tués, 8 vivants : 2 équivalents et 6 trous de banc)
| Mutant | Résultat |
|---|---|
| K1 `structuralSharing` retiré | TUÉ (3 : ①, ②, ③, pas seulement ③) |
| K2 `structuralSharing: true` | TUÉ (3) |
| K3 `glockeVorab` clone JSON | **VIVANT** (n3) |
| K4 `istSakraHinweis` jamais | TUÉ (1) |
| K5 `istSakraHinweis` toujours | TUÉ (5) |
| K6 `istSakraHinweis` = `/sakra/i` | VIVANT, quasi équivalent (une id de Meldung ne porte pas « sakra ») |
| K7 `klammernPaarig` toujours vrai | TUÉ (6) |
| K8 paire vide admise | TUÉ (1) |
| K9 parenthèses imbriquées admises | **VIVANT** (n3) |
| K10 `0` requis en tête | VIVANT, équivalent (MC10) |
| S1 `glocke_meldungen` sans `aktiv` | **VIVANT** (n3) |
| S2 rôle null → bureau | **VIVANT** (n3) |
| S3 toujours bureau | TUÉ (m6) |
| S4 `anrufen_ma` gardé pour un MA | TUÉ (m6) |
| S5 profil inconnu → bureau | **VIVANT** (n3) |
| S6 `uebernehmen` recopie `anrufen*` | TUÉ (S12) |
| S7 `uebernehmen` ancienne fusion | TUÉ (S12 bis) |
| S8 `uebernehmen` fusion inversée | **VIVANT** (n3) |
| S9 fiche supprimée acceptée (MS6) | TUÉ (1) |
| S10 clé de `profiles.mitarbeiter_id` (MS7) | TUÉ (2) |
| S11 `search_path` remis à `public, pg_temp` | TUÉ (1) |
| S12 payload `anrufen*` gardé | TUÉ (4) |

## Portes, ESLint, build, fusion (code nu)
- `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?` → **0** (7487 gestes, 4681 liens ouverts)
- `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?` → **0** (0 violation)
- ESLint :
  - les 15 fichiers JS et JSX touchés depuis a569f7168 (sans App.jsx) → **0** ;
  - les 40 fichiers touchés depuis 78c7a3e0d → **0** ;
  - sur a569f7168, les mêmes fichiers comptaient **6** erreurs : tour4 1, tour5 3, kontakt 1, NotificationCenter 1.
- `npm run build` → **0**, et l'arbre reste propre.
- `git merge-tree --write-tree origin/coord/anrufen-glocke origin/coord/dispoteam-modern` (`3dc5fba12`) → **0** (`54dafb8f9`).
- `git merge-tree --write-tree origin/coord/anrufen-glocke 78c7a3e0d` → **0** (`bc6e181f0`).
- L'en-tête de rollback renvoie aux bonnes lignes : `20261031123600`, l.93-325, pour `glocke_senden`.

Les sondes (`zz-sonde-gl2-*`) et les mutants ont tourné hors de l'arbre du lot, ou en ont été retirés : `git checkout 03af31c40 -- <fichier>` après chaque mutant, et `git status` vide avant les portes. Le commit de fusion de la sonde (`94c5f8085`) n'a pas de ref et n'est pas poussé. Le worktree est supprimé à la fin.
