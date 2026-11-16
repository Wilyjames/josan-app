-- =============================================================================
-- LAUF 4 · lohn-droits · L-D9 (audit paie 06.11.2026, volet reste R2, Bloquant)
-- Un file:doku-… archivé AVEC montants (Mitarbeiter-Chronik, Unternehmensbuch :
-- le Brutto de chacun) doit exiger lohn.betraege_lesen, quel que soit
-- l'abteilungId. B.doku (coord/doku-d123, D-2, 20261107115000, ACCEPTÉE) a déjà
-- fermé `betraege: true`. CE FICHIER PART DE SA DÉFINITION (recopiée telle
-- quelle) et n'ajoute que l'ancienne forme que l'audit nomme : une entrée
-- `mitarbeiter` ou `unternehmen` SANS le champ `betraege` (archives d'avant R33,
-- 27.10) est tenue pour « avec montants » — hypothèse la plus sûre (une Chronik
-- d'alors portait le Brutto, buecher/mitarbeiter.js:52). Une entrée
-- `betraege: false` ou `variante: ohneBetraege` reste ouverte.
-- Numéro APRÈS 20261107115000 : posée après, elle la remplace en entier.
-- ROLLBACK : rejouer 20261107115000 (coord/doku-d123).
-- =============================================================================
create or replace function public.app_state_datei_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_perm text;
  v_an   boolean;
  v_wert jsonb;
  v_text text;
  v_maid text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#lohndateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);
  -- Par ligne file: lue : on ne décode le JSON que si l'id y figure en texte.
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:lohn';
  v_wert := null;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
  end if;
  if jsonb_typeof(v_wert) = 'array' then
    select e ->> 'maId' into v_maid from jsonb_array_elements(v_wert) e
     where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id limit 1;
    if found then
      return public.app_state_lese_recht(v_perm)
          or (v_maid is not null and v_maid = any(public.app_state_eigene_ids()));
    end if;
  end if;
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:dokumentationen';
  v_wert := null;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
  end if;
  if jsonb_typeof(v_wert -> 'eintraege') = 'array' and exists (
       select 1 from jsonb_array_elements(v_wert -> 'eintraege') e
        where jsonb_typeof(e) = 'object' and e ->> 'dateiId' = v_id
          and (e ->> 'abteilungId' = 'lohn' or lower(coalesce(e ->> 'betraege', '')) = 'true'
               -- L-D9 (lohn-droits) : l'ancienne forme, d'avant le drapeau (R33 27.10), d'une
               -- Mitarbeiter-Chronik ou d'un Unternehmensbuch : on ne sait pas, on ferme
               or (e ->> 'abteilungId' in ('mitarbeiter', 'unternehmen') and not (e ? 'betraege')))
          and coalesce(e ->> 'variante', '') <> 'ohneBetraege') then
    return public.app_state_lese_recht(v_perm);
  end if;
  return null;
end;
$$;
revoke all on function public.app_state_datei_urteil(text) from public, anon;
grant execute on function public.app_state_datei_urteil(text) to authenticated, service_role;
comment on function public.app_state_datei_urteil(text) is
  'W4 27.10.2026 : un file: de paie (Lohnabrechnung nommee par state:lohn, PDF archive avec montants : betraege=true ou Abteilung lohn, hors variante ohneBetraege ; D-2 07.11.2026 ; L-D9 lohn-droits : Chronik/Unternehmensbuch sans drapeau betraege) : le droit de la ligne #lohndateien, ou le Mitarbeiter de sa propre Lohnabrechnung. NULL : pas un fichier de paie, ou ligne desarmee.';
