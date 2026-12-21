-- =============================================================================
-- 20261113433760 · H10 (train 42) — LES FAMILLES DE CLÉS app_state SONT RELEVÉES, JAMAIS SUPPRIMÉES.
-- A.mig, 14.11.2026 ; numéro réservé 09:01Z (PLAN-2 433460), ligne NUMEROS mise à jour avant le commit ;
-- feu CTRL 17:11Z, décision M4 17:09Z : INVENTAIRE SEUL.
-- SOURCE : modèle de la fenêtre PERF, bus travail/M4.perf/433760-MODELE-pour-A.mig.sql (jamais posé),
--   corps repris TEL QUEL, la ligne « grant execute … to service_role » comprise : d'abord RETIRÉE (0 GRANT),
--   puis REMISE sur décision M4 17:32Z (a), après mesure de la fenêtre PERF.
--   La mesure, pour que personne ne la retire une seconde fois pour la même raison : les droits par défaut ne
--   rattrapent RIEN ici. Sans ce grant, l'ACL de la fonction est {postgres=X/postgres} et service_role est
--   REFUSÉ (« permission denied for function kv_familien_befund_markieren ») ; avec, elle devient
--   {postgres=X/postgres,service_role=X/postgres}. Dans tout le dépôt, les « alter default privileges » sur
--   les fonctions ne font que RÉVOQUER (public, anon) : aucun n'accorde execute à service_role.
--   Les trois sœurs de la famille hygiène l'accordent toutes, dans cette même forme gardée : 150300
--   (aufbewahrung_inventar), 150310 (eventlog_kv_tage_archivieren), 150320 (speicher_befund_markieren).
--   public, anon et authenticated restent révoqués.
-- CONTRAT : banc PERF src/__tests__/perf-h10-1114/h10-kv-familien-befunde-pglite.test.js (m4/t42-h10-1114
--   @9489bf2f14, 11 cas ; + ⑪ « service_role est le seul rôle autorisé » sur m4/t42-h10-grant-1114 : 12 cas).
-- CONSTAT (kit PERF, prod 14.11 16:57Z) : app_state = 71 Mo pour 459 lignes, presque tout en TOAST ;
--   state:eventlog a déjà sa règle (150310) ; state:dokumente, backup:woche-ersetzen, file:, foto: n'en ont pas.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée d'app_state touchée ; 0 suppression) :
--   ⓐ archiv.kv_familien_befunde : une ligne par famille (« <préfixe>:<début jusqu'au premier _> ») ; cles,
--     octets, plus ancienne / plus récente, regel ('kv_tage_archiv' pour state:eventlog, sinon 'keine'),
--     erstmals/zuletzt_gesehen, vorhanden, entscheidung ('offen' | 'behalten' | 'loeschen_freigegeben', posée
--     À LA MAIN, jamais par l'inventaire), notiz. RLS activée, aucune policy ; rien pour public, anon, authenticated.
--     Table À PART et non archiv.aufbewahrung_register : aufbewahrung_inventar() (150300, cron du 3 du mois)
--     marque absent tout ce que SON passage n'a pas vu (banc PERF ⑦). Précédent : 150320 (speicher_befunde).
--   ⓑ public.kv_familien_befund_markieren(p_anwenden boolean default false) returns jsonb — fonction NEUVE,
--     security definer. À blanc (défaut) : compte seulement. Appliquée : upsert des familles vues, une famille
--     disparue passe à vorhanden = false (jamais retirée) ; entscheidung, notiz, erstmals_gesehen jamais touchées.
--     N'écrit jamais dans app_state ni dans storage.objects. Revoke public, anon, authenticated.
--   Le schéma archiv existe (150300) : « create schema if not exists » et les revoke sur le schéma répètent
--   150300 (aucun droit changé).
-- INTERRUPTEUR : aucun — rien n'est retiré à personne, rien n'est lu par l'app ; l'inventaire ne tourne que
--   si quelqu'un l'appelle (service_role / éditeur SQL). Aucun cron posé ici.
-- RÜCKWEG (0 suppression, 0 drop) : ne plus appeler la fonction. Pour la neutraliser :
--   revoke execute on function public.kv_familien_befund_markieren(boolean) from service_role;
--   La table reste (elle porte le relevé ; inerte sans appel).
-- ORDRE : après 150300 / 150320 (posées) ; aucun objet commun avec le reste du train 42.
-- BANC : src/__tests__/perf-h10-1114/h10-kv-familien-befunde-pglite.test.js (contrat PERF, repris tel quel).
-- =============================================================================
create schema if not exists archiv;
revoke all on schema archiv from public;
do $do$ begin execute 'revoke all on schema archiv from anon, authenticated';
exception when undefined_object then null; end $do$;

create table if not exists archiv.kv_familien_befunde (
  familie          text primary key,
  cles             bigint not null default 0,
  octets           bigint not null default 0,
  plus_ancienne    timestamptz,
  plus_recente     timestamptz,
  regel            text not null default 'keine',
  erstmals_gesehen timestamptz not null default now(),
  zuletzt_gesehen  timestamptz not null default now(),
  vorhanden        boolean not null default true,
  entscheidung     text not null default 'offen'
                   check (entscheidung in ('offen', 'behalten', 'loeschen_freigegeben')),
  notiz            text
);
alter table archiv.kv_familien_befunde enable row level security;
revoke all on archiv.kv_familien_befunde from public;
do $do$ begin execute 'revoke all on archiv.kv_familien_befunde from anon, authenticated';
exception when undefined_object then null; end $do$;
comment on table archiv.kv_familien_befunde is
  'H10 : familles de clés app_state. Aucune suppression. entscheidung est posée à la main, jamais par l''inventaire.';

create or replace function public.kv_familien_befund_markieren(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_jetzt timestamptz := now();
  r record; v_gesehen text[] := '{}'; v_n int := 0; v_octets bigint := 0;
begin
  for r in
    select split_part(key, ':', 1) || ':' || split_part(split_part(key, ':', 2), '_', 1) as familie,
           count(*)::bigint as cles, sum(octet_length(value))::bigint as octets,
           min(updated_at) as plus_ancienne, max(updated_at) as plus_recente
      from public.app_state group by 1
  loop
    v_n := v_n + 1; v_octets := v_octets + coalesce(r.octets, 0);
    v_gesehen := v_gesehen || r.familie::text;
    if p_anwenden then
      insert into archiv.kv_familien_befunde as a
        (familie, cles, octets, plus_ancienne, plus_recente, regel, zuletzt_gesehen, vorhanden)
      values (r.familie, r.cles, coalesce(r.octets, 0), r.plus_ancienne, r.plus_recente,
              case when r.familie like 'state:eventlog%' then 'kv_tage_archiv' else 'keine' end,
              v_jetzt, true)
      on conflict (familie) do update set
        cles = excluded.cles, octets = excluded.octets,
        plus_ancienne = excluded.plus_ancienne, plus_recente = excluded.plus_recente,
        regel = excluded.regel, zuletzt_gesehen = excluded.zuletzt_gesehen, vorhanden = true;
      -- entscheidung, notiz, erstmals_gesehen : jamais touchées.
    end if;
  end loop;
  if p_anwenden then
    update archiv.kv_familien_befunde set vorhanden = false, zuletzt_gesehen = zuletzt_gesehen
     where vorhanden and not (familie = any (v_gesehen));
  end if;
  return jsonb_build_object('familien', v_n, 'octets', v_octets, 'angewendet', p_anwenden);
end $$;
revoke all on function public.kv_familien_befund_markieren(boolean) from public;
do $do$ begin execute 'revoke all on function public.kv_familien_befund_markieren(boolean) from anon, authenticated';
  execute 'grant execute on function public.kv_familien_befund_markieren(boolean) to service_role';   -- décision M4 17:32Z (a) : comme 150300 / 150310 / 150320
exception when undefined_object then null; end $do$;
