-- =============================================================================
-- 20261208030000 · M3 glocke-push 1208 — LE TÉLÉPHONE DE LA GF, DU TEAMLEITER ET DE L'ADMINISTRATOR NE SONNE QUE
-- POUR LE NÉCESSAIRE (la même règle que la cloche, glocke:noetig_1208, src/modules/notifications/glockeNoetig.js).
-- Ordre du propriétaire (08.12) : « GF, Teamleiter et admin ne doivent recevoir que ce qui est vraiment nécessaire ».
-- La clé de LECTURE glocke:noetig_1208 (63e8d56782, AN en prod) trie la liste ; le serveur écrivait les mêmes lignes et
-- le push du téléphone partait pour toutes. Ce fichier coupe le PUSH, pas l'écriture.
--
-- OÙ PART LE PUSH : la fonction de bord push-dispatch ne pousse QUE ce que lui rend push_faellige_beanspruchen (SQL).
--  La décision se prend donc ici, côté base : AUCUN déploiement de fonction de bord.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucun droit élargi ; aucun DELETE) :
--  ① glocke_push_noetig_an()        — read_from["glocke:push_noetig_1208"] = "an" (value text OU jsonb → ::jsonb ;
--                                      absente, autre valeur, carte illisible : AUS).
--  ② glocke_noetig_kategorie(typ)   — MIROIR de noetigKategorie (mêmes motifs, texte identique : le banc le vérifie).
--  ③ glocke_ist_noetig(an, typ, prioritaet, deadline, drole) — MIROIR de istNoetig (règles ②–⑤ de glockeNoetig.js).
--  ④ glocke_konto_noetig(typ, prioritaet, deadline) — ②' (miroir de kontoNoetig) : l'adresse PERSONNELLE ne sonne que
--     kritisch/wichtig, avec échéance, catégorie ≠ betrieb, ou une mention nominative (…erwaehnung).
--     glocke_push_noetig(empfaenger, an, typ, prioritaet, deadline) — miroir de glockePushNoetig : un compte qui porte
--     un profil de Leitung (master/chefin/teamleiter) est jugé PAR LA LEITUNG, ses autres profils (einsatzleiter…) ne
--     gardent plus une ligne : konto: → ②' ; dispo → le tronc d'un de ses profils de Leitung ; dispo:<un de ses
--     profils> → ③ ; dispo:<autre> → ⑤ (master). Compte sans profil de Leitung, ma:, global : à pousser (inchangé).
--     (Correctif du 08.12 après le comptage à blanc prod : GF = chefin + einsatzleiter, 214 → 214 avec la première
--     règle « un seul profil qui garde suffit » ; ses pushes passaient par einsatzleiter et par konto:.)
--  ⑤ push_faellige_beanspruchen(int) — le corps de 20261107120200 À L'OCTET, plus UN bloc sous la clé : AVANT la prise,
--     les lignes que la prise prendrait et que ④ ferme reçoivent push_gesendet_am = now(), push_ergebnis =
--     'nicht_noetig' (la même clôture que « veraltet »/« ohne_abo » du tic). Elles restent à la cloche (rien d'effacé).
--     Clé AUS : le bloc ne s'exécute pas — mêmes lignes prises, mêmes colonnes rendues, aucune écriture de plus.
--
-- PAS REPRIS DANS LE PUSH (dit, et prudent : on pousse PLUS, jamais moins que la cloche ne montre) :
--  · ① de la cloche (avant le 08.12.2026) : la prise ne prend que ce qui a moins de 6 heures ; sans objet.
--  · ⑥ (un sujet = une entrée) : la ligne la plus RÉCENTE d'un sujet est celle qui reste à la cloche — c'est celle qui
--    part au téléphone. Rien à couper.
--  · le filtre d'affichage wirdGeliefert (zielErreichbar, tâches Dispo cachées à la Lohnbuchhaltung) : inchangé.
--  La cloche suit ②' sous la même clé (glockeSelect : glocke:noetig_1208 AN ET glocke:push_noetig_1208 AN).
--
-- GARDE (avant toute écriture) : 42883 si push_faellige_beanspruchen(int) manque ; 55000 si son corps n'est ni celui de
--  20261107120200 (md5(prosrc) 4573c724f592aa36fa0517a2c2a09ea0) ni celui que pose ce fichier (rejouable, md5 dans le banc).
-- INTERRUPTEUR : app_config.read_from["glocke:push_noetig_1208"] = "an". Fiche docs/schalter/glocke-push-noetig-1208.md.
-- INVERSE : supabase/rollback/20261208030000_glocke_push_noetig_inverse.sql (55000 tant que la clé est AN).
-- Banc : src/__tests__/m3-glocke-push-1208/glocke-push-noetig-pglite.test.js. Paie : rien n'est lu ni touché.
-- =============================================================================
do $garde$
declare
  v_md5 text;
begin
  if to_regprocedure('public.push_faellige_beanspruchen(integer)') is null then
    raise exception '20261208030000 : push_faellige_beanspruchen(int) does not exist' using errcode = '42883';
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.push_faellige_beanspruchen(integer)');
  if v_md5 not in ('4573c724f592aa36fa0517a2c2a09ea0', 'e062571db7241c95323708903df96079') then
    raise exception '20261208030000 : push_faellige_beanspruchen porte un corps inconnu (md5 %) — ni celui de 20261107120200 ni celui de ce fichier ; rien n''est écrit', v_md5 using errcode = '55000';
  end if;
end
$garde$;

-- ① la clé ----------------------------------------------------------------------------------------------------------
create or replace function public.glocke_push_noetig_an()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  -- value est jsonb dans le dépôt, text en prod : on relit le texte en jsonb
  return coalesce((with r as (select (c.value::text)::jsonb as value from public.app_config c where c.key = 'read_from')
                   select value ->> 'glocke:push_noetig_1208' = 'an' from r), false);
exception when others then
  return false;   -- carte illisible : AUS
end $$;
revoke all on function public.glocke_push_noetig_an() from public, anon, authenticated;
comment on function public.glocke_push_noetig_an() is
  'M3 08.12.2026 : vrai si read_from["glocke:push_noetig_1208"] = "an" (text ou jsonb). Absente, autre valeur, illisible : AUS.';

-- ② la catégorie (miroir de noetigKategorie, glockeNoetig.js — motifs recopiés À LA LETTRE) -----------------------------
create or replace function public.glocke_noetig_kategorie(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when t ~ 'eskal|braucht_gf' then 'eskalation'
    when t ~ '(freigabe|genehmig|entscheiden|entscheidung|antrag_neu|rueckfrage|stellungnahme_offen|stellungnahme_ohne_antwort|kette_freigabe_noetig|unterschrift_angefordert|lohnabzug|vorschuss|nachtrag_eingereicht|kaution|ausnahme|machbarkeit|^urlaub$|kraftstoff_anfrage$)'
         and not t ~ '(entschieden|genehmigt|freigegeben|geprueft|korrigiert|zurueckgenommen|zurueckgezogen|wiederhergestellt|erledigt|abgelehnt$|angenommen|storniert|beendet|bezahlt|_zurueck$)'
      then 'entscheidung'
    when t ~ '(arbeitsunfall|unfall|notfall|vertrag_endet|vertrag_abgelaufen|dokument_ablauf|tuev|fuehrerschein|unterweisung|au_fehlt|bussgeld|versicherung|frist)' then 'recht'
    when t ~ '(^aufgabe_|^ziel_|team_anforderung)' then 'aufgabe'
    when t ~ '(backup|werksreset|recht_geaendert|schalter|push_fehlt|konto|dashboards_zurueckgesetzt|assistent_wache|kv_spiegel|fehler|^err$|daten_unvollstaendig|verlauf_richtiggestellt|protokolle_geloescht|regelwerk|woerterbuch)' then 'technik'
    else 'betrieb'
  end
  from (select lower(coalesce(p_typ, '')) as t) x
$$;
comment on function public.glocke_noetig_kategorie(text) is
  'M3 08.12.2026 : miroir SQL de noetigKategorie (src/modules/notifications/glockeNoetig.js). Banc : mêmes motifs, mêmes réponses.';

-- ③ la règle d'UN profil (miroir de istNoetig, règles ②–⑤) -----------------------------------------------------------
create or replace function public.glocke_ist_noetig(p_an text, p_typ text, p_prioritaet text, p_deadline timestamptz, p_drole text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when d not in ('master', 'chefin', 'teamleiter') then true                                   -- autre profil : inchangé
    when a like 'konto:%' then true                                                               -- ②
    when a = 'dispo:' || d then p in ('kritisch', 'wichtig', 'hoch') or p_deadline is not null or k <> 'betrieb'   -- ③
    when a = 'dispo' then case d                                                                  -- ④
      when 'chefin' then k in ('entscheidung', 'eskalation') or (k = 'recht' and p = 'kritisch')
      when 'teamleiter' then k in ('aufgabe', 'eskalation') or (k = 'recht' and p = 'kritisch')
      else k = 'technik' end
    else false                                                                                    -- ⑤
  end
  from (select coalesce(nullif(p_drole, ''), 'master') as d, coalesce(p_an, '') as a,
               lower(coalesce(p_prioritaet, '')) as p, public.glocke_noetig_kategorie(p_typ) as k) x
$$;
comment on function public.glocke_ist_noetig(text, text, text, timestamptz, text) is
  'M3 08.12.2026 : miroir SQL de istNoetig (glockeNoetig.js, règles ②–⑤) pour UN profil Dispo. Autre profil : vrai.';

-- ④ ②' l'adresse PERSONNELLE sous la clé (miroir de kontoNoetig) : kritisch/wichtig, échéance, catégorie ≠ betrieb,
--    ou une MENTION nominative (…erwaehnung). Une pure info ne sonne plus.
create or replace function public.glocke_konto_noetig(p_typ text, p_prioritaet text, p_deadline timestamptz)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(coalesce(p_prioritaet, '')) in ('kritisch', 'wichtig', 'hoch') or p_deadline is not null
      or public.glocke_noetig_kategorie(p_typ) <> 'betrieb' or lower(coalesce(p_typ, '')) ~ 'erwaehnung'
$$;
comment on function public.glocke_konto_noetig(text, text, timestamptz) is
  'M3 08.12.2026 : miroir SQL de kontoNoetig (glockeNoetig.js) — l''adresse personnelle d''un compte de Leitung sous glocke:push_noetig_1208.';

-- ④ la règle du COMPTE (miroir de glockePushNoetig) — un compte qui porte un profil de Leitung est jugé par la Leitung
--    (comptage à blanc prod 08.12 : GF = chefin + einsatzleiter, 214 → 214 avec « un profil qui garde suffit »).
create or replace function public.glocke_push_noetig(p_empfaenger uuid, p_an text, p_typ text, p_prioritaet text, p_deadline timestamptz)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  with profil as (   -- les profils Dispo du compte : drole (hors Mitarbeiter) + droles (comme glocke_profile_des_kontos)
    select distinct d
      from public.profiles p,
           unnest(array[case when coalesce(p.role::text, '') = 'mitarbeiter' then null else p.drole end] || coalesce(p.droles, '{}')) as t(d)
     where p.id = p_empfaenger and d is not null and d <> ''
  ), leitung as (
    select d from profil where d in ('master', 'chefin', 'teamleiter')
  )
  select case
    when not exists (select 1 from leitung) then true                                        -- pas de Leitung : inchangé
    when coalesce(p_an, '') like 'konto:%' then public.glocke_konto_noetig(p_typ, p_prioritaet, p_deadline)   -- ②'
    when p_an = 'dispo' then exists (select 1 from leitung l                                 -- ④ le tronc de la Leitung
                                      where public.glocke_ist_noetig(p_an, p_typ, p_prioritaet, p_deadline, l.d))
    when p_an like 'dispo:%' then case
      when exists (select 1 from profil where d = substr(p_an, 7)) then                     -- ③ ses propres adresses
        lower(coalesce(p_prioritaet, '')) in ('kritisch', 'wichtig', 'hoch') or p_deadline is not null
        or public.glocke_noetig_kategorie(p_typ) <> 'betrieb'
      else not exists (select 1 from leitung where d = 'master') end                        -- ⑤
    else true                                                                                -- ma:, global, sans adresse
  end
$$;
revoke all on function public.glocke_push_noetig(uuid, text, text, text, timestamptz) from public, anon, authenticated;
comment on function public.glocke_push_noetig(uuid, text, text, text, timestamptz) is
  'M3 08.12.2026 : miroir de glockePushNoetig (glockeNoetig.js). Compte sans profil de Leitung : vrai. Sinon jugé par la '
  'Leitung (konto: ②'', dispo : tronc, dispo:<ses profils> : ③, autres : ⑤). Lu par push_faellige_beanspruchen sous glocke:push_noetig_1208.';

-- ⑤ la prise : le corps de 20261107120200, plus le bloc sous la clé -----------------------------------------------------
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

  -- 08.12.2026 · glocke:push_noetig_1208 (20261208030000) : CE QUE LA CLOCHE DE LA GF, DU TEAMLEITER OU DE
  -- L ADMINISTRATOR CACHE NE SONNE PAS AU TELEPHONE. Seules les lignes que la prise ci-dessous prendrait ; la ligne
  -- reste a la cloche, close comme « veraltet » (push_gesendet_am pose, motif dit). Cle AUS : rien.
  if public.glocke_push_noetig_an() then
    update public.notifications n
       set push_gesendet_am = now(), push_beansprucht_bis = null, push_ergebnis = 'nicht_noetig'
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and (n.an = 'dispo' or n.an like 'dispo:%' or n.an like 'konto:%')
       and (n.gelesen_am is null or n.prioritaet::text = 'kritisch')
       and n.bestaetigt_am is null
       and n.abgelehnt_am is null
       and n.zurueckgezogen_am is null
       and (n.sichtbar_ab is null or n.sichtbar_ab <= now())
       and coalesce(n.sichtbar_ab, n.created_at) > now() - interval '6 hours'
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id)
       and not public.glocke_push_noetig(n.empfaenger_id, n.an, n.typ, n.prioritaet::text, n.deadline);
  end if;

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
