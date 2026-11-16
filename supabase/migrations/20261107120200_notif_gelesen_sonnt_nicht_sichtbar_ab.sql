-- ============================================================================
--  20261107120200_notif_gelesen_sonnt_nicht_sichtbar_ab.sql — LAUF 4, lot notif-mineurs
--  ÉCRITE, JAMAIS POSÉE (pose = coordination). À poser APRÈS 20261107120000.
--
--  RÉPARE UNE RÉGRESSION DE 20261107120000. Écrite sur la définition de
--  20261022223000, la 120000 redéfinissait `push_faellige_beanspruchen` SANS
--  ce que 20261106140000 (dispoteam_erinnerung_sichtbar_ab) y avait mis :
--  une cloche planifiée (sichtbar_ab dans le futur) était prise tout de suite,
--  et le délai de 6 heures repartait de created_at. Bancs qui l'ont vu :
--  rappels-push-integration-pglite, dispoteam-erinnerung-sichtbar-ab-pglite.
--
--  Cette définition = celle de 120000 (lu/accusé/refusé ne sonne plus, sauf
--  kritisch lu non accusé ; erledigt_vor_push ; pièces génériques) PLUS les
--  trois conditions de 140000 :
--   · la prise exige `sichtbar_ab is null or sichtbar_ab <= now()` ;
--   · les 6 heures comptent depuis coalesce(sichtbar_ab, created_at) (prise et verfallen) ;
--   · l'ordre suit coalesce(sichtbar_ab, created_at).
--  Signature, droits (service_role seul) et colonnes rendues : inchangés.
--  Retour : rejouer la définition de 20261107120000 puis celle de 20261106140000.
-- ============================================================================

create or replace function public.push_faellige_beanspruchen(p_limit int default 100)
returns table (
  id uuid, empfaenger_id uuid, typ text, prioritaet text, titel text, inhalt text,
  quelle_id text, stand timestamptz, rest uuid[], nur_abo uuid
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  -- ABW-PUSH-ZUSTELLUNG-01 / X05 MISSING REASON — AVANT DE RECLAMER, DIRE CE
  -- QU ON NE RECLAMERA JAMAIS. Les conditions du `where` ci-dessous ecartent
  -- trois familles d avis en silence : sans empfaenger_id (les deux
  -- deversements du magasin en ecrivent), passe six heures, et sans appareil.
  -- Ils restaient push_gesendet_am NUL et push_ergebnis NUL — c est-a-dire
  -- « a pousser », pour toujours, sans motif.
  --
  -- CE BLOC N AJOUTE QUE DE LA PAROLE : `push_ergebnis` n apparait dans AUCUNE
  -- condition de reclamation, donc rien ne change de ce qui part ou ne part
  -- pas. `push_gesendet_am` reste intouche : la ligne ne se fait pas passer
  -- pour envoyee. Et le garde `push_ergebnis is null` fait que chaque ligne
  -- n est motivee qu une fois.
  --
  -- « verfallen_ohne_geraet » se distingue de « verfallen » a dessein : le
  -- premier est un probleme d INSCRIPTION de l appareil, le second un echec de
  -- LIVRAISON. Les confondre renverrait au mauvais maillon.
  -- notif-bout-en-bout P3 (06.11.2026) : CE QUI EST DÉJÀ RÉGLÉ DANS L'APP
  -- (lu, accusé ou refusé) ne part plus au téléphone. Le motif est dit, la
  -- ligne ne se fait pas passer pour envoyée (push_gesendet_am reste nul).
  -- Une réémission CHANGÉE remet gelesen_am et push_ergebnis à nul
  -- (glocke_senden, on conflict) : elle repart normalement.
  update public.notifications n
     set push_ergebnis = 'erledigt_vor_push'
   where n.push_gesendet_am is null
     and n.push_ergebnis is null
     and n.zurueckgezogen_am is null
     and ((n.gelesen_am is not null and n.prioritaet::text <> 'kritisch')
          or n.bestaetigt_am is not null or n.abgelehnt_am is not null);

  update public.notifications n
     set push_ergebnis = case
           when n.empfaenger_id is null then 'kein_empfaenger'
           when not exists (select 1 from public.push_subscriptions s
                             where s.profile_id = n.empfaenger_id) then 'verfallen_ohne_geraet'
           else 'verfallen' end
   where n.push_gesendet_am is null
     and n.push_ergebnis is null
     and n.zurueckgezogen_am is null
     and (n.empfaenger_id is null or coalesce(n.sichtbar_ab, n.created_at) <= now() - interval '6 hours');

  return query
  with k as (
    select n.id
      from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and (n.gelesen_am is null or n.prioritaet::text = 'kritisch')
       and n.bestaetigt_am is null
       and n.abgelehnt_am is null
       and n.zurueckgezogen_am is null
       and (n.sichtbar_ab is null or n.sichtbar_ab <= now())
       and coalesce(n.sichtbar_ab, n.created_at) > now() - interval '6 hours'
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id)
     order by coalesce(n.sichtbar_ab, n.created_at)
     limit greatest(1, least(coalesce(p_limit, 100), 200))
     for update of n skip locked
  )
  update public.notifications n
     set push_beansprucht_bis = now() + interval '3 minutes'
    from k
   where n.id = k.id
  -- droits-fuites (06.11, règle C/B) : le masque médical (glocke_med_verdeckt,
  -- 20261106120500) se juge à la LECTURE, par session ; la prise tourne en
  -- service_role et ne peut pas le juger pour le destinataire. Une cloche de
  -- PIÈCE ne sort donc jamais en clair au téléphone : titre et texte
  -- génériques, le détail se lit dans l'app, derrière le masque. Le critère
  -- est le MIROIR EXACT de public.glocke_ist_stueck (120500), recopié ici
  -- parce que cette migration doit aussi tourner sans elle.
  returning n.id, n.empfaenger_id, n.typ, n.prioritaet::text,
            case when coalesce(n.typ, '') in ('dokument_ablauf', 'dokument_geloescht', 'dokument_unklar', 'dokument_ungueltig', 'dokument_angefordert', 'dokument_wiederhergestellt')
                   or coalesce(n.quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):'
                   or coalesce(n.quelle_id, '') like 'dokument-zurueck-%'
                 then 'Dokument-Hinweis' else n.titel end,
            case when coalesce(n.typ, '') in ('dokument_ablauf', 'dokument_geloescht', 'dokument_unklar', 'dokument_ungueltig', 'dokument_angefordert', 'dokument_wiederhergestellt')
                   or coalesce(n.quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):'
                   or coalesce(n.quelle_id, '') like 'dokument-zurueck-%'
                 then 'Details in der App.' else n.text end,
            n.quelle_id,
            n.created_at, n.push_rest,
            case when n.typ = 'push_probe' then (n.ziel ->> 'nur_abo')::uuid end;
end $$;

revoke execute on function public.push_faellige_beanspruchen(int) from public, anon, authenticated;
grant execute on function public.push_faellige_beanspruchen(int) to service_role;
