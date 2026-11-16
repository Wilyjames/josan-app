-- doku-d123 · D-4 (AUDIT-dokumente, C.aud-doku, 06.11.2026) — LAUF 4.
-- CONSTAT : `file:*` s'écrit par 14 droits `schreiben.*` (20261103180000 l. 167). Les
-- quinze profils bureau, QM compris (« sieht alles, nur lesend »), réécrivaient le
-- binaire d'une pièce qui n'est pas la leur — p. ex. le scan d'un LN déjà geprüft —
-- objet du bucket ET ligne KV ; l'empreinte sha256 est réécrite avec.
--
-- RÈGLE (brief B, 06.11) : un file:* existant ne se réécrit que par son auteur, ou par
-- le droit qui couvre tout (sonder.vollzugriff). Les écrans déposent toujours sous une
-- id neuve (uid(), relevé des appels saveFile) : aucune réécriture légitime n'est perdue.
--   · Les TROIS transitions d'une ligne existante sont jugées (VERDICT C.aud-doku
--     20261106T212636Z : « vider puis réécrire » contournait la première version) :
--       non nul -> autre non nul, et null -> non nul : auteur ou Vollzugriff ;
--       non nul -> null (vider : détruit la preuve à lui seul) : auteur, Vollzugriff,
--       ou une porte nommée : schreiben.verwaltung (Speicher freigeben, purge Art. 17,
--       Urlaubsvorlage : administrator, geschaeftsfuehrung, verwaltung), ou lohn.write
--       pour un fichier de paie (app_state_datei_urteil non nul : Lohnabrechnungen).
--   · Réécrire avec la MÊME valeur (reprise d'un envoi) passe.
--   · La session Mitarbeiter a déjà sa garde (trg_15_app_state_ma_eigene,
--     kv_dateien_ma_urteil) : elle n'est pas jugée ici une deuxième fois.
--   · Décision du lot : pas de clause « droit du domaine » (state:ln -> LN-Management) :
--     une preuve vérifiée ne change plus ; le LN-Management juge, il ne réécrit pas
--     le scan. Hypothèse la plus sûre, notée au RENDU.
-- AUTEUR : la table app_state_ma_dateiautor (key, profil) reçoit aussi les dépôts des
-- sessions bureau. Ses lecteurs actuels sont tous liés à une session MA et à son
-- auth.uid() : une ligne d'un profil bureau n'y change rien.
-- RESTE NOMMÉ : la cascade de suppression d'une Baustelle (baustelleCascade, branche
-- « speicher ») lancée par un profil sans porte échoue sur les pièces d'autrui ; elle le
-- dit (zweigFiel). Les pièces déposées AVANT cette migration par un profil bureau n'ont pas
-- d'auteur noté : seul Vollzugriff les réécrit (un renvoi du même contenu passe côté KV ;
-- côté bucket, une reprise « nachholen » d'une telle pièce est refusée, le KV reste la source).
--
-- Réversible :
--   drop trigger if exists trg_16_d4_datei_fremd on public.app_state;
--   drop trigger if exists trg_16_d4_datei_autor on public.app_state;
--   drop function if exists public.d4_datei_fremd_trg(), public.d4_datei_autor_trg();
--   rejouer kv_dateien_schreibbar de 20261030360100 l. 90-104 ;
--   drop function if exists public.kv_dateien_fremd_urteil(text), public.app_state_datei_leeren_erlaubt(text),
--     public.app_state_datei_umschreibbar(text);

create or replace function public.app_state_datei_umschreibbar(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if coalesce(public.app_state_grundschluessel(p_key), '') not like 'file:%' then return true; end if;
  -- hors session utilisateur (migrations, service_role, tâches serveur) : inchangé
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' or auth.uid() is null then
    return true;
  end if;
  if public.app_state_ma_sitzung() then return true; end if;           -- garde MA propre
  if public.authorize('sonder.vollzugriff') then return true; end if;
  return exists (select 1 from public.app_state_ma_dateiautor d
                  where d.key = p_key and d.profil = auth.uid());
end;
$$;
revoke all on function public.app_state_datei_umschreibbar(text) from public, anon;
grant execute on function public.app_state_datei_umschreibbar(text) to authenticated, service_role;
comment on function public.app_state_datei_umschreibbar(text) is
  'doku-d123 D-4 (07.11.2026) : un file:* existant ne se réécrit que par son auteur (app_state_ma_dateiautor) ou sonder.vollzugriff ; true hors file:, hors session utilisateur, et en session MA (garde trg_15).';

-- Vider une pièce existante : l'auteur, Vollzugriff, ou une porte nommée.
create or replace function public.app_state_datei_leeren_erlaubt(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if public.app_state_datei_umschreibbar(p_key) then return true; end if;
  if public.authorize('schreiben.verwaltung') then return true; end if;
  return public.authorize('lohn.write') and public.app_state_datei_urteil(p_key) is not null;
end;
$$;
revoke all on function public.app_state_datei_leeren_erlaubt(text) from public, anon;
grant execute on function public.app_state_datei_leeren_erlaubt(text) to authenticated, service_role;
comment on function public.app_state_datei_leeren_erlaubt(text) is
  'doku-d123 D-4 (07.11.2026) : vider (value -> null) un file:* existant : auteur, Vollzugriff, schreiben.verwaltung, ou lohn.write pour un fichier de paie.';

-- ① KV : les trois transitions d'une ligne existante.
create or replace function public.d4_datei_fremd_trg()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if new.value is not distinct from old.value then return new; end if;
  if new.value is null then
    if not public.app_state_datei_leeren_erlaubt(old.key) then
      raise exception 'D-4 : % ne se vide que par son auteur ou une porte nommée', old.key using errcode = '42501';
    end if;
  elsif not public.app_state_datei_umschreibbar(old.key) then
    raise exception 'D-4 : % ne se réécrit que par son auteur', old.key using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.d4_datei_fremd_trg() from public, anon, authenticated;

drop trigger if exists trg_16_d4_datei_fremd on public.app_state;
create trigger trg_16_d4_datei_fremd
  before update of value on public.app_state
  for each row
  when (old.key ~ '^(demo:)?file:')
  execute function public.d4_datei_fremd_trg();

-- ② l'auteur d'un dépôt neuf (toute session utilisateur ; la session MA l'est déjà par trg_15).
create or replace function public.d4_datei_autor_trg()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if auth.uid() is not null and new.value is not null then
    insert into public.app_state_ma_dateiautor (key, profil) values (new.key, auth.uid())
    on conflict (key) do nothing;
  end if;
  return null;
end;
$$;
revoke all on function public.d4_datei_autor_trg() from public, anon, authenticated;

drop trigger if exists trg_16_d4_datei_autor on public.app_state;
create trigger trg_16_d4_datei_autor
  after insert on public.app_state
  for each row
  when (new.key ~ '^(demo:)?file:')
  execute function public.d4_datei_autor_trg();

-- ③ bucket : la même règle pour l'objet (le contenu de l'objet ne se voit pas depuis la
-- policy : on juge sur la ligne KV). Objet sans ligne KV (dépôt neuf) : inchangé. Ligne
-- vidée (miroir de dateiEntfernen) : qui pouvait la vider. Sinon : auteur ou Vollzugriff.
create or replace function public.kv_dateien_fremd_urteil(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_da boolean;
begin
  if coalesce(public.app_state_grundschluessel(p_name), '') not like 'file:%' then return true; end if;
  select a.value is not null into v_da from public.app_state a where a.key = p_name;
  if not found then return true; end if;
  if not v_da then return public.app_state_datei_leeren_erlaubt(p_name); end if;
  return public.app_state_datei_umschreibbar(p_name);
end;
$$;
revoke all on function public.kv_dateien_fremd_urteil(text) from public, anon;
grant execute on function public.kv_dateien_fremd_urteil(text) to authenticated, service_role;

create or replace function public.kv_dateien_schreibbar(p_name text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(p_name ~ '^(demo:)?(file|foto):', false)
     and public.app_state_schreibbar(p_name)
     and public.kv_dateien_ma_urteil(p_name)
     and public.kv_dateien_fremd_urteil(p_name);
$$;
comment on function public.kv_dateien_schreibbar(text) is
  'W2 Stufe D : un objet du bucket kv-dateien s''écrit comme la clé app_state du même nom (app_state_schreibbar), et seulement pour file:/foto: ; R3.5.5 B1 : avec la règle du Mitarbeiter (kv_dateien_ma_urteil) ; doku-d123 D-4 : la pièce d''autrui ne se réécrit pas (kv_dateien_fremd_urteil).';
revoke all on function public.kv_dateien_schreibbar(text) from public, anon;
grant execute on function public.kv_dateien_schreibbar(text) to authenticated, service_role;
