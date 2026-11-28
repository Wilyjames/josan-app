-- =============================================================================
-- AUDIT LOT LOHN 28.11.2026 — LE RENOMMAGE D'UN MITARBEITER BUTE SUR CINQ GARDES DE PAIE.
-- PORTE NEUVE read_from["lohn:umbenennen_empreinte_1128"] = "an", STANDARD AUS.
-- =============================================================================
-- CONSTAT (banc src/__tests__/app-audit-lohn-1128/umbenennen-mois-clos-pglite.test.js, données inventées) :
--  mitarbeiter_umbenennen (Verwaltung, schreiben.verwaltung) écrit en UNE transaction les magasins à nom
--  (conf2, durchfuehrung, zeitbefunde, lohnfreigabe… par RECOPIE sous le nom neuf ; state:antraege en
--  remplaçant `name`). La maison tient le renommage pour un écrivain LÉGITIME d'un mois clos
--  (20261111429820 : « QUI ÉCRIT LÉGITIMEMENT DANS UN MOIS CLOS : le renommage » ; banc zero-mois-clos-1111) :
--  il ne change aucune paie. Mais cinq gardes plus récentes ne le reconnaissent pas ; chacune, sous SON
--  interrupteur, refuse tout le renommage (42501, transaction annulée) dès que l'homme a :
--   · une absence genehmigt d'un mois clos — lohn_monat_antraege_garde (lohn:monat_zu_antraege_1118) ;
--   · une Bestätigung / Durchführung d'un mois clos — lohn_monat_conf2_ds_garde (lohn:monat_zu_conf2_durchfuehrung_1118) ;
--   · une Lohnfreigabe ancienne clefée par nom d'un mois clos — lohn_freigabe_monat_garde (lohn:freigabe_monat_garde) ;
--   · un décompte du Lohn-Manager (n'importe quel mois) — zeitbefund_abrechnung_nur_lohn_garde (lohn:abrechnung_nur_lohn).
--  Interrupteur allumé, un Mitarbeiter qui a une histoire ne peut plus être renommé : circuit bloqué.
--
-- LE GESTE (même moule que ba-09, 20261112418520, « josan.umbenennen_warueck ») :
--  · mitarbeiter_umbenennen (GREFFE sur pg_get_functiondef, rien d'autre ne change) : juste avant SES deux
--    écritures de magasin (boucle ① des cartes à nom, ② state:antraege), il pose en LOCAL l'empreinte md5 de
--    la valeur qu'il a calculée (`josan.umbenennen_lohn`) et l'efface juste après (après le contrôle PT409) ;
--  · les cinq gardes (GREFFE, une ligne) : porte EIN et empreinte égale à md5(new.value) → la ligne passe ;
--    sinon le jugement d'hier, au caractère près.
--  Un PATCH du client n'a pas d'empreinte (aucune RPC n'expose set_config) : refusé comme hier. Un compte sans
--  schreiben.verwaltung est refusé par mitarbeiter_umbenennen dès l'entrée, comme hier.
--  Aucune règle de paie touchée, aucun droit élargi, aucune donnée, aucun DELETE, aucun déclencheur ajouté.
-- PORTE AUS (standard) : lohn_umbenennen_empreinte_passt() rend faux → les gardes jugent comme hier ; la RPC
--  pose une empreinte que personne ne lit.
-- GREFFES : motif exact, une seule occurrence, sinon P0001 et rien n'est changé ; marque /* 20261128250000 */
--  déjà présente → sautée ; fonction absente → notice. create or replace garde attributs et droits.
-- REJOUABLE. ROLLBACK : porte AUS (suffit) ; en entier : greffes inverses (retirer les lignes marquées
--  /* 20261128250000 */), puis drop function public.lohn_umbenennen_empreinte_passt(text),
--  public.lohn_umbenennen_empreinte_an().
-- =============================================================================

create or replace function public.lohn_umbenennen_empreinte_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:umbenennen_empreinte_1128' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_umbenennen_empreinte_an() from public, anon;
grant execute on function public.lohn_umbenennen_empreinte_an() to authenticated, service_role;
comment on function public.lohn_umbenennen_empreinte_an() is
  '20261128250000 : porte read_from["lohn:umbenennen_empreinte_1128"] = "an" (AUS par défaut) — les gardes de paie reconnaissent l''écriture de mitarbeiter_umbenennen à son empreinte.';

create or replace function public.lohn_umbenennen_empreinte_passt(p_wert text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.lohn_umbenennen_empreinte_an()
     and nullif(current_setting('josan.umbenennen_lohn', true), '') is not null
     and nullif(current_setting('josan.umbenennen_lohn', true), '') is not distinct from md5(p_wert);
$$;
revoke all on function public.lohn_umbenennen_empreinte_passt(text) from public, anon, authenticated;
grant execute on function public.lohn_umbenennen_empreinte_passt(text) to service_role;
comment on function public.lohn_umbenennen_empreinte_passt(text) is
  '20261128250000 : vrai si la porte est EIN et que la valeur écrite est EXACTEMENT celle que mitarbeiter_umbenennen a calculée (empreinte locale josan.umbenennen_lohn).';

do $greffe$
declare
  v_marke constant text := '/* 20261128250000 */';
  g record;
  v_def text;
  v_n int;
begin
  for g in select * from (values
      -- la RPC : boucle ① (cartes à nom)
      ('public.mitarbeiter_umbenennen(text, text, text)',
       E'      update public.app_state\n         set value = (v_erg -> ''karte'')::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()\n       where key = s.key and version is not distinct from v_row.version;\n      if not found then\n        raise exception ''Umbenennung abgebrochen — % wurde inzwischen geändert, bitte neu laden'', s.key\n          using errcode = ''PT409'';\n      end if;\n',
       E'      perform set_config(''josan.umbenennen_lohn'', md5((v_erg -> ''karte'')::text), true);   /* 20261128250000 */\n      update public.app_state\n         set value = (v_erg -> ''karte'')::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()\n       where key = s.key and version is not distinct from v_row.version;\n      if not found then\n        raise exception ''Umbenennung abgebrochen — % wurde inzwischen geändert, bitte neu laden'', s.key\n          using errcode = ''PT409'';\n      end if;\n      perform set_config(''josan.umbenennen_lohn'', '''', true);   /* 20261128250000 */\n'),
      -- la RPC : ② state:antraege
      ('public.mitarbeiter_umbenennen(text, text, text)',
       E'        update public.app_state set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()\n         where key = ''state:antraege'' and version is not distinct from v_row.version;\n',
       E'        perform set_config(''josan.umbenennen_lohn'', md5(v_liste::text), true);   /* 20261128250000 */\n        update public.app_state set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()\n         where key = ''state:antraege'' and version is not distinct from v_row.version;\n        perform set_config(''josan.umbenennen_lohn'', '''', true);   /* 20261128250000 */\n'),
      ('public.lohn_monat_antraege_garde()',
       E'  if not public.lohn_monat_zu_antraege_an() then return new; end if;\n',
       E'  if not public.lohn_monat_zu_antraege_an() then return new; end if;\n  if public.lohn_umbenennen_empreinte_passt(new.value) then return new; end if;   /* 20261128250000 */\n'),
      ('public.lohn_monat_conf2_ds_garde()',
       E'  if not public.lohn_monat_zu_conf2_ds_an() then return new; end if;\n',
       E'  if not public.lohn_monat_zu_conf2_ds_an() then return new; end if;\n  if public.lohn_umbenennen_empreinte_passt(new.value) then return new; end if;   /* 20261128250000 */\n'),
      ('public.lohn_freigabe_monat_garde()',
       E'  if not public.lohn_freigabe_monat_garde_an() then return new; end if;\n',
       E'  if not public.lohn_freigabe_monat_garde_an() then return new; end if;\n  if public.lohn_umbenennen_empreinte_passt(new.value) then return new; end if;   /* 20261128250000 */\n'),
      ('public.zeitbefund_abrechnung_nur_lohn_garde()',
       E'  if not public.lohn_abrechnung_nur_lohn_an() then return new; end if;\n',
       E'  if not public.lohn_abrechnung_nur_lohn_an() then return new; end if;\n  if public.lohn_umbenennen_empreinte_passt(new.value) then return new; end if;   /* 20261128250000 */\n')
    ) as t(fn, alt, neu) loop
    if to_regprocedure(g.fn) is null then
      raise notice '20261128250000 : % absente — greffe sautée', g.fn;
      continue;
    end if;
    v_def := pg_get_functiondef(to_regprocedure(g.fn));
    if strpos(v_def, g.neu) > 0 then continue; end if;   -- déjà greffée (rejeu)
    v_n := (length(v_def) - length(replace(v_def, g.alt, ''))) / length(g.alt);
    if v_n <> 1 then
      raise exception '20261128250000 : motif de % trouvé % fois (attendu 1) — rien n''est changé', g.fn, v_n
        using errcode = 'P0001';
    end if;
    execute replace(v_def, g.alt, g.neu);
  end loop;
  if strpos(pg_get_functiondef(to_regprocedure('public.mitarbeiter_umbenennen(text, text, text)')), v_marke) = 0
     and to_regprocedure('public.mitarbeiter_umbenennen(text, text, text)') is not null then
    raise exception '20261128250000 : mitarbeiter_umbenennen non greffée' using errcode = 'P0001';
  end if;
end
$greffe$;

do $angleichen$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$angleichen$;
