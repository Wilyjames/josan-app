# Notes — audit serveur « ln » (M2.s-chantier, 11.11.2026)

Bancs (tous neufs, `src/__tests__/m2-s-chantier/`), code de sortie nu de `npx vitest run <fichier>` :

| fichier | tests | exit |
|---|---|---|
| ln-rpc-garde-idempotenz-pglite.test.js | 10 passés, 4 it.fails | 0 |
| ln-rls-16-pglite.test.js | 14 passés, 4 it.fails | 0 |
| ln-appelants.test.js (statique) | 6 passés, 2 it.fails | 0 |
| ln-policies-perf-pglite.test.js | 6 passés, 1 it.fails | 0 |
| ln-kv-schreiben-perf-pglite.test.js | 4 passés, 2 it.fails | 0 |

eslint sur les 5 fichiers : 0.

## Contexte mesuré
- Le trafic réel du LN est le KV : `managementRepository.js:59 tablesAktiv()` rend `false` en dur → `ln_pruefen`, `ln_zuordnung_bestaetigen`, `ln_zuordnung_manuell` ne partent jamais ; `ln_einreichen` seulement en double écriture (`v2:write_to = tables`) ; `ln_erfassen`, `ln_neu_zuordnen`, `ln_zeitraum_vorschlag`, `ln_zeitraum_zuordnen` ne sont appelées par aucun écran. Seules tables lues en direct : `leistungsnachweise`, `schichten`.
- Droits de prod : `ln.bearbeiten` = administrator, ln_manager. `schreiben.ln` (KV) = administrator, geschaeftsfuehrung, einsatzleiter, ln_manager. `ln.select` = master, chefin, teamleiter, statistiker, lnb, qm.

## Constats

| id | objet | nature | gravité | rôles | preuve (banc · test · chiffres avant) | correction | statut |
|---|---|---|---|---|---|---|---|
| ln-06 | `app_state_feld_projizieren` (branche « karte ») via `trg_17_app_state_feldprojektion`, clés `state:ln` et `state:rechnungzuordnung` | lenteur (quadratique) | HAUTE | tout profil Dispo sauf master (lnb, chefin, einsatzleiter, teamleiter, lohn…) | ln-kv-schreiben-perf · « CONSTAT ×4 de Nachweise… » + it.fails · state:ln 1000 → 298 ms, 4000 → 4613 ms (×15 pour ×4) ; master 45 ms ; sans trg_17 : 43 ms ; hors banc 14 000 → 69 219 ms. rechnungzuordnung 500 → 76 ms, 2000 → 1083 ms | migration neuve : `create or replace` de la fonction, définition en place mot pour mot (20261030150000:54) + 5 substitutions (ci-dessous). Après : 4000 → 90 ms, rz 2000 → 34 ms, même md5 gardé pour lnb/lohn/einsatzleiter/teamleiter. Ne réduit rien → pas d'interrupteur | prouvé |
| ln-11 | `src/modules/ln/hooks.js:706-715` `gleicheBaustellenLnRec` | N+1 (JS) | moyenne (haute avec ln-06) | lnb, master, chefin | ln-appelants · « CONSTAT : une boucle… » + it.fails · par box sœur : 2 lectures + 1 écriture de state:ln entier + 1 trace ; 25 boxes → 25 écritures | ajouter `lnManagementRepository.lnHochladenViele(liste)` (1 `sGet`, composer tous les recs, 1 `sSet`, 1 `logEreignis`) et l'appeler à la place de la boucle | prouvé (statique) |
| ln-03 | RPC `ln_erfassen` | idempotence (doublon) | moyenne (dormante : aucun écran ne l'appelle) | master, lnb | ln-rpc · « CONSTAT ln-03 » + it.fails · même `p_request_id` deux fois → 2 LN, 1 événement | SQL ci-dessous (colonne `client_request_id`, index unique déjà là) | prouvé |
| ln-05 | `leistungsnachweise` (aucune policy UPDATE) × `src/modules/ln/repository.js:434` `spiegleLnRec` | refus à tort, silencieux | moyenne (dormante : backend « tables »/double écriture) | 16/16 | ln-rpc · « CONSTAT : l'UPDATE direct… » + it.fails ; ln-appelants · 0 ligne touchée pour les 16 rôles, 0 erreur | RPC `ln_v2kv_spiegeln(p_ln_id, p_rec)` SECURITY DEFINER (garde de ln_einreichen) ou retirer le miroir JS ; élargit → décision | prouvé |
| ln-02 | RPC `ln_pruefen` & toutes les ln_* ; policies `*_schreiben` (`ln.bearbeiten`) | refus à tort | basse (dormante) | chefin | ln-rpc · « CONSTAT ln-02 » + it.fails · 42501 ; elle porte schreiben.ln + ln.select, pas ln.bearbeiten ; roles.js:1159 ln.standard = master, chefin, lnb | `insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung','ln.bearbeiten') on conflict do nothing;` + baseline. Droit AJOUTÉ → décision | prouvé |
| ln-07 | policy `ln_anfragen_select` (`e.anfrage_id = e.id`) | refus à tort | basse | ma | ln-rls · « CONSTAT ln-07 » + it.fails · le destinataire voit 0 demande sur 1 | SQL ci-dessous. ÉLARGIT une lecture : laissé volontairement au propriétaire par 20261111111000 (en-tête) ; non écrit ailleurs | prouvé |
| ln-12 | `src/modules/ln/repository.js:264-266` `listeAusTabellen` | pagination / liste sans borne | basse (dormante) | lecteurs ln.select | ln-policies-perf · « CONSTAT ln-12 » (20 000 lignes sur 20 000, 101 ms médiane) ; ln-appelants · it.fails | `.range()` par tranches ou filtre par semaines (`week_tag in (…)`, index `leistungsnachweise_woche_idx`) | prouvé |
| ln-13 | policies `ln_schichten_select`, `ln_baustellen_select` | lenteur (forme de policy) | basse (aucun écran ne lit ces tables) | porteurs de ln.select | ln-policies-perf · « CONSTAT » + it.fails + « PREUVE » · 20 000 lignes : 9,6 → 2,7 ms et 9,0 → 2,7 ms, mêmes lignes (lnb 20 000, ma 66) | SQL ci-dessous. Ne change pas qui voit quoi | prouvé |
| ln-09 | policy `sakra_kanal_nachrichten_insert` | fuite d'écriture (usurpation) | basse (aucun écran ne lit la table) | ma | ln-rls · « CONSTAT ln-09 » + it.fails · le MA insère un message `gepinnt = true`, `von_rolle = 'master'` : ok | ajouter au CHECK `and (gepinnt is not true or (select authorize('ln.bearbeiten')))` + déclencheur qui pose von_rolle/von_name depuis profiles. RÉDUIT → interrupteur AUS | prouvé |
| ln-09bis | policy `sakra_kanal_lesungen_eigene` | fuite d'écriture | basse | tout compte (ex. material) | ln-rls · « CONSTAT ln-09bis » + it.fails · « lu » posé sur un message invisible : ok | CHECK `leser_id = (select auth.uid()) and exists (select 1 from sakra_kanal_nachrichten n where n.id = nachricht_id)`. RÉDUIT → AUS | prouvé |
| ln-10 | policy `ln_postfach_abschluesse_schreiben` (`dateien.write`) | fuite d'écriture (incohérence table/KV) | basse | material | ln-rls · « CONSTAT ln-10 » + it.fails · 10 profils effacent une clôture ; material n'écrit pas `state:ln_postfach` (schreibbar = false) | aligner la table sur la clé (`using (app_state_schreibbar('state:ln_postfach'))`). RÉDUIT → AUS | prouvé |
| ln-04 | clé d'idempotence `'rpc:<fn>:' || p_request_id` des 6 RPC ln_* | idempotence (portée) | basse | master, lnb | ln-rpc · « CONSTAT ln-04 » + it.fails · même id sur un AUTRE LN → « bereits_verarbeitet », rien n'est fait | clé `'rpc:ln_pruefen:' || p_ln_id || ':' || p_request_id` (idem les 5 autres) | prouvé |
| ln-08 | `schreiben.ln` de l'Einsatzleiter (prod) : `state:ln`, `state:lnklaerung`, table `ln_klaerungen` | fuite d'écriture ? | à trancher | einsatzleiter | ln-rls · « SOUPÇON ln-08 » ; hors banc : il passe un LN à « geprueft » dans state:ln | roles.js:1159 ne le compte pas, la prod lui donne schreiben.ln : réglage voulu du propriétaire ou écart ? | soupçon |
| ln-14 | `ln_unterschrift_erinnern` / `_fehlt_erinnern` : `notifications … quelle_id like 'ln-unterschrift:%'` | index (dépend de la collation) | à vérifier | cron | hors banc : pglite (collation C) → Index Scan `notifications_quelle_idx`, 15 ms pour 40 060 lignes / 60 demandes | si la prod n'est pas en collation C : `create index … on notifications (quelle_id text_pattern_ops) where zurueckgezogen_am is null and typ = 'ln_unterschrift_angefordert'` | soupçon |
| ln-15 | 30 clés étrangères sans index (ex. `ln_dateien.datei_id`, `leistungsnachweise.datei_id`, `rechnungen.register_zeile_id`, `ln_zeitraum_freigaben.ln_id`, les `*_von → profiles`) | index manquant (suppression du parent) | basse | — | liste extraite de pg_constraint, pas de mesure | index sur les 4 premières si l'on supprime un jour dateien / un import | soupçon |

### ln-06 — les 5 substitutions (fonction `flicken` du banc)
Dans `public.app_state_feld_projizieren(jsonb, jsonb, jsonb, text[])` :
1. déclarations, après `v_cur    int;` : `v_ks text[] := '{}'; v_vs jsonb[] := '{}';`
2. branche `karte` : `v_out := v_out || jsonb_build_object(v_k, p_neu -> v_k);` → `v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_neu -> v_k);`
3. branche `karte` : `v_out := v_out || jsonb_build_object(v_k, p_alt -> v_k);` → `v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_alt -> v_k);`
4. branche `karte` : `if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;` → `if v_r is not null then v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, v_r); end if;`
5. branche `karte`, juste avant `if p_neu is null and v_out = '{}'::jsonb then return null; end if;` : `v_out := coalesce((select jsonb_object_agg(t.k, t.v) from unnest(v_ks, v_vs) as t(k, v)), '{}'::jsonb);`
Attributs, grants, revoke inchangés. La branche `liste` porte le même motif (`v_out || jsonb_build_array`) : non mesurée lente sur mes clés (elles passent par trg_16), à regarder par le domaine KV.

### ln-03 — SQL
```sql
-- dans public.ln_erfassen, à la place de l'insert :
insert into public.leistungsnachweise
  (baustelle_id, schicht_id, sakra_mitarbeiter_id, datei_id, status, quelle, eingereicht_am, client_request_id)
values (null, null, p_mitarbeiter_id, p_datei_id, v_status, p_quelle,
        case when p_datei_id is not null then now() else null end,
        case when p_request_id is not null then 'rpc:ln_erfassen:' || p_request_id end)
on conflict (client_request_id) do nothing
returning id into v_id;
if v_id is null then
  select id, status into v_id, v_status from public.leistungsnachweise
   where client_request_id = 'rpc:ln_erfassen:' || p_request_id;
  return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', v_id, 'quelle', p_quelle, 'status', v_status);
end if;
```

### ln-07 — SQL (élargit : décision du propriétaire)
```sql
drop policy if exists ln_anfragen_select on public.ln_anfragen;
create policy ln_anfragen_select on public.ln_anfragen for select to authenticated using (
  (select public.authorize('ln.select'))
  or exists (select 1 from public.ln_anfrage_empfaenger e
              where e.anfrage_id = ln_anfragen.id
                and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id())));
```

### ln-13 — SQL (idem pour ln_baustellen)
```sql
drop policy if exists ln_schichten_select on public.ln_schichten;
create policy ln_schichten_select on public.ln_schichten for select to authenticated using (
  (select public.authorize('ln.select'))
  or exists (select 1 from public.leistungsnachweise l
              where l.id = ln_schichten.ln_id
                and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())));
```

## Vérifié et trouvé JUSTE
- RPC `ln_erfassen`, `ln_neu_zuordnen`, `ln_pruefen`, `ln_zeitraum_vorschlag`, `ln_zeitraum_zuordnen`, `ln_zuordnung_bestaetigen`, `ln_zuordnung_manuell` × 16 rôles : seuls master et lnb passent, 14 → 42501.
- `ln_einreichen` avec claim `user_role` : le MA dépose son LN, 42501 sur celui d'un autre. Sans claim : 16/16 passent — déjà couvert par 20261111111200.
- Idempotence : `ln_pruefen` (même id → 1 refus compté ; sans id → P0001 au second), `ln_einreichen`, `ln_zeitraum_vorschlag` (1 seul LN), deux utilisateurs sur le même LN (le second P0001).
- Lecture × 16 : leistungsnachweise, ln_ablehnungen, ln_baustellen, ln_dateien, ln_entscheidungen, ln_schichten, ln_anfrage_empfaenger, ln_zeitraum_freigaben, rechnungen, rechnung_zuordnungen, rechnung_handzuordnungen, rechnung_register_*, ln_klaerungen(+dateien), sakra_kanal_empfaenger : conformes au droit ; le MA ne voit que le sien.
- Miroirs ln_kv_nachweise, ln_kv_anfragen, rechnung_kv_eintraege : 15 Dispo, 0 pour le MA quand la clé KV existe (décision n°19).
- Écriture × 16 : aucune écriture directe sur leistungsnachweise, ln_ablehnungen, ln_baustellen, ln_schichten, rechnung_zuordnungen, miroirs ; ln.bearbeiten seul sur les tables `*_schreiben` ; rechnungen « manuell » seulement ; registre = rechnung.register.import.
- ln_anfrage_mahnungen (MA lit 2/2) et sakra_kanal_nachrichten (MA lit le message d'un autre) : déjà couverts par 20261111111000.
- Index : lnIdFinden (3 Index Scan), ln_zeitraum_vorschlag, schichten par datum, erinnerungen (ref_tabelle, ref_id).
- Écritures KV à 2000 entrées, linéaires : state:lnanfragen 19 ms, state:lnklaerung 16–21 ms, state:sakrakanal 8 ms, state:ln_postfach 6 ms, state:erloeszuordnung 6 ms.

## Non regardé
- Chemin d'écriture du Mitarbeiter (`app_state_eigen_schreiben`, `trg_15*`, `app_state_ln_ma_inhalt_garde`) en volume.
- Lecture KV du MA (`app_state_eigen_lesen`, projecteurs ln / lnanfragen / lnklaerung / sakrakanal) : couverte par src/__tests__/audit-ln, non rejouée.
- `state:rechnreg`, `state:erloeszuordnung` : matrice lue (tableau L/S), pas de test de contenu.
- CAS / kv_version du client (storage.js) sur state:ln à deux utilisateurs.
- `rechnung_*` RPC (non exécutables par authenticated), `uebernahme_ln_*`, `kv4_spiegeln` en volume (miroir éteint dans le décor), déclencheurs `trg_45_erloes`, `trg_50_vorschlag`.
- postfach.js / dossier.js / rechnung.js : parcourus pour les boucles seulement.
