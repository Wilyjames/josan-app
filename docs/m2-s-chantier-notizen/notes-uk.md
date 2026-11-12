# Audit serveur « unterkunft » (préfixe uk) — M2.s-chantier, 11.11.2026

Bancs neufs (src/__tests__/m2-s-chantier/) — joués, codes de sortie nus :
- uk-droits-16-pglite.test.js → exit 0 (16 passés, 5 « expected fail »)
- uk-miroir-glocken-perf-pglite.test.js → exit 0 (6 passés, 1 « expected fail ») — ≈ 60 s
- uk-n1-lectures-ecritures.test.js → exit 0 (2 passés, 2 « expected fail »)
- eslint sur les 3 fichiers : exit 0

## Constats

| id | objet | nature | gravité | rôles | preuve (banc · test · chiffres avant) | correction | statut |
|---|---|---|---|---|---|---|---|
| uk-01 | app_state_listen_wache (10 clés gardées, aucune du logement) ; clés state:unterkunft_vertraege, _zahlungen, _entscheidungen, _zuordnungen, state:unterkunft | idempotence / écrasement silencieux | moyenne | les 6 écrivains (master, chefin, einsatzleiter, unterkunft, verwaltung, lnb) ; teamleiter pour state:unterkunft | uk-droits-16 · « uk-01 constat » : app_state_listen_bewacht = false ×5 ; la Verwaltung vide chacune des 5 listes d'un UPDATE : "ok" ×5 (state:projekte rendrait P0001) | SQL (interrupteur AUS = scharf false) + JS, voir ci-dessous | prouvé |
| uk-02 | public.app_state (aucun trigger de version) ; kv4_spiegeln / kvs_uk_liste (garde kv_version) | idempotence (version non tenue par le serveur) | basse (le client conforme monte toujours la version, supabase.js l.398 et l.1104 s.) — KV entier, pas propre au logement | tout écrivain | uk-droits-16 · « uk-02 constat (a) » : UPDATE sans monter la version → version reste 1, le CAS d'un 2e profil (version = 1) passe, la saisie du 1er a disparu ; « constat (b) » : version 5 → 2, KV betragIst = 777, miroir = 111 (kv_version 5), kv_spiegel_fehler +0 | trigger BEFORE UPDATE sur app_state, voir ci-dessous (AUS) ; à trancher par le lot KV | prouvé |
| uk-03 | policy unterkunft_kv_eintraege_lesen : `USING app_state_lesbar(quelle)` | lenteur (fonction par ligne) | basse aujourd'hui (aucun `.from("unterkunft_kv_eintraege")` dans src/ ; kv_tabellen_lesen passe en SECURITY DEFINER) — latente pour tout lecteur REST | 15 Dispo | uk-miroir-glocken-perf · « uk-03 constat » : 4000 lignes, profil unterkunft 1647 ms contre 0,96 ms propriétaire (×1709) ; « après » : 1627 ms → 4,3 ms (×376), mêmes comptes pour les 16 rôles | SQL ci-dessous (ne réduit rien : mêmes lignes vues) | prouvé |
| uk-04 | uk_fristen_glocken (retrait `quelle_id like 'uk-zahlung:%'`/`'uk-vertrag:%'`), uk_bedarf_fuehren (`like 'uk-bedarf:%'`) ; index notifications_quelle_idx (btree simple) | index manquant sous collation non C | basse (cron 05:47 quotidien + tic du waechter) | — (serveur) | uk-miroir-glocken-perf · pglite (collation C) : index utilisé ; SIMULATION copie en_US : Seq Scan, 39 200 lignes écartées sur 40 000 ; avec text_pattern_ops : Bitmap/Index Scan | `create index if not exists notifications_quelle_muster_idx on public.notifications using btree (quelle_id text_pattern_ops) where quelle_id is not null;` — APRÈS avoir lu `select datcollate from pg_database` en prod (si « C » : rien à faire) | soupçon (simulation) |
| uk-05 | policy unterkuenfte_select (branche EXISTS belegung du MA) | fuite latente (policy) | basse : la table est une copie morte et Q7 (20261104100000) a retiré les droits de table à authenticated | ma | uk-droits-16 · « constat uk-05 » : le MA lit kosten_monat = 1234 et eigentuemer de sa maison (la part KV ne rend que id, name, adresse, kontakt, baustelle, belegungen) | `drop policy unterkuenfte_select …; create policy … using ((select authorize('unterkunft.select')))` — réduit ce que la policy montre au MA → AUS/à décider ; sans effet en prod tant que le REVOKE tient | prouvé (policy) / sans effet prod |
| uk-06 | src/modules/unterkunft/repository.js:61-73 `monatSperrePruefen` appelé en boucle l.339, 465, 532, 698, 742, 850, 1245, 1270, 1299, 1377, 1447, 1470, 1505, 1569, 1670 | N+1 (lecture entière répétée) | moyenne | écrivains du logement | uk-n1 · « uk-06 constat » : belegen sur 12 mois = 12 lectures du magasin state:monatsabschluss | JS ci-dessous | prouvé (monde démo ; en équipe = 1 GET par mois quand la clé existe) |
| uk-07 | repository.js:1685-1710 `planErzeugen` → `planen` (l.1630-1653) par mois | N+1 (lecture + ÉCRITURE entière par mois) | moyenne-haute (liste ≈ 550 Ko à 4000 échéances ; chaque écriture ≈ 25–200 ms serveur + 70 triggers + 1 ligne de Verlauf) | écrivains du logement | uk-n1 · « uk-07 constat » : contrat 24 mois → 24 échéances, 49 lectures et 24 écritures de state:unterkunft_zahlungen, 24 lectures de state:monatsabschluss | JS ci-dessous | prouvé |
| uk-08 | aucun trigger serveur ; verrou du mois = JS seul (repository.js:61) | droit (garde absente côté serveur) | moyenne (Tankgeld-Entscheidung = paie) | les 6 écrivains | uk-droits-16 · « uk-08 constat » : octobre 2026 clos, lnb réécrit betrag 150 → 999 d'une Entscheidung d'octobre : 1 ligne | trigger de garde à écrire (modèle : lohndroits_lohnabzug_monat_garde), derrière AUS — aucun calcul touché | prouvé |

### Corrections proposées (texte)

uk-01 — migration neuve (AUS : scharf = false, bascule = geste de le propriétaire) :
```sql
insert into public.app_state_listen_wache (grundschluessel, teil, pfad, form, id_feld, scharf) values
  ('state:unterkunft_vertraege',      '',               '{vertraege}',      'liste', 'id', false),
  ('state:unterkunft_zahlungen',      '',               '{zahlungen}',      'liste', 'id', false),
  ('state:unterkunft_zuordnungen',    '',               '{zuordnungen}',    'liste', 'id', false),
  ('state:unterkunft_entscheidungen', 'entscheidungen', '{entscheidungen}', 'liste', 'id', false),
  ('state:unterkunft',                '',               '{unterkuenfte}',   'liste', 'id', false)
on conflict (grundschluessel, teil) do nothing;
```
+ JS AVANT la bascule : src/lib/schrumpfRefus.js l.65-80 `LISTEN_FORMEN` reçoit les mêmes 5 formes (sinon les retraits légitimes — repository.js l.190 loeschen, l.221 Zuordnungen de la maison, l.1676 planAbgleichen, l.1853 Zahlung löschen — seraient refusés P0001) ; le banc ext19/listen-wache-client compare table et copie.

uk-02 — (KV entier) :
```sql
create or replace function public.app_state_version_halten() returns trigger language plpgsql set search_path to 'public','pg_temp' as $$
begin
  if not coalesce((select c.value ->> 'app_state:version_halten' = 'ein' from public.app_config c where c.key = 'read_from'), false) then return new; end if;
  if new.value is distinct from old.value and coalesce(new.version, 0) <= coalesce(old.version, 0) then new.version := coalesce(old.version, 0) + 1; end if;
  return new;
end $$;
create trigger trg_01_version_halten before update on public.app_state for each row execute function public.app_state_version_halten();
```
(non jouée : à valider contre les écrivains serveur qui réécrivent à version égale ; AUS par défaut.)

uk-03 — jouée dans le banc (transaction annulée), ×376 :
```sql
create or replace function public.unterkunft_kv_quellen_lesbar() returns text[]
language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  with x as materialized (select distinct e.quelle as k from public.unterkunft_kv_eintraege e)
  select coalesce(array_agg(x.k), '{}'::text[]) from x where public.app_state_lesbar(x.k)
$$;
revoke all on function public.unterkunft_kv_quellen_lesbar() from public, anon;
grant execute on function public.unterkunft_kv_quellen_lesbar() to authenticated, service_role;
drop policy unterkunft_kv_eintraege_lesen on public.unterkunft_kv_eintraege;
create policy unterkunft_kv_eintraege_lesen on public.unterkunft_kv_eintraege for select to authenticated
  using (quelle = any ((select public.unterkunft_kv_quellen_lesbar())::text[]));
```
(le `materialized` est nécessaire : sans lui le planificateur redescend app_state_lesbar sous le DISTINCT — mesuré 1898 ms.)

uk-06 — repository.js : une porte au pluriel, à côté de `monatSperrePruefen` (dont la signature l.61 est figée) :
```js
async function monateSperrePruefen(monate, was, rat) {
  let zu; try { zu = (await abschlussRepository.list()) || {}; } catch { return; }
  for (const monat of monate) { const m = String(monat || "").slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(m) && zu[m] && zu[m].status === "geschlossen") return monatSperrePruefen(m, was, rat); }   // le refus (texte, conseil) reste celui de la porte d'origine
}
```
et chaque `for (const m of X) await monatSperrePruefen(m, W, R);` devient `await monateSperrePruefen(X, W, R);` (même ordre des mois, donc même mois nommé).

uk-07 — repository.js:1700-1710 : `planErzeugen` lit la liste UNE fois, lit `abschlussRepository.list()` UNE fois, compose les échéances manquantes (mêmes ids `uz:<vertrag>:<monat>`, mois clos → `uebersprungen`), UN `sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: [...alt, ...neue] })`, puis les `logEreignis` (un par échéance, comme aujourd'hui, ou un lot). Aucun montant ne change (betragSoll = betrag + nebenkosten, inchangé).

## Vérifié et trouvé JUSTE
- Lecture KV des 8 clés state:unterkunft* : 15 Dispo = 8/8 (lesematrix « unterkunft.daten_lesen », décision W4 27.10, droit posé aux 15 rôles dans rollenrechte-produktion.json) ; MA = 0 par REST.
- Part MA (app_state_eigen_lesen / app_state_ma_unterkunft_sicht) : sa maison seule, champs id/name/adresse/kontakt/baustelle/belegungen, ses séjours ; ni loyer, ni propriétaire, ni collègue, ni autre maison ; les 7 autres clés : null. kv_tabellen_lesen (SECDEF) : « eigen »/« verweigert » pour le MA.
- Écriture KV × 16 : 6 profils schreiben.unterkunft = 8 clés ; teamleiter = state:unterkunft + :elmarke (schreiben.plan, lacune voulue 20261027110200) ; 9 autres = 0 ; DELETE = 0 pour tous. Conforme à torWache("unterkunft") côté app.
- CAS : deux profils de la même version → un seul passe (0 ligne pour l'autre).
- Miroirs (unterkunft_kv_eintraege, _entscheidungen, _kandidaten) : mêmes lecteurs que la clé ; aucune écriture directe (42501 / 0 ligne) pour les 16 ; clés demo: non reflétées ; kv_spiegel_fehler vide ; 1 seule ligne touchée par maison changée.
- Fonctions uk_*, _uk_*, kvs_unterkunft*, kvs_uk_liste : aucune exécutable par authenticated/anon. uk_fristen_glocken / uk_bedarf_fuehren : upsert sur (empfaenger_id, quelle_id) → rejouables sans doublon (lu au code, non banc).
- Tables relationnelles : policies × 16 (lecture : 10 profils unterkunft.select ; écriture : 5 profils unterkunft.write ; unterkunft_regeln lisible de tous, seuils sans personne).
- Index : filtres du miroir par clé primaire (quelle, teil, eintrag_id) ; l'app ne filtre côté serveur ni par unterkunft_id, ni par mitarbeiter_id, ni par mois, ni par statut (tout est lu en blob et filtré en JS) → aucun index manquant pour un filtre réel.
- Coût d'une écriture state:unterkunft 387 Ko : 23,5 ms miroir allumé, 10,7 ms éteint (pglite).
- tankgeld.js, monatsTore.js, pruefung.js, ukBedarf.js, planFreigabe.js : aucun appel serveur (logique pure) ; rien à constater côté serveur, aucun calcul proposé.
- `unterkunft.regeln.write` : ne garde que la table morte unterkunft_regeln ; l'app garde les Regeln par torWache("unterkunft") comme le serveur (schreibmatrix) — parité.

## Pas regardé
- Portes par ligne (kv_zeilen_setzen / kv_zeilen_lesen, waechter « u » / « u-monat ») pour les domaines unterkunft* : éteintes dans le décor (schreib_zeile.* absent) — double envoi non joué.
- Mode « tables »/« dual » de kv_tabellen_lesen (read_from kvs:unterkunft*) : non joué.
- Q7 n'a pas retiré les droits de table sur unterkunft_belegungen, _betten, _zahlungseingaenge, unterkunft_regeln (copies mortes sœurs) : lu dans la migration, non prouvable dans le décor (qui rend tous les droits).
- entscheidung.js (1271 l.), logic.js : relus par sondage seulement ; composants .jsx non lus.
- Cloches côté navigateur (notificationsRepository.zurueckziehen en boucle par drole, repository.js l.1007, 1157, 1168) : N petit (≤ 15), non mesuré.
