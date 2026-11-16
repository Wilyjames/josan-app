-- ============================================================================
--  20261107120000_notif_gelesen_sonnt_nicht.sql — LAUF 4, lot notif-bout-en-bout (P3)
--  ÉCRITE, JAMAIS POSÉE (pose = coordination).
--
--  UN AVIS DÉJÀ LU DANS L'APP NE SONNE PLUS SUR LE TÉLÉPHONE.
--  `push_faellige_beanspruchen` (dernière définition : 20261022223000) prenait
--  tout avis non encore poussé, sans regarder s'il avait été lu, accusé ou
--  refusé entre-temps. Le salarié lisait l'avis dans l'app ouverte et le
--  téléphone vibrait quand même à la minute suivante — ou jusqu'à six heures
--  plus tard, sur reprise d'un appareil injoignable.
--
--  Changement : trois choses (③ ajouté le 06.11, règle droits-fuites).
--   ① la prise exige gelesen_am, bestaetigt_am et abgelehnt_am nuls — sauf
--      pour un `kritisch` : là, LIRE ne vaut pas accuser (§5, accusé
--      obligatoire ; sw.js requireInteraction). Seuls l'accusé ou le refus
--      l'éteignent (réserve 2 de C.aud-notif, 06.11) ;
--   ② un avis réglé avant d'être poussé reçoit push_ergebnis
--      'erledigt_vor_push' (parole seule : push_gesendet_am reste nul) ;
--   ③ une cloche de PIÈCE (miroir de glocke_ist_stueck) part au téléphone
--      avec un titre et un texte génériques — jamais le détail médical.
--   ④ (B.t25, union train 25) : la définition part de 20261106140000
--      (dispoteam, sichtbar_ab, DÉJÀ EN PROD) et non plus de 20261022223000 :
--      une Erinnerung planifiée ne part pas avant `sichtbar_ab`, et les six
--      heures comptent depuis coalesce(sichtbar_ab, created_at).
--  Signature, droits (service_role seul) et colonnes rendues : inchangés.
--  Retour : rejouer la définition de 20261106140000 (sichtbar_ab).
--  Banc : src/__tests__/notif-bout-en-bout/p3-gelesen-sonnt-nicht-pglite.test.js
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
     and (n.empfaenger_id is null or coalesce(n.sichtbar_ab, n.created_at) <= now() - interval '6 hours');   -- 20261106140000 ④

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
       and (n.sichtbar_ab is null or n.sichtbar_ab <= now())              -- 20261106140000 ④ : pas avant son heure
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
