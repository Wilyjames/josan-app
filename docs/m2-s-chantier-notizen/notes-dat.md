# notes-dat — audit serveur « dateien » (M2.s-chantier, 11.11.2026)

Bancs (tous verts, code de sortie 0 ; `npx vitest run src/__tests__/m2-s-chantier/dat-` → 4 fichiers, 37 passés + 7 « expected fail ») :
- src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js (11 + 3 it.fails) rc=0
- src/__tests__/m2-s-chantier/dat-storage-bucket-pglite.test.js (11 + 2 it.fails) rc=0
- src/__tests__/m2-s-chantier/dat-dokumente-tueren-pglite.test.js (11, aucun it.fails) rc=0
- src/__tests__/m2-s-chantier/dat-dateien-perf-pglite.test.js (4 + 2 it.fails) rc=0 — mesures : DAT_MESSUNG=<fichier>

## Constats

| id | objet | nature | gravité | rôles | preuve (chiffres avant) | correction | statut |
|---|---|---|---|---|---|---|---|
| dat-01 | policy `dokumente_versionen_schreiben` (FOR ALL, dateien.write) sur public.dokumente_versionen = l'ARCHIVE des versions sorties de state:dokumente (seule copie) | fuite en écriture (destruction / falsification) | haute | 10 profils : master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb | dat-tabellen-rls · « CONSTAT : dix profils… effacent » : DELETE 1 ligne × 10, UPDATE 1 × 10 ; « Kraftstoff pose une fausse version » : dokument_kette_lesen('d1') rend [d0,d1,faux], im_archiv=2 à la chefin. La seule écriture cliente (dokument_version_archivieren) est SECURITY DEFINER ; auslagern/rueckweg sans EXECUTE pour authenticated | SQL ci-dessous (A), derrière interrupteur AUS (réduit ce que 10 profils PEUVENT faire, même si aucun écran ne le fait) | prouvé |
| dat-02 | policy `ausgangsdokumente_schreiben` (miroir de state:dokumente) + dokument_lesen en lecture `kvs:dokumente = tables` | fuite en écriture (contourne la garde des documents gelés) | moyenne (haute dès que read_from["kvs:dokumente"] = tables ; « dual » : faux écarts kv_lese_abweichungen) | les mêmes 10 | dat-tabellen-rls · dokument_setzen d'un doc « unterschrieben » par Kraftstoff = 42501 ; UPDATE direct du miroir = 1 ligne × 10 ; en mode tables dokument_lesen('d3') rend quelle=spiegel, betrag=999 à la chefin | SQL (A) ; le miroir s'écrit par kvs_dokumente (SECURITY DEFINER), la policy d'écriture ne sert à personne | prouvé |
| dat-03 | policies `*_schreiben` (dateien.write) de baustellen_fotos, datei_bearbeitung, dokument_archiv, dokumentregister(_zeiger), dokumentkatalog vs KV (schreibmatrix bereich « dateien » = schreiben.dateien) | fuite en écriture / incohérence table ↔ KV ↔ app | basse (miroirs, pas lus tant que read_from = kv) | material (dateien.write sans schreiben.dateien) ; + les 9 autres par REST hors des gardes KV | dat-tabellen-rls · app_state_schreibbar('state:baustellenfotos') vrai pour 9 (= roles.js:1338) ; DELETE direct 1 ligne pour 10 sur 4 tables | SQL (A) étendu aux miroirs (kvs_* tous SECURITY DEFINER) | prouvé |
| dat-04 | clés `foto:<maId>` et `foto:d:<email>` (app_state_schreibbar + kv_dateien_schreibbar : kv_dateien_fremd_urteil ne juge que file:) | fuite en écriture (portrait d'autrui écrasé/vidé) | moyenne (usurpation visuelle, pas de donnée lue) | les 15 profils Dispo (le Mitarbeiter, lui, est bien tenu à SON portrait) | dat-storage-bucket · KV update 1 ligne × 15 sur foto:anna-a et foto:d:master@df.test, null aussi, bucket UPDATE 1 × 15. App : seul le titulaire (ProfilMaquette.jsx:216/223, legacy/App.jsx:17778/17786) | SQL (B), derrière interrupteur AUS | prouvé |
| dat-05 | juge d'un file:<id> : app_state_lesbar → app_state_datei_urteil + app_state_datei_gesundheit (+ app_state_ma_lese_datei) relisent state:lohn, state:dokumentationen, state:antraege, state:personalakte À CHAQUE CLÉ | lenteur (N × blobs) | moyenne | tous (lectures groupées : kv_dateien_stand dateienAnbindung.js:21 60 clés ; app_state_datei_meta_kopf supabase.js:963 200 clés ; sGetViele file:) | dat-dateien-perf · blobs 8,8 Ko → 2,7 Mo : 60 empreintes sans RLS 0,7 ms ; Teamleiter 26 → 188 ms ; Mitarbeiter 28 → 185 ms ; meta_kopf 200 clés 87 → 592 ms. Plan : kv_dateien_stand_pkey pris (l'index n'est pas en cause) | (C) esquisse : table d'index tenue par déclencheur | prouvé (mesure) ; correction = esquisse |
| dat-06 | policy dateien_select (dateien_register_lesbar par ligne → même juge) sur public.dateien ; colonne `inhalt` (data URL entière en base) | lenteur | basse (aucun `from("dateien")` dans src/ ; table de reprise) | Dispo | dat-dateien-perf · 5000 lignes : 11 ms sans RLS, 2101 ms Teamleiter (×191), Seq Scan + juge par ligne. Exploration 20 000 lignes : MA 8,6 s, Teamleiter 7,1 s | suit (C) ; pas d'index utile sur created_by (le OR des deux policies + EXISTS profilbilder empêche son usage — mesuré) ; ne jamais `select *` (inhalt) | prouvé |
| dat-07 | FK sans index : baustellen_fotos.datei_id, .baustelle_id, datei_bearbeitung.datei_id, dokument_archiv.datei_id, profilbilder.datei_id (aussi lue par la policy dateien_select_eigenes_portrait), ln_dateien.datei_id | index manquant | basse | — | dat-dateien-perf · 30 000 photos : Seq Scan 2,33 ms → index 0,21 ms | SQL (D) | prouvé |

Soupçons non prouvés :
- dat-S1 : `dokumente_fiches_direkt` (INVOKER, EXECUTE authenticated) ne vérifie pas elle-même `dokumente_direkt_bereit` ; appelée directement hors mode « nachzug », l'ancienne fiche est lue dans kv_zeilen (vide) → la garde juge un document existant et gelé comme « neuf » (Kraftstoff passe la garde). Aujourd'hui arrêté plus loin par PT409 (« Kopf-Stand / Form nicht nachführbar »), transaction annulée (testé : dat-dokumente-tueren, dernier bloc). Défense à poser : `if not public.dokumente_direkt_bereit(p_key) then return kollision`.
- dat-S2 : objet du bucket sans ligne KV (« file:waise ») lisible/écrasable par les 15 Dispo ; l'app ne sert jamais un contenu dont le sha256 n'est pas celui de kv_dateien_stand → sans effet.
- dat-S3 : fileindex.js:77 `fileindexZeilenPruefen` = N+1 (un sGet du binaire entier par ligne d'index, Promise.all non borné) ; appelé par SystemLupe.jsx:158 (diagnostic) — documenté dans le fichier (l.109-125), la voie normale est `fileindexKoepfePruefen`. Non rejoué.

## SQL proposé
(A) dat-01/02/03 — migration neuve, interrupteur AUS :
```sql
insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
 ('dat_spiegel_fest', false, 'S-CHANTIER dat-01..03 : archive dokumente_versionen et miroirs du domaine dateien ne s''écrivent plus par REST (portes SECURITY DEFINER et kvs_* seulement) ; sonder.vollzugriff garde la main. Standard AUS.')
on conflict (tuer) do nothing;
do $$ declare t text; begin
  foreach t in array array['dokumente_versionen','ausgangsdokumente','baustellen_fotos','datei_bearbeitung','dokument_archiv','dokumentregister','dokumentregister_zeiger','dokumentkatalog'] loop
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format($p$create policy %I on public.%I for all to authenticated
      using ((select public.authorize('dateien.write')) and (not public.c15_tuer_zu('dat_spiegel_fest') or (select public.authorize('sonder.vollzugriff'))))
      with check ((select public.authorize('dateien.write')) and (not public.c15_tuer_zu('dat_spiegel_fest') or (select public.authorize('sonder.vollzugriff'))))$p$, t || '_schreiben', t);
  end loop; end $$;
```
(B) dat-04 — interrupteur AUS ; garde dans les deux juges (bucket) + déclencheur app_state :
```sql
insert into public.app_state_c15_schalter (tuer, scharf, notiz) values ('dat_foto_eigen', false, 'S-CHANTIER dat-04 : un profil Dispo n''écrit que foto:d:<son email> ; foto:<maId> : sonder.vollzugriff ou stammdaten. Standard AUS.') on conflict (tuer) do nothing;
create or replace function public.kv_dateien_foto_urteil(p_name text) returns boolean
language plpgsql stable security definer set search_path to 'public','pg_temp' as $$
declare v_gk text := public.app_state_grundschluessel(p_name); v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if v_gk not like 'foto:%' or not public.c15_tuer_zu('dat_foto_eigen') then return true; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' or auth.uid() is null then return true; end if;
  if public.app_state_ma_sitzung() then return true; end if;            -- sa règle propre (gleich:foto:{id})
  if public.authorize('sonder.vollzugriff') then return true; end if;
  if v_gk like 'foto:d:%' then
    return lower(substr(v_gk, 8)) = lower(coalesce((select p.email from public.profiles p where p.id = auth.uid()), ''));
  end if;
  return public.authorize('stammdaten.write');   -- à confirmer : le droit qui tient la fiche d'un Mitarbeiter
end $$;
revoke all on function public.kv_dateien_foto_urteil(text) from public, anon;
grant execute on function public.kv_dateien_foto_urteil(text) to authenticated, service_role;
-- puis : kv_dateien_schreibbar … and public.kv_dateien_foto_urteil(p_name) ; et un déclencheur BEFORE INSERT OR UPDATE
-- sur app_state (when new.key like 'foto:%' or 'demo:foto:%') qui lève 42501 si not kv_dateien_foto_urteil(new.key).
```
(C) dat-05/06 — esquisse (pas de SQL exact, à concevoir) : table `app_state_datei_klasse(key text primary key, lohn boolean, lohn_ma text, gesundheit boolean, gesundheit_ma text, …)` tenue par un déclencheur AFTER sur app_state pour les 6 clés lues par les juges (state:lohn, state:dokumentationen, state:antraege, state:personalakte, state:verwaltung, state:ln/qualis), et les juges qui lisent cette table (PK) au lieu des blobs. Ne change AUCUN verdict (pas d'interrupteur), parité à prouver clé par clé.
(D) dat-07 :
```sql
create index if not exists baustellen_fotos_datei_id_idx on public.baustellen_fotos (datei_id) where datei_id is not null;
create index if not exists baustellen_fotos_baustelle_id_idx on public.baustellen_fotos (baustelle_id) where baustelle_id is not null;
create index if not exists datei_bearbeitung_datei_id_idx on public.datei_bearbeitung (datei_id) where datei_id is not null;
create index if not exists dokument_archiv_datei_id_idx on public.dokument_archiv (datei_id) where datei_id is not null;
create index if not exists profilbilder_datei_id_idx on public.profilbilder (datei_id);
create index if not exists ln_dateien_datei_id_idx on public.ln_dateien (datei_id) where datei_id is not null;
```

## Vérifié et trouvé JUSTE
- Bucket kv-dateien (policies rejouées mot pour mot depuis 20261027030000) × 17 comptes : privé, 8 Mo, application/json ; 3 policies (select/insert/update), aucun DELETE (0 ligne × 17) ; anon sans EXECUTE sur les juges ; nom forgé (state:lohn, demo:state:lohn, FILE:, espace, x/file:, plan:week:, autre bucket) = 42501 × 17 ; renommage/déplacement rejugé ; un Mitarbeiter ne lit ni n'écrase la pièce d'un autre, ne renomme pas la sienne vers la clé d'un autre ; un Dispo n'écrase que SA pièce (auteur) sauf vollzugriff ; bucket = KV clé par clé ; kv_dateien_stand = même lecture, non écrivable. sicherung-privat : aucune policy dans les migrations → fermé à tout compte (service_role seul). Rabat par nom : couvert par lot L 111940 (non rejoué).
- Tables RLS sans policy (dokumente_kopf_zeile, _kopf_weg, _blob_stand, _zeilen_stand, _auslagerung_laeufe, app_state_datei_kopf, app_state_ma_dateiautor, kv_zeilen) : 0 ligne lue, 0 écrite × 16 — voulu (portes SECURITY DEFINER seules). dokumente_kopf_stand : suit app_state (EXISTS sous RLS) ; non écrivable.
- Miroirs : lecture = dateien.select (15 Dispo), Mitarbeiter 0. lohn_exporte/state:lohnexporte : lecture master/chefin/einsatzleiter/lohn, écriture master/chefin/lohn, pas de DELETE. dateien : pas d'UPDATE/DELETE ; « au » sans source = personal.gesundheit_lesen ; Mitarbeiter = les siennes.
- (a) 30 portes/tables de lecture de state:dokumente (dokument_lesen, dokument_kette_lesen, dokument_kette_archiv, dokumente_versionen_lesen, dokumente_kopf_ausgabe/_liste/_zeilen/_je_fiche, dokumente_zeilen_alt, dokumente_ketten_der_ids/_aus_zeilen/_lesen, dokumente_blob_zusammensetzen, koepfe*, wahlkoepfe*, vorversionen_*, ext28_dokument_cas_basis…) : interrupteur e16_01 EIN → le Mitarbeiter n'obtient aucun octet d'un document étranger, sa chaîne lui revient par dokumente_ketten_der_ids ; le client retombe (einDokument.js:123/134). AUS = décision n°4, non rapportée. Portes internes sans EXECUTE ; blob_nachziehen / vor_ganzer_geste = 42501 pour ma ; version_archivieren = 42501 hors des 9 profils « dateien ».
- (d) dokument_setzen / dokumente_entfernen : CAS de version exact, double envoi = kollision sans doublon, deux utilisateurs = le second relit, renvoi à la version courante idempotent ; document gelé modifiable par vollzugriff seul ; création = 9 profils « dateien » (= roles.js) ; qm écrit `felder` d'un Kontrollbogen non gelé (voulu, R34 qm_freigabe) ; Mitarbeiter : projection silencieuse / 42501 ; dokument_ma_setzen = 42501 hors session restreinte ; dokumente_fiches_direkt hors mode = PT409 sans trace.
- Index : baustellen_fotos (kasten, korb), dokumente_versionen (key,wurzel,version), ausgangsdokumente (wurzel, kette), dateien (ref, source_key), datei_bearbeitung (stueck_id), kv_dateien_stand (pkey) — plans Index Scan sur 20–30 000 lignes.

## Pas regardé
- dokumente_zeilen_setzen (14 Ko) et le mode « nachzug »/« fiche » allumés (CAS par fiche, E7 dokument_ma_setzen direct) : lus en partie, non rejoués.
- dokumentregister / dokumentregister_zeiger / dokumentkatalog côté KV (règles MA « register »), todo_dateien / nachtrag_dateien / ln_dateien au-delà de l'index.
- app_state_datei_gesundheit / _urteil cas par cas (paie, santé) : couverts par les bancs w4/droits-fuites et lot L 111900/111940, non rejoués.
- lohnexport.js, qualitaet.js, logic.js (JS pur) ; idempotence des read-modify-write KV de dateien/repository.js (statusSetzen, fotos : sGet → sSet entier, protégés par le CAS générique de storage.js — non rejoué).
- La vraie API Storage (signature d'URL, limites MIME/taille appliquées par le service) : hors pglite.
