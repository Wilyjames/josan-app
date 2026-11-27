-- =============================================================================
-- 20261127100000 · TAGESBERICHT — ANHÄNGE : DES PIÈCES JOINTES AU BERICHT DU JOUR (clé tagesbericht:anhang).
-- Demande de la propriétaire (27.11.2026) : « dans le Tagesbericht on doit pouvoir uploader une pièce jointe ».
-- Une personne joint à SON jour un ou plusieurs fichiers (PDF, photo de chantier, scan, Word, Excel) ; la leitung les
-- lit dans Team › Lesen. AUCUNE migration posée n'est réécrite ; aucune fonction existante n'est remplacée.
-- =============================================================================
-- CE QUI EXISTE ET CE QUI EST REPRIS (relu le 27.11) :
--  · le stockage de la maison (20261027030000_dateien_storage_bucket.sql, lib/dateienSpeicher.js) : un bucket PRIVÉ,
--    des policies storage.objects pour `authenticated` seulement qui jugent le NOM de l'objet par des fonctions
--    SECURITY DEFINER, select / insert (/ update) mais JAMAIS de policy DELETE ; sans schéma `storage` (banc PGlite,
--    base nue) seules les fonctions naissent. Repris tel quel. Le bucket `kv-dateien` n'accepte que du JSON (la
--    valeur KV, dataURL ≤ 3,4 Mo) : un PDF ou une photo de 10 Mo n'y entre pas — d'où un bucket PROPRE, même gabarit.
--  · les droits du module (20261124210000 ③ tagesbericht_konto, tagesbericht_lesen ; 20261125200000 Vertretung) :
--    une personne (compte bureau actif, ou leitung) lit et écrit SES jours ; la leitung (sonder.vollzugriff) lit le
--    jour de chacun ; un remplaçant écrit sur SON propre jour (les tâches qu'il remplace), il ne lit JAMAIS le jour du
--    titulaire ; un Mitarbeiter, un compte inactif, anon : rien. Les pièces jointes suivent EXACTEMENT ces règles.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ; AUCUN DELETE) :
--  ① l'interrupteur PROPRE read_from["tagesbericht:anhang"] = "an", EN PLUS de read_from["tagesbericht:modul"] = "an".
--    L'une ou l'autre absente (ou autre valeur) = AUS : toute RPC de ce fichier refuse (42501), et les policies du
--    bucket ne laissent rien lire ni déposer.
--  ② la table public.tagesbericht_anhaenge (RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ : seules les RPC y vont) :
--    id, tag_id (→ tagesbericht_tage), profil_id, datum, name, typ (MIME), groesse (octets), pfad (nom de l'objet
--    dans le bucket), erstellt_von, erstellt_am, hochgeladen_am (le fichier est arrivé), archiviert_am, archiviert_von.
--    Retirer = archiviert_am : la ligne ET le fichier restent (pratique de la maison) ; plus aucune RPC ni policy ne
--    les rend.
--  ③ LIMITES (serveur, et bucket) : 10 Mo par fichier (10 485 760 octets) ; 10 pièces jointes par jour (non
--    archivées ; une annonce sans fichier arrivé compte 30 minutes, puis ne bloque plus) ; types : pdf, jpg/jpeg, png,
--    heic/heif, docx, xlsx — l'extension du nom ET le type MIME doivent concorder. Un jour FUTUR : refusé. Un jour
--    pas encore enregistré : refusé (« Bitte den Tag zuerst speichern ») — aucune ligne de jour n'est créée ici.
--  ④ le bucket PRIVÉ `tagesbericht-anhang` (file_size_limit 10 Mo, allowed_mime_types = les 7 types MIME) et trois
--    policies sur storage.objects, pour `authenticated` seulement :
--    · tagesbericht_anhang_lesen   SELECT : tagesbericht_anhang_lesbar(name) — la personne (sa pièce non archivée,
--      même pas encore confirmée : l'insert du Storage relit l'objet) ; la leitung (pièce confirmée, non archivée) ;
--    · tagesbericht_anhang_ablegen INSERT : tagesbericht_anhang_ablegbar(name) — SEULEMENT la personne, SEULEMENT
--      au chemin que tagesbericht_anhang_anmelden vient de lui donner (non archivé, pas encore confirmé, < 30 min) ;
--    · AUCUNE policy UPDATE (un fichier déposé ne se remplace pas : upsert impossible) ; AUCUNE policy DELETE.
--    Les deux juges ne lèvent JAMAIS (un refus = faux) : une policy ne casse pas la lecture d'un autre bucket.
--  ⑤ RPC (EXECUTE authenticated et service_role ; jamais anon ; clé ① et module) :
--    · tagesbericht_anhang_anmelden(datum, name, typ, groesse)  soi : annonce le fichier, rend { id, pfad, bucket, … }
--    · tagesbericht_anhang_bestaetigen(id)                       soi : le fichier est arrivé (Storage : l'objet existe,
--      sa taille réelle est relue) → l'Anhang ; rejeu = la même réponse
--    · tagesbericht_anhaenge_lesen(profil, von, bis)              soi, ou la leitung pour un autre ; ≤ 62 jours
--    · tagesbericht_anhang_archivieren(id)                        soi seulement (la leitung lit, elle ne retire pas)
--    Internes (service_role seul) : tagesbericht_anhang_an(), tagesbericht_anhang_konto(),
--    tagesbericht_anhang_typ(name, typ), tagesbericht_anhang_json(id). Juges des policies (authenticated) :
--    tagesbericht_anhang_lesbar(text), tagesbericht_anhang_ablegbar(text).
--  ⑥ NON-FUITE : un compte bureau ne reçoit QUE ses pièces ; un remplaçant ne voit jamais celles du titulaire ; ni
--    erstellt_von ni archiviert_von ne sortent (des uuid de compte).
--
-- PURGE (Aufbewahrung) : tagesbericht_aufbewahrung_purgen n'est PAS touchée. tag_id → tagesbericht_tage sans
-- ON DELETE : une purge RÉELLE d'un jour qui porte une pièce jointe s'arrête (23503, tout annulé) plutôt que de
-- laisser un fichier orphelin. Étendre la purge (lignes + objets du bucket, par l'API Storage) est un lot à part,
-- à faire avant la première purge réelle (clé tagesbericht:aufbewahrung_loeschen, aujourd'hui absente).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel
-- n'est lue ni écrite.
--
-- ROLLBACK : la clé read_from["tagesbericht:anhang"] = "aus" éteint tout (42501 ; policies fermées). Complet (jamais
-- joué d'office) : supabase/rollback/20261127100000_tagesbericht_anhang_inverse.sql (policies et fonctions tombent ;
-- la table, ses lignes, le bucket et ses fichiers RESTENT et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-anhang.md · Banc : src/modules/tagesbericht/__tests__/anhang-pglite.test.js
-- =============================================================================

-- ② ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_anhaenge (
  id             uuid primary key default gen_random_uuid(),
  tag_id         uuid not null references public.tagesbericht_tage (id),
  profil_id      uuid not null references public.profiles (id),
  datum          date not null,
  name           text not null check (length(btrim(name)) between 1 and 200 and name !~ '[[:cntrl:]/\\]'),
  typ            text not null check (typ in ('application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif',
                   'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                   'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')),
  groesse        bigint not null check (groesse between 1 and 10485760),
  pfad           text not null unique
                   check (pfad ~ '^[0-9a-f-]{36}/[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.(pdf|jpg|png|heic|docx|xlsx)$'),
  erstellt_von   uuid not null,
  erstellt_am    timestamptz not null default now(),
  hochgeladen_am timestamptz,
  archiviert_am  timestamptz,
  archiviert_von uuid
);
create index if not exists tagesbericht_anhaenge_tag_idx on public.tagesbericht_anhaenge (tag_id);
create index if not exists tagesbericht_anhaenge_profil_datum_idx on public.tagesbericht_anhaenge (profil_id, datum);
comment on table public.tagesbericht_anhaenge is
  'Tagesbericht Anhänge (27.11.2026) : Dateien zum Bericht eines Tages (PDF, Bild, Word, Excel ; ≤ 10 MB, ≤ 10 je Tag). Datei im privaten Bucket tagesbericht-anhang unter pfad. Nur über RPC. Nie löschen, archivieren. Kein Bezug zu Lohn.';

alter table public.tagesbericht_anhaenge enable row level security;
revoke all on public.tagesbericht_anhaenge from public, anon, authenticated;
grant all on public.tagesbericht_anhaenge to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_anhaenge', 'betrieb', 'Tagesbericht : Anhänge (Dateien) zum Bericht eines Tages, Saisie du quotidien.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ① ---------------------------------------------------------------------------
create or replace function public.tagesbericht_anhang_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.tagesbericht_an()
     and coalesce((select c.value ->> 'tagesbericht:anhang' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_anhang_an() is
  'Tagesbericht Anhänge : read_from["tagesbericht:anhang"] = "an" UND das Modul. Absent = AUS : jede Anhang-RPC lehnt ab, der Bucket bleibt zu.';
revoke all on function public.tagesbericht_anhang_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_an() to service_role;

-- qui : exactement tagesbericht_konto() (module, profil actif, leitung | buero, sinon 42501), PUIS la clé propre.
create or replace function public.tagesbericht_anhang_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_anhang_an() then
    raise exception 'Anhänge sind ausgeschaltet' using errcode = '42501';
  end if;
  return v_konto;
end;
$$;
revoke all on function public.tagesbericht_anhang_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_konto() to service_role;

-- ③ le type : l'extension du nom et le type MIME annoncé doivent concorder ; rend { typ, ext } ou lève 22023.
create or replace function public.tagesbericht_anhang_typ(p_name text, p_typ text)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_ext text := lower(coalesce(substring(coalesce(p_name, '') from '\.([A-Za-z0-9]{1,8})$'), ''));
  v_typ text := lower(btrim(coalesce(p_typ, '')));
  v_soll text[];
begin
  v_soll := case v_ext
    when 'pdf'  then array['application/pdf']
    when 'jpg'  then array['image/jpeg']
    when 'jpeg' then array['image/jpeg']
    when 'png'  then array['image/png']
    when 'heic' then array['image/heic', 'image/heif']
    when 'heif' then array['image/heif', 'image/heic']
    when 'docx' then array['application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    when 'xlsx' then array['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    else null end;
  if v_soll is null then
    raise exception 'Dateityp nicht erlaubt — PDF, JPG, PNG, HEIC, DOCX oder XLSX' using errcode = '22023';
  end if;
  -- un navigateur qui ne connaît pas le type (HEIC, Office) envoie '' ou application/octet-stream : l'extension décide
  if v_typ = '' or v_typ = 'application/octet-stream' then v_typ := v_soll[1]; end if;
  if not (v_typ = any (v_soll)) then
    raise exception 'Dateityp nicht erlaubt — Endung und Inhalt passen nicht zusammen' using errcode = '22023';
  end if;
  return jsonb_build_object('typ', v_typ,
    'ext', case v_ext when 'jpeg' then 'jpg' when 'heif' then 'heic' else v_ext end);
end;
$$;
revoke all on function public.tagesbericht_anhang_typ(text, text) from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_typ(text, text) to service_role;

-- Une pièce jointe, telle que l'écran la lit (jamais erstellt_von ni archiviert_von).
create or replace function public.tagesbericht_anhang_json(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', a.id, 'datum', a.datum, 'name', a.name, 'typ', a.typ, 'groesse', a.groesse,
           'pfad', a.pfad, 'erstellt_am', a.erstellt_am, 'hochgeladen', a.hochgeladen_am is not null,
           'archiviert', a.archiviert_am is not null)
    from public.tagesbericht_anhaenge a where a.id = p_id;
$$;
revoke all on function public.tagesbericht_anhang_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_json(uuid) to service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Annoncer un fichier pour SON jour : rend le chemin où le déposer (bucket tagesbericht-anhang).
create or replace function public.tagesbericht_anhang_anmelden(p_datum date, p_name text, p_typ text, p_groesse bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  ich uuid := auth.uid();
  v_tag uuid;
  v_name text := btrim(coalesce(p_name, ''));
  v_t jsonb;
  v_n int;
  v_id uuid := gen_random_uuid();
  v_pfad text;
begin
  if p_datum is null then
    raise exception 'Datum fehlt' using errcode = '22023';
  end if;
  if p_datum > public.tagesbericht_heute() then
    raise exception 'Anhänge erst am Tag selbst' using errcode = '22023';
  end if;
  if length(v_name) < 1 or length(v_name) > 200 or v_name ~ '[[:cntrl:]/\\]' then
    raise exception 'Dateiname ungültig (1 bis 200 Zeichen, ohne / oder \)' using errcode = '22023';
  end if;
  if p_groesse is null or p_groesse < 1 then
    raise exception 'Die Datei ist leer' using errcode = '22023';
  end if;
  if p_groesse > 10485760 then
    raise exception 'Datei zu groß — höchstens 10 MB' using errcode = '22023';
  end if;
  v_t := public.tagesbericht_anhang_typ(v_name, p_typ);
  -- le jour : SON jour, déjà enregistré ; verrouillé (deux annonces simultanées ne dépassent pas la limite)
  select g.id into v_tag from public.tagesbericht_tage g
   where g.profil_id = ich and g.datum = p_datum and g.archiviert_am is null
   for update;
  if v_tag is null then
    raise exception 'Bitte den Tag zuerst speichern, dann Dateien anhängen' using errcode = '22023';
  end if;
  select count(*) into v_n from public.tagesbericht_anhaenge a
   where a.tag_id = v_tag and a.archiviert_am is null
     and (a.hochgeladen_am is not null or a.erstellt_am > now() - interval '30 minutes');
  if v_n >= 10 then
    raise exception 'Höchstens 10 Anhänge pro Tag' using errcode = '22023';
  end if;
  v_pfad := ich::text || '/' || to_char(p_datum, 'YYYY-MM-DD') || '/' || v_id::text || '.' || (v_t ->> 'ext');
  insert into public.tagesbericht_anhaenge (id, tag_id, profil_id, datum, name, typ, groesse, pfad, erstellt_von)
  values (v_id, v_tag, ich, p_datum, v_name, v_t ->> 'typ', p_groesse, v_pfad, ich);
  return public.tagesbericht_anhang_json(v_id) || jsonb_build_object('bucket', 'tagesbericht-anhang');
end;
$$;
revoke all on function public.tagesbericht_anhang_anmelden(date, text, text, bigint) from public, anon;
grant execute on function public.tagesbericht_anhang_anmelden(date, text, text, bigint) to authenticated, service_role;

-- Le fichier est arrivé : l'objet existe dans le bucket (quand le schéma storage existe), sa taille réelle est relue.
create or replace function public.tagesbericht_anhang_bestaetigen(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  a public.tagesbericht_anhaenge;
  v_groesse bigint;
  v_da boolean := true;
begin
  select * into a from public.tagesbericht_anhaenge x where x.id = p_id for update;
  if not found or a.profil_id is distinct from auth.uid() then
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  if a.archiviert_am is not null then
    raise exception 'Anhang ist entfernt' using errcode = '22023';
  end if;
  if a.hochgeladen_am is not null then
    return public.tagesbericht_anhang_json(a.id);                 -- rejeu : la même réponse
  end if;
  if to_regclass('storage.objects') is not null then
    execute 'select true, nullif(o.metadata ->> ''size'', '''')::bigint from storage.objects o
              where o.bucket_id = ''tagesbericht-anhang'' and o.name = $1'
       into v_da, v_groesse using a.pfad;
    v_da := coalesce(v_da, false);
  end if;
  if not v_da then
    raise exception 'Datei ist nicht angekommen — bitte erneut senden' using errcode = '22023';
  end if;
  if v_groesse is not null and v_groesse > 10485760 then
    raise exception 'Datei zu groß — höchstens 10 MB' using errcode = '22023';
  end if;
  update public.tagesbericht_anhaenge
     set hochgeladen_am = now(), groesse = coalesce(nullif(v_groesse, 0), groesse)
   where id = a.id;
  return public.tagesbericht_anhang_json(a.id);
end;
$$;
revoke all on function public.tagesbericht_anhang_bestaetigen(uuid) from public, anon;
grant execute on function public.tagesbericht_anhang_bestaetigen(uuid) to authenticated, service_role;

-- Lire les pièces jointes d'une période (≤ 62 jours) : les siennes, ou celles d'un autre avec sonder.vollzugriff.
create or replace function public.tagesbericht_anhaenge_lesen(p_profil uuid, p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  v_wer uuid := coalesce(p_profil, auth.uid());
begin
  if v_wer <> auth.uid() and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then
    raise exception 'Zeitraum ungültig (höchstens 62 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'profil_id', v_wer, 'von', p_von, 'bis', p_bis,
    'grenzen', jsonb_build_object('max_bytes', 10485760, 'max_tag', 10),
    'anhaenge', coalesce((select jsonb_agg(public.tagesbericht_anhang_json(a.id) order by a.datum, a.erstellt_am, a.id)
                            from public.tagesbericht_anhaenge a
                            join public.tagesbericht_tage g on g.id = a.tag_id and g.archiviert_am is null
                           where a.profil_id = v_wer and a.datum between p_von and p_bis
                             and a.archiviert_am is null and a.hochgeladen_am is not null), '[]'::jsonb));
end;
$$;
revoke all on function public.tagesbericht_anhaenge_lesen(uuid, date, date) from public, anon;
grant execute on function public.tagesbericht_anhaenge_lesen(uuid, date, date) to authenticated, service_role;

-- Retirer SA pièce jointe : archiviert_am. La ligne et le fichier restent ; plus rien ne les rend.
create or replace function public.tagesbericht_anhang_archivieren(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  a public.tagesbericht_anhaenge;
begin
  select * into a from public.tagesbericht_anhaenge x where x.id = p_id for update;
  if not found or a.profil_id is distinct from auth.uid() then
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  if a.archiviert_am is null then
    update public.tagesbericht_anhaenge set archiviert_am = now(), archiviert_von = auth.uid() where id = a.id;
  end if;
  return jsonb_build_object('id', a.id, 'archiviert', true);
end;
$$;
revoke all on function public.tagesbericht_anhang_archivieren(uuid) from public, anon;
grant execute on function public.tagesbericht_anhang_archivieren(uuid) to authenticated, service_role;

-- ④ les juges des policies : jamais d'exception (un refus = faux) -------------
create or replace function public.tagesbericht_anhang_lesbar(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text;
  a public.tagesbericht_anhaenge;
begin
  if p_name is null or auth.uid() is null then return false; end if;
  select * into a from public.tagesbericht_anhaenge x where x.pfad = p_name;
  if not found or a.archiviert_am is not null then return false; end if;
  begin
    v_konto := public.tagesbericht_anhang_konto();
  exception when others then
    return false;
  end;
  if a.profil_id = auth.uid() then return true; end if;
  return v_konto = 'leitung' and a.hochgeladen_am is not null;
end;
$$;
comment on function public.tagesbericht_anhang_lesbar(text) is
  'Tagesbericht Anhänge : ein Objekt des Buckets tagesbericht-anhang liest die Person (eigene, nicht archiviert) und die Leitung (sonder.vollzugriff ; bestätigt, nicht archiviert). Clé tagesbericht:anhang. Nie eine Ausnahme.';
revoke all on function public.tagesbericht_anhang_lesbar(text) from public, anon;
grant execute on function public.tagesbericht_anhang_lesbar(text) to authenticated, service_role;

create or replace function public.tagesbericht_anhang_ablegbar(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text;
begin
  if p_name is null or auth.uid() is null then return false; end if;
  begin
    v_konto := public.tagesbericht_anhang_konto();
  exception when others then
    return false;
  end;
  return exists (select 1 from public.tagesbericht_anhaenge a
                  where a.pfad = p_name and a.profil_id = auth.uid() and a.archiviert_am is null
                    and a.hochgeladen_am is null and a.erstellt_am > now() - interval '30 minutes');
end;
$$;
comment on function public.tagesbericht_anhang_ablegbar(text) is
  'Tagesbericht Anhänge : ein Objekt des Buckets tagesbericht-anhang legt nur die Person ab, nur unter dem Pfad, den tagesbericht_anhang_anmelden ihr eben gegeben hat (< 30 min, nicht bestätigt, nicht archiviert). Nie eine Ausnahme.';
revoke all on function public.tagesbericht_anhang_ablegbar(text) from public, anon;
grant execute on function public.tagesbericht_anhang_ablegbar(text) to authenticated, service_role;

do $$
begin
  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise notice 'tagesbericht-anhang : pas de schéma storage ici, bucket et policies non posés';
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('tagesbericht-anhang', 'tagesbericht-anhang', false, 10485760,
          array['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
  on conflict (id) do update
    set public = false, file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;

  execute 'drop policy if exists tagesbericht_anhang_lesen on storage.objects';
  execute $p$create policy tagesbericht_anhang_lesen on storage.objects for select to authenticated
             using (bucket_id = 'tagesbericht-anhang' and public.tagesbericht_anhang_lesbar(name))$p$;
  execute 'drop policy if exists tagesbericht_anhang_ablegen on storage.objects';
  execute $p$create policy tagesbericht_anhang_ablegen on storage.objects for insert to authenticated
             with check (bucket_id = 'tagesbericht-anhang' and public.tagesbericht_anhang_ablegbar(name))$p$;
end $$;
