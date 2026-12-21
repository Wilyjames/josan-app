-- =============================================================================
-- 20261129950000 · HOTFIX 29.11.2026 (Bestätigung, propriétaire) — conf2_vorbei_garde :
--   ① UNE SCHICHT DÉCALÉE PLUS TARD SE RECONFIRME JUSQU'À SA NOUVELLE FIN ;
--   ② « PLAN SENDEN » D'ABORD, AUSSI AU SERVEUR.
-- =============================================================================
-- CONSTAT (prod, lecture seule, 29.11.2026) : trg_15y_conf2_vorbei juge la fin d'une Schicht par
--   least(fin du plan, fin du snap NEUF, fin du snap ANCIEN). Quand la Dispo décale une Schicht plus
--   tard le même jour (07:00-15:00 → 15:00-23:00), la confirmation passe « geändert »/« offen »
--   (statusFuer) et le Mitarbeiter doit répondre à nouveau ; après 15:00 (ancienne fin) et avant
--   23:00 (nouvelle fin), la porte prend la fin de l'ANCIENNE réponse et refuse
--   (42501 « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung. ») une réponse
--   que le client (selbstAntwortErlaubt, fin du plan) autorise : bouton actif, porte fermée.
-- RÈGLE : si la réponse neuve porte la fin EXACTE du plan courant (le snap = la version du plan),
--   le plan seul juge. Tout autre cas (snap ≠ plan, effacement, plan illisible) : le corps d'avant,
--   octet pour octet. Un snap forgé plus tard que le plan ne passe pas (≠ plan → least d'avant).
-- ② (même fonction) « PLAN SENDEN » D'ABORD, AUSSI AU SERVEUR. Le client refuse toute réponse tant que la
--   semaine n'a pas été envoyée au Mitarbeiter (state:wa) ; au serveur, ce juge n'existait que sur le chemin
--   RPC (woche_bestaetigen / trg_05_status_richter sur zuweisungen), que l'app n'emprunte pas
--   (dualSchreiben() = faux : seul state:conf2 s'écrit). Une réponse d'un client périmé ou rejouée par la
--   file passait donc. La règle : une entrée NEUVE ou CHANGÉE d'une session Mitarbeiter exige que la semaine
--   lui soit visible au sens B6 (app_state_b6_woche_sichtbar — semaine envoyée à son nom, ou entièrement
--   passée, cette dernière restant fermée par la règle « vorbei »). Sous read_from["ma:schichten_nur_versendet"]
--   absent ou ≠ "an" : aucun changement. La Disposition (procuration) n'est pas concernée.
-- PORTÉE : la seule fonction conf2_vorbei_garde (déclencheur trg_15y_conf2_vorbei inchangé). Aucune
--   donnée, aucune table, aucun déclencheur, aucun interrupteur ; Plansperre et envoi non touchés.
-- ORIGINE : 20261122200000_hf_homonym_server_lesen_recale.sql (corps relu en prod le 29.11, identique).
-- ROLLBACK : reposer le corps de 20261122200000 (bloc ② « conf2_vorbei_garde »).
-- BANC : src/__tests__/hf-bestaetigung-1129/vorbei-neue-fassung-pglite.test.js (rouge avant, vert après).
-- =============================================================================
CREATE OR REPLACE FUNCTION public.conf2_vorbei_garde()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alt  jsonb;
  v_neu  jsonb;
  v_conf jsonb;
  r      record;
  v_t    timestamptz;
  v_ende timestamptz;
  v_lt   text;
  v_snap timestamptz;
  v_nend timestamptz;   -- HF 29.11
  v_mat  boolean;
  v_lk   text;      -- HF 19.11 (homonym-server)
  v_tag  text;
  v_mid  text;
  v_mnk  text;
  v_akte boolean := false;
begin
  if new.key is distinct from 'state:conf2' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  begin
    v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
                           else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
  exception when others then v_alt := '{}'::jsonb;
  end;
  if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
  if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  v_neu := public.app_state_ma_karte_norm(v_neu);
  v_alt := public.app_state_ma_karte_norm(v_alt);

  for r in
    with n as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_neu) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    ), a as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_alt) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    )
    select coalesce(n.wk, a.wk) wk, coalesce(n.sk, a.sk) sk,
           case when n.sv = 'null'::jsonb then null else n.sv end nv,
           case when a.sv = 'null'::jsonb then null else a.sv end av
      from n full join a on a.wk = n.wk and a.sk = n.sk
     where n.sv is distinct from a.sv
  loop
    -- Ce qui compte : tout sauf `quelle`, et `ts` seulement s'il RECULE (un ts
    -- reculé ferait gagner la v1 dans torBestaetigt ; avancé, il ne paie rien).
    continue when jsonb_typeof(r.nv) = 'object' and jsonb_typeof(r.av) = 'object'
      and (r.nv - 'ts' - 'quelle') = (r.av - 'ts' - 'quelle')
      and coalesce(r.nv ->> 'ts', '') >= coalesce(r.av ->> 'ts', '');
    -- c. après la fin de la Schicht, le MA ne change plus son entrée.
    --    Fin : la plus tôt du plan et des snaps ; sans plan lisible : le snap,
    --    sinon le jour tiré du tag (sans plan, la semaine ne paie personne).
    v_snap := least(public.conf2_schicht_ende(case when jsonb_typeof(r.nv) = 'object' then r.nv -> 'snap' end),
                    public.conf2_schicht_ende(case when jsonb_typeof(r.av) = 'object' then r.av -> 'snap' end));
    v_ende := public.conf2_schicht_ende_plan(r.wk, r.sk, 'plan');
    -- HF 29.11.2026 : la réponse qui porte EXACTEMENT la version courante du plan (même fin) se juge
    --  au plan seul — la fin de l'ANCIENNE version (r.av, Schicht décalée plus tard par la Dispo) ne
    --  ferme pas la nouvelle. Snap neuf ≠ plan (écran périmé, snap forgé) : le juge d'avant, inchangé.
    v_nend := public.conf2_schicht_ende(case when jsonb_typeof(r.nv) = 'object' then r.nv -> 'snap' end);
    v_ende := case when v_ende is not null and v_nend is not null and v_nend = v_ende then v_ende
                   when v_ende is not null then least(v_ende, v_snap)
                   else coalesce(v_snap, public.conf2_schicht_ende_plan(r.wk, r.sk, 'tag')) end;
    if v_ende is not null then
      if r.nv is null then
        v_t := now();
      else
        begin
          v_t := least(greatest(coalesce((r.nv ->> 'ts')::timestamptz, now()), now() - interval '24 hours'), now());
        exception when others then v_t := now();
        end;
      end if;
      if v_ende < v_t then
        v_mat := false;
        -- la matérialisation de la v1 déjà en base (materialisiereLegacy)
        if r.av is null and not (v_alt ? r.wk) and jsonb_typeof(r.nv) = 'object' and r.nv ->> 'st' = 'bestaetigt' then
          if v_conf is null then
            begin
              v_conf := public.app_state_ma_karte_norm(coalesce(
                (select s.value from public.app_state s where s.key = 'state:conf'), '{}')::jsonb);
            exception when others then v_conf := '{}'::jsonb;
            end;
            if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
          end if;
          -- HF 19.11 (homonym-server) : sous A22, l'entrée conf2 « <tag>_<maId> » matérialise la v1 écrite
          --  sous le nom (client : legacyV1 → eintragLesen). L'identité est celle de la SESSION
          --  (app_state_ma_akte), jamais le nom porté par l'entrée. AUS, ou clé par le nom : conf[r.wk].
          v_lk := r.wk;
          if strpos(r.wk, '_') > 1 and coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' then
            if not v_akte then
              select a.ma_id, a.ma_name into v_mid, v_mnk from public.app_state_ma_akte() a;
              v_akte := true;
            end if;
            v_tag := left(r.wk, strpos(r.wk, '_') - 1);
            if r.wk is distinct from v_tag || '_' || v_mnk then
              v_lk := coalesce(public.a22_wochen_eintrag_schluessel(v_conf, v_tag,
                        coalesce(v_mnk, substr(r.wk, strpos(r.wk, '_') + 1)), v_mid), r.wk);
            end if;
          end if;
          v_lt := case when jsonb_typeof(v_conf -> v_lk) = 'string' then v_conf ->> v_lk end;
          v_mat := coalesce(v_lt, '') <> '' and split_part(v_lt, '|', 1) <> ''
                   and split_part(v_lt, '|', 1) = coalesce(r.nv ->> 'ts', '');
        end if;
        if not v_mat then
          raise exception 'Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.'
            using errcode = '42501', detail = r.wk || ' / ' || r.sk;
        end if;
      end if;
    end if;
    if jsonb_typeof(r.nv) = 'object' then
      -- a. la procuration n'est pas au MA
      if (r.nv ? 'stellvertretend' and r.nv -> 'stellvertretend' not in ('false'::jsonb, 'null'::jsonb, '""'::jsonb, '0'::jsonb))
         or btrim(coalesce(r.nv ->> 'erfasst_von', '')) <> '' then
        raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung trägt nur die Einsatzleitung ein.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
      -- d. HF 29.11.2026 : « Plan senden » d'abord. Le client ferme la réponse tant que la semaine ne lui
      --    a pas été envoyée (SPERRE.plan, MaPlan.antworte) ; le serveur ne le disait que sur le chemin
      --    RPC (woche_bestaetigen / zuweisungen), éteint. Même juge que la visibilité B6
      --    (app_state_b6_woche_sichtbar, sous read_from["ma:schichten_nur_versendet"] ; AUS : rien ne change).
      if not v_akte then
        select a.ma_id, a.ma_name into v_mid, v_mnk from public.app_state_ma_akte() a;
        v_akte := true;
      end if;
      if strpos(r.wk, '_') > 1
         and not public.app_state_b6_woche_sichtbar('plan:week:' || left(r.wk, strpos(r.wk, '_') - 1), v_mnk) then
        raise exception 'Noch nicht freigegeben — du kannst bestätigen, sobald die Einsatzplanung dir den Plan geschickt hat.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
      -- b. un refus porte son motif
      if r.nv ->> 'st' = 'abgelehnt' and btrim(coalesce(r.nv ->> 'grund', '')) = '' then
        raise exception 'Keine Berechtigung — Ablehnungsgrund ist Pflicht.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
    end if;
  end loop;
  return new;
end;
$function$;
revoke all on function public.conf2_vorbei_garde() from public, anon, authenticated;
