-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 6 — state:dispoprofiles : sans le droit de
-- l'annuaire, on n'écrit que SA fiche. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- La RLS d'écriture de la clé exige config.write | rechte.write |
-- schreiben.buero | schreiben.verwaltung (app_state_schreibmatrix_ergaenzung,
-- S1 20261103180000). Mais app_state_eigen_schreiben (SECURITY DEFINER) sert la
-- clé « ganz » à tout compte qui porte dispo.kollegen_lesen — pour que chacun
-- tienne SA fiche (téléphone, anniversaire) — et, faute de ligne dans la
-- matrice d'écriture, ne juge rien d'autre. Mesuré (banc l6) : un Einsatzleiter
-- réécrit le nom et le rôle affichés d'un collègue, ajoute ou retire une fiche.
-- (Aucun droit n'en découle : les droits viennent de profiles.)
--
-- Correction : un déclencheur BEFORE UPDATE sur app_state, borné par WHEN à
-- cette seule clé (aucun coût pour les autres). Pour une session connectée qui
-- n'a AUCUN des droits de la ligne Ergänzung : toute fiche qui n'est pas la
-- sienne (clé = son e-mail, comme dispo_status_setzen) doit rester identique —
-- ni changée, ni ajoutée, ni retirée. Sa propre fiche reste libre. Le serveur
-- (aucun utilisateur) et les porteurs du droit ne sont pas jugés.
--
-- INTERRUPTEUR read_from.dispoprofile_fremd_fest = 'ein' (absent = AUS = le
-- comportement d'aujourd'hui, mot pour mot) : un écran pourrait aujourd'hui
-- renvoyer l'annuaire entier avec une fiche d'autrui retouchée sans le savoir
-- (copie locale ancienne). Décision du propriétaire. Runbook :
-- docs/schalter/lot-l-sicherheit.md.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_dispoprofile_fremd_fest()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := auth.uid();
  v_mail  text;
  v_recht text;
  v_alt   jsonb;
  v_neu   jsonb;
  v_k     text;
begin
  if v_uid is null then return new; end if;                       -- le serveur
  if coalesce((select c.value ->> 'dispoprofile_fremd_fest' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then
    return new;                                                    -- AUS
  end if;
  if new.value is not distinct from old.value then return new; end if;
  select e.recht into v_recht from public.app_state_schreibmatrix_ergaenzung e
   where e.muster = 'state:dispoprofiles';
  if v_recht is null or public.app_state_lese_recht(v_recht) then return new; end if;
  begin
    v_alt := coalesce(nullif(btrim(old.value), ''), '{}')::jsonb;
    v_neu := coalesce(nullif(btrim(new.value), ''), '{}')::jsonb;
  exception when others then
    return new;                                                    -- forme inattendue : les autres gardes jugent
  end;
  if jsonb_typeof(v_alt) <> 'object' or jsonb_typeof(v_neu) <> 'object' then return new; end if;
  select lower(btrim(p.email)) into v_mail from public.profiles p where p.id = v_uid;
  for v_k in
    select k from (select jsonb_object_keys(v_alt) as k union select jsonb_object_keys(v_neu)) s
     where (v_alt -> k) is distinct from (v_neu -> k)
  loop
    if v_mail is null or lower(btrim(v_k)) <> v_mail then
      raise exception 'Keine Berechtigung — im Verzeichnis der Disposition ändert jedes Konto nur den eigenen Eintrag'
        using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.app_state_dispoprofile_fremd_fest() from public, anon, authenticated;

drop trigger if exists trg_16_dispoprofile_fremd_fest on public.app_state;
create trigger trg_16_dispoprofile_fremd_fest before update on public.app_state
  for each row when (new.key = 'state:dispoprofiles')
  execute function public.app_state_dispoprofile_fremd_fest();

-- La sonde des Dokumente rejoue les gardes BEFORE UPDATE de app_state : on la réaligne
-- (motif de la maison, 20261109110200). Sans ce geste, dokumente_probe_paritaet() nomme
-- trg_16_dispoprofile_fremd_fest dans « fehlt » (banc lauf4/wache-sonden-t26 ③).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
